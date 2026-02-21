import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalOrders,
      totalPrescriptions,
      ordersWithTotal,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.order.count(),
      this.prisma.prescription.count(),
      this.prisma.order.findMany({
        select: { total: true },
      }),
    ]);

    const totalRevenue = ordersWithTotal.reduce(
      (sum, order) => sum + Number(order.total),
      0,
    );

    return {
      totalUsers,
      totalOrders,
      totalPrescriptions,
      totalRevenue,
    };
  }

  async getRecentOrders(limit: number = 4) {
    return this.prisma.order.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async getPendingPrescriptions(limit: number = 4) {
    return this.prisma.prescription.findMany({
      where: { status: 'PENDING' },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async getSalesStats() {
    const [ordersWithTotal, ordersWithItems] = await Promise.all([
      this.prisma.order.findMany({
        select: { total: true, createdAt: true },
      }),
      this.prisma.orderItem.findMany({
        select: {
          quantity: true,
          product: {
            select: {
              name: true,
            },
          },
        },
      }),
    ]);

    const totalRevenue = ordersWithTotal.reduce(
      (sum, order) => sum + Number(order.total),
      0,
    );

    const totalOrders = ordersWithTotal.length;

    const totalProductsSold = ordersWithItems.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );

    return {
      totalRevenue,
      totalOrders,
      totalProductsSold,
    };
  }

  async getTopSellingProducts(limit: number = 5) {
    const orderItems = await this.prisma.orderItem.findMany({
      include: {
        product: true,
      },
    });

    const productStats = orderItems.reduce((acc, item) => {
      const productId = item.productId;
      if (!acc[productId]) {
        acc[productId] = {
          name: item.product.name,
          sales: 0,
          revenue: 0,
        };
      }
      acc[productId].sales += item.quantity;
      acc[productId].revenue += Number(item.price) * item.quantity;
      return acc;
    }, {} as Record<string, { name: string; sales: number; revenue: number }>);

    return Object.values(productStats)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit);
  }

  async getRecentSales(limit: number = 5) {
    const orders = await this.prisma.order.findMany({
      take: limit * 10, // Get more orders to group by date
      orderBy: { createdAt: 'desc' },
      select: {
        total: true,
        createdAt: true,
      },
    });

    const salesByDate = orders.reduce((acc, order) => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = {
          date,
          orders: 0,
          revenue: 0,
        };
      }
      acc[date].orders += 1;
      acc[date].revenue += Number(order.total);
      return acc;
    }, {} as Record<string, { date: string; orders: number; revenue: number }>);

    return Object.values(salesByDate)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit);
  }
}

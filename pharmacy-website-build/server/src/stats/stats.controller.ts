import { Controller, Get, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { AdminGuard } from '../auth/admin.guard';

@Controller('stats')
@UseGuards(JwtAuthGuard, AdminGuard)
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('dashboard')
  getDashboardStats() {
    return this.statsService.getDashboardStats();
  }

  @Get('recent-orders')
  getRecentOrders() {
    return this.statsService.getRecentOrders();
  }

  @Get('pending-prescriptions')
  getPendingPrescriptions() {
    return this.statsService.getPendingPrescriptions();
  }

  @Get('sales')
  getSalesStats() {
    return this.statsService.getSalesStats();
  }

  @Get('top-products')
  getTopSellingProducts() {
    return this.statsService.getTopSellingProducts();
  }

  @Get('recent-sales')
  getRecentSales() {
    return this.statsService.getRecentSales();
  }
}

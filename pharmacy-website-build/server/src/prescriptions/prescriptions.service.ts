import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PrescriptionsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, imageUrl: string, notes?: string) {
    return this.prisma.prescription.create({
      data: {
        userId,
        imageUrl,
        notes,
      },
    });
  }

  async findAll(userId?: string, status?: string) {
    return this.prisma.prescription.findMany({
      where: {
        ...(userId && { userId }),
        ...(status && { status: status as any }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            address: true,
            birthday: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const prescription = await this.prisma.prescription.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            address: true,
            birthday: true,
          },
        },
      },
    });

    if (!prescription) {
      throw new NotFoundException(`Prescription with ID ${id} not found`);
    }

    return prescription;
  }

  async updateStatus(id: string, status: string, notes?: string) {
    const prescription = await this.prisma.prescription.findUnique({
      where: { id },
    });

    if (!prescription) {
      throw new NotFoundException(`Prescription with ID ${id} not found`);
    }

    return this.prisma.prescription.update({
      where: { id },
      data: {
        status: status as any,
        ...(notes && { notes }),
      },
    });
  }

  async remove(id: string) {
    const prescription = await this.prisma.prescription.findUnique({
      where: { id },
    });

    if (!prescription) {
      throw new NotFoundException(`Prescription with ID ${id} not found`);
    }

    return this.prisma.prescription.delete({
      where: { id },
    });
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    name: string;
    email: string;
    rating: number;
    comment: string;
    imageUrl?: string;
  }) {
    return this.prisma.pharmacyReview.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.pharmacyReview.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.pharmacyReview.findUnique({
      where: { id },
    });
  }

  async updateStatus(
    id: string,
    status: 'PENDING' | 'APPROVED' | 'REJECTED',
  ) {
    return this.prisma.pharmacyReview.update({
      where: { id },
      data: { status },
    });
  }

  async delete(id: string) {
    return this.prisma.pharmacyReview.delete({
      where: { id },
    });
  }
}

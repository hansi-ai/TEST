import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MessagesService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) {
    return this.prisma.message.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.message.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.message.findUnique({
      where: { id },
    });
  }

  async updateStatus(id: string, status: 'UNREAD' | 'READ' | 'REPLIED') {
    return this.prisma.message.update({
      where: { id },
      data: { status },
    });
  }

  async reply(id: string, reply: string) {
    return this.prisma.message.update({
      where: { id },
      data: {
        status: 'REPLIED',
        reply,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.message.delete({
      where: { id },
    });
  }
}

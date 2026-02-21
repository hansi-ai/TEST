import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto, UpdateUserDto } from './users.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    return this.prisma.user.create({
      data: createUserDto,
    });
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        address: true,
        birthday: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        orders: true,
        reviews: true,
        prescriptions: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async findByAuth0Id(auth0Id: string) {
    return this.prisma.user.findUnique({
      where: { auth0Id },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const updateData: any = { ...updateUserDto };
    
    // Convert birthday string to Date if provided
    if (updateUserDto.birthday) {
      updateData.birthday = new Date(updateUserDto.birthday);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return this.prisma.user.delete({
      where: { id },
    });
  }

  async createOrUpdate(
    auth0Id: string, 
    email: string, 
    name?: string,
    phone?: string,
    address?: string,
    birthday?: string,
  ) {
    const existingUser = await this.findByAuth0Id(auth0Id);
    
    // Don't save name if it equals email (Auth0 default behavior)
    const actualName = name && name !== email ? name : undefined;
    
    if (existingUser) {
      // Update existing user
      return this.prisma.user.update({
        where: { auth0Id },
        data: {
          email,
          name: actualName || existingUser.name,
          phone: phone || existingUser.phone,
          address: address || existingUser.address,
          birthday: birthday ? new Date(birthday) : existingUser.birthday,
          updatedAt: new Date(),
        },
      });
    }

    // Create new user with CUSTOMER role by default
    return this.prisma.user.create({
      data: {
        auth0Id,
        email,
        name: actualName,
        phone,
        address,
        birthday: birthday ? new Date(birthday) : null,
        role: 'CUSTOMER',
      },
    });
  }

  async updateRole(id: string, role: 'CUSTOMER' | 'ADMIN' | 'PHARMACIST') {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return this.prisma.user.update({
      where: { id },
      data: { role },
    });
  }

  async isAdmin(auth0Id: string): Promise<boolean> {
    const user = await this.findByAuth0Id(auth0Id);
    return user?.role === 'ADMIN';
  }
}

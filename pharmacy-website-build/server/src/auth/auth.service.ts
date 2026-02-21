import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) {}

  async validateUser(
    auth0Id: string, 
    email: string, 
    name?: string,
    phone?: string,
    address?: string,
    birthday?: string,
  ) {
    // Create or update user in database when they log in
    return await this.usersService.createOrUpdate(
      auth0Id, 
      email, 
      name,
      phone,
      address,
      birthday,
    );
  }

  async verifyAdmin(auth0Id: string): Promise<boolean> {
    const isAdmin = await this.usersService.isAdmin(auth0Id);
    if (!isAdmin) {
      throw new UnauthorizedException('Admin access required');
    }
    return true;
  }

  async getUserWithRole(auth0Id: string) {
    const user = await this.usersService.findByAuth0Id(auth0Id);
    
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      address: user.address,
      birthday: user.birthday,
      role: user.role,
      isAdmin: user.role === 'ADMIN',
    };
  }
}

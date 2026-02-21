import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './auth.guard';
import { CurrentUser } from './current-user.decorator';
import { UsersService } from '../users/users.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('sync')
  @UseGuards(JwtAuthGuard)
  async syncUser(
    @CurrentUser() user: any,
    @Body() body: { 
      email: string; 
      name?: string;
      phone?: string;
      address?: string;
      birthday?: string;
    },
  ) {
    // Sync Auth0 user with database
    const dbUser = await this.authService.validateUser(
      user.userId,
      body.email,
      body.name,
      body.phone,
      body.address,
      body.birthday,
    );

    return {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      phone: dbUser.phone,
      address: dbUser.address,
      birthday: dbUser.birthday,
      role: dbUser.role,
      isAdmin: dbUser.role === 'ADMIN',
    };
  }

  @Get('verify-admin')
  @UseGuards(JwtAuthGuard)
  async verifyAdmin(@CurrentUser() user: any) {
    const isAdmin = await this.usersService.isAdmin(user.userId);
    
    if (!isAdmin) {
      throw new UnauthorizedException('Admin access required');
    }

    return {
      isAdmin: true,
      message: 'Admin access granted',
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@CurrentUser() user: any) {
    return this.authService.getUserWithRole(user.userId);
  }

  @Post('make-admin')
  @UseGuards(JwtAuthGuard)
  async makeAdmin(
    @CurrentUser() currentUser: any,
    @Body() body: { email: string },
  ) {
    // Verify the current user is an admin
    await this.authService.verifyAdmin(currentUser.userId);

    // Find the user by email
    const targetUser = await this.usersService.findByEmail(body.email);
    
    if (!targetUser) {
      throw new UnauthorizedException('User not found');
    }

    // Update their role to ADMIN
    const updatedUser = await this.usersService.updateRole(
      targetUser.id,
      'ADMIN',
    );

    return {
      success: true,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
      },
    };
  }
}

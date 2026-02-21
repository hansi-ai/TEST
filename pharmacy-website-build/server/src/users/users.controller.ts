import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './users.dto';
import { JwtAuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(@CurrentUser() user: any) {
    // Verify user is admin
    const isAdmin = await this.usersService.isAdmin(user.userId);
    if (!isAdmin) {
      throw new UnauthorizedException('Admin access required');
    }
    return this.usersService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getCurrentUser(@CurrentUser() user: any) {
    return this.usersService.findByAuth0Id(user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateCurrentUser(
    @CurrentUser() user: any,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    // Get current user
    const currentUser = await this.usersService.findByAuth0Id(user.userId);
    if (!currentUser) {
      throw new UnauthorizedException('User not found');
    }
    
    // Update the user's own profile
    return this.usersService.update(currentUser.id, updateUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/role')
  async updateRole(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() body: { role: 'CUSTOMER' | 'ADMIN' | 'PHARMACIST' },
  ) {
    // Verify user is admin
    const isAdmin = await this.usersService.isAdmin(user.userId);
    if (!isAdmin) {
      throw new UnauthorizedException('Admin access required');
    }
    return this.usersService.updateRole(id, body.role);
  }
}

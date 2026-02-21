import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PrescriptionsService } from './prescriptions.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('prescriptions')
@UseGuards(JwtAuthGuard)
export class PrescriptionsController {
  constructor(
    private readonly prescriptionsService: PrescriptionsService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly prisma: PrismaService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async create(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { notes?: string },
  ) {
    try {
      console.log('=== Prescription Upload Request ===');
      console.log('User from JWT:', user);
      console.log('File:', file ? { name: file.originalname, size: file.size, mimetype: file.mimetype } : 'No file');
      console.log('Notes:', body.notes);

      if (!file) {
        throw new Error('No file uploaded');
      }

      // Look up user by Auth0 ID to get the database user ID
      const dbUser = await this.prisma.user.findUnique({
        where: { auth0Id: user.userId },
      });

      if (!dbUser) {
        console.error('User not found in database for Auth0 ID:', user.userId);
        throw new NotFoundException('User not found. Please sync your account first.');
      }

      console.log('Database user found:', { id: dbUser.id, email: dbUser.email });

      // Upload image to Cloudinary
      console.log('Uploading to Cloudinary...');
      const uploadResult = await this.cloudinaryService.uploadImage(
        file,
        'prescriptions',
      );
      console.log('Cloudinary upload successful:', uploadResult.secure_url);

      // Create prescription with database user ID
      console.log('Creating prescription in database...');
      const prescription = await this.prescriptionsService.create(
        dbUser.id,  // Use the database user ID, not the Auth0 ID
        uploadResult.secure_url,
        body.notes,
      );
      console.log('Prescription created:', prescription.id);

      return prescription;
    } catch (error) {
      console.error('=== Prescription Upload Error ===');
      console.error('Error:', error);
      console.error('Stack:', error.stack);
      throw error;
    }
  }

  @Get()
  findAll(@Query('userId') userId?: string, @Query('status') status?: string) {
    return this.prescriptionsService.findAll(userId, status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.prescriptionsService.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string; notes?: string },
  ) {
    return this.prescriptionsService.updateStatus(id, body.status, body.notes);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.prescriptionsService.remove(id);
  }
}

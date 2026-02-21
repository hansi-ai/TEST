import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ReviewsService } from './reviews.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Controller('reviews')
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body()
    createReviewDto: {
      name: string;
      email: string;
      rating: string;
      comment: string;
    },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    let imageUrl: string | undefined;

    if (file) {
      const uploadResult = await this.cloudinaryService.uploadImage(file);
      imageUrl = uploadResult.secure_url;
    }

    return this.reviewsService.create({
      name: createReviewDto.name,
      email: createReviewDto.email,
      rating: parseInt(createReviewDto.rating),
      comment: createReviewDto.comment,
      imageUrl,
    });
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.reviewsService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.reviewsService.updateStatus(
      id,
      body.status as 'PENDING' | 'APPROVED' | 'REJECTED',
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.reviewsService.delete(id);
  }
}

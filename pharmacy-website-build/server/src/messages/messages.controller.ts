import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { MessagesService } from './messages.service';
import { JwtAuthGuard } from '../auth/auth.guard';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  create(
    @Body()
    createMessageDto: {
      name: string;
      email: string;
      subject: string;
      message: string;
    },
  ) {
    return this.messagesService.create(createMessageDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.messagesService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string) {
    return this.messagesService.findOne(id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.messagesService.updateStatus(
      id,
      body.status as 'UNREAD' | 'READ' | 'REPLIED',
    );
  }

  @Patch(':id/reply')
  @UseGuards(JwtAuthGuard)
  reply(@Param('id') id: string, @Body() body: { reply: string }) {
    return this.messagesService.reply(id, body.reply);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.messagesService.delete(id);
  }
}

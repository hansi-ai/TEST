import { Module } from '@nestjs/common';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminGuard } from '../auth/admin.guard';

@Module({
  imports: [PrismaModule],
  controllers: [StatsController],
  providers: [StatsService, AdminGuard],
})
export class StatsModule {}

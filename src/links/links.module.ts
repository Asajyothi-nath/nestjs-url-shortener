import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LinksController } from './links.controller';
import { LinksService } from './links.service';
import { AiService } from './ai.service';
import { Link } from './entities/link.entity';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
  imports: [TypeOrmModule.forFeature([Link]), AnalyticsModule],
  controllers: [LinksController],
  providers: [LinksService, AiService],
  exports: [LinksService],
})
export class LinksModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { Click } from './entities/click.entity';
import { Link } from '../links/entities/link.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Click, Link])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService], // Allows LinksService to record a click during redirect
})
export class AnalyticsModule {}

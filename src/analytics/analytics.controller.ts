import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';

@ApiTags('URL Shortener')
@Controller('links')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get(':code/stats')
  @ApiOperation({ summary: '2. View Click Count & Stats for a Short Link' })
  getStats(@Param('code') code: string) {
    return this.analyticsService.getStatsByCode(code);
  }
}

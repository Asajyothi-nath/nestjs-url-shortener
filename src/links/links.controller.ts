import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Req,
  Res,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiExcludeEndpoint,
  ApiBody,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { LinksService } from './links.service';
import { CreateLinkDto } from './dto/create-link.dto';

@ApiTags('URL Shortener')
@Controller()
export class LinksController {
  constructor(private readonly linksService: LinksService) {}

  @Post('links')
  @ApiOperation({ summary: '1. Create a New Short Link' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['originalUrl'],
      properties: {
        originalUrl: {
          type: 'string',
          example: 'https://nestjs.com',
        },
        customAlias: {
          type: 'string',
          example: 'nest-cache',
        },
        expiresAt: {
          type: 'string',
          example: '2026-12-31T23:59:59Z',
        },
      },
    },
  })
  create(@Body() createLinkDto: CreateLinkDto) {
    return this.linksService.create(createLinkDto);
  }

  // MUST stay above @Get(':code') so /links is not treated as a :code parameter
  @Get('links')
  @ApiOperation({ summary: '2. View All Created Short Links' })
  findAll() {
    return this.linksService.findAll();
  }

  @Get(':code')
  @ApiExcludeEndpoint()
  async redirect(
    @Param('code') code: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const originalUrl = await this.linksService.resolveAndTrack(
      code,
      req.ip,
      req.headers['user-agent'],
      req.headers['referer'],
    );

    return res.redirect(HttpStatus.FOUND, originalUrl);
  }
}

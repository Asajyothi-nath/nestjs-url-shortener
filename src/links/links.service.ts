import {
  Injectable,
  Inject,
  ConflictException,
  BadRequestException,
  NotFoundException,
  GoneException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { randomBytes } from 'crypto';
import { Link } from './entities/link.entity';
import { CreateLinkDto } from './dto/create-link.dto';
import { AnalyticsService } from '../analytics/analytics.service';
import { AiService } from './ai.service';

@Injectable()
export class LinksService {
  private readonly reservedCodes = ['links', 'api', 'docs', 'health'];

  constructor(
    @InjectRepository(Link)
    private readonly linkRepository: Repository<Link>,
    private readonly analyticsService: AnalyticsService,
    private readonly aiService: AiService,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}

  private getBaseUrl(): string {
    return process.env.BASE_URL || `http://localhost:${process.env.PORT ?? 3000}`;
  }

  private generateRandomCode(length = 7): string {
    return randomBytes(Math.ceil(length * 0.75))
      .toString('base64url')
      .slice(0, length);
  }

  private sanitizeSlug(rawSlug: string): string {
    return rawSlug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 20);
  }

  async create(createLinkDto: CreateLinkDto) {
    const { originalUrl, customAlias, expiresAt } = createLinkDto;

    // Ask Gemini AI for a smart alias, summary, and category
    const aiResult = await this.aiService.analyzeUrl(originalUrl);
    let shortCode = customAlias;

    if (shortCode) {
      if (this.reservedCodes.includes(shortCode.toLowerCase())) {
        throw new BadRequestException(`The alias "${shortCode}" is reserved`);
      }

      const existing = await this.linkRepository.findOne({
        where: { shortCode },
      });
      if (existing) {
        throw new ConflictException(`Alias "${shortCode}" is already in use`);
      }
    } else {
      // Try using Gemini's suggested alias first if valid and available
      const aiSlug = aiResult?.suggestedAlias
        ? this.sanitizeSlug(aiResult.suggestedAlias)
        : '';

      if (
        aiSlug.length >= 3 &&
        !this.reservedCodes.includes(aiSlug)
      ) {
        const existingAi = await this.linkRepository.findOne({
          where: { shortCode: aiSlug },
        });
        if (!existingAi) {
          shortCode = aiSlug;
        }
      }

      // Fallback to random 7-character code if AI didn't provide an available slug
      if (!shortCode) {
        let isUnique = false;
        while (!isUnique) {
          shortCode = this.generateRandomCode(7);
          const existing = await this.linkRepository.findOne({
            where: { shortCode },
          });
          if (!existing) isUnique = true;
        }
      }
    }

    const newLink = this.linkRepository.create({
      shortCode,
      originalUrl,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      aiSummary: aiResult?.summary ?? null,
      category: aiResult?.category ?? null,
    });

    const savedLink = await this.linkRepository.save(newLink);

    await this.cacheManager.set(`link:${savedLink.shortCode}`, {
      id: savedLink.id,
      originalUrl: savedLink.originalUrl,
      isActive: savedLink.isActive,
      expiresAt: savedLink.expiresAt,
    });

    return {
      ...savedLink,
      shortUrl: `${this.getBaseUrl()}/${savedLink.shortCode}`,
    };
  }

  async findAll() {
    const links = await this.linkRepository.find({
      order: { createdAt: 'DESC' },
    });

    const baseUrl = this.getBaseUrl();
    return links.map((link) => ({
      ...link,
      shortUrl: `${baseUrl}/${link.shortCode}`,
    }));
  }

  async resolveAndTrack(
    shortCode: string,
    ipAddress?: string,
    userAgent?: string,
    referer?: string,
  ): Promise<string> {
    const cacheKey = `link:${shortCode}`;
    let linkData = await this.cacheManager.get<{
      id: number;
      originalUrl: string;
      isActive: boolean;
      expiresAt: Date | null;
    }>(cacheKey);

    if (!linkData) {
      const link = await this.linkRepository.findOne({
        where: { shortCode },
      });

      if (!link) {
        throw new NotFoundException(`Short link "${shortCode}" not found`);
      }

      linkData = {
        id: link.id,
        originalUrl: link.originalUrl,
        isActive: link.isActive,
        expiresAt: link.expiresAt,
      };
      await this.cacheManager.set(cacheKey, linkData);
    }

    if (
      !linkData.isActive ||
      (linkData.expiresAt && new Date() > new Date(linkData.expiresAt))
    ) {
      throw new GoneException(`Short link "${shortCode}" has expired`);
    }

    this.analyticsService
      .recordClick(linkData.id, ipAddress, userAgent, referer)
      .catch((err) => console.error('Failed to record click:', err));

    return linkData.originalUrl;
  }
}

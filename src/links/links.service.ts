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

@Injectable()
export class LinksService {
  private readonly reservedCodes = ['links', 'api', 'docs', 'health'];

  constructor(
    @InjectRepository(Link)
    private readonly linkRepository: Repository<Link>,
    private readonly analyticsService: AnalyticsService,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}

  private generateRandomCode(length = 7): string {
    return randomBytes(Math.ceil(length * 0.75))
      .toString('base64url')
      .slice(0, length);
  }

  async create(createLinkDto: CreateLinkDto) {
    const { originalUrl, customAlias, expiresAt } = createLinkDto;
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
      let isUnique = false;
      while (!isUnique) {
        shortCode = this.generateRandomCode(7);
        const existing = await this.linkRepository.findOne({
          where: { shortCode },
        });
        if (!existing) isUnique = true;
      }
    }

    const newLink = this.linkRepository.create({
      shortCode,
      originalUrl,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });

    const savedLink = await this.linkRepository.save(newLink);

    // Pre-warm the cache immediately upon creation
    await this.cacheManager.set(`link:${savedLink.shortCode}`, {
      id: savedLink.id,
      originalUrl: savedLink.originalUrl,
      isActive: savedLink.isActive,
      expiresAt: savedLink.expiresAt,
    });

    return {
      ...savedLink,
      shortUrl: `http://localhost:${process.env.PORT ?? 3000}/${savedLink.shortCode}`,
    };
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

    // Cache Miss -> Fetch from MySQL and store in cache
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

    // Record the click asynchronously so redirect stays fast
    this.analyticsService
      .recordClick(linkData.id, ipAddress, userAgent, referer)
      .catch((err) => console.error('Failed to record click:', err));

    return linkData.originalUrl;
  }
}

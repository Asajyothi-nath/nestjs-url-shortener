import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Click } from './entities/click.entity';
import { Link } from '../links/entities/link.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Click)
    private readonly clickRepository: Repository<Click>,
    @InjectRepository(Link)
    private readonly linkRepository: Repository<Link>,
  ) {}

  async recordClick(
    linkId: number,
    ipAddress?: string,
    userAgent?: string,
    referer?: string,
  ): Promise<void> {
    const click = this.clickRepository.create({
      linkId,
      ipAddress: ipAddress || 'unknown',
      userAgent: userAgent || 'unknown',
      referer: referer || 'direct',
    });
    await this.clickRepository.save(click);
  }

  async getStatsByCode(shortCode: string) {
    const link = await this.linkRepository.findOne({
      where: { shortCode },
    });

    if (!link) {
      throw new NotFoundException(`Short link "${shortCode}" not found`);
    }

    const totalClicks = await this.clickRepository.count({
      where: { linkId: link.id },
    });

    // Count distinct IP addresses for unique visitors
    const uniqueResult = await this.clickRepository
      .createQueryBuilder('click')
      .select('COUNT(DISTINCT click.ipAddress)', 'count')
      .where('click.linkId = :linkId', { linkId: link.id })
      .getRawOne();

    const recentClicks = await this.clickRepository.find({
      where: { linkId: link.id },
      order: { clickedAt: 'DESC' },
      take: 10,
    });

    return {
      shortCode: link.shortCode,
      originalUrl: link.originalUrl,
      isActive: link.isActive,
      expiresAt: link.expiresAt,
      totalClicks,
      uniqueVisitors: Number(uniqueResult?.count || 0),
      recentClicks,
    };
  }
}

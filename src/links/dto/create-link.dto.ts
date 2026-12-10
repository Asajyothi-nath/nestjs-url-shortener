import {
  IsUrl,
  IsOptional,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsDateString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLinkDto {
  @ApiProperty({
    example: 'https://nestjs.com',
    description: 'The original long URL to shorten',
  })
  @IsUrl({}, { message: 'Please provide a valid URL (including http:// or https://)' })
  originalUrl: string;

  @ApiPropertyOptional({
    example: 'nest-cache',
    description: 'Optional custom short alias (3-20 characters)',
  })
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Custom alias must be at least 3 characters long' })
  @MaxLength(20, { message: 'Custom alias cannot exceed 20 characters' })
  @Matches(/^[a-zA-Z0-9_-]+$/, {
    message: 'Custom alias can only contain letters, numbers, hyphens, and underscores',
  })
  customAlias?: string;

  @ApiPropertyOptional({
    example: '2026-12-31T23:59:59Z',
    description: 'Optional ISO expiration date',
  })
  @IsOptional()
  @IsDateString({}, { message: 'expiresAt must be a valid ISO date string' })
  expiresAt?: string;
}

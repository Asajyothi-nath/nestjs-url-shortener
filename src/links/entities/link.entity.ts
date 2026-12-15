import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Click } from '../../analytics/entities/click.entity';

@Entity('links') // Creates a MySQL table named 'links'
export class Link {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true }) // Ensures no two links have the same short code
  shortCode: string;

  @Column('text')
  originalUrl: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'datetime', nullable: true })
  expiresAt: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  aiSummary: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  category: string | null;


  @CreateDateColumn()
  createdAt: Date;

  // One Link can have many Clicks (1-to-Many relationship)
  @OneToMany(() => Click, (click) => click.link)
  clicks: Click[];
}

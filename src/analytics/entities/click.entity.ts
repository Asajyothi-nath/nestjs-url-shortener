import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Link } from '../../links/entities/link.entity';

@Entity('clicks') // Creates a MySQL table named 'clicks'
export class Click {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  linkId: number;

  // Many Clicks belong to one Link; if a Link is deleted, delete its clicks too
  @ManyToOne(() => Link, (link) => link.clicks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'linkId' })
  link: Link;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ nullable: true })
  userAgent: string;

  @Column({ nullable: true })
  referer: string;

  @CreateDateColumn()
  clickedAt: Date;
}

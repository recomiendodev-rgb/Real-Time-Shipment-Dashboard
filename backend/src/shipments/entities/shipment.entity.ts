import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export type ShipmentStatus = 'Delayed' | 'On Time' | 'In Transit';

@Entity('shipments')
export class Shipment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @Column({ unique: true, length: 50 })
  tracking_number: string;

  @Column({ length: 255 })
  origin: string;

  @Column({ length: 255 })
  destination: string;

  @Column({ type: 'timestamptz' })
  shipped_date: Date;

  @Column({ type: 'timestamptz' })
  estimated_delivery: Date;

  @Column({ type: 'timestamptz', nullable: true })
  actual_delivery?: Date;

  @Column({ length: 100 })
  carrier: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  // Virtual properties (not stored in DB)
  status?: ShipmentStatus;
  days_until_delivery?: number;
}

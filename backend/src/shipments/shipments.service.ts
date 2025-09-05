import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Shipment, ShipmentStatus } from './entities/shipment.entity';
import { MarkDeliveredDto } from './dto/mark-delivered.dto';
import {
  getShipmentsForUser,
  updateShipmentForUser,
} from '../database/supabase.client';

// Define test users in backend as well
const TEST_USER_MAP = {
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzM1Njg5NjAwLCJpYXQiOjE3MDQxNTM2MDAsImlzcyI6Imh0dHBzOi8veW91ci1wcm9qZWN0LXJlZi5zdXBhYmFzZS5jbyIsInN1YiI6IjExMTExMTExLTExMTEtMTExMS0xMTExLTExMTExMTExMTExMSIsImVtYWlsIjoiYWxpY2VAZXhhbXBsZS5jb20iLCJwaG9uZSI6IiIsImFwcF9tZXRhZGF0YSI6eyJwcm92aWRlciI6ImVtYWlsIiwicHJvdmlkZXJzIjpbImVtYWlsIl19LCJ1c2VyX21ldGFkYXRhIjp7fSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTcwNDE1MzYwMH1dLCJzZXNzaW9uX2lkIjoiMTExMTExMTEtMTExMS0xMTExLTExMTEtMTExMTExMTExMTExIn0.test-signature-alice':
    '11111111-1111-1111-1111-111111111111',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzM1Njg5NjAwLCJpYXQiOjE3MDQxNTM2MDAsImlzcyI6Imh0dHBzOi8veW91ci1wcm9qZWN0LXJlZi5zdXBhYmFzZS5jbyIsInN1YiI6IjIyMjIyMjIyLTIyMjItMjIyMi0yMjIyLTIyMjIyMjIyMjIyMiIsImVtYWlsIjoiYm9iQGV4YW1wbGUuY29tIiwicGhvbmUiOiIiLCJhcHBfbWV0YWRhdGEiOnsicHJvdmlkZXIiOiJlbWFpbCIsInByb3ZpZGVycyI6WyJlbWFpbCJdfSwidXNlcl9tZXRhZGF0YSI6e30sInJvbGUiOiJhdXRoZW50aWNhdGVkIiwiYWFsIjoiYWFsMSIsImFtciI6W3sibWV0aG9kIjoicGFzc3dvcmQiLCJ0aW1lc3RhbXAiOjE3MDQxNTM2MDB9XSwic2Vzc2lvbl9pZCI6IjIyMjIyMjIyLTIyMjItMjIyMi0yMjIyLTIyMjIyMjIyMjIyMiJ9.test-signature-bob':
    '22222222-2222-2222-2222-222222222222',
};

export interface ShipmentWithStatus extends Shipment {
  status: ShipmentStatus;
  days_until_delivery: number;
}

@Injectable()
export class ShipmentsService {
  constructor(
    @InjectRepository(Shipment)
    private shipmentsRepository: Repository<Shipment>
  ) {}

  async findAll(userJwt?: string): Promise<ShipmentWithStatus[]> {
    let shipments: Shipment[];

    if (userJwt) {
      // Get user ID from JWT token mapping
      const userId = TEST_USER_MAP[userJwt];

      if (!userId) {
        throw new Error('Invalid or unknown user token');
      }

      // Fetch shipments for the specific user (simulating RLS)
      shipments = await getShipmentsForUser(userId);
    } else {
      // Fallback to TypeORM for non-authenticated requests (admin access)
      shipments = await this.shipmentsRepository.find({
        order: {
          estimated_delivery: 'ASC',
          created_at: 'DESC',
        },
      });
    }

    // Calculate status for each shipment
    const shipmentsWithStatus = shipments.map(shipment =>
      this.calculateShipmentStatus(shipment)
    );

    // Sort by status priority: Delayed > On Time > In Transit > Delivered
    return shipmentsWithStatus.sort((a, b) => {
      // First, prioritize by delivery status
      const statusPriority = {
        Delayed: 1, // Highest priority - needs attention
        'On Time': 2, // Medium priority - due soon
        'In Transit': 3, // Lower priority - still time
      };

      // If one is delivered and other isn't, undelivered comes first
      if (a.actual_delivery && !b.actual_delivery) return 1;
      if (!a.actual_delivery && b.actual_delivery) return -1;

      // If both delivered or both undelivered, sort by status priority
      if (!a.actual_delivery && !b.actual_delivery) {
        const aPriority = statusPriority[a.status] || 4;
        const bPriority = statusPriority[b.status] || 4;

        if (aPriority !== bPriority) {
          return aPriority - bPriority;
        }
      }

      // Finally, sort by estimated delivery date (most urgent first)
      return (
        new Date(a.estimated_delivery).getTime() -
        new Date(b.estimated_delivery).getTime()
      );
    });
  }

  async markDelivered(
    id: string,
    markDeliveredDto: MarkDeliveredDto,
    userJwt?: string
  ): Promise<ShipmentWithStatus> {
    let updatedShipment: Shipment | null = null;

    if (userJwt) {
      // Get user ID from JWT token mapping
      const userId = TEST_USER_MAP[userJwt];

      if (!userId) {
        throw new Error('Invalid or unknown user token');
      }

      // Update with actual delivery date
      const actualDelivery = markDeliveredDto.actual_delivery
        ? new Date(markDeliveredDto.actual_delivery).toISOString()
        : new Date().toISOString();

      try {
        updatedShipment = await updateShipmentForUser(id, userId, {
          actual_delivery: actualDelivery,
        });
      } catch (error) {
        if (error.message.includes('not found or access denied')) {
          throw new NotFoundException(
            `Shipment with ID ${id} not found or you don't have permission to access it`
          );
        }
        throw error;
      }

      // Check if already delivered (the update function handles this check internally)
    } else {
      // Fallback to TypeORM for non-authenticated requests
      const shipment = await this.shipmentsRepository.findOne({
        where: { id },
      });

      if (!shipment) {
        throw new NotFoundException(`Shipment with ID ${id} not found`);
      }

      // Check if already delivered
      if (shipment.actual_delivery) {
        throw new Error('Shipment is already marked as delivered');
      }

      // Update with actual delivery date
      const actualDelivery = markDeliveredDto.actual_delivery
        ? new Date(markDeliveredDto.actual_delivery)
        : new Date();

      await this.shipmentsRepository.update(id, {
        actual_delivery: actualDelivery,
      });

      // Fetch updated shipment
      updatedShipment = await this.shipmentsRepository.findOne({
        where: { id },
      });
    }

    return this.calculateShipmentStatus(updatedShipment!);
  }

  private calculateShipmentStatus(shipment: Shipment): ShipmentWithStatus {
    const now = new Date();
    const estimatedDelivery = new Date(shipment.estimated_delivery);

    // Calculate days until delivery (can be negative if overdue)
    const daysUntilDelivery = Math.ceil(
      (estimatedDelivery.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    let status: ShipmentStatus;

    // If already delivered
    if (shipment.actual_delivery) {
      const actualDelivery = new Date(shipment.actual_delivery);
      status = actualDelivery <= estimatedDelivery ? 'On Time' : 'Delayed';
    } else {
      // If not yet delivered
      if (daysUntilDelivery < 0) {
        // Past estimated delivery date
        status = 'Delayed';
      } else if (daysUntilDelivery <= 1) {
        // Due today or tomorrow
        status = 'On Time';
      } else {
        // Still in transit with time to spare
        status = 'In Transit';
      }
    }

    return {
      ...shipment,
      status,
      days_until_delivery: daysUntilDelivery,
    };
  }
}

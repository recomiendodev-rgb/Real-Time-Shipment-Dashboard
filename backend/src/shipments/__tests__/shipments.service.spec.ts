import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

import { ShipmentsService } from '../shipments.service';
import { Shipment } from '../entities/shipment.entity';
import { MarkDeliveredDto } from '../dto/mark-delivered.dto';
import * as supabaseClient from '../../database/supabase.client';

// Mock the Supabase client module
jest.mock('../../database/supabase.client');

describe('ShipmentsService', () => {
  let service: ShipmentsService;
  let repository: jest.Mocked<Repository<Shipment>>;

  // Test data
  const mockShipments: Partial<Shipment>[] = [
    {
      id: '1',
      user_id: '11111111-1111-1111-1111-111111111111',
      tracking_number: 'TRK-ALICE-001',
      origin: 'New York, NY',
      destination: 'Los Angeles, CA',
      shipped_date: new Date('2025-09-01T10:00:00Z'),
      estimated_delivery: new Date('2025-09-05T15:00:00Z'),
      actual_delivery: null,
      carrier: 'FedEx',
      created_at: new Date('2025-09-01T10:00:00Z'),
      updated_at: new Date('2025-09-01T10:00:00Z'),
    },
    {
      id: '2',
      user_id: '22222222-2222-2222-2222-222222222222',
      tracking_number: 'TRK-BOB-001',
      origin: 'Houston, TX',
      destination: 'Dallas, TX',
      shipped_date: new Date('2025-08-30T11:00:00Z'),
      estimated_delivery: new Date('2025-09-03T14:00:00Z'),
      actual_delivery: new Date('2025-09-01T15:45:00Z'),
      carrier: 'UPS',
      created_at: new Date('2025-08-30T11:00:00Z'),
      updated_at: new Date('2025-09-01T15:45:00Z'),
    },
  ];

  const aliceJWT =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzM1Njg5NjAwLCJpYXQiOjE3MDQxNTM2MDAsImlzcyI6Imh0dHBzOi8veW91ci1wcm9qZWN0LXJlZi5zdXBhYmFzZS5jbyIsInN1YiI6IjExMTExMTExLTExMTEtMTExMS0xMTExLTExMTExMTExMTExMSIsImVtYWlsIjoiYWxpY2VAZXhhbXBsZS5jb20iLCJwaG9uZSI6IiIsImFwcF9tZXRhZGF0YSI6eyJwcm92aWRlciI6ImVtYWlsIiwicHJvdmlkZXJzIjpbImVtYWlsIl19LCJ1c2VyX21ldGFkYXRhIjp7fSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTcwNDE1MzYwMH1dLCJzZXNzaW9uX2lkIjoiMTExMTExMTEtMTExMS0xMTExLTExMTEtMTExMTExMTExMTExIn0.test-signature-alice';
  const bobJWT =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzM1Njg5NjAwLCJpYXQiOjE3MDQxNTM2MDAsImlzcyI6Imh0dHBzOi8veW91ci1wcm9qZWN0LXJlZi5zdXBhYmFzZS5jbyIsInN1YiI6IjIyMjIyMjIyLTIyMjItMjIyMi0yMjIyLTIyMjIyMjIyMjIyMiIsImVtYWlsIjoiYm9iQGV4YW1wbGUuY29tIiwicGhvbmUiOiIiLCJhcHBfbWV0YWRhdGEiOnsicHJvdmlkZXIiOiJlbWFpbCIsInByb3ZpZGVycyI6WyJlbWFpbCJdfSwidXNlcl9tZXRhZGF0YSI6e30sInJvbGUiOiJhdXRoZW50aWNhdGVkIiwiYWFsIjoiYWFsMSIsImFtciI6W3sibWV0aG9kIjoicGFzc3dvcmQiLCJ0aW1lc3RhbXAiOjE3MDQxNTM2MDB9XSwic2Vzc2lvbl9pZCI6IjIyMjIyMjIyLTIyMjItMjIyMi0yMjIyLTIyMjIyMjIyMjIyMiJ9.test-signature-bob';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShipmentsService,
        {
          provide: getRepositoryToken(Shipment),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            save: jest.fn(),
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ShipmentsService>(ShipmentsService);
    repository = module.get(getRepositoryToken(Shipment));

    // Reset mocks
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return all shipments for authenticated user (Alice)', async () => {
      // Mock Supabase client function
      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([mockShipments[0] as Shipment]);

      const result = await service.findAll(aliceJWT);

      expect(mockGetShipmentsForUser).toHaveBeenCalledWith(
        '11111111-1111-1111-1111-111111111111'
      );
      expect(result).toHaveLength(1);
      expect(result[0].tracking_number).toBe('TRK-ALICE-001');
      expect(result[0].status).toBeDefined();
      expect(result[0].days_until_delivery).toBeDefined();
    });

    it('should return all shipments for authenticated user (Bob)', async () => {
      // Mock Supabase client function
      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([mockShipments[1] as Shipment]);

      const result = await service.findAll(bobJWT);

      expect(mockGetShipmentsForUser).toHaveBeenCalledWith(
        '22222222-2222-2222-2222-222222222222'
      );
      expect(result).toHaveLength(1);
      expect(result[0].tracking_number).toBe('TRK-BOB-001');
      expect(result[0].status).toBeDefined();
    });

    it('should use TypeORM fallback when no JWT provided', async () => {
      repository.find.mockResolvedValue(mockShipments as Shipment[]);

      const result = await service.findAll();

      expect(repository.find).toHaveBeenCalledWith({
        order: {
          estimated_delivery: 'ASC',
          created_at: 'DESC',
        },
      });
      expect(result).toHaveLength(2);
    });

    it('should throw error for invalid JWT', async () => {
      const invalidJWT = 'invalid-jwt-token';

      await expect(service.findAll(invalidJWT)).rejects.toThrow(
        'Invalid or unknown user token'
      );
    });

    it('should handle Supabase errors gracefully', async () => {
      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockRejectedValue(
        new Error('Supabase connection failed')
      );

      await expect(service.findAll(aliceJWT)).rejects.toThrow(
        'Supabase connection failed'
      );
    });

    it('should sort shipments by status priority correctly', async () => {
      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      const mixedShipments: Partial<Shipment>[] = [
        {
          ...mockShipments[0],
          id: '1',
          estimated_delivery: yesterday, // Overdue (Delayed)
          actual_delivery: null,
        },
        {
          ...mockShipments[0],
          id: '2',
          estimated_delivery: nextWeek, // Future (In Transit)
          actual_delivery: null,
        },
        {
          ...mockShipments[0],
          id: '3',
          estimated_delivery: tomorrow, // Tomorrow (On Time)
          actual_delivery: null,
        },
      ];

      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue(mixedShipments as Shipment[]);

      const result = await service.findAll(aliceJWT);

      // Should be sorted: Delayed, On Time, In Transit
      expect(result[0].status).toBe('Delayed');
      expect(result[1].status).toBe('On Time');
      expect(result[2].status).toBe('In Transit');
    });
  });

  describe('markDelivered', () => {
    const markDeliveredDto: MarkDeliveredDto = {
      actual_delivery: '2025-09-04T16:30:00Z',
    };

    it('should mark shipment as delivered for authenticated user', async () => {
      const mockUpdateShipmentForUser = jest.spyOn(
        supabaseClient,
        'updateShipmentForUser'
      );
      mockUpdateShipmentForUser.mockResolvedValue({
        ...mockShipments[0],
        actual_delivery: new Date('2025-09-04T16:30:00Z'),
      } as Shipment);

      const result = await service.markDelivered(
        '1',
        markDeliveredDto,
        aliceJWT
      );

      expect(mockUpdateShipmentForUser).toHaveBeenCalledWith(
        '1',
        '11111111-1111-1111-1111-111111111111',
        { actual_delivery: '2025-09-04T16:30:00.000Z' }
      );
      expect(result.actual_delivery).toBeDefined();
      expect(result.status).toBeDefined();
    });

    it('should use current date when no actual_delivery provided', async () => {
      const mockUpdateShipmentForUser = jest.spyOn(
        supabaseClient,
        'updateShipmentForUser'
      );
      mockUpdateShipmentForUser.mockResolvedValue({
        ...mockShipments[0],
        actual_delivery: new Date(),
      } as Shipment);

      const emptyDto: MarkDeliveredDto = {};
      await service.markDelivered('1', emptyDto, aliceJWT);

      expect(mockUpdateShipmentForUser).toHaveBeenCalledWith(
        '1',
        '11111111-1111-1111-1111-111111111111',
        expect.objectContaining({
          actual_delivery: expect.any(String),
        })
      );
    });

    it('should throw NotFoundException when shipment not found or access denied', async () => {
      const mockUpdateShipmentForUser = jest.spyOn(
        supabaseClient,
        'updateShipmentForUser'
      );
      mockUpdateShipmentForUser.mockRejectedValue(
        new Error('Shipment not found or access denied')
      );

      await expect(
        service.markDelivered('999', markDeliveredDto, aliceJWT)
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw error for invalid JWT in markDelivered', async () => {
      const invalidJWT = 'invalid-jwt-token';

      await expect(
        service.markDelivered('1', markDeliveredDto, invalidJWT)
      ).rejects.toThrow('Invalid or unknown user token');
    });

    it('should use TypeORM fallback when no JWT provided', async () => {
      const shipment = {
        ...mockShipments[0],
        actual_delivery: null,
      } as Shipment;
      repository.findOne
        .mockResolvedValueOnce(shipment) // First call for checking
        .mockResolvedValueOnce({
          // Second call for fetching updated
          ...shipment,
          actual_delivery: new Date('2025-09-04T16:30:00Z'),
        });
      repository.update.mockResolvedValue({ affected: 1 } as any);

      const result = await service.markDelivered('1', markDeliveredDto);

      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(repository.update).toHaveBeenCalled();
      expect(result.actual_delivery).toBeDefined();
    });

    it('should throw error when shipment already delivered (TypeORM)', async () => {
      const deliveredShipment = {
        ...mockShipments[0],
        actual_delivery: new Date('2025-09-02T15:45:00Z'),
      } as Shipment;

      repository.findOne.mockResolvedValue(deliveredShipment);

      await expect(
        service.markDelivered('1', markDeliveredDto)
      ).rejects.toThrow('Shipment is already marked as delivered');
    });

    it('should throw NotFoundException when shipment not found (TypeORM)', async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(
        service.markDelivered('999', markDeliveredDto)
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('calculateShipmentStatus', () => {
    it('should calculate "Delayed" status for overdue undelivered shipments', async () => {
      const overdueShipment: Partial<Shipment> = {
        ...mockShipments[0],
        estimated_delivery: new Date('2024-01-10T15:00:00Z'), // Past date
        actual_delivery: null,
      };

      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([overdueShipment as Shipment]);

      const result = await service.findAll(aliceJWT);

      expect(result[0].status).toBe('Delayed');
      expect(result[0].days_until_delivery).toBeLessThan(0);
    });

    it('should calculate "On Time" status for shipments due soon', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const soonShipment: Partial<Shipment> = {
        ...mockShipments[0],
        estimated_delivery: tomorrow,
        actual_delivery: null,
      };

      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([soonShipment as Shipment]);

      const result = await service.findAll(aliceJWT);

      expect(result[0].status).toBe('On Time');
      expect(result[0].days_until_delivery).toBeLessThanOrEqual(1);
    });

    it('should calculate "In Transit" status for future shipments', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 5);

      const futureShipment: Partial<Shipment> = {
        ...mockShipments[0],
        estimated_delivery: futureDate,
        actual_delivery: null,
      };

      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([futureShipment as Shipment]);

      const result = await service.findAll(aliceJWT);

      expect(result[0].status).toBe('In Transit');
      expect(result[0].days_until_delivery).toBeGreaterThan(1);
    });

    it('should calculate "On Time" status for delivered shipments on time', async () => {
      const deliveredOnTimeShipment: Partial<Shipment> = {
        ...mockShipments[0],
        estimated_delivery: new Date('2025-09-05T15:00:00Z'),
        actual_delivery: new Date('2025-09-05T14:30:00Z'), // 30 minutes early
      };

      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([
        deliveredOnTimeShipment as Shipment,
      ]);

      const result = await service.findAll(aliceJWT);

      expect(result[0].status).toBe('On Time');
    });

    it('should calculate "Delayed" status for delivered shipments delivered late', async () => {
      const deliveredLateShipment: Partial<Shipment> = {
        ...mockShipments[0],
        estimated_delivery: new Date('2025-09-05T15:00:00Z'),
        actual_delivery: new Date('2025-09-05T16:30:00Z'), // 1.5 hours late
      };

      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([
        deliveredLateShipment as Shipment,
      ]);

      const result = await service.findAll(aliceJWT);

      expect(result[0].status).toBe('Delayed');
    });
  });
});

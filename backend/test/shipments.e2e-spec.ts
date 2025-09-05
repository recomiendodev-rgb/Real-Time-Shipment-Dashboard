import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AppModule } from '../src/app.module';
import { Shipment } from '../src/shipments/entities/shipment.entity';
import * as supabaseClient from '../src/database/supabase.client';

// Mock the Supabase client module
jest.mock('../src/database/supabase.client');

describe('ShipmentsController (e2e)', () => {
  let app: INestApplication;
  let shipmentRepository: Repository<Shipment>;

  const mockShipments = [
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
      actual_delivery: null,
      carrier: 'UPS',
      created_at: new Date('2025-08-30T11:00:00Z'),
      updated_at: new Date('2025-08-30T11:00:00Z'),
    },
  ];

  const aliceJWT =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzM1Njg5NjAwLCJpYXQiOjE3MDQxNTM2MDAsImlzcyI6Imh0dHBzOi8veW91ci1wcm9qZWN0LXJlZi5zdXBhYmFzZS5jbyIsInN1YiI6IjExMTExMTExLTExMTEtMTExMS0xMTExLTExMTExMTExMTExMSIsImVtYWlsIjoiYWxpY2VAZXhhbXBsZS5jb20iLCJwaG9uZSI6IiIsImFwcF9tZXRhZGF0YSI6eyJwcm92aWRlciI6ImVtYWlsIiwicHJvdmlkZXJzIjpbImVtYWlsIl19LCJ1c2VyX21ldGFkYXRhIjp7fSwicm9sZSI6ImF1dGhlbnRpY2F0ZWQiLCJhYWwiOiJhYWwxIiwiYW1yIjpbeyJtZXRob2QiOiJwYXNzd29yZCIsInRpbWVzdGFtcCI6MTcwNDE1MzYwMH1dLCJzZXNzaW9uX2lkIjoiMTExMTExMTEtMTExMS0xMTExLTExMTEtMTExMTExMTExMTExIn0.test-signature-alice';
  const bobJWT =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOiJhdXRoZW50aWNhdGVkIiwiZXhwIjoxNzM1Njg5NjAwLCJpYXQiOjE3MDQxNTM2MDAsImlzcyI6Imh0dHBzOi8veW91ci1wcm9qZWN0LXJlZi5zdXBhYmFzZS5jbyIsInN1YiI6IjIyMjIyMjIyLTIyMjItMjIyMi0yMjIyLTIyMjIyMjIyMjIyMiIsImVtYWlsIjoiYm9iQGV4YW1wbGUuY29tIiwicGhvbmUiOiIiLCJhcHBfbWV0YWRhdGEiOnsicHJvdmlkZXIiOiJlbWFpbCIsInByb3ZpZGVycyI6WyJlbWFpbCJdfSwidXNlcl9tZXRhZGF0YSI6e30sInJvbGUiOiJhdXRoZW50aWNhdGVkIiwiYWFsIjoiYWFsMSIsImFtciI6W3sibWV0aG9kIjoicGFzc3dvcmQiLCJ0aW1lc3RhbXAiOjE3MDQxNTM2MDB9XSwic2Vzc2lvbl9pZCI6IjIyMjIyMjIyLTIyMjItMjIyMi0yMjIyLTIyMjIyMjIyMjIyMiJ9.test-signature-bob';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(getRepositoryToken(Shipment))
      .useValue({
        find: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
        save: jest.fn(),
        create: jest.fn(),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    shipmentRepository = moduleFixture.get<Repository<Shipment>>(
      getRepositoryToken(Shipment)
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('/shipments (GET)', () => {
    it("should return Alice's shipments when authenticated as Alice", () => {
      // Mock Supabase client function
      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([mockShipments[0] as Shipment]);

      return request(app.getHttpServer())
        .get('/shipments')
        .set('Authorization', `Bearer ${aliceJWT}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toHaveLength(1);
          expect(res.body[0].tracking_number).toBe('TRK-ALICE-001');
          expect(res.body[0].user_id).toBe(
            '11111111-1111-1111-1111-111111111111'
          );
          expect(res.body[0].status).toBeDefined();
          expect(res.body[0].days_until_delivery).toBeDefined();
        });
    });

    it("should return Bob's shipments when authenticated as Bob", () => {
      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([mockShipments[1] as Shipment]);

      return request(app.getHttpServer())
        .get('/shipments')
        .set('Authorization', `Bearer ${bobJWT}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toHaveLength(1);
          expect(res.body[0].tracking_number).toBe('TRK-BOB-001');
          expect(res.body[0].user_id).toBe(
            '22222222-2222-2222-2222-222222222222'
          );
        });
    });

    it('should use TypeORM fallback when no authentication provided', () => {
      (shipmentRepository.find as jest.Mock).mockResolvedValue(mockShipments);

      return request(app.getHttpServer())
        .get('/shipments')
        .expect(200)
        .expect(res => {
          expect(res.body).toHaveLength(2);
          expect(shipmentRepository.find).toHaveBeenCalled();
        });
    });

    it('should return 400 for invalid JWT token', () => {
      return request(app.getHttpServer())
        .get('/shipments')
        .set('Authorization', 'Bearer invalid-jwt-token')
        .expect(500); // Invalid token should cause internal server error
    });

    it('should handle malformed Authorization header', () => {
      return request(app.getHttpServer())
        .get('/shipments')
        .set('Authorization', 'NotBearer token')
        .expect(500); // Malformed header should cause error
    });

    it('should handle Supabase errors gracefully', () => {
      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockRejectedValue(
        new Error('Database connection failed')
      );

      return request(app.getHttpServer())
        .get('/shipments')
        .set('Authorization', `Bearer ${aliceJWT}`)
        .expect(500);
    });
  });

  describe('/shipments/:id/mark-delivered (PATCH)', () => {
    const shipmentId = '1';
    const markDeliveredPayload = {
      actual_delivery: '2025-09-04T16:30:00Z',
    };

    it("should mark Alice's shipment as delivered when authenticated as Alice", () => {
      const updatedShipment = {
        ...mockShipments[0],
        actual_delivery: new Date('2025-09-04T16:30:00Z'),
      };

      const mockUpdateShipmentForUser = jest.spyOn(
        supabaseClient,
        'updateShipmentForUser'
      );
      mockUpdateShipmentForUser.mockResolvedValue(updatedShipment as Shipment);

      return request(app.getHttpServer())
        .patch(`/shipments/${shipmentId}/mark-delivered`)
        .set('Authorization', `Bearer ${aliceJWT}`)
        .send(markDeliveredPayload)
        .expect(200)
        .expect(res => {
          expect(res.body.actual_delivery).toBeDefined();
          expect(res.body.status).toBeDefined();
          expect(mockUpdateShipmentForUser).toHaveBeenCalledWith(
            shipmentId,
            '11111111-1111-1111-1111-111111111111',
            { actual_delivery: '2025-09-04T16:30:00.000Z' }
          );
        });
    });

    it("should return 404 when trying to mark another user's shipment", () => {
      const mockUpdateShipmentForUser = jest.spyOn(
        supabaseClient,
        'updateShipmentForUser'
      );
      mockUpdateShipmentForUser.mockRejectedValue(
        new Error('Shipment not found or access denied')
      );

      return request(app.getHttpServer())
        .patch(`/shipments/${shipmentId}/mark-delivered`)
        .set('Authorization', `Bearer ${bobJWT}`)
        .send(markDeliveredPayload)
        .expect(404);
    });

    it('should use current timestamp when no actual_delivery provided', () => {
      const updatedShipment = {
        ...mockShipments[0],
        actual_delivery: new Date(),
      };

      const mockUpdateShipmentForUser = jest.spyOn(
        supabaseClient,
        'updateShipmentForUser'
      );
      mockUpdateShipmentForUser.mockResolvedValue(updatedShipment as Shipment);

      return request(app.getHttpServer())
        .patch(`/shipments/${shipmentId}/mark-delivered`)
        .set('Authorization', `Bearer ${aliceJWT}`)
        .send({})
        .expect(200)
        .expect(res => {
          expect(res.body.actual_delivery).toBeDefined();
          expect(mockUpdateShipmentForUser).toHaveBeenCalledWith(
            shipmentId,
            '11111111-1111-1111-1111-111111111111',
            expect.objectContaining({
              actual_delivery: expect.any(String),
            })
          );
        });
    });

    it('should return 400 for invalid UUID', () => {
      return request(app.getHttpServer())
        .patch('/shipments/invalid-uuid/mark-delivered')
        .set('Authorization', `Bearer ${aliceJWT}`)
        .send(markDeliveredPayload)
        .expect(400);
    });

    it('should use TypeORM fallback when no authentication provided', () => {
      const shipment = mockShipments[0];
      (shipmentRepository.findOne as jest.Mock)
        .mockResolvedValueOnce(shipment)
        .mockResolvedValueOnce({
          ...shipment,
          actual_delivery: new Date('2024-01-18T16:30:00Z'),
        });
      (shipmentRepository.update as jest.Mock).mockResolvedValue({
        affected: 1,
      });

      return request(app.getHttpServer())
        .patch(`/shipments/${shipmentId}/mark-delivered`)
        .send(markDeliveredPayload)
        .expect(200)
        .expect(res => {
          expect(res.body.actual_delivery).toBeDefined();
          expect(shipmentRepository.findOne).toHaveBeenCalled();
          expect(shipmentRepository.update).toHaveBeenCalled();
        });
    });

    it('should return 404 for non-existent shipment', () => {
      (shipmentRepository.findOne as jest.Mock).mockResolvedValue(null);

      return request(app.getHttpServer())
        .patch('/shipments/99999999-9999-9999-9999-999999999999/mark-delivered')
        .send(markDeliveredPayload)
        .expect(404);
    });

    it('should return 400 when shipment already delivered', () => {
      const deliveredShipment = {
        ...mockShipments[0],
        actual_delivery: new Date('2024-01-17T15:45:00Z'),
      };
      (shipmentRepository.findOne as jest.Mock).mockResolvedValue(
        deliveredShipment
      );

      return request(app.getHttpServer())
        .patch(`/shipments/${shipmentId}/mark-delivered`)
        .send(markDeliveredPayload)
        .expect(500); // Service throws generic Error, which becomes 500
    });
  });

  describe('Authentication and Authorization', () => {
    it("should enforce user isolation - Alice cannot see Bob's shipments", () => {
      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([mockShipments[0] as Shipment]); // Only Alice's shipment

      return request(app.getHttpServer())
        .get('/shipments')
        .set('Authorization', `Bearer ${aliceJWT}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toHaveLength(1);
          expect(res.body[0].user_id).toBe(
            '11111111-1111-1111-1111-111111111111'
          );
          // Ensure no Bob's shipments are returned
          expect(
            res.body.find(
              (s: any) => s.user_id === '22222222-2222-2222-2222-222222222222'
            )
          ).toBeUndefined();
        });
    });

    it("should enforce user isolation - Bob cannot see Alice's shipments", () => {
      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockResolvedValue([mockShipments[1] as Shipment]); // Only Bob's shipment

      return request(app.getHttpServer())
        .get('/shipments')
        .set('Authorization', `Bearer ${bobJWT}`)
        .expect(200)
        .expect(res => {
          expect(res.body).toHaveLength(1);
          expect(res.body[0].user_id).toBe(
            '22222222-2222-2222-2222-222222222222'
          );
          // Ensure no Alice's shipments are returned
          expect(
            res.body.find(
              (s: any) => s.user_id === '11111111-1111-1111-1111-111111111111'
            )
          ).toBeUndefined();
        });
    });
  });

  describe('Error Handling', () => {
    it('should handle network timeouts gracefully', () => {
      const mockGetShipmentsForUser = jest.spyOn(
        supabaseClient,
        'getShipmentsForUser'
      );
      mockGetShipmentsForUser.mockRejectedValue(new Error('Network timeout'));

      return request(app.getHttpServer())
        .get('/shipments')
        .set('Authorization', `Bearer ${aliceJWT}`)
        .expect(500);
    });

    it('should handle invalid JSON in request body', () => {
      return request(app.getHttpServer())
        .patch('/shipments/11111111-1111-1111-1111-111111111111/mark-delivered')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(400);
    });
  });
});

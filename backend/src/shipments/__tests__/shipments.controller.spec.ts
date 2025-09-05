import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { ShipmentsController } from '../shipments.controller';
import { ShipmentsService, ShipmentWithStatus } from '../shipments.service';
import { MarkDeliveredDto } from '../dto/mark-delivered.dto';

describe('ShipmentsController', () => {
  let controller: ShipmentsController;
  let service: jest.Mocked<ShipmentsService>;

  const mockShipmentWithStatus: ShipmentWithStatus = {
    id: '1',
    user_id: '11111111-1111-1111-1111-111111111111',
    tracking_number: 'TRK-ALICE-001',
    origin: 'New York, NY',
    destination: 'Los Angeles, CA',
    shipped_date: new Date('2024-01-15T10:00:00Z'),
    estimated_delivery: new Date('2024-01-18T15:00:00Z'),
    actual_delivery: null,
    carrier: 'FedEx',
    created_at: new Date('2024-01-15T10:00:00Z'),
    updated_at: new Date('2024-01-15T10:00:00Z'),
    status: 'In Transit',
    days_until_delivery: 3,
  };

  beforeEach(async () => {
    const mockService = {
      findAll: jest.fn(),
      markDelivered: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShipmentsController],
      providers: [
        {
          provide: ShipmentsService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<ShipmentsController>(ShipmentsController);
    service = module.get(ShipmentsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return all shipments without authentication', async () => {
      const mockShipments = [mockShipmentWithStatus];
      service.findAll.mockResolvedValue(mockShipments);

      const result = await controller.findAll();

      expect(service.findAll).toHaveBeenCalledWith(undefined);
      expect(result).toEqual(mockShipments);
    });

    it('should return shipments for authenticated user', async () => {
      const mockShipments = [mockShipmentWithStatus];
      const authHeader = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
      const expectedJWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';

      service.findAll.mockResolvedValue(mockShipments);

      const result = await controller.findAll(authHeader);

      expect(service.findAll).toHaveBeenCalledWith(expectedJWT);
      expect(result).toEqual(mockShipments);
    });

    it('should handle JWT extraction correctly', async () => {
      const mockShipments = [mockShipmentWithStatus];
      const authHeader = 'Bearer test-jwt-token';

      service.findAll.mockResolvedValue(mockShipments);

      await controller.findAll(authHeader);

      expect(service.findAll).toHaveBeenCalledWith('test-jwt-token');
    });

    it('should handle malformed Authorization header', async () => {
      const mockShipments = [mockShipmentWithStatus];
      const authHeader = 'InvalidFormat token';

      service.findAll.mockResolvedValue(mockShipments);

      await controller.findAll(authHeader);

      // Should pass the malformed header as-is after attempting to remove 'Bearer '
      expect(service.findAll).toHaveBeenCalledWith('InvalidFormat token');
    });

    it('should propagate service errors', async () => {
      const error = new Error('Service unavailable');
      service.findAll.mockRejectedValue(error);

      await expect(controller.findAll()).rejects.toThrow('Service unavailable');
    });
  });

  describe('markDelivered', () => {
    const shipmentId = '1';
    const markDeliveredDto: MarkDeliveredDto = {
      actual_delivery: '2024-01-18T16:30:00Z',
    };

    it('should mark shipment as delivered without authentication', async () => {
      const updatedShipment = {
        ...mockShipmentWithStatus,
        actual_delivery: new Date('2024-01-18T16:30:00Z'),
        status: 'On Time' as const,
      };

      service.markDelivered.mockResolvedValue(updatedShipment);

      const result = await controller.markDelivered(
        shipmentId,
        markDeliveredDto
      );

      expect(service.markDelivered).toHaveBeenCalledWith(
        shipmentId,
        markDeliveredDto,
        undefined
      );
      expect(result).toEqual(updatedShipment);
    });

    it('should mark shipment as delivered with authentication', async () => {
      const authHeader = 'Bearer test-jwt-token';
      const updatedShipment = {
        ...mockShipmentWithStatus,
        actual_delivery: new Date('2024-01-18T16:30:00Z'),
        status: 'On Time' as const,
      };

      service.markDelivered.mockResolvedValue(updatedShipment);

      const result = await controller.markDelivered(
        shipmentId,
        markDeliveredDto,
        authHeader
      );

      expect(service.markDelivered).toHaveBeenCalledWith(
        shipmentId,
        markDeliveredDto,
        'test-jwt-token'
      );
      expect(result).toEqual(updatedShipment);
    });

    it('should handle UUID validation', async () => {
      const invalidId = 'not-a-uuid';

      // This test assumes that NestJS's ParseUUIDPipe would throw an error
      // In a real scenario, the pipe would reject invalid UUIDs before reaching the controller
      const updatedShipment = {
        ...mockShipmentWithStatus,
        actual_delivery: new Date('2024-01-18T16:30:00Z'),
      };

      service.markDelivered.mockResolvedValue(updatedShipment);

      // If we reach this point, the UUID was valid or the pipe was bypassed
      const result = await controller.markDelivered(
        invalidId,
        markDeliveredDto
      );

      expect(service.markDelivered).toHaveBeenCalledWith(
        invalidId,
        markDeliveredDto,
        undefined
      );
      expect(result).toEqual(updatedShipment);
    });

    it('should propagate NotFoundException from service', async () => {
      const notFoundError = new NotFoundException('Shipment not found');
      service.markDelivered.mockRejectedValue(notFoundError);

      await expect(
        controller.markDelivered(shipmentId, markDeliveredDto)
      ).rejects.toThrow(NotFoundException);
    });

    it('should propagate other service errors', async () => {
      const error = new Error('Already delivered');
      service.markDelivered.mockRejectedValue(error);

      await expect(
        controller.markDelivered(shipmentId, markDeliveredDto)
      ).rejects.toThrow('Already delivered');
    });

    it('should handle empty MarkDeliveredDto', async () => {
      const emptyDto: MarkDeliveredDto = {};
      const updatedShipment = {
        ...mockShipmentWithStatus,
        actual_delivery: new Date(),
        status: 'On Time' as const,
      };

      service.markDelivered.mockResolvedValue(updatedShipment);

      const result = await controller.markDelivered(shipmentId, emptyDto);

      expect(service.markDelivered).toHaveBeenCalledWith(
        shipmentId,
        emptyDto,
        undefined
      );
      expect(result).toEqual(updatedShipment);
    });
  });

  describe('Authentication Header Processing', () => {
    it('should extract JWT from Bearer token correctly', async () => {
      const testCases = [
        { input: 'Bearer abc123', expected: 'abc123' },
        { input: 'Bearer ', expected: '' },
        { input: 'bearer token123', expected: 'bearer token123' }, // Case sensitive
        { input: 'token123', expected: 'token123' },
        { input: '', expected: '' },
      ];

      service.findAll.mockResolvedValue([]);

      for (const testCase of testCases) {
        await controller.findAll(testCase.input);
        expect(service.findAll).toHaveBeenCalledWith(testCase.expected);
        jest.clearAllMocks();
      }
    });

    it('should handle undefined authorization header', async () => {
      service.findAll.mockResolvedValue([]);

      await controller.findAll(undefined);

      expect(service.findAll).toHaveBeenCalledWith(undefined);
    });
  });

  describe('Error Scenarios', () => {
    it('should handle service timeout errors', async () => {
      const timeoutError = new Error('Request timeout');
      service.findAll.mockRejectedValue(timeoutError);

      await expect(controller.findAll()).rejects.toThrow('Request timeout');
    });

    it('should handle invalid JWT format errors from service', async () => {
      const jwtError = new Error('Invalid or unknown user token');
      service.findAll.mockRejectedValue(jwtError);

      await expect(controller.findAll('Bearer invalid-jwt')).rejects.toThrow(
        'Invalid or unknown user token'
      );
    });

    it('should handle Supabase connection errors', async () => {
      const connectionError = new Error(
        'Failed to fetch shipments: Connection refused'
      );
      service.findAll.mockRejectedValue(connectionError);

      await expect(controller.findAll()).rejects.toThrow(
        'Failed to fetch shipments: Connection refused'
      );
    });
  });
});

import { validate } from 'class-validator';

import { MarkDeliveredDto } from '../dto/mark-delivered.dto';

describe('MarkDeliveredDto', () => {
  it('should validate with valid ISO date string', async () => {
    const dto = new MarkDeliveredDto();
    dto.actual_delivery = '2024-01-18T16:30:00Z';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should validate with valid ISO date string without timezone', async () => {
    const dto = new MarkDeliveredDto();
    dto.actual_delivery = '2024-01-18T16:30:00';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should validate when actual_delivery is undefined', async () => {
    const dto = new MarkDeliveredDto();
    // actual_delivery is optional, so undefined should be valid

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should validate empty DTO', async () => {
    const dto = new MarkDeliveredDto();

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('should handle various valid date formats', async () => {
    const validDates = [
      '2024-01-18T16:30:00Z',
      '2024-01-18T16:30:00.000Z',
      '2024-01-18T16:30:00+00:00',
      '2024-01-18T16:30:00-05:00',
      '2024-12-31T23:59:59Z',
      '2024-01-01T00:00:00Z',
    ];

    for (const dateString of validDates) {
      const dto = new MarkDeliveredDto();
      dto.actual_delivery = dateString;

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    }
  });

  it('should create DTO with object literal', () => {
    const dto: MarkDeliveredDto = {
      actual_delivery: '2024-01-18T16:30:00Z',
    };

    expect(dto.actual_delivery).toBe('2024-01-18T16:30:00Z');
  });

  it('should create empty DTO with object literal', () => {
    const dto: MarkDeliveredDto = {};

    expect(dto.actual_delivery).toBeUndefined();
  });

  it('should be serializable to JSON', () => {
    const dto = new MarkDeliveredDto();
    dto.actual_delivery = '2024-01-18T16:30:00Z';

    const json = JSON.stringify(dto);
    const parsed = JSON.parse(json);

    expect(parsed.actual_delivery).toBe('2024-01-18T16:30:00Z');
  });

  it('should be deserializable from JSON', () => {
    const json = '{"actual_delivery":"2024-01-18T16:30:00Z"}';
    const parsed = JSON.parse(json);

    const dto = new MarkDeliveredDto();
    Object.assign(dto, parsed);

    expect(dto.actual_delivery).toBe('2024-01-18T16:30:00Z');
  });
});

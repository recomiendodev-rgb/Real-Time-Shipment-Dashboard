import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedShipmentData1702000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Insert sample shipment data with various statuses
    await queryRunner.query(`
      INSERT INTO shipments (tracking_number, origin, destination, shipped_date, estimated_delivery, carrier)
      VALUES 
        ('TRK001234567', 'New York, NY', 'Los Angeles, CA', NOW() - INTERVAL '10 days', NOW() - INTERVAL '2 days', 'FedEx'),
        ('TRK002345678', 'Chicago, IL', 'Miami, FL', NOW() - INTERVAL '5 days', NOW() + INTERVAL '1 day', 'UPS'),
        ('TRK003456789', 'Seattle, WA', 'Boston, MA', NOW() - INTERVAL '3 days', NOW() + INTERVAL '4 days', 'DHL'),
        ('TRK006789012', 'Portland, OR', 'Atlanta, GA', NOW() - INTERVAL '2 days', NOW() + INTERVAL '6 days', 'UPS'),
        ('TRK007890123', 'Las Vegas, NV', 'New Orleans, LA', NOW() - INTERVAL '15 days', NOW() - INTERVAL '4 days', 'DHL'),
        ('TRK008901234', 'Minneapolis, MN', 'Nashville, TN', NOW() - INTERVAL '4 days', NOW(), 'USPS'),
        ('TRK009012345', 'Los Angeles, CA', 'Vancouver, BC', NOW() - INTERVAL '1 day', NOW() + INTERVAL '3 days', 'FedEx');
    `);

    // Insert delivered shipments
    await queryRunner.query(`
      INSERT INTO shipments (tracking_number, origin, destination, shipped_date, estimated_delivery, actual_delivery, carrier)
      VALUES 
        ('TRK004567890', 'San Francisco, CA', 'Denver, CO', NOW() - INTERVAL '8 days', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', 'USPS'),
        ('TRK005678901', 'Houston, TX', 'Phoenix, AZ', NOW() - INTERVAL '12 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '3 days', 'FedEx'),
        ('TRK010123456', 'Philadelphia, PA', 'Washington, DC', NOW() - INTERVAL '6 days', NOW() - INTERVAL '2 days', NOW() - INTERVAL '3 days', 'UPS');
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM shipments`);
  }
}

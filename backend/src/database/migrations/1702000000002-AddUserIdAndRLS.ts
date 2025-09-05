import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserIdAndRLS1702000000002 implements MigrationInterface {
  name = 'AddUserIdAndRLS1702000000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add user_id column to shipments table
    await queryRunner.query(`
      ALTER TABLE "shipments" 
      ADD COLUMN "user_id" uuid NOT NULL DEFAULT gen_random_uuid()
    `);

    // Enable Row Level Security on shipments table
    await queryRunner.query(`
      ALTER TABLE "shipments" ENABLE ROW LEVEL SECURITY
    `);

    // Create policy to allow users to see only their own shipments
    await queryRunner.query(`
      CREATE POLICY "Users can view their own shipments" ON "shipments"
      FOR SELECT USING (auth.uid() = user_id)
    `);

    // Create policy to allow users to update only their own shipments
    await queryRunner.query(`
      CREATE POLICY "Users can update their own shipments" ON "shipments"
      FOR UPDATE USING (auth.uid() = user_id)
    `);

    // Create policy to allow users to insert shipments with their own user_id
    await queryRunner.query(`
      CREATE POLICY "Users can insert their own shipments" ON "shipments"
      FOR INSERT WITH CHECK (auth.uid() = user_id)
    `);

    // Create policy to allow users to delete their own shipments
    await queryRunner.query(`
      CREATE POLICY "Users can delete their own shipments" ON "shipments"
      FOR DELETE USING (auth.uid() = user_id)
    `);

    // Update existing shipments with sample user IDs for testing
    // User 1: Alice
    const aliceUserId = '11111111-1111-1111-1111-111111111111';
    // User 2: Bob
    const bobUserId = '22222222-2222-2222-2222-222222222222';

    // Add more seed data for Alice
    await queryRunner.query(`
      INSERT INTO "shipments" ("user_id", "tracking_number", "origin", "destination", "shipped_date", "estimated_delivery", "carrier") VALUES
      ('${aliceUserId}', 'TRK-ALICE-001', 'New York, NY', 'Los Angeles, CA', NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days' + INTERVAL '5 hours', 'FedEx'),
      ('${aliceUserId}', 'TRK-ALICE-002', 'Chicago, IL', 'Miami, FL', NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day', 'UPS'),
      ('${aliceUserId}', 'TRK-ALICE-003', 'Seattle, WA', 'Boston, MA', NOW() - INTERVAL '1 day', NOW() - INTERVAL '2 days', 'DHL'),
      ('${aliceUserId}', 'TRK-ALICE-004', 'San Francisco, CA', 'Austin, TX', NOW() - INTERVAL '5 days', NOW() - INTERVAL '1 day', 'FedEx'),
      ('${aliceUserId}', 'TRK-ALICE-005', 'Denver, CO', 'Atlanta, GA', NOW() - INTERVAL '3 days', NOW(), 'UPS'),
      ('${aliceUserId}', 'TRK-ALICE-006', 'Portland, OR', 'Philadelphia, PA', NOW() - INTERVAL '2 days', NOW() + INTERVAL '1 day', 'USPS'),
      ('${aliceUserId}', 'TRK-ALICE-007', 'Las Vegas, NV', 'Phoenix, AZ', NOW() - INTERVAL '1 day', NOW() + INTERVAL '2 days', 'FedEx'),
      ('${aliceUserId}', 'TRK-ALICE-008', 'Detroit, MI', 'Cleveland, OH', NOW(), NOW() + INTERVAL '4 days', 'UPS')
    `);

    // Add more seed data for Bob
    await queryRunner.query(`
      INSERT INTO "shipments" ("user_id", "tracking_number", "origin", "destination", "shipped_date", "estimated_delivery", "carrier") VALUES
      ('${bobUserId}', 'TRK-BOB-001', 'Houston, TX', 'Dallas, TX', NOW() - INTERVAL '5 days', NOW() - INTERVAL '2 days', 'FedEx'),
      ('${bobUserId}', 'TRK-BOB-002', 'Minneapolis, MN', 'Milwaukee, WI', NOW() - INTERVAL '3 days', NOW(), 'UPS'),
      ('${bobUserId}', 'TRK-BOB-003', 'Sacramento, CA', 'San Diego, CA', NOW() - INTERVAL '2 days', NOW() + INTERVAL '1 day', 'USPS'),
      ('${bobUserId}', 'TRK-BOB-004', 'Tampa, FL', 'Orlando, FL', NOW() - INTERVAL '1 day', NOW() - INTERVAL '2 days', 'FedEx'),
      ('${bobUserId}', 'TRK-BOB-005', 'Nashville, TN', 'Memphis, TN', NOW(), NOW() + INTERVAL '1 days', 'UPS'),
      ('${bobUserId}', 'TRK-BOB-006', 'Kansas City, MO', 'St. Louis, MO', NOW() + INTERVAL '1 day', NOW() + INTERVAL '4 days', 'DHL'),
      ('${bobUserId}', 'TRK-BOB-007', 'Richmond, VA', 'Norfolk, VA', NOW() + INTERVAL '2 days', NOW() + INTERVAL '5 days', 'USPS'),
      ('${bobUserId}', 'TRK-BOB-008', 'Salt Lake City, UT', 'Boise, ID', NOW() + INTERVAL '3 days', NOW() + INTERVAL '6 days', 'FedEx')
    `);

    // Mark some shipments as delivered for testing
    await queryRunner.query(`
      UPDATE "shipments" 
      SET "actual_delivery" = NOW() - INTERVAL '2 days' + INTERVAL '4 hours 30 minutes' 
      WHERE "tracking_number" IN ('TRK-ALICE-001', 'TRK-ALICE-004')
    `);

    await queryRunner.query(`
      UPDATE "shipments" 
      SET "actual_delivery" = NOW() - INTERVAL '3 days' + INTERVAL '15 hours 45 minutes' 
      WHERE "tracking_number" IN ('TRK-BOB-001', 'TRK-BOB-002')
    `);

    await queryRunner.query(`
      UPDATE "shipments" 
      SET "actual_delivery" = NOW() - INTERVAL '1 day' + INTERVAL '16 hours 30 minutes' 
      WHERE "tracking_number" IN ('TRK-ALICE-002', 'TRK-BOB-003')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop RLS policies
    await queryRunner.query(`
      DROP POLICY IF EXISTS "Users can view their own shipments" ON "shipments"
    `);
    await queryRunner.query(`
      DROP POLICY IF EXISTS "Users can update their own shipments" ON "shipments"
    `);
    await queryRunner.query(`
      DROP POLICY IF EXISTS "Users can insert their own shipments" ON "shipments"
    `);
    await queryRunner.query(`
      DROP POLICY IF EXISTS "Users can delete their own shipments" ON "shipments"
    `);

    // Disable Row Level Security
    await queryRunner.query(`
      ALTER TABLE "shipments" DISABLE ROW LEVEL SECURITY
    `);

    // Drop user_id column
    await queryRunner.query(`
      ALTER TABLE "shipments" DROP COLUMN "user_id"
    `);
  }
}

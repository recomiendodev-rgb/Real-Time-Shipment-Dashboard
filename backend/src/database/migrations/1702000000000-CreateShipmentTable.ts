import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateShipmentTable1702000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'shipments',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'gen_random_uuid()',
          },
          {
            name: 'tracking_number',
            type: 'varchar',
            length: '50',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'origin',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'destination',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'shipped_date',
            type: 'timestamptz',
            isNullable: false,
          },
          {
            name: 'estimated_delivery',
            type: 'timestamptz',
            isNullable: false,
          },
          {
            name: 'actual_delivery',
            type: 'timestamptz',
            isNullable: true,
          },
          {
            name: 'carrier',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'now()',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'timestamptz',
            default: 'now()',
            isNullable: false,
          },
        ],
      }),
      true
    );

    // Create indexes for better performance
    await queryRunner.query(`
      CREATE INDEX "idx_shipments_tracking_number" ON "shipments" ("tracking_number");
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_shipments_created_at" ON "shipments" ("created_at");
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_shipments_estimated_delivery" ON "shipments" ("estimated_delivery");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('shipments');
  }
}

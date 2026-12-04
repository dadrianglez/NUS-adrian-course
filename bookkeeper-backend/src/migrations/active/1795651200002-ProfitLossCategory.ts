import { MigrationInterface, QueryRunner } from "typeorm";

export class ProfitLossCategory1795651200002 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE accounts ADD COLUMN reporting_category text
      CHECK (reporting_category IN ('revenue', 'cogs', 'operating', 'depreciation', 'financial', 'tax', 'balance_sheet'))`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("ALTER TABLE accounts DROP COLUMN reporting_category");
  }
}

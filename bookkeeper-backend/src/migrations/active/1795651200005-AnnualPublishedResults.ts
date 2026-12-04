import { MigrationInterface, QueryRunner } from "typeorm";

export class AnnualPublishedResults1795651200005 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE published_results_demo
      ALTER COLUMN current_half DROP NOT NULL, ALTER COLUMN prior_half DROP NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM published_results_demo WHERE example = 'sia-annual-accounts';
      ALTER TABLE published_results_demo ALTER COLUMN current_half SET NOT NULL, ALTER COLUMN prior_half SET NOT NULL`);
  }
}

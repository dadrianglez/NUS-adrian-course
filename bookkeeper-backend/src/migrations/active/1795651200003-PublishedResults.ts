import { MigrationInterface, QueryRunner } from "typeorm";

export class PublishedResults1795651200003 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE published_results_demo (
      example text NOT NULL, line_no smallint NOT NULL, label text NOT NULL,
      current_year numeric(12,1) NOT NULL, prior_year numeric(12,1) NOT NULL,
      current_half numeric(12,1) NOT NULL, prior_half numeric(12,1) NOT NULL,
      unit text NOT NULL CHECK (unit IN ('SGD million', '%')),
      PRIMARY KEY (example, line_no)
    )`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP TABLE published_results_demo");
  }
}

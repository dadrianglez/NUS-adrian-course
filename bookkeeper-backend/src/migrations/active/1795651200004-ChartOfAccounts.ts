import { MigrationInterface, QueryRunner } from "typeorm";

export class ChartOfAccounts1795651200004 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE UNIQUE INDEX chart_of_accounts_company_code_key ON accounts (company_id, lower(btrim(code)))
        WHERE fiscal_year IS NULL AND is_subaccount = false;
      CREATE VIEW chart_of_accounts AS
        SELECT * FROM accounts WHERE fiscal_year IS NULL AND is_subaccount = false;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP VIEW chart_of_accounts; DROP INDEX chart_of_accounts_company_code_key;");
  }
}

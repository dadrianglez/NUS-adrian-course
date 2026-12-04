import { MigrationInterface, QueryRunner } from "typeorm";

export class AccountMapping1795651200006 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE account_mapping (
        company_id integer NOT NULL,
        account_id integer NOT NULL,
        category text NOT NULL
          CHECK (category IN ('revenue', 'cogs', 'operating', 'depreciation', 'financial', 'tax', 'balance_sheet')),
        PRIMARY KEY (company_id, account_id),
        FOREIGN KEY (company_id, account_id) REFERENCES accounts (company_id, id) ON DELETE CASCADE
      );
      COMMENT ON TABLE account_mapping IS 'Clasificación de cada cuenta dentro del P&L';
      COMMENT ON COLUMN account_mapping.category IS 'Línea del P&L a la que pertenece la cuenta';

      INSERT INTO account_mapping (company_id, account_id, category)
      SELECT company_id, id, reporting_category
      FROM accounts
      WHERE company_id IS NOT NULL AND reporting_category IS NOT NULL;

      CREATE FUNCTION sync_account_mapping() RETURNS trigger
      LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.reporting_category IS NULL OR NEW.company_id IS NULL THEN
          DELETE FROM account_mapping WHERE account_id = NEW.id;
        ELSE
          DELETE FROM account_mapping WHERE account_id = NEW.id AND company_id <> NEW.company_id;
          INSERT INTO account_mapping (company_id, account_id, category)
          VALUES (NEW.company_id, NEW.id, NEW.reporting_category)
          ON CONFLICT (company_id, account_id) DO UPDATE SET category = EXCLUDED.category;
        END IF;
        RETURN NEW;
      END;
      $$;

      CREATE TRIGGER accounts_sync_mapping
      AFTER INSERT OR UPDATE OF reporting_category, company_id ON accounts
      FOR EACH ROW EXECUTE FUNCTION sync_account_mapping();
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TRIGGER accounts_sync_mapping ON accounts;
      DROP FUNCTION sync_account_mapping();
      DROP TABLE account_mapping;
    `);
  }
}

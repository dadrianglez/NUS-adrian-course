import { MigrationInterface, QueryRunner } from "typeorm";

const categories = `'revenue', 'cogs', 'operating', 'depreciation', 'financial', 'tax',
  'cash', 'current_asset', 'current_liability', 'noncurrent_asset', 'debt', 'equity', 'balance_sheet'`;

const previous = `'revenue', 'cogs', 'operating', 'depreciation', 'financial', 'tax', 'balance_sheet'`;

async function replaceCheck(queryRunner: QueryRunner, table: string, column: string, allowed: string) {
  await queryRunner.query(`
    DO $$
    DECLARE constraint_name text;
    BEGIN
      SELECT con.conname INTO constraint_name
      FROM pg_constraint con
      JOIN pg_class rel ON rel.oid = con.conrelid
      JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
      JOIN pg_attribute att ON att.attrelid = rel.oid AND att.attnum = ANY (con.conkey)
      WHERE nsp.nspname = 'public' AND rel.relname = '${table}' AND att.attname = '${column}' AND con.contype = 'c';
      IF constraint_name IS NOT NULL THEN
        EXECUTE format('ALTER TABLE ${table} DROP CONSTRAINT %I', constraint_name);
      END IF;
    END $$;
    ALTER TABLE ${table} ADD CONSTRAINT ${table}_${column}_check
      CHECK (${column} IN (${allowed}));
  `);
}

export class StatementCategories1795651200008 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await replaceCheck(queryRunner, "accounts", "reporting_category", categories);
    await replaceCheck(queryRunner, "account_mapping", "category", categories);
    await queryRunner.query(`
      UPDATE accounts AS account
      SET reporting_category = mapping.category
      FROM companies company,
        (VALUES
          ('1000', 'cash'), ('1100', 'cash'),
          ('1200', 'current_asset'), ('1210', 'current_asset'), ('1250', 'current_asset'), ('1300', 'current_asset'),
          ('1400', 'noncurrent_asset'), ('1410', 'noncurrent_asset'), ('1500', 'noncurrent_asset'), ('1600', 'noncurrent_asset'),
          ('2100', 'debt'), ('2200', 'debt'),
          ('2210', 'current_liability'), ('2220', 'current_liability'), ('2230', 'current_liability'),
          ('2300', 'current_liability'), ('2310', 'current_liability'), ('2400', 'current_liability'), ('2450', 'current_liability')
        ) AS mapping(code, category)
      WHERE account.company_id = company.id AND company.code = 'SIA-EXAMPLE'
        AND account.fiscal_year IS NULL AND account.code = mapping.code
        AND account.reporting_category = 'balance_sheet';
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE accounts SET reporting_category = 'balance_sheet'
        WHERE reporting_category IN ('cash', 'current_asset', 'current_liability', 'noncurrent_asset', 'debt', 'equity');
      UPDATE account_mapping SET category = 'balance_sheet'
        WHERE category IN ('cash', 'current_asset', 'current_liability', 'noncurrent_asset', 'debt', 'equity');
    `);
    await replaceCheck(queryRunner, "accounts", "reporting_category", previous);
    await replaceCheck(queryRunner, "account_mapping", "category", previous);
  }
}

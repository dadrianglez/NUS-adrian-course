import { MigrationInterface, QueryRunner } from "typeorm";

export class FinancialPeriods1795651200001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE general_ledger ADD CONSTRAINT financial_ledger_company_key UNIQUE ("companyId", id);
      ALTER TABLE accounts ADD CONSTRAINT financial_account_company_key UNIQUE (company_id, id);

      CREATE TABLE financial_periods (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        company_id integer NOT NULL,
        ledger_id integer NOT NULL,
        month smallint NOT NULL CHECK (month BETWEEN 1 AND 12),
        closed_at timestamptz,
        closed_by integer REFERENCES users (id),
        CHECK ((closed_at IS NULL) = (closed_by IS NULL)),
        UNIQUE (company_id, id),
        UNIQUE (company_id, ledger_id, month),
        FOREIGN KEY (company_id, ledger_id) REFERENCES general_ledger ("companyId", id)
      );

      CREATE TABLE trial_balance_entries (
        company_id integer NOT NULL,
        period_id integer NOT NULL,
        account_id integer NOT NULL,
        debit numeric(18, 2) NOT NULL CHECK (debit >= 0 AND debit <> 'NaN'::numeric),
        credit numeric(18, 2) NOT NULL CHECK (credit >= 0 AND credit <> 'NaN'::numeric),
        notes text NOT NULL DEFAULT '',
        PRIMARY KEY (company_id, period_id, account_id),
        FOREIGN KEY (company_id, period_id) REFERENCES financial_periods (company_id, id),
        FOREIGN KEY (company_id, account_id) REFERENCES accounts (company_id, id)
      );
      CREATE INDEX trial_balance_entries_account_idx ON trial_balance_entries (company_id, account_id);

      CREATE TABLE financial_audit_logs (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        company_id integer NOT NULL REFERENCES companies (id),
        actor_id integer NOT NULL REFERENCES users (id),
        action text NOT NULL,
        entity_id integer NOT NULL,
        previous_value jsonb,
        new_value jsonb,
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX financial_audit_company_time_idx ON financial_audit_logs (company_id, created_at DESC);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE financial_audit_logs;
      DROP TABLE trial_balance_entries;
      DROP TABLE financial_periods;
      ALTER TABLE accounts DROP CONSTRAINT financial_account_company_key;
      ALTER TABLE general_ledger DROP CONSTRAINT financial_ledger_company_key;
    `);
  }
}

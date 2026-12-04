import { MigrationInterface, QueryRunner } from "typeorm";

export class PublishedCashFlow1795651200007 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Singapore Airlines Group audited FY2025/26 statements, printed pages 23–24.
    await queryRunner.query(`INSERT INTO published_results_demo
      (example, line_no, label, current_year, prior_year, unit) VALUES
      ('sia-cash-flow', 1, 'Profit before taxation', 1617.5, 2964.8, 'SGD million'),
      ('sia-cash-flow', 2, 'Operating cash flow before working capital changes', 5211.0, 4370.9, 'SGD million'),
      ('sia-cash-flow', 3, 'Cash generated from operations', 5113.8, 4719.0, 'SGD million'),
      ('sia-cash-flow', 4, 'Income taxes paid', -10.8, -11.3, 'SGD million'),
      ('sia-cash-flow', 5, 'Net cash from operating activities', 5103.0, 4707.7, 'SGD million'),
      ('sia-cash-flow', 6, 'Net cash used in investing activities', -2423.8, -3301.7, 'SGD million'),
      ('sia-cash-flow', 7, 'Net cash used in financing activities', -2879.3, -4326.5, 'SGD million'),
      ('sia-cash-flow', 8, 'Net cash outflow', -200.1, -2920.5, 'SGD million'),
      ('sia-cash-flow', 9, 'Cash and cash equivalents at beginning of year', 8257.1, 11256.0, 'SGD million'),
      ('sia-cash-flow', 10, 'Effect of exchange rate changes', -125.8, -78.4, 'SGD million'),
      ('sia-cash-flow', 11, 'Cash and cash equivalents at end of year', 7931.2, 8257.1, 'SGD million')`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DELETE FROM published_results_demo WHERE example = $1", ["sia-cash-flow"]);
  }
}

import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity("account_mapping")
export default class AccountMapping {
  @PrimaryColumn({ name: "company_id" })
  public companyId: number;

  @PrimaryColumn({ name: "account_id" })
  public accountId: number;

  @Column({ type: "text" })
  public category: string;
}

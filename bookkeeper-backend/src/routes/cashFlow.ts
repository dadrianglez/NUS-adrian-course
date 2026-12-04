import { Application } from "express";
import requireAssignedCompany from "../middleware/selectedCompany";
import authenticate from "../middleware/validators/auth";
import Companies from "../models/Companies";
import Users from "../models/Users";
import { getRepository } from "../services/db";
import { cashFlowStatement, loadCategoryNets } from "../services/statements";

export default function registerCashFlow(app: Application) {
  app.get("/api/cash-flow", authenticate([]), requireAssignedCompany, async (req, res, next) => {
    try {
      const company = (req.user as Users).lastCompanySelected.id;
      const db = await getRepository(Companies);
      return res.json(cashFlowStatement(await loadCategoryNets(db, company, true)));
    } catch (error) {
      next(error);
    }
  });
}

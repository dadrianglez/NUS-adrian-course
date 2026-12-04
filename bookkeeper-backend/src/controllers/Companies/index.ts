import { validate } from "class-validator";
import { Request, Response } from "express";

import changeCase from "change-case";
import Companies from "../../models/Companies";
import Users from "../../models/Users";
import dataMapper from "../../services/dataMapper";
import { getRepository } from "../../services/db";
import { readSort } from "../../services/sort";

export default class CompaniesController {
  public static async list(req: Request, res: Response) {
    const { query } = req.query;
    const sort = readSort(req, res);
    if (!sort) {
      return;
    }
    const repository = await getRepository(Companies);
    const authUser = req.user as Users;

    const companiesQuery = repository
      .createQueryBuilder("companies")
      .leftJoinAndSelect("companies.physicalAddress", "physicalAddress")
      .where(
        `companies.is_deleted = :isDeleted ${query ? "AND (name ~* :query OR description ~* :query OR code ~* :query)" : ""}`,
        { isDeleted: false, query }
      );
    if (authUser.isAdmin()) {
      companiesQuery.innerJoinAndSelect(
        "companies.organization", "organization", "organization.id = :organization",
        { organization: authUser.getOrganizationId() }
      );
    } else {
      companiesQuery.leftJoinAndSelect("companies.organization", "organization");
    }
    companiesQuery.orderBy(`companies.${changeCase.snakeCase(sort.key)}`, sort.direction);
    const companies = await companiesQuery.getMany();

    res.json(companies);
  }

  public static async get(req: Request, res: Response) {
    const { id } = req.params;
    const authUser = req.user as Users;

    const repository = await getRepository(Companies);
    const companyQuery = repository
      .createQueryBuilder("companies")
      .leftJoinAndSelect("companies.physicalAddress", "physicalAddress")
      .leftJoinAndSelect("companies.mailingAddress", "mailingAddress")
      .where("companies.id = :id", {id});
    if (authUser.isAdmin()) {
      companyQuery.innerJoin(
        "companies.organization", "org", "org.id = :org", { org: authUser.getOrganizationId() }
      );
    }

    const company = await companyQuery.getOne();
    if (!company) {
      return res.status(404).json({
        errors: {
          message: "No Company found",
        },
      });
    }

    res.json(company);
  }

  public static async update(req: Request, res: Response) {
    const { id } = req.params;
    const data = req.body;
    const authUser = req.user as Users;

    const repository = await getRepository(Companies);

    let company;
    if (id) {
      const companyQuery = repository
        .createQueryBuilder("companies")
        .leftJoinAndSelect("companies.physicalAddress", "physicalAddress")
        .leftJoinAndSelect("companies.mailingAddress", "mailingAddress")
        .where("companies.id = :id", {id});
      if (authUser.isAdmin()) {
        companyQuery.innerJoin(
          "companies.organization", "org", "org.id = :org", { org: authUser.getOrganizationId() }
        );
      }
      company = await companyQuery.getOne();
      if (!company) {
        return res.status(404).json({
          errors: {
            message: "Cannot find company",
          },
        });
      }

      company.set(data);
    } else {
      const organization = authUser.isAdmin() ? authUser.getOrganizationId() : 1;
      if (!organization) {
        return res.status(404).json({
          errors: {
            message: "User should be assigned to any organization",
          },
        });
      }
      company = new Companies({});
      await company.set({...data, organization});
    }

    const errors = await validate(company, { skipMissingProperties: true });
    if (errors.length > 0) {
      res.status(400).json({
        modelErrors: errors
      });
    } else {
      try {
        const result = await repository.save(company);
        res.json({id: result.id});
      } catch (e) {
        res.status(400).json({errors: e});
      }
    }
  }

  public static async updateStatus(req: Request, res: Response) {
    const { id } = req.params;
    const { status } = req.body;
    const authUser = req.user as Users;

    const repository = await getRepository(Companies);
    const resultQuery = repository
      .createQueryBuilder()
      .from(Companies, "companies")
      .update(Companies)
      .set({ status })
      .where("id = :id", { id });
    if (authUser.isAdmin()) {
      resultQuery.andWhere("organization = :orgId", {orgId: authUser.getOrganizationId()});
    }

    const result = await resultQuery
      .returning(["id"])
      .execute();

    if (result.raw.length) {
      res.status(204).json();
    } else {
      res.status(404).json({
        errors: {
          message: "No Company found",
        },
      });
    }
  }

  public static async delete(req: Request, res: Response) {
    const { id } = req.params;
    const authUser = req.user as Users;

    const repository = await getRepository(Companies);
    const resultQuery = repository
      .createQueryBuilder()
      .from(Companies, "companies")
      .update(Companies)
      .set({ isDeleted: true })
      .where("id = :id", { id});
    if (authUser.isAdmin()) {
      resultQuery.andWhere("organization = :orgId", {orgId: authUser.getOrganizationId()});
    }
    const result = await resultQuery
      .returning(["id"])
      .execute();

    if (result.raw.length) {
      res.status(204).json();
    } else {
      res.status(404).json({
        errors: {
          message: "No Company found",
        },
      });
    }
  }

  public static async checkCodeAvailable(req: Request, res: Response) {
    const { value, id } = req.query;
    if (typeof value !== "string" || !value) {
      return res.status(400).json({errors: {message: "Provide a value to check"}});
    }

    const repository = await getRepository(Companies);
    const query = repository
      .createQueryBuilder("companies")
      .where(
        "lower(code) = :name AND is_deleted = :isDeleted",
        { name: value.toLowerCase(), isDeleted: false },
      );
    if (id) {
      query.andWhere("id <> :id", {id});
    }
    const company = await query.getOne();

    if (company) {
      res.status(400).json({
        errors: {
          message: "Company is already used",
        },
      });
    } else {
      res.status(200).json();
    }
  }
}

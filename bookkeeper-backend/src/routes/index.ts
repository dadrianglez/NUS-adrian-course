import * as express from "express";
import accounts from "./accounts";
import admin from "./admin";
import authentication from "./authentication";
import users from "./users";
import profitLoss from "./profitLoss";
import trialBalance from "./trialBalance";
import cashFlow from "./cashFlow";

export const register = ( app: express.Application ) => {
  app.get( "/", ( req: any, res ) => {
    res.send("Hello world. Main Page");
  } );

  // add routes here
  accounts( app );
  profitLoss( app );
  trialBalance( app );
  cashFlow( app );
  admin( app );
  authentication( app );
  users( app );
};

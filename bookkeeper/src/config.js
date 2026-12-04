export const APP_NAME = 'Accounting Lah!';

export default {
  development: {
    API_HOST_URL: process.env.REACT_APP_API_ENDPOINT,
  },
  production: {
    API_HOST_URL: "https://bookkeeper-backend.herokuapp.com/api",
  },
}

export const ADMIN_ROUTES = {
  login: '/login',
  logout: '/logout',
  usersList: '/admin/users',
  usersCreate: '/admin/users/new',
  usersEdit: '/admin/users/:id',
};

export const PUBLIC_ROUTES = {
  profitLoss: '/reports/profit-loss',
  trialBalance: '/trial-balance',
  cashFlow: '/cash-flow',
  ratios: '/ratios',
  generalLedgerAccountsList: '/gl/accounts/list',
  generalLedgerAccountsCreate: '/gl/accounts/new',
  generalLedgerAccountsEdit: '/gl/accounts/:id',
  profile: '/profile',
};

export const APP_ROUTES = {
  profile: '/app/profile',
  dashboard: '/app/dashboard',
};

export const BASE_USER_ROLES = {
  superUser: 'SUPER_USER',
  admin: 'ADMINISTRATOR',
};

export const ACCOUNT_RESTRICTIONS = [
  { name: 'No Restriction', value: null, id: null },
  { name: 'Use with NON-JOB Transactions only', value: 'njt', id: 'njt' },
  { name: 'Use only for JOB EXPENSE Transactions', value: 'jet', id: 'jet' },
  { name: 'Use only for JOB INCOME Transactions', value: 'jit', id: 'jit' },
  { name: 'Use only for EQUIPMENT Transactions', value: 'et', id: 'et' },
  { name: 'Use only for SERVICE/BLNG Transactions', value: 'sbt', id: 'sbt' },
];

export const ACCOUNT_RESTRICTIONS_JOB_EXPENSE = [
  { name: 'Use only for Subcontract', value: 'jes', id: 'jes' },
  { name: 'Use only for Equipment', value: 'jee', id: 'jee' },
  { name: 'Use only for Labor', value: 'jel', id: 'jel' },
  { name: 'Use only for Materials', value: 'jem', id: 'jem' },
  { name: 'Use only for Labor Burden', value: 'jelb', id: 'jelb' },
  { name: 'Use only for Job Overhead', value: 'jejo', id: 'jejo' },
  { name: 'Use with any Cost Type', value: null, id: null },
];

export const ACCOUNT_RESTRICTIONS_JOB_INCOME = [
  { name: 'Use only for Progress Billing', value: 'jipb', id: 'jipb' },
  { name: 'Use only for Lump Sum Billing', value: 'jils', id: 'jils' },
  { name: 'Use only for Unit Price Billing', value: 'jiup', id: 'jiup' },
  { name: 'Use only for Cost Plus Billing', value: 'jicp', id: 'jicp' },
  { name: 'Use with any Income Type', value: null, id: null },
];

export const ACCOUNT_TYPES = [
  { name: 'Asset', value: 'a', id: 'a' },
  { name: 'Liability', value: 'l', id: 'l' },
  { name: 'Income', value: 'i', id: 'i' },
  { name: 'Expense', value: 'e', id: 'e' },
];

export const ACCOUNT_STATUSES = [
  { name: 'Active', value: 1, id: 1 },
  { name: 'Inactive', value: 0, id: 0 },
];

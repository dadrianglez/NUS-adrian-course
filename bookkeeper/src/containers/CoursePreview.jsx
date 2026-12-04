import React from 'react';
import { Link, Redirect, Route, Switch } from 'react-router-dom';
import Dashboard from '../components/public/Dashboard';
import ProfitLoss from './public/ProfitLoss';
import CashFlow from './public/CashFlow';
import Ratios from './public/Ratios';
import TrialBalance from './public/TrialBalance';
import { APP_ROUTES, PUBLIC_ROUTES } from '../config';

const screens = [
  ['Dashboard', APP_ROUTES.dashboard, Dashboard],
  ['P&L', PUBLIC_ROUTES.profitLoss, ProfitLoss],
  ['Cash flow', PUBLIC_ROUTES.cashFlow, CashFlow],
  ['Ratios', PUBLIC_ROUTES.ratios, Ratios],
  ['Trial balance', PUBLIC_ROUTES.trialBalance, TrialBalance],
];

export default function CoursePreview() {
  return <main style={{ width: '100%', overflow: 'auto', padding: 'clamp(16px, 4vw, 56px)' }}>
    <nav aria-label="Course demo" style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginBottom: 32 }}>
      <strong>Accounting Lah! · Course demo</strong>
      {screens.map(([name, path]) => <Link key={path} to={path}>{name}</Link>)}
    </nav>
    <Switch>
      {screens.map(([, path, component]) => <Route exact key={path} path={path} component={component} />)}
      <Redirect to={APP_ROUTES.dashboard} />
    </Switch>
  </main>;
}

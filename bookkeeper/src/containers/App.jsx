import React from 'react';
import * as T from 'prop-types';
import { HashRouter, Switch, Route, Redirect } from 'react-router-dom';
import { MuiThemeProvider, withStyles } from '@material-ui/core';

import CoursePreview from './CoursePreview';
import ProtectedRoute from './ProtectedRoute';
import ProtectedArea from './ProtectedArea';
import Notification from './Notification';
import Login from './Login';
import Logout from './Logout';
import SetPassword from './Password/setPassword';
import ResetPassword from './Password/resetPassword';
import Layout from './public/Layout';
import UsersList from './admin/Users/list';
import UserForm from './admin/Users/form';
import Dashboard from '../components/public/Dashboard';
import CompanyProfile from './public/CompanyProfile';
import AccountsList from './public/GeneralLedger/Accounts/accountsList';
import AccountsForm from './public/GeneralLedger/Accounts/accountsForm';
import TrialBalance from './public/TrialBalance';
import ProfitLoss from './public/ProfitLoss';
import CashFlow from './public/CashFlow';
import Ratios from './public/Ratios';
import { theme } from '../Themes/primary';
import { ADMIN_ROUTES, APP_ROUTES, BASE_USER_ROLES, PUBLIC_ROUTES } from '../config';

const styles = theme => ({
  root: {
    flexGrow: 1,
    height: '100vh',
    overflow: 'auto',
    display: 'flex',
    fontFamily: theme.typography.fontFamily,
  },
});

const page = component => () => <ProtectedRoute component={component} />;

function App({ classes }) {
  return (
    <HashRouter>
      <MuiThemeProvider theme={theme}>
        <div className={classes.root}>
          {import.meta.env.MODE === 'pages' ? <CoursePreview /> : <Switch>
            <Route exact path="/login" component={Login} />
            <Route exact path="/logout" component={Logout} />
            <Route exact path="/password/set" component={SetPassword} />
            <Route exact path="/password/forgot" component={ResetPassword} />
            <Route
              path="/admin"
              render={() => (
                <Layout>
                  <ProtectedArea roles={[BASE_USER_ROLES.superUser, BASE_USER_ROLES.admin]} withRedirect="/">
                    <Switch>
                      <Route exact path={ADMIN_ROUTES.usersList} render={page(UsersList)} />
                      <Route exact path={ADMIN_ROUTES.usersCreate} render={page(UserForm)} />
                      <Route exact path={ADMIN_ROUTES.usersEdit} render={page(UserForm)} />
                      <Redirect to={ADMIN_ROUTES.usersList} />
                    </Switch>
                  </ProtectedArea>
                </Layout>
              )}
            />
            <Route
              render={() => (
                <Layout>
                  <Switch>
                    <Route exact path={APP_ROUTES.dashboard} render={page(Dashboard)} />
                    <Route exact path={APP_ROUTES.profile} render={page(CompanyProfile)} />
                    <Route exact path={PUBLIC_ROUTES.generalLedgerAccountsList} render={page(AccountsList)} />
                    <Route exact path={PUBLIC_ROUTES.generalLedgerAccountsCreate} render={page(AccountsForm)} />
                    <Route exact path={PUBLIC_ROUTES.generalLedgerAccountsEdit} render={page(AccountsForm)} />
                    <Route exact path={PUBLIC_ROUTES.trialBalance} render={page(TrialBalance)} />
                    <Route exact path={PUBLIC_ROUTES.profitLoss} render={page(ProfitLoss)} />
                    <Route exact path={PUBLIC_ROUTES.cashFlow} render={page(CashFlow)} />
                    <Route exact path={PUBLIC_ROUTES.ratios} render={page(Ratios)} />
                    <Redirect exact from={PUBLIC_ROUTES.profile} to={APP_ROUTES.profile} />
                    <Redirect to={APP_ROUTES.dashboard} />
                  </Switch>
                </Layout>
              )}
            />
          </Switch>}
        </div>
        <Notification />
      </MuiThemeProvider>
    </HashRouter>
  );
}

App.propTypes = {
  classes: T.object.isRequired,
};

export default withStyles(styles)(App);

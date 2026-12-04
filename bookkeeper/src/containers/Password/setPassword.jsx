import React, { Component } from 'react';
import { connect } from 'react-redux';
import * as T from 'prop-types';
import { withRouter } from 'react-router-dom';
import { createStructuredSelector } from 'reselect';
import { withStyles } from '@material-ui/core/styles';
import get from 'lodash/get';

import Typography from '../../components/common/Typography';
import SetPassword from '../../components/Password/setPassword';
import { Link as RouterLink } from 'react-router-dom';
import AuthShell from '../../components/common/AuthShell';
import { authFormStyles } from '../../components/common/AuthShell/formStyles';
import { APP_NAME } from '../../config';

const InvalidLink = withStyles(authFormStyles)(({ classes }) => (
  <AuthShell>
    <img className={`app-wordmark ${classes.logo}`} src="/images/accounting-lah-logo.png" alt={APP_NAME} />
    <h1 className={classes.title}>This link isn't valid</h1>
    <p className={classes.subtitle}>The password link is missing its token or has expired. Request a new one and use the latest email.</p>
    <RouterLink to="/password/forgot" className={classes.back}>Request a new link →</RouterLink>
  </AuthShell>
));
import { setPassword, logout } from '../../redux/auth';
import { selectIsAuthenticated, selectError, selectLoading } from '../../selectors/auth';

const styles = () => ({
  layoutContainer: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    height: '100vh',
  },
  error: {
    marginTop: 100,
  },
});

class SetPasswordContainer extends Component {
  static propTypes = {
    classes: T.object.isRequired,
    isAuthenticated: T.bool.isRequired,
  };

  state = {
    token: '',
  };

  componentDidMount() {
    const matches = this.props.location.search.match(/token=([^&]*)/);
    const token = get(matches, '1');
    this.setState({
      token,
    });

    if (token) {
      this.props.logout();
    }
  }

  handleSubmit = (password, repeatPassword) => {
    return this.props.setPassword(password, repeatPassword, this.state.token);
  };

  render() {
    const { classes, error, loading } = this.props;
    const { token } = this.state;

    return (
      <div className={classes.layoutContainer}>
        {token &&
          <SetPassword onSubmit={this.handleSubmit} error={error} loading={loading}/>
        }
        {!token && <InvalidLink />}
      </div>
    );
  }
}

const mapStateToProps = createStructuredSelector({
  isAuthenticated: selectIsAuthenticated,
  error: selectError,
  loading: selectLoading,
});

const mapDispatchToProps = {
  setPassword,
  logout,
};

export default withRouter(
  withStyles(styles)(
    connect(
      mapStateToProps,
      mapDispatchToProps,
    )(SetPasswordContainer),
  ),
);

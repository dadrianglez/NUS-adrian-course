import React, { Component } from 'react';
import * as T from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import { withStyles } from '@material-ui/core/styles';

import AuthShell from '../common/AuthShell';
import Input from '../common/Input';
import Button from '../common/Button';
import { APP_NAME } from '../../config';
import { tokens } from '../../Themes/primary';

const styles = () => ({
  logo: {
    width: 168,
    height: 44,
    marginLeft: -2,
    marginBottom: 40,
  },
  title: {
    margin: 0,
    fontSize: '1.875rem',
    lineHeight: 1.15,
    fontWeight: 600,
    letterSpacing: '-0.035em',
    color: tokens.text,
  },
  subtitle: {
    margin: '8px 0 32px',
    fontSize: '0.9375rem',
    color: tokens.muted,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
    '& > div': { width: '100%' },
  },
  passwordWrapper: {
    position: 'relative',
    '& > div': { width: '100%' },
  },
  forgotLink: {
    position: 'absolute',
    top: 21,
    right: 0,
    fontSize: 13,
    fontWeight: 500,
    color: tokens.muted,
    '&:hover': { color: tokens.text },
  },
  error: {
    margin: 0,
    padding: '10px 14px',
    borderRadius: 10,
    backgroundColor: tokens.negativeTint,
    color: '#8F1D12',
    fontSize: '0.8125rem',
    fontWeight: 500,
  },
  loginButton: {
    width: '100%',
    marginTop: 8,
    height: 46,
    fontSize: '0.9375rem',
  },
});

class Login extends Component {
  static propTypes = {
    classes: T.object.isRequired,
    onSubmit: T.func.isRequired,
    error: T.any,
  };

  constructor(props) {
    super(props);
    this.usernameInput = React.createRef();
    this.passwordInput = React.createRef();
  }

  handleSubmit = event => {
    event.preventDefault();
    this.props.onSubmit(this.usernameInput.current.value, this.passwordInput.current.value);
  };

  render() {
    const { classes, error } = this.props;
    const message = error ? (typeof error === 'string' ? error : 'Those credentials did not match. Try again.') : '';

    return (
      <AuthShell>
        <img className={`app-wordmark ${classes.logo}`} src="/images/accounting-lah-logo.png" alt={APP_NAME} />
        <h1 className={classes.title}>Welcome back</h1>
        <p className={classes.subtitle}>Sign in to Accounting Lah.</p>
        <form onSubmit={this.handleSubmit} className={classes.form} noValidate={false}>
          <Input
            label="Username"
            inputRef={this.usernameInput}
            placeholder="Enter your username"
            autoComplete="username"
            fullWidth
            required
          />
          <div className={classes.passwordWrapper}>
            <Input
              label="Password"
              type="password"
              inputRef={this.passwordInput}
              placeholder="Enter your password here"
              autoComplete="current-password"
              fullWidth
              required
              error={!!error}
            />
            <RouterLink to="/password/forgot" className={classes.forgotLink}>Forgot password?</RouterLink>
          </div>
          {message && <p className={classes.error} role="alert">{message}</p>}
          <Button type="submit" color="primary" size="large" className={classes.loginButton}>
            Login
          </Button>
        </form>
      </AuthShell>
    );
  }
}

export default withStyles(styles)(Login);

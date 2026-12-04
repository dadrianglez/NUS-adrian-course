import React, { Component } from 'react';
import * as T from 'prop-types';
import { Link as RouterLink, withRouter } from 'react-router-dom';
import AuthShell from '../common/AuthShell';
import { authFormStyles } from '../common/AuthShell/formStyles';
import { withStyles } from '@material-ui/core/styles';
import FormControl from '@material-ui/core/FormControl';

import Card from '../common/Card';
import Input from '../common/Input';
import Typography from '../common/Typography';
import Button from '../common/Button';
import { APP_NAME } from '../../config';
import {ADMIN_ROUTES} from '../../config';

const styles = () => ({
  root: {
    backgroundColor: 'rgba(182, 193, 203, 0.13)',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: 460,
    width: '100%',
    padding: '62px 30px',
  },
  form: {
    maxWidth: 400,
    width: '100%',
    '& > div': {
      width: '100%',
    },
  },
  label: {
    marginBottom: 10,
  },
  submitButton: {
    marginTop: 48,
    width: 'fit-content',
    padding: '0px 20px',
  },
});

class SetPassword extends Component {
  static propTypes = {
    classes: T.object.isRequired,
    onSubmit: T.func.isRequired,
    error: T.any,
  };

  state = {
    error: null,
    isReset: false,
  };

  constructor(props) {
    super(props);
    this.usernameInput = React.createRef();
  }

  componentDidUpdate(prevProps, prevState) {
    if (this.props.error !== prevProps.error) {
      this.setState({
        error: this.props.error,
      });
    }
  }

  handleSubmit = async event => {
    event.preventDefault();

    const username = this.usernameInput.current.value;
    if (!username) {
      this.setState({error: 'Username cannot be empty'});
      return;
    } else {
      this.setState({error: null});
    }

    try {
      this.setState({loading: true});
      await this.props.onSubmit(username);
      this.setState({ isReset: true });
    } catch (e) {}
    this.setState({loading: false});
  };

  render() {
    const { classes } = this.props;
    const { error, isReset, loading } = this.state;

    return (
      <AuthShell>
        <img className={`app-wordmark ${classes.logo}`} src="/images/accounting-lah-logo.png" alt={APP_NAME} />
        {!isReset ? <>
          <h1 className={classes.title}>Reset your password</h1>
          <p className={classes.subtitle}>Enter your username and we'll email you a link to choose a new password.</p>
          <form onSubmit={this.handleSubmit} className={classes.form}>
            <Input
              label="Username"
              inputRef={this.usernameInput}
              placeholder="Enter username"
              autoComplete="username"
              fullWidth
              required
              forceErrorDisplay
              error={error}
            />
            <Button type="submit" color="primary" size="large" className={classes.submit} disabled={loading}>
              Reset Password
            </Button>
          </form>
        </> : <>
          <h1 className={classes.title}>Check your email</h1>
          <p className={classes.subtitle}>Instructions were sent to your email</p>
        </>}
        <RouterLink to="/login" className={classes.back}>← Back to sign in</RouterLink>
      </AuthShell>
    );
  }
}

export default withRouter(withStyles(authFormStyles)(SetPassword));

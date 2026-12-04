import React from 'react';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { withStyles } from '@material-ui/core/styles';
import get from 'lodash/get';

import { ADMIN_ROUTES, APP_ROUTES } from '../../../config';
import { selectUser } from '../../../selectors/auth';
import { capitalize } from '../../../services/string';
import { tokens } from '../../../Themes/primary';

const styles = () => ({
  root: {
    listStyle: 'none',
    width: 248,
    padding: 6,
    outline: 'none',
  },
  identity: {
    padding: '10px 10px 12px',
  },
  name: { fontSize: '0.9375rem', fontWeight: 600, color: tokens.text, letterSpacing: '-0.01em' },
  meta: { fontSize: '0.8125rem', color: tokens.subtle, marginTop: 2 },
  divider: { height: 1, backgroundColor: tokens.line, margin: '4px -6px 6px' },
  link: {
    display: 'flex',
    alignItems: 'center',
    height: 36,
    padding: '0 10px',
    borderRadius: 8,
    fontSize: '0.875rem',
    color: tokens.text,
    transition: 'background-color .15s ease',
    '&:hover, &:focus-visible': { backgroundColor: tokens.canvas, outline: 'none' },
  },
  signOut: { color: tokens.muted },
});

function Menu({ classes, user, onClose }) {
  const fullName = `${get(user, 'firstName', '')} ${get(user, 'lastName', '')}`.trim() || get(user, 'username', '');
  const role = get(user, 'roles[0]');
  return (
    <li className={classes.root}>
      <div className={classes.identity}>
        <div className={classes.name}>{fullName}</div>
        {(role || user?.email) && (
          <div className={classes.meta}>{role ? capitalize(role.replace('_', ' ')) : user.email}</div>
        )}
      </div>
      <div className={classes.divider} />
      <Link to={APP_ROUTES.profile} onClick={onClose} className={classes.link}>Company Profile</Link>
      <Link to={ADMIN_ROUTES.logout} onClick={onClose} className={`${classes.link} ${classes.signOut}`}>Sign Out</Link>
    </li>
  );
}

export default connect(state => ({ user: selectUser(state) }))(withStyles(styles)(Menu));

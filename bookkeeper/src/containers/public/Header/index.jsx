import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { createStructuredSelector } from 'reselect';
import { withStyles } from '@material-ui/core/styles';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import get from 'lodash/get';

import { selectUser } from '../../../selectors/auth';
import DropdownMenu from '../../../components/common/DropdownMenu';
import MobileMenu from '../../../components/common/MobileMenu';
import { tokens } from '../../../Themes/primary';
import SidebarMenu from '../SidebarMenu';

const SECTIONS = [
  [/^\/app\/dashboard/, 'Overview', 'Dashboard'],
  [/^\/reports\/profit-loss/, 'Reporting', 'P&L'],
  [/^\/app\/profile/, 'Company', 'Company Profile'],
  [/^\/gl\/accounts/, 'Ledger', 'Chart of Accounts'],
  [/^\/gl\/subaccounts/, 'Ledger', 'Subaccounts'],
  [/^\/gl/, 'Ledger', 'General Ledger'],
  [/^\/trial-balance/, 'Ledger', 'Trial Balance'],
  [/^\/cash-flow/, 'Reporting', 'Cash Flow'],
  [/^\/ratios/, 'Reporting', 'Ratios'],
  [/^\/ar/, 'Receivables', 'Accounts Receivable'],
  [/^\/admin\/users/, 'Admin', 'Users'],
  [/^\/admin\/organizations/, 'Admin', 'Organizations'],
  [/^\/admin\/companies/, 'Admin', 'Companies'],
  [/^\/admin\/roles/, 'Admin', 'Roles'],
  [/^\/admin\/super-users/, 'Admin', 'Super Users'],
  [/^\/template/, 'Library', 'Components'],
];

export const describeRoute = pathname => {
  const match = SECTIONS.find(([pattern]) => pattern.test(pathname));
  return match ? { section: match[1], title: match[2] } : { section: 'Workspace', title: '' };
};

const styles = theme => ({
  root: {
    position: 'sticky',
    top: 0,
    zIndex: theme.zIndex.appBar,
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    height: 64,
    padding: '0 32px 0 48px',
    backgroundColor: 'rgba(244, 245, 250, 0.78)',
    backdropFilter: 'saturate(180%) blur(16px)',
    WebkitBackdropFilter: 'saturate(180%) blur(16px)',
    borderBottom: '1px solid transparent',
    '@media print': { display: 'none' },
    [theme.breakpoints.down('sm')]: { padding: '0 12px 0 8px' },
  },
  crumbs: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    minWidth: 0,
    fontSize: '0.875rem',
    whiteSpace: 'nowrap',
  },
  crumbSection: { color: tokens.subtle },
  crumbSep: { color: tokens.lineStrong },
  crumbTitle: { color: tokens.text, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' },
  spacer: { flex: 1 },
  user: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 10,
    height: 40,
    padding: '0 10px 0 4px',
    border: `1px solid ${tokens.line}`,
    borderRadius: 999,
    background: tokens.surface,
    boxShadow: '0 1px 2px rgba(17, 24, 64, 0.04)',
    cursor: 'pointer',
    font: 'inherit',
    color: tokens.text,
    transition: 'background-color .2s ease',
    '&:hover': { borderColor: tokens.accentTint },
    '&:focus-visible': { outline: 'none', boxShadow: `0 0 0 4px ${tokens.focus}` },
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    display: 'grid',
    placeItems: 'center',
    background: `linear-gradient(135deg, ${tokens.violet}, ${tokens.accent})`,
    color: '#fff',
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.02em',
  },
  userName: {
    fontSize: '0.875rem',
    fontWeight: 500,
    [theme.breakpoints.down('xs')]: { display: 'none' },
  },
  chevron: { fontSize: 18, color: tokens.subtle },
});

export const initials = user => {
  const value = `${get(user, 'firstName[0]', '')}${get(user, 'lastName[0]', '')}`;
  return (value || get(user, 'username[0]', '?')).toUpperCase();
};

class Header extends React.Component {
  state = { isMenuOpen: false };

  ref = React.createRef();

  toggleMenu = () => {
    this.setState(state => ({ isMenuOpen: !state.isMenuOpen }));
  };

  render() {
    const { classes, user, location } = this.props;
    const { isMenuOpen } = this.state;

    if (window.location.href.includes('error') || window.location.href.includes('loginPage')) {
      return null;
    }

    const { section, title } = describeRoute(location.pathname);
    const fullName = `${get(user, 'firstName', '')} ${get(user, 'lastName', '')}`.trim() || get(user, 'username', '');

    return (
      <header className={classes.root}>
        <MobileMenu />
        <nav aria-label="Breadcrumb" className={classes.crumbs}>
          <span className={classes.crumbSection}>{section}</span>
          {title && <span className={classes.crumbSep} aria-hidden="true">/</span>}
          {title && <span className={classes.crumbTitle} aria-current="page">{title}</span>}
        </nav>
        <div className={classes.spacer} />
        <button
          type="button"
          ref={this.ref}
          onClick={this.toggleMenu}
          className={classes.user}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          aria-label="Account menu"
        >
          <span className={classes.avatar} aria-hidden="true">{initials(user)}</span>
          <span className={classes.userName}>{fullName}</span>
          <ExpandMoreIcon className={classes.chevron} />
        </button>
        <DropdownMenu anchorRef={this.ref.current} open={isMenuOpen} onClose={this.toggleMenu}>
          <SidebarMenu onClose={this.toggleMenu} />
        </DropdownMenu>
      </header>
    );
  }
}

const mapStateToProps = createStructuredSelector({
  user: selectUser,
});

export default withRouter(connect(mapStateToProps)(withStyles(styles)(Header)));

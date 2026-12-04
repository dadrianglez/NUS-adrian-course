import React, { useState, useEffect } from "react";
import { Drawer, Tooltip } from "@material-ui/core";
import { useTheme, withStyles } from "@material-ui/styles";
import { Link, withRouter } from "react-router-dom";
import classNames from "classnames";
import BusinessOutlined from "@material-ui/icons/BusinessOutlined";
import AccountTreeOutlined from "@material-ui/icons/AccountTreeOutlined";
import AccountBalanceOutlined from "@material-ui/icons/AccountBalanceOutlined";
import SwapVertOutlined from "@material-ui/icons/SwapVertOutlined";
import ReceiptOutlined from "@material-ui/icons/ReceiptOutlined";
import DashboardOutlined from "@material-ui/icons/DashboardOutlined";
import DonutSmallOutlined from "@material-ui/icons/DonutSmallOutlined";
import PeopleOutline from "@material-ui/icons/PeopleOutline";
import FirstPage from "@material-ui/icons/FirstPage";
import LastPage from "@material-ui/icons/LastPage";

import { ADMIN_ROUTES, APP_NAME, PUBLIC_ROUTES, APP_ROUTES } from '../../../config';
import ProtectedArea from '../../../containers/ProtectedArea';
import { tokens } from '../../../Themes/primary';
import { useLayoutState, useLayoutDispatch, toggleSidebar } from "./LayoutContext";

const drawerWidth = 248;
const collapsedWidth = 72;

const NAV = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', link: APP_ROUTES.dashboard, icon: DashboardOutlined },
      { id: 'company-profile', label: 'Company Profile', link: APP_ROUTES.profile, icon: BusinessOutlined },
    ],
  },
  {
    title: 'Ledger',
    items: [
      { id: 'accounts', label: 'Chart of Accounts', link: PUBLIC_ROUTES.generalLedgerAccountsList, icon: AccountTreeOutlined },
      { id: 'trial-balance', label: 'Trial Balance', link: PUBLIC_ROUTES.trialBalance, icon: AccountBalanceOutlined },
    ],
  },
  {
    title: 'Reporting',
    items: [
      { id: 'profit-loss', label: 'P&L', link: PUBLIC_ROUTES.profitLoss, icon: ReceiptOutlined },
      { id: 'cash-flow', label: 'Cash Flow', link: PUBLIC_ROUTES.cashFlow, icon: SwapVertOutlined },
      { id: 'ratios', label: 'Ratios', link: PUBLIC_ROUTES.ratios, icon: DonutSmallOutlined },
    ],
  },
  {
    title: 'Admin',
    roles: ['SUPER_USER', 'ADMINISTRATOR'],
    items: [
      { id: 'users', label: 'Users', link: ADMIN_ROUTES.usersList, icon: PeopleOutline },
    ],
  },
];

const styles = theme => ({
  drawer: {
    flexShrink: 0,
    whiteSpace: 'nowrap',
    '@media print': { display: 'none' },
  },
  paper: {
    border: 0,
    borderRight: `1px solid ${tokens.line}`,
    borderRadius: 0,
    backgroundImage: `linear-gradient(180deg, ${tokens.surface} 0%, #FAFBFE 100%)`,
    boxShadow: 'none',
    backgroundColor: tokens.surface,
    overflowX: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  open: {
    width: drawerWidth,
    transition: theme.transitions.create('width', {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
  },
  closed: {
    width: collapsedWidth,
    transition: theme.transitions.create('width', {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.leavingScreen,
    }),
  },
  brand: {
    height: 64,
    flex: 'none',
    display: 'flex',
    alignItems: 'center',
    padding: '0 22px',
  },
  brandLink: { display: 'block', outline: 'none' },
  mark: {
    display: 'block',
    width: 26,
    height: 40,
    overflow: 'hidden',
    '& img': { height: 40, width: 'auto', marginLeft: -4, maxWidth: 'none' },
  },
  nav: {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
    padding: '12px 12px 24px',
  },
  group: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
    '& + &': { marginTop: 18 },
  },
  groupTitle: {
    height: 28,
    display: 'flex',
    alignItems: 'center',
    padding: '0 14px',
    fontSize: '0.6875rem',
    fontWeight: 600,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: tokens.subtle,
    transition: 'opacity .2s ease',
  },
  groupTitleHidden: { opacity: 0 },
  item: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    height: 42,
    margin: '2px 0',
    padding: '0 14px',
    borderRadius: 14,
    fontSize: '0.875rem',
    fontWeight: 500,
    color: tokens.muted,
    transition: 'background-color .15s ease, color .15s ease',
    '&:hover': { backgroundColor: tokens.sunken, color: tokens.text },
    '&:focus-visible': { outline: 'none', boxShadow: `0 0 0 3px ${tokens.focus}` },
    '& svg': { fontSize: 20, flex: 'none', color: tokens.subtle, transition: 'color .15s ease' },
    '&:hover svg': { color: tokens.text },
  },
  itemActive: {
    backgroundColor: tokens.accentSoft,
    color: tokens.accentStrong,
    fontWeight: 600,
    '& svg': { color: tokens.accent },
    '&:hover': { backgroundColor: tokens.accentSoft, color: tokens.accentStrong },
    '&:hover svg': { color: tokens.accent },
  },
  label: { transition: 'opacity .2s ease', overflow: 'hidden', textOverflow: 'ellipsis' },
  labelHidden: { opacity: 0 },
  footer: {
    flex: 'none',
    padding: 12,
    [theme.breakpoints.down('sm')]: { display: 'none' },
  },
  collapse: {
    width: '100%',
    border: 0,
    background: 'transparent',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
});

function NavItem({ classes, item, active, expanded, onNavigate }) {
  const Icon = item.icon;
  const link = (
    <Link
      to={item.link}
      onClick={onNavigate}
      className={classNames(classes.item, { [classes.itemActive]: active })}
      aria-current={active ? 'page' : undefined}
    >
      <Icon aria-hidden="true" />
      <span className={classNames(classes.label, { [classes.labelHidden]: !expanded })}>{item.label}</span>
    </Link>
  );
  return (
    <li>
      {expanded ? link : <Tooltip title={item.label} placement="right">{link}</Tooltip>}
    </li>
  );
}

function Sidebar({ location, classes }) {
  const theme = useTheme();
  const { isSidebarOpened } = useLayoutState();
  const layoutDispatch = useLayoutDispatch();
  const [isPermanent, setPermanent] = useState(true);

  useEffect(() => {
    function handleWindowWidthChange() {
      const isSmallScreen = window.innerWidth < theme.breakpoints.values.md;
      if (isSmallScreen && isPermanent) setPermanent(false);
      else if (!isSmallScreen && !isPermanent) setPermanent(true);
    }
    window.addEventListener("resize", handleWindowWidthChange);
    handleWindowWidthChange();
    return () => window.removeEventListener("resize", handleWindowWidthChange);
  });

  if (window.location.href.includes('error') || window.location.href.includes('loginPage')) {
    return null;
  }

  // On small screens the drawer is temporary and the context flag is inverted.
  const open = isPermanent ? isSidebarOpened : !isSidebarOpened;
  const expanded = isPermanent ? isSidebarOpened : true;
  const closeTemporary = () => { if (!isPermanent && open) toggleSidebar(layoutDispatch); };
  const isActive = link => location.pathname === link || location.pathname.startsWith(link);

  return (
    <Drawer
      variant={isPermanent ? "permanent" : "temporary"}
      className={classNames(classes.drawer, expanded ? classes.open : classes.closed)}
      classes={{ paper: classNames(classes.paper, expanded ? classes.open : classes.closed) }}
      open={open}
      onClose={closeTemporary}
    >
      <div className={classes.brand}>
        <Link to={APP_ROUTES.dashboard} className={classes.brandLink} onClick={closeTemporary}>
          {expanded ? (
            <img className="app-wordmark" src="/images/accounting-lah-logo.png" alt={APP_NAME} />
          ) : (
            <span className={classes.mark}>
              <img src="/images/accounting-lah-logo.png" alt={APP_NAME} />
            </span>
          )}
        </Link>
      </div>
      <nav className={classes.nav} aria-label="Main">
        {NAV.map(group => {
          const list = (
            <ul className={classes.group} key={group.title}>
              <li className={classNames(classes.groupTitle, { [classes.groupTitleHidden]: !expanded })} aria-hidden={!expanded}>
                {group.title}
              </li>
              {group.items.map(item => (
                <NavItem
                  key={item.id}
                  classes={classes}
                  item={item}
                  active={isActive(item.link)}
                  expanded={expanded}
                  onNavigate={closeTemporary}
                />
              ))}
            </ul>
          );
          return group.roles
            ? <ProtectedArea key={group.title} roles={group.roles}>{list}</ProtectedArea>
            : list;
        })}
      </nav>
      {isPermanent && (
        <div className={classes.footer}>
          <button
            type="button"
            className={classNames(classes.item, classes.collapse)}
            onClick={() => toggleSidebar(layoutDispatch)}
            aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {expanded ? <FirstPage aria-hidden="true" /> : <LastPage aria-hidden="true" />}
            <span className={classNames(classes.label, { [classes.labelHidden]: !expanded })}>Collapse</span>
          </button>
        </div>
      )}
    </Drawer>
  );
}

export default withStyles(styles)(withRouter(Sidebar));

import React from 'react';
import { withStyles } from '@material-ui/core/styles';

import { tokens } from '../../../Themes/primary';

const FEATURES = [
  ['Monthly P&L', 'Built straight from your trial balance.'],
  ['Exact reconciliation', 'Decimal-precise differences, never rounded away.'],
  ['One ledger per company', 'A scoped chart of accounts for every entity.'],
];

const BARS = [38, 52, 44, 61, 57, 70, 66, 82, 76, 91, 88, 100];

const styles = theme => ({
  root: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)',
    width: '100%',
    minHeight: '100vh',
    backgroundColor: tokens.surface,
    [theme.breakpoints.down('sm')]: { gridTemplateColumns: '1fr' },
  },
  brand: {
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '44px 56px',
    margin: 12,
    borderRadius: 28,
    color: '#fff',
    backgroundColor: tokens.ink,
    backgroundImage: tokens.hero,
    [theme.breakpoints.down('sm')]: { display: 'none' },
    '&::before': {
      content: '""',
      position: 'absolute',
      inset: 0,
      backgroundImage: 'linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)',
      backgroundSize: '56px 56px',
      maskImage: 'radial-gradient(ellipse at 70% 30%, #000 0%, transparent 75%)',
      WebkitMaskImage: 'radial-gradient(ellipse at 70% 30%, #000 0%, transparent 75%)',
      pointerEvents: 'none',
    },
  },
  brandTop: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontSize: '0.9375rem',
    fontWeight: 600,
    letterSpacing: '-0.01em',
  },
  bang: { color: tokens.signal },
  pill: {
    marginLeft: 'auto',
    color: 'rgba(255,255,255,.55)',
    fontSize: '0.8125rem',
    fontWeight: 400,
  },
  hero: { position: 'relative', maxWidth: 520 },
  headline: {
    margin: 0,
    fontSize: 'clamp(2.25rem, 3.6vw, 3.25rem)',
    lineHeight: 1.04,
    fontWeight: 500,
    letterSpacing: '-0.045em',
  },
  headlineMuted: { color: 'rgba(255,255,255,.5)' },
  chart: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: 6,
    height: 96,
    marginTop: 40,
    paddingBottom: 1,
    borderBottom: '1px solid rgba(255,255,255,.14)',
  },
  bar: {
    flex: 1,
    borderRadius: '4px 4px 0 0',
    background: 'linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,.12))',
    transformOrigin: 'bottom',
    animation: '$rise .9s cubic-bezier(.2,.7,.2,1) both',
    '&:last-child': { background: `linear-gradient(180deg, ${tokens.signal}, rgba(217,32,15,.35))` },
  },
  '@keyframes rise': {
    from: { transform: 'scaleY(0.2)', opacity: 0 },
    to: { transform: 'scaleY(1)', opacity: 1 },
  },
  features: {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 24,
    margin: 0,
    padding: 0,
    listStyle: 'none',
    '& strong': { display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: 4 },
    '& span': { fontSize: '0.8125rem', lineHeight: 1.45, color: 'rgba(255,255,255,.6)' },
  },
  panel: {
    display: 'flex',
    flexDirection: 'column',
    padding: '44px 56px 32px',
    [theme.breakpoints.down('xs')]: { padding: '32px 24px' },
  },
  form: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 380,
    margin: '0 auto',
  },
});

function AuthShell({ classes, children }) {
  return (
    <div className={classes.root}>
      <aside className={classes.brand} aria-hidden="true">
        <div className={classes.brandTop}>
          <span>Accounting Lah<span className={classes.bang}>!</span></span>
          <span className={classes.pill}>Financial reporting for SMEs</span>
        </div>
        <div className={classes.hero}>
          <p className={classes.headline}>
            Close the month.<br />
            <span className={classes.headlineMuted}>Open the numbers.</span>
          </p>
          <div className={classes.chart}>
            {BARS.map((height, index) => (
              <span key={index} className={classes.bar} style={{ height: `${height}%`, animationDelay: `${index * 45}ms` }} />
            ))}
          </div>
        </div>
        <ul className={classes.features}>
          {FEATURES.map(([title, body]) => (
            <li key={title}><strong>{title}</strong><span>{body}</span></li>
          ))}
        </ul>
      </aside>
      <div className={classes.panel}>
        <div className={classes.form}>{children}</div>
      </div>
    </div>
  );
}

export default withStyles(styles)(AuthShell);

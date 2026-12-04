import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { tokens } from '../../../Themes/primary';

const useStyles = makeStyles(theme => ({
  root: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 20,
    marginBottom: 28,
  },
  text: { minWidth: 0, flex: '1 1 360px' },
  eyebrow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px 0',
    margin: '0 0 8px !important',
    fontSize: '0.8125rem !important',
    color: `${tokens.subtle} !important`,
    '& > span + span::before': { content: '"·"', margin: '0 8px', color: tokens.lineStrong },
  },
  title: { margin: '0 !important' },
  description: { margin: '8px 0 0 !important', maxWidth: 620 },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
    [theme.breakpoints.down('xs')]: { width: '100%' },
  },
}));

/** Consistent page heading: eyebrow facts, title, optional description and actions. */
export default function PageHeader({ id, eyebrow = [], title, description, actions }) {
  const classes = useStyles();
  const facts = eyebrow.filter(Boolean);
  return (
    <div className={classes.root}>
      <div className={classes.text}>
        {facts.length > 0 && (
          <p className={classes.eyebrow}>{facts.map((fact, index) => <span key={index}>{fact}</span>)}</p>
        )}
        <h2 id={id} className={classes.title}>{title}</h2>
        {description && <p className={classes.description}>{description}</p>}
      </div>
      {actions && <div className={classes.actions}>{actions}</div>}
    </div>
  );
}

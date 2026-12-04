import React from 'react';
import { withStyles } from '@material-ui/core/styles';

const styles = theme => ({
  root: {
    color: theme.palette.text.primary,
    textDecoration: 'none',
    fontSize: '0.8125rem',
    fontWeight: 500,
    '&:hover': { textDecoration: 'underline', textUnderlineOffset: 3 },
  }
});

const Link = ({ value, data, callbacks, classes, ...props }) => (
  <a href="#"
     className={classes.root}
     onClick={e => { e.preventDefault(); callbacks.onClick && callbacks.onClick(data, e) }}
     {...props}
  >{value}</a>
);

export default withStyles(styles)(Link);

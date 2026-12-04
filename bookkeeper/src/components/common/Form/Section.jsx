import React from 'react';
import * as T from 'prop-types';
import classNames from 'classnames';
import { withStyles } from '@material-ui/core/styles';

import Card from '../Card';
import Typography from '../Typography';

const styles = ({
  root: {
    maxWidth: 'none',
    width: '100%',
    padding: '20px 0 4px',
    backgroundColor: 'transparent',
    '& + &': { borderTop: '1px solid #E7E9F1', marginTop: 12 },
    '& .MuiFormControl-root': { width: '100%' },
  },
  label: {
    paddingTop: 4,
    paddingBottom: 4,
    fontSize: '0.9375rem !important',
    fontWeight: '600 !important',
    letterSpacing: '-0.01em',
    textTransform: 'none !important',
    color: '#0B1220',
  },
  noPadding: {
    padding: 0,
  }
});

class Section extends React.PureComponent {
  static propTypes = {
    label: T.string,
    children: T.node.isRequired,
    noPadding: T.bool,
  };

  render() {
    const { label, noPadding, children, classes } = this.props;

    return (
      <Card classes={{root: classNames(classes.root, {[classes.noPadding]: noPadding})}}>
        {label && <Typography classes={{root: classes.label}} variant="h4" Component="h3">{label}</Typography>}
        {children}
      </Card>
    );
  }
}

export default withStyles(styles)(Section);

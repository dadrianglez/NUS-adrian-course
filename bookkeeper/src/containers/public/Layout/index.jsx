import React from 'react';
import { withStyles } from '@material-ui/core/styles';
import { withRouter } from 'react-router';

import Sidebar from '../../../components/common/Sidebar';
import Header from '../Header';
import { tokens } from '../../../Themes/primary';

const styles = theme => ({
  root: {
    display: 'flex',
    width: '100%',
    minHeight: '100vh',
    backgroundColor: tokens.canvas,
  },
  main: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
  },
  content: {
    flex: 1,
    padding: '36px 48px 72px',
    overflowX: 'hidden',
    [theme.breakpoints.down('sm')]: {
      padding: '24px 20px 56px',
    },
    '@media print': {
      padding: 0,
    },
  },
});

class Layout extends React.PureComponent {
  render() {
    const { children, classes } = this.props;

    return (
      <div className={classes.root}>
        <Sidebar />
        <div className={classes.main}>
          <Header />
          <main className={`${classes.content} al-content`}>
            {children}
          </main>
        </div>
      </div>
    );
  }
}

export default withStyles(styles)(withRouter(Layout));

import React from 'react';
import MaterialTableCell from '@material-ui/core/TableCell';
import { withStyles } from '@material-ui/core/styles';

const styles = () => ({
  root: {
    borderBottom: '1px solid #E7E9F1',
    padding: '10px 12px',
    fontSize: '0.875rem',
    color: '#0B1220',
    verticalAlign: 'middle',
  },
});

class TableCell extends React.PureComponent {
  render() {
    return (
      <MaterialTableCell
        classes={{root: this.props.classes.root}}
        {...this.props}
      />
    );
  }
}

export default withStyles(styles)(TableCell);

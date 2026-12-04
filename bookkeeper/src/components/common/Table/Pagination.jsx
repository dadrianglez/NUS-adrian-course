import React, { Component } from 'react';
import TableMaterialUIPagination from '@material-ui/core/TablePagination';
import { withStyles } from '@material-ui/core/styles';

import PaginationActions from './PaginationActions';
import Typography from '../Typography';

const styles = () => ({
  root: {
    border: 'none',
    padding: '0 !important',
    color: '#5B6278',
  },
  paginationCaption: {
    minWidth: 80,
    color: '#5B6278',
    fontSize: '0.8125rem',
    marginLeft: 8,
    fontFamily: "'Roboto', 'Geist', sans-serif",
    fontVariantNumeric: 'tabular-nums',
  },
  paginationSelect: {
    paddingRight: '28px !important',
    paddingLeft: 10,
    '&:focus': { backgroundColor: 'transparent' },
  },
  paginationSelect_root: {
    marginRight: 8,
    backgroundColor: '#FFFFFF',
    border: '1px solid #E7E9F1',
    borderRadius: 8,
  },
  paginationSelect_value: {
    fontSize: '0.8125rem',
  },
  paginationSelect_icon: {
    top: 'calc(50% - 12px)',
    right: 4,
    color: '#8A90A4',
  },
  toolbar: {
    minHeight: 56,
    paddingLeft: 20,
    paddingRight: 12,
    borderTop: '1px solid #E7E9F1',
    '& .MuiTablePagination-caption:first-of-type': { fontSize: '0.8125rem', color: '#8A90A4' },
  },
});

class Pagination extends Component {
  render() {
    const {
      classes,
      colSpan,
      count,
      rowsPerPage,
      page,
      onChangePage,
      onChangeRowsPerPage,
      rowsPerPageOptions = [2, 10, 25, 50, 100],
      ...rest
    } = this.props;

    return (
      <TableMaterialUIPagination
        colSpan={colSpan}
        count={count}
        rowsPerPage={rowsPerPage}
        page={page}
        labelDisplayedRows={({ from, to, count }) => (
          <Typography className={classes.paginationCaption}>
            {from} - {to} of {count}
          </Typography>
        )}
        rowsPerPageOptions={rowsPerPageOptions}
        labelRowsPerPage=""
        onChangePage={onChangePage}
        onChangeRowsPerPage={onChangeRowsPerPage}
        ActionsComponent={PaginationActions}
        SelectProps={{
          renderValue: value => <Typography className={classes.paginationSelect_value}>{value} per page</Typography>,
        }}
        classes={{
          root: classes.root,
          caption: classes.paginationCaption,
          selectRoot: classes.paginationSelect_root,
          select: classes.paginationSelect,
          selectIcon: classes.paginationSelect_icon,
          toolbar: classes.toolbar
        }}
        {...rest}
      />
    );
  }
}

export default withStyles(styles)(Pagination);

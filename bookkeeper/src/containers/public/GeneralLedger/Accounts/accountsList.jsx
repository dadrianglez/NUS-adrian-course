import React from 'react';
import { connect } from 'react-redux';
import { createStructuredSelector } from 'reselect';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '../../../../config';
import { selectCompany } from '../../../../selectors/user';

import { selectList, selectLoading, selectSorting, selectFilter } from '../../../../selectors/public/accounts';
import { init, deleteAccount, updateFilter, updateSorting } from '../../../../redux/public/accounts';
import AccountsListComponent from '../../../../components/public/GeneralLedger/Accounts/accountsList';

class AccountsList extends React.PureComponent {
  componentDidMount() {
    if (this.props.company?.id) this.props.init();
  }

  componentDidUpdate(previous) {
    if (this.props.company?.id && previous.company?.id !== this.props.company.id) this.props.init();
  }

  render() {
    if (!this.props.company?.id) {
      return <section><h2>Chart of Accounts</h2><p>Select a company in <Link to={APP_ROUTES.profile}>Company Profile</Link>.</p></section>;
    }
    const { list, filter, sorting, deleteAccount, statusChange, updateFilter, updateSorting } = this.props;

    return (
      <AccountsListComponent
        data={list}
        onDelete={deleteAccount}
        onUpdateFilter={updateFilter}
        updateSorting={updateSorting}
        onStatusChange={statusChange}
        sorting={sorting}
        filter={filter}
      />
    );
  }
}

const mapStateToProps = createStructuredSelector({
  company: selectCompany,
  list: selectList,
  loading: selectLoading,
  sorting: selectSorting,
  filter: selectFilter,
});

const mapDispatchToProps = {
  init,
  deleteAccount,
  updateFilter,
  updateSorting,
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(AccountsList);

import React from 'react';
import * as T from 'prop-types';
import { connect } from 'react-redux';
import Snackbar from '@material-ui/core/Snackbar';
import Alert from '@material-ui/lab/Alert';

import { selectFlashMessage } from '../../selectors/app';
import { resetFlashMessage } from '../../redux/app';

// Flash messages use theme palette keys (e.g. "errorTheme"); Alert expects plain severities.
const severityOf = variant => (variant || 'info').replace(/Theme$/, '');

function Notification({ variant, message, resetFlashMessage }) {
  if (!message) {
    return null;
  }
  return (
    <Snackbar anchorOrigin={{ vertical: 'top', horizontal: 'right' }} open autoHideDuration={50000} onClose={resetFlashMessage}>
      <Alert variant="filled" severity={severityOf(variant)} onClose={resetFlashMessage}>
        {message}
      </Alert>
    </Snackbar>
  );
}

Notification.propTypes = {
  variant: T.oneOf(['successTheme', 'warningTheme', 'errorTheme', 'infoTheme']),
  message: T.string,
  resetFlashMessage: T.func.isRequired,
};

const mapStateToProps = state => {
  const flashMessage = selectFlashMessage(state);
  return {
    message: flashMessage ? flashMessage.message : null,
    variant: flashMessage ? flashMessage.type : null,
  };
};

export default connect(mapStateToProps, { resetFlashMessage })(Notification);

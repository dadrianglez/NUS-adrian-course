import React from 'react';
import * as T from 'prop-types';
import { withStyles } from '@material-ui/core/styles';
import MaterialSwitch from '@material-ui/core/Switch';
import FormControlLabel from '@material-ui/core/FormControlLabel';

const INK = '#4353FF';

const styles = theme => ({
  label: {
    margin: 0,
    gap: 10,
    '& .MuiFormControlLabel-label': { fontSize: '0.875rem', color: '#5B6278' },
  },
  root: {
    width: 34,
    height: 20,
    padding: 0,
    margin: '2px 0',
    overflow: 'visible',
  },
  switchBase: {
    padding: 2,
    '&:hover': { backgroundColor: 'transparent' },
    '&$checked': {
      transform: 'translateX(14px)',
      color: '#fff',
      '& + $track': { backgroundColor: INK, opacity: 1 },
    },
    '&$focusVisible + $track': { boxShadow: '0 0 0 4px rgba(67, 83, 255, 0.22)' },
  },
  thumb: {
    width: 16,
    height: 16,
    backgroundColor: '#fff',
    boxShadow: '0 1px 2px rgba(10,22,49,.25)',
  },
  track: {
    borderRadius: 10,
    backgroundColor: '#D5D9E5',
    opacity: 1,
    transition: theme.transitions.create(['background-color', 'box-shadow']),
  },
  checked: {},
  focusVisible: {},
});

class Switch extends React.Component {
  static propTypes = {
    label: T.string,
    labelPlacement: T.string,
    checkedValue: T.oneOfType([T.string, T.number]),
    uncheckedValue: T.oneOfType([T.string, T.number]),
  };

  onChange = e => {
    this.props.onChange && this.props.onChange(e);
  };

  render() {
    const { label, labelPlacement, onChange, checkedValue, uncheckedValue, ...rest } = this.props;
    const { label: labelClass, focusVisible, ...restClasses } = this.props.classes;

    return (
      <FormControlLabel
        control={
          <MaterialSwitch
            value={this.props.checked ? uncheckedValue : checkedValue}
            onChange={this.onChange}
            {...rest}
            classes={restClasses}
          />
        }
        classes={{root: labelClass}}
        label={label}
        labelPlacement={labelPlacement}
      />
    );
  }
}

export default withStyles(styles)(Switch);

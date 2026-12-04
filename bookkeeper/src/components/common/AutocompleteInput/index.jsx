import React from 'react';
import * as T from 'prop-types';
import classNames from 'classnames';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable'
import { createSelector } from 'reselect';
import { withStyles } from '@material-ui/core/styles';

import Card from '../Card';
import Typography from '../Typography';

const styles = theme => ({
  root: {
    paddingTop: 21,
    width: '100%',
  },
  label: {
    fontSize: 13,
    fontWeight: 500,
    paddingBottom: 8,
    color: theme.palette.input.label,
    transform: 'none',
  },
  noPadding: {
    padding: 0,
  },
});

const INK = '#4353FF';

const selectStyles = (props = {}) => ({
  option: (provided, state) => ({
    ...provided,
    backgroundColor: state.isSelected ? '#ECEEFF' : state.isFocused ? '#F4F5FA' : '#fff',
    color: state.isSelected ? '#2F3DE0' : '#0B1220',
    fontWeight: state.isSelected ? 500 : 400,
    fontSize: '0.875rem',
    padding: '9px 12px',
    borderRadius: 6,
    cursor: 'pointer',
    ':active': { backgroundColor: '#EEF0F7' },
  }),
  control: (provided, state) => ({
    ...provided,
    width: props.fullWidth ? '100%' : 'auto',
    minHeight: 42,
    borderRadius: 10,
    border: `1px solid ${state.isFocused ? INK : '#D5D9E5'}`,
    boxShadow: state.isFocused ? '0 0 0 4px rgba(67, 83, 255, 0.18)' : 'none',
    fontSize: '0.875rem',
    backgroundColor: state.isDisabled ? '#F4F5FA' : '#fff',
    transition: 'border-color .2s ease, box-shadow .2s ease',
    ':hover': { borderColor: state.isFocused ? INK : '#8A90A4' },
  }),
  valueContainer: provided => ({ ...provided, padding: '2px 12px' }),
  placeholder: provided => ({ ...provided, color: '#8A90A4' }),
  singleValue: provided => ({ ...provided, color: '#0B1220' }),
  indicatorSeparator: () => ({ display: 'none' }),
  dropdownIndicator: provided => ({ ...provided, color: '#8A90A4', ':hover': { color: '#0B1220' } }),
  menu: provided => ({
    ...provided,
    marginTop: 6,
    borderRadius: 12,
    border: '1px solid #E7E9F1',
    boxShadow: '0 1px 2px rgba(10, 22, 49, 0.05), 0 12px 32px -16px rgba(10, 22, 49, 0.18)',
    overflow: 'hidden',
    zIndex: 20,
  }),
  menuList: provided => ({ ...provided, padding: 6 }),
  multiValue: provided => ({ ...provided, backgroundColor: 'transparent', border: '1px solid #E7E9F1', borderRadius: 6 }),
});

const getPreparedItems = displayProp => createSelector(
  items => items,
  items => (items ||[]).map(item => (
    {
    ...item,
      label: typeof displayProp === 'function' ? displayProp(item) : item[displayProp],
      value: item.id,
    }
  )),
);

const getOptionByValue = (value, displayProp) => createSelector(
  items => getPreparedItems(displayProp)(items),
  items => items.find(item => `${item.id}` === `${value}`) || null,
);

class AutocompleteInput extends React.PureComponent {
  static propTypes = {
    items: T.array,
    displayProp: T.oneOfType([T.string, T.func]).isRequired,
    onChange: T.func.isRequired,
    value: T.any,
    allowCreateNewOptions: T.bool,
    fullWidth: T.bool,
    noPadding: T.bool,
  };

  static defaultProps = {
    displayProp: 'name',
  };

  onChange = value => {
    this.props.onChange(value);
  };

  getOptions = () => {
    const { items, displayProp } = this.props;
    return getPreparedItems(displayProp)(items);
  };

  render() {
    const { items, displayProp, value, label, allowCreateNewOptions, noPadding, ...props } = this.props;
    const { classes } = this.props;

    return (
      <Card classes={{root: classNames(classes.root, {[classes.noPadding]: noPadding})}}>
        {label && <Typography className={classes.label}>{label}</Typography>}
        {!allowCreateNewOptions &&
          <Select
            styles={selectStyles(this.props)}
            value={getOptionByValue(value, displayProp)(items)}
            options={this.getOptions()}
            escapeClearsValue
            {...props}
            onChange={this.onChange}
          />
        }
        {allowCreateNewOptions &&
          <CreatableSelect
            styles={selectStyles()}
            isClearable
            value={getOptionByValue(value, displayProp)(items)}
            onChange={this.onChange}
            onInputChange={this.handleInputChange}
            options={this.getOptions()}
            {...props}
          />
        }
      </Card>
    );
  }
}

export default withStyles(styles)(AutocompleteInput);

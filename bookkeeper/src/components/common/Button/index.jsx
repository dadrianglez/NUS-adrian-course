import React from 'react';
import * as T from 'prop-types';
import classNames from 'classnames';
import { withStyles } from '@material-ui/core/styles';
import MaterialButton from '@material-ui/core/Button';
import DeleteIcon from '@material-ui/icons/Delete';
import tinycolor from 'tinycolor2';

const styles = theme => {
  const baseButtonStyles = {
    textTransform: 'none',
    borderRadius: 999,
    fontWeight: 600,
    letterSpacing: '-0.005em',
    fontSize: '0.875rem',
  };

  return {
    root: {
      width: 'fit-content',
      boxShadow: 'none',
      '&:hover, &:focus': {
        transition: 'all .35s ease',
        boxShadow: 'none',
      },
    },
    danger: {
      ...baseButtonStyles,
      color: '#D9200F',
      backgroundColor: '#fff',
      border: '1px solid #E7E9F1',
      '&:hover, &:focus': {
        transition: 'all .2s ease',
        backgroundColor: '#FCEDEB',
        borderColor: '#F3C5BF',
      },
      '&$disabled': {
        cursor: 'auto',
        backgroundColor: '#fff',
        borderColor: '#E7E9F1',
        color: 'rgba(217, 32, 15, 0.4)',
      },
    },
    primary: {
      ...baseButtonStyles,
      color: '#fff!important',
      backgroundColor: theme.palette.button.primary,
      border: `1px solid ${theme.palette.button.primary}`,
      '&:hover, &:focus': {
        transition: 'all .2s ease',
        backgroundColor: '#2F3DE0',
        borderColor: '#2F3DE0',
        boxShadow: '0 8px 20px -6px rgba(67, 83, 255, 0.6)',
      },
      '&$disabled': {
        cursor: 'auto',
        backgroundColor: 'rgba(67, 83, 255, 0.35)',
        borderColor: 'transparent',
        color: 'rgba(255, 255, 255, 0.8)',
      }
    },
    secondary: {
      ...baseButtonStyles,
      color: '#0B1220',
      backgroundColor: theme.palette.button.secondary,
      border: '1px solid #D5D9E5',
      '&:hover, &:focus': {
        transition: 'all .2s ease',
        backgroundColor: '#ECEEFF',
        borderColor: '#4353FF',
        color: '#2F3DE0',
      },
      '&$disabled': {
        cursor: 'auto',
        backgroundColor: '#fff',
        borderColor: 'rgba(133, 152, 174, 0.5)',
        color: 'rgba(133, 152, 174, 0.5)',
      },
    },
    extra: {
      ...baseButtonStyles,
      color: '#5B6278',
      backgroundColor: 'transparent',
      border: '1px solid transparent',
      '&:hover, &:focus': {
        transition: 'all .2s ease',
        backgroundColor: '#EEF0F7',
        color: '#0B1220',
      },
      '&$disabled': {
        cursor: 'auto',
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        color: '#C3C7D4',
      },
    },
    warning: {
      ...baseButtonStyles,
      color: '#fff',
      backgroundColor: theme.palette.button.warning,
      border: `1px solid ${tinycolor(theme.palette.button.warning).darken(10)}`,
      '&:hover, &:focus': {
        transition: 'all .35s ease',
        backgroundColor: tinycolor(theme.palette.button.warning).darken(10),
        color: '#fff',
      },
      '&$disabled': {
        cursor: 'auto',
        backgroundColor: '#fff',
        borderColor: 'rgba(133, 152, 174, 0.5)',
        color: 'rgba(133, 152, 174, 0.5)',
      },
    },
    info: {
      ...baseButtonStyles,
      color: '#fff',
      backgroundColor: theme.palette.button.info,
      border: `1px solid ${tinycolor(theme.palette.button.info).darken(10)}`,
      '&:hover, &:focus': {
        transition: 'all .35s ease',
        backgroundColor: tinycolor(theme.palette.button.info).darken(10),
        color: '#fff',
      },
      '&$disabled': {
        cursor: 'auto',
        backgroundColor: '#fff',
        borderColor: 'rgba(133, 152, 174, 0.5)',
        color: 'rgba(133, 152, 174, 0.5)',
      },
    },
    infoTheme: {
      ...baseButtonStyles,
      color: '#fff',
      backgroundColor: theme.palette.button.infoTheme,
      border: `1px solid ${tinycolor(theme.palette.button.infoTheme).darken(10)}`,
      '&:hover, &:focus': {
        transition: 'all .35s ease',
        backgroundColor: tinycolor(theme.palette.button.infoTheme).darken(10),
        color: '#fff',
      },
      '&$disabled': {
        cursor: 'auto',
        backgroundColor: '#fff',
        borderColor: 'rgba(133, 152, 174, 0.5)',
        color: 'rgba(133, 152, 174, 0.5)',
      },
    },
    success: {
      ...baseButtonStyles,
      color: '#fff',
      backgroundColor: theme.palette.button.success,
      border: `1px solid ${tinycolor(theme.palette.button.success).darken(10)}`,
      '&:hover, &:focus': {
        transition: 'all .35s ease',
        backgroundColor: tinycolor(theme.palette.button.success).darken(10),
        color: '#fff',
      },
      '&$disabled': {
        cursor: 'auto',
        backgroundColor: '#fff',
        borderColor: 'rgba(133, 152, 174, 0.5)',
        color: 'rgba(133, 152, 174, 0.5)',
      },
    },
    sizeSmall: {
      ...baseButtonStyles,
      padding: '0px 16px',
      fontSize: '0.8125rem',
      height: 36,
    },
    sizeLarge: {
      ...baseButtonStyles,
      lineHeight: '19px',
      padding: '11px 24px',
      height: 48,
    },
    sizeMedium: {
      ...baseButtonStyles,
      padding: '0px 20px',
      fontSize: '0.875rem',
      height: 40,
    },
    disabled: {},
  }
};

class Button extends React.PureComponent {
  static propTypes = {
    color: T.oneOf(['danger', 'primary', 'secondary', 'extra', 'warning', 'info', 'success', 'infoTheme']),
    startIcon: T.oneOf(['delete']),
  };

  static defaultProps = {
    color: 'primary',
    size: 'medium',
  };

  getIcon = (type) => {
    switch (type) {
      case 'delete':
        return <DeleteIcon />;
      default:
        return null;
    }
  };

  render() {
    const { children, color, classes, startIcon, customClass, ...rest } = this.props;
    const {
      danger: dangerClass,
      primary: primaryClass,
      secondary: secondaryClass,
      extra: extraClass,
      warning: warningClass,
      info: infoClass,
      success: successClass,
      infoTheme: infoThemeClass,
      root: rootClass,
      sizeMedium: sizeMediumClasss,
      ...restClasses } = classes;

    return <MaterialButton
      classes={{root: classNames(rootClass, {
        [dangerClass]: color === 'danger',
        [primaryClass]: color === 'primary',
        [secondaryClass]: color === 'secondary',
        [extraClass]: color === 'extra',
        [warningClass]: color === 'warning',
        [infoClass]: color === 'info',
        [successClass]: color === 'success',
        [infoThemeClass]: color === 'infoTheme',
      }), ...restClasses}}
      variant="outlined"
      className={customClass}
      startIcon={this.getIcon(startIcon)}
      {...rest}
    >
      {children}
    </MaterialButton>;
  }
}

export default withStyles(styles)(Button);

import { tokens } from '../../Themes/primary';

/*
 * Shared styles for the legacy list and form screens. Each screen spreads this
 * last in its own `styles`, so these rules replace the old per-file ones.
 */
export const pageStyles = () => ({
  // List screens -----------------------------------------------------------
  tableWrapper: {
    marginTop: 24,
    minWidth: 0,
    overflow: 'hidden',
    backgroundColor: tokens.surface,
    border: `1px solid ${tokens.line}`,
    borderRadius: tokens.radiusLg,
    boxShadow: tokens.shadow,
    '& button': { marginRight: 0 },
  },
  tableActionsWrapper: {
    flexDirection: 'row-reverse',
    justifyContent: 'flex-end',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    padding: '12px 16px',
    backgroundColor: tokens.surface,
    borderBottom: `1px solid ${tokens.line}`,
    // The search field renders last in the DOM; row-reverse puts it first, far left.
    '& > :last-child:not(button)': { marginRight: 'auto', minWidth: 260 },
  },
  addButton: { marginTop: 0 },

  // Form screens -----------------------------------------------------------
  cardPadding: {
    maxWidth: 760,
    padding: '8px 32px 28px',
    backgroundColor: tokens.surface,
    border: `1px solid ${tokens.line}`,
    borderRadius: tokens.radiusLg,
    boxShadow: tokens.shadow,
  },
  actions: {
    maxWidth: 760,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
    '& button:not(:first-child)': { marginLeft: 10 },
    '& .right-block': { width: 'auto', marginLeft: 'auto', background: 'transparent' },
  },
  titleSpacing: { display: 'block', marginBottom: 24 },
});

export default pageStyles;

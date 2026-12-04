import { tokens } from '../../../Themes/primary';

// Shared look for the sign-in, reset and set-password forms.
export const authFormStyles = () => ({
  logo: { width: 168, height: 44, marginLeft: -2, marginBottom: 40 },
  title: {
    margin: 0,
    fontSize: '1.875rem',
    lineHeight: 1.15,
    fontWeight: 600,
    letterSpacing: '-0.035em',
    color: tokens.text,
  },
  subtitle: { margin: '8px 0 32px', fontSize: '0.9375rem', color: tokens.muted, lineHeight: 1.5 },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
    '& > div': { width: '100%' },
  },
  submit: { width: '100%', marginTop: 8, height: 46, fontSize: '0.9375rem' },
  back: {
    display: 'inline-block',
    marginTop: 28,
    fontSize: '0.875rem',
    color: tokens.muted,
    '&:hover': { color: tokens.text },
  },
});

import React, { useState } from 'react';
import { MenuItem, Paper, TextField } from '@material-ui/core';
import { useDispatch, useSelector } from 'react-redux';
import { selectUserCompanies } from '../../selectors/auth';
import { selectCompany as selectCurrentCompany } from '../../selectors/user';
import { selectCompany } from '../../redux/user';
import PageHeader from '../../components/common/PageHeader';
import { currencyOf } from '../../services/money';
import { tokens } from '../../Themes/primary';

const monogram = {
  width: 48,
  height: 48,
  flex: 'none',
  borderRadius: 12,
  display: 'grid',
  placeItems: 'center',
  background: tokens.hero,
  color: '#fff',
  fontSize: 20,
  fontWeight: 600,
};

export default function CompanyProfile() {
  const company = useSelector(selectCurrentCompany);
  const companies = useSelector(selectUserCompanies);
  const dispatch = useDispatch();
  const [saving, setSaving] = useState(false);
  const activeCompany = companies.length === 1 ? companies[0] : companies.find(item => item.id === company?.id);

  async function changeCompany(event) {
    const selected = companies.find(item => item.id === event.target.value);
    if (!selected) return;
    setSaving(true);
    try {
      await dispatch(selectCompany(selected));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="company-title">
      <PageHeader
        id="company-title"
        title="Company Profile"
        description="The selected company scopes every ledger and report in your workspace."
      />
      <Paper style={{ padding: '24px 28px 8px', maxWidth: 720 }}>
        {activeCompany && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            <span style={monogram} aria-hidden="true">{(activeCompany.name || '?')[0]}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '1.125rem', fontWeight: 600, letterSpacing: '-0.015em', color: tokens.text }}>{activeCompany.name}</div>
              <div style={{ fontSize: '0.8125rem', color: tokens.subtle, marginTop: 2 }}>Selected company</div>
            </div>
          </div>
        )}
        {companies.length > 1 && (
          <TextField id="profile-company" select label="Company" fullWidth value={activeCompany?.id ?? ''}
            disabled={saving} onChange={changeCompany} variant="outlined">
            {companies.map(item => <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}
          </TextField>
        )}
        {companies.length === 0 && !company && <p>No companies have been assigned to your account.</p>}
        {activeCompany && (
          <dl>
            <dt>Company name</dt><dd>{activeCompany.name}</dd>
            <dt>Company code</dt><dd>{activeCompany.code}</dd>
            {activeCompany.country && <><dt>Country</dt><dd>{activeCompany.country}</dd></>}
            {activeCompany.licenseNumber && <><dt>Registration number</dt><dd>{activeCompany.licenseNumber}</dd></>}
            <dt>Reporting currency</dt><dd>{currencyOf(activeCompany)}</dd>
          </dl>
        )}
      </Paper>
    </section>
  );
}

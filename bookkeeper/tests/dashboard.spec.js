const { test, expect } = require('@playwright/test');

test('login, dashboard, P&L, company profile, chart of accounts and logout work', async ({ page }) => {
  test.setTimeout(90000);
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); console.error(error); });
  const user = { id: 1, username: 'superUser', firstName: 'Ada', lastName: 'Lovelace', email: 'admin@example.test', roles: ['SUPER_USER'], companyRoles: [], lastCompanySelected: null };
  const company = { id: 2, name: 'Fixture Company', code: 'FC', status: 1 };
  user.companyRoles = [{ company }, { company: { id: 3, name: 'Other Company', code: 'OC', status: 1 } }];
  let account = { id: 5, code: '4100', description: 'Cargo flown revenue', type: 'i', status: 1, reportingCategory: 'revenue' };
  await page.route(url => url.pathname.startsWith('/api/'), async route => {
    const request = route.request();
    const url = new URL(request.url());
    const method = request.method();
    let data;
    if (method === 'OPTIONS') data = {};
    else if (url.pathname === '/api/login') data = { user, token: 'fixture-token' };
    else if (url.pathname === '/api/users/select-company' && method === 'POST') {
      expect(request.postDataJSON()).toEqual({ company: company.id });
      data = {};
    }
    else if (url.pathname === '/api/accounts' && method === 'GET') {
      expect(url.searchParams.get('fiscalYear')).toBe('master');
      data = [account];
    }
    else if (url.pathname === '/api/accounts/5' && method === 'GET') data = account;
    else if (url.pathname === '/api/accounts/5' && method === 'PUT') {
      const changes = request.postDataJSON();
      expect(changes).toMatchObject({ code: '4100', description: 'Cargo revenue', reportingCategory: 'revenue' });
      account = { ...account, ...changes };
      data = { id: account.id };
    }
    else if (url.pathname === '/api/profit-loss') {
      const periods = [{ id: 2, year: 2026, month: 2 }, { id: 1, year: 2026, month: 1 }];
      const period = periods.find(item => item.id === Number(url.searchParams.get('period') || 2));
      data = { periods, period, report: period.id === 2 ? {
        values: ['100.30', '20.10', '80.20', '10.00', '70.20', '0.00', '70.20', '0.00', '70.20', '5.00', '65.20'],
        difference: '0.01', unclassified: 1,
      } : null };
    }
    else throw new Error(`Unexpected API: ${method} ${url.pathname}`);
    await route.fulfill({ json: data, headers: { 'access-control-allow-origin': 'http://127.0.0.1:4311', 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'authorization,content-type', 'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS' } });
  });
  await page.goto('/');
  await expect(page).toHaveTitle('Accounting Lah!');
  await expect(page.getByRole('img', { name: 'Accounting Lah!' })).toBeVisible();
  await page.getByPlaceholder('Enter your username').fill('superUser');
  await page.getByPlaceholder('Enter your password here').fill('test-password');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(/#\/app\/dashboard$/);
  await expect(page.getByRole('link', { name: 'Choose company' })).toBeVisible();
  await page.getByRole('link', { name: 'P&L', exact: true }).click();
  await expect(page).toHaveURL(/#\/reports\/profit-loss$/);
  await expect(page.getByText('Draft P&L', { exact: true })).toBeVisible();
  await expect(page.getByRole('row', { name: 'Net Profit 65.20' })).toBeVisible();
  await expect(page.getByText('Trial balance difference: 0.01')).toBeVisible();
  await expect(page.getByText('Unclassified accounts excluded: 1')).toBeVisible();
  await expect(page.getByText('Clicks', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Year/ })).toContainText('2026');
  await page.getByRole('button', { name: /^Month/ }).click();
  await page.getByRole('option', { name: 'January' }).click();
  await expect(page.getByText('No trial balance movements have been recorded for this period.')).toBeVisible();

  await page.goto('/#/profile');
  await expect(page).toHaveURL(/#\/app\/profile$/);
  await expect(page.getByText('Company Profile', { exact: true }).last()).toBeVisible();
  await page.locator('#profile-company').click();
  await page.getByRole('option', { name: 'Fixture Company' }).click();
  await expect(page.getByText('FC', { exact: true })).toBeVisible();
  await page.goto('/#/gl/accounts/list');
  await expect(page.getByText('Cargo flown revenue', { exact: true })).toBeVisible();
  await page.getByRole('row', { name: /Cargo flown revenue/ }).getByRole('link', { name: 'Edit', exact: true }).click();
  await expect(page).toHaveURL(/#\/gl\/accounts\/5$/);
  await expect(page.locator('input[name="description"]')).toHaveValue('Cargo flown revenue');
  await page.locator('input[name="description"]').fill('Cargo revenue');
  await page.locator('input[name="description"]').blur();
  await page.getByRole('button', { name: 'Apply Changes', exact: true }).click();
  await expect(page).toHaveURL(/#\/gl\/accounts\/list$/);
  await expect(page.getByRole('cell', { name: 'Cargo revenue', exact: true })).toBeVisible();

  await page.goto('/#/logout');
  await expect(page.getByPlaceholder('Enter your username')).toBeVisible();
  expect(errors).toEqual([]);
});

import { test, expect } from 'e2e';

test('approve a high-value payout', async ({ app, screen, agent }) => {
  await app.open('/');
  await screen.getByLabel('Email').fill(process.env.TEST_EMAIL ?? 'analyst@example.test');
  await screen.getByLabel('Password').fill(process.env.TEST_PASSWORD ?? 'demo-password');
  await screen.getByRole('button', 'Sign in').click();

  await expect(screen.getByRole('heading', 'Payout Approval')).toBeVisible();
  await agent.act('Approve the pending $12,500 payout and confirm the transfer in the modal');
  await expect(screen.getByRole('status')).toHaveText('Approved');
  await expect(screen.getByText('•••• 4820')).toBeVisible();
});

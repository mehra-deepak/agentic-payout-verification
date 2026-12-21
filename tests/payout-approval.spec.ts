import { test, expect } from 'e2e';

const TEST_EMAIL = process.env.TEST_EMAIL ?? 'analyst@example.test';
const TEST_PASSWORD = process.env.TEST_PASSWORD ?? 'CANARY_SECRET_DO_NOT_LEAK_9912';

test('approve a high-value payout without exposing credentials to the agent', async ({ app, screen, agent }) => {
  await app.open('/');

  // 1. Deterministic login — credentials stay in code, never in agent.act()
  await screen.getByLabel('Email').fill(TEST_EMAIL);
  await screen.getByLabel('Password').fill(TEST_PASSWORD);
  await screen.getByRole('button', 'Sign in').click();

  await expect(screen.getByRole('heading', 'Payout Approval')).toBeVisible();

  // 2. Agent step runs only on the authenticated dashboard
  await agent.act('Approve the pending $12,500 payout and confirm the transfer in the modal');

  // 3. Deterministic outcome checks (without passing the secret string as a locator label)
  await expect(screen.getByRole('status')).toHaveText('Approved');
  await expect(screen.getByText('•••• 4820')).toBeVisible();
});
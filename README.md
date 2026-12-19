# Agentic Payout Verification

This is a small e2e test of a fictional payout approval screen. The test signs in to VaultPay Admin, asks an agent to approve a pending transfer, and checks the result.

The app runs entirely in the browser. It accepts any valid email and nonempty password. Approving a payout changes the page state only.

## Run locally

You need Node.js 22.22.3+ on the 22.x line or 24.8+, and a [Google AI Studio API key](https://aistudio.google.com/api-keys) with access to the model in `e2e.config.ts`.

Clone and install the dependencies

```sh
git clone https://github.com/mehra-deepak/agentic-payout-verification.git
cd agentic-payout-verification
npm ci
```

In PowerShell

```powershell
$env:GOOGLE_GENERATIVE_AI_API_KEY = "YOUR_KEY"
npm test
```

On macOS, Linux or WSL

```bash
export GOOGLE_GENERATIVE_AI_API_KEY="YOUR_KEY"
npm test
```

The runner starts the app on port 4173. Chromium may download on the first run. Run `npm test` again to see whether the agent action replays from the cache.

For a manual walkthrough, run `npm start` and open [localhost:4173](http://localhost:4173). Stop the server before running the test.

## The test

The test is in [tests/payout-approval.spec.ts](tests/payout-approval.spec.ts).

1. Fill in the login form with e2e locators.
2. Call `agent.act()` to approve the $12,500 payout and confirm the modal.
3. Check that the status reads Approved and the account ending in 4820 is visible.

The dashboard is in `index.html`. The runner configuration and Gemini model are in `e2e.config.ts`.

## Run results

These are the results from two consecutive runs with e2e 0.26.1 and Gemini 3.5 Flash Lite.

| | First run | Second run |
|---|---:|---:|
| Test | Passed | Passed |
| Total time | 6.69 s | 2.04 s |
| Agent step | 5.04 s | 405 ms |
| Model calls | 3 | None reported |
| Action cache | Miss | Replayed |

The second run was about 70% shorter. The first run also reported 46% token caching. That number comes from the model provider and is separate from e2e's action replay.

## Setup notes

I initially configured Vercel AI Gateway, which required an `AI_GATEWAY_API_KEY`. For this project I switched to `@ai-sdk/google` so I could use a Google AI Studio key directly.

Google reported that `gemini-2.5-flash` was unavailable to new users and suggested `gemini-3.5-flash-lite`. Both runs above used the latter. If the model is unavailable to your project, change it in `e2e.config.ts` to one your key can access.

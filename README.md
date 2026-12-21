# Agentic Payout Verification

A local VaultPay mock demonstrates scripted login, an agent-driven payout approval, and exact assertions in one e2e test.

[Walkthrough video (2 min)](YOUR_VIDEO_LINK_HERE)

## How the test works

The test fills the login fields using `process.env.TEST_EMAIL` and `process.env.TEST_PASSWORD`, with synthetic defaults. Once signed in, `agent.act()` approves the pending $12,500 payout and confirms the transfer. The test then checks that the status is `Approved` and the masked account `•••• 4820` is visible.

On the web, e2e uses Playwright underneath. It adds runtime agent goals and action replay alongside familiar locators and assertions. The same test API also supports native mobile targets. AI-assisted test authoring and runtime agent actions serve different stages of testing.

## Run locally

Install Node.js and configure a Google AI Studio API key for the model provider.

PowerShell

```powershell
npm ci
$env:GOOGLE_GENERATIVE_AI_API_KEY = "YOUR_KEY"
npm test
npm test
```

macOS, Linux or WSL

```bash
npm ci
export GOOGLE_GENERATIVE_AI_API_KEY="YOUR_KEY"
npm test
npm test
```

The runner starts the mock app at http://127.0.0.1:4173. Run the test again to see whether e2e replays the action.

## Measured results

Two local runs with e2e 0.26.1 and `gemini-3.5-flash-lite`.

| | Live run | Replay run |
|---|---:|---:|
| Tests passed | 1/1 | 1/1 |
| Total duration | 28.36 s | 1.92 s |
| Agent step | 24.60 s | 329 ms |
| Model calls | 3 | 0 |
| Action cache | 1 missed | 1 replayed |

The live run reported 20.3k tokens, 48% cached. Token caching and action replay are separate measures. These two runs are observations from this setup; timings can vary.

## Setup notes

The initial setup used the Vercel AI Gateway default. This repo now uses `@ai-sdk/google` directly. The provider rejected `gemini-2.5-flash` for a new account, so the configuration was switched to `gemini-3.5-flash-lite`.

The app is a client-side mock. A production payout test should also verify the backend transaction.

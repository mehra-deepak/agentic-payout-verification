# Agentic Payout Verification

A fictional fintech approval workflow demonstrating how a test can combine scripted interactions, an agent-driven UI journey, and deterministic verification.

<!-- Add your 2-minute walkthrough link here when it is ready. -->

---

## Problem statement

Consider a fintech operations team reviewing a high-value payout. The operator signs in, reviews the account and transfer details, and confirms the release in a dialog. A test needs to verify that the intended payout reaches the Approved state.

The login fields and final status are easy to identify with locators. The approval journey is the part this project explores: if the dialog or button labels change, how can the test express the operator's goal while still checking the outcome precisely?

This mock isolates the UI workflow. A production payout test would also need to verify the backend transaction and its resulting state.

## What the demo shows

- Sign in to the local VaultPay Admin mock using deterministic locators.
- Ask e2e to approve a pending $12,500 payout and confirm the modal.
- Assert that the status is Approved and the masked account remains visible.
- Observe a subsequent run replaying the verified agent action.

## High-level design

```mermaid
sequenceDiagram
    participant T as e2e test
    participant UI as VaultPay mock
    participant A as e2e agent / replay
    T->>UI: Fill login fields and sign in
    T->>A: Approve pending payout and confirm
    A->>UI: Open approval modal
    A->>UI: Confirm release
    T->>UI: Assert Approved and masked account
```

The application is a single HTML file with client-side state. The e2e runner starts the local Node server and uses Gemini through the Google AI SDK for the agent step.

## Measured results

Two developer-reported runs on e2e 0.26.1 with `gemini-3.5-flash-lite` produced the following results.

| Metric | First run | Repeat run |
|---|---:|---:|
| Tests passed | 1/1 | 1/1 |
| Total duration | 6.69 s | 2.04 s |
| Agent step | 5.04 s | 405 ms |
| Model calls reported | 3 | None reported |
| e2e action cache | 1 missed | 1 replayed |

The repeat run took approximately 70% less total time in this observation. The first run also reported 46% token caching, a separate measure from action replay. These two runs are illustrative and do not establish a general benchmark.

## Why e2e for this workflow?

### What is e2e?

[e2e](https://e2e.com/) is an open-source testing framework for web and mobile apps. It supports regular scripted steps, and it also lets you describe a UI goal in plain language for an agent to carry out. Both styles can be used in the same test.

When an agent action has been verified, e2e can record and replay it on later runs. A new or stale action may need a model call.

### Why I chose it

Conventional scripted tests execute a sequence of actions defined in code. e2e also lets a test describe a goal for an agent to complete at runtime, alongside deterministic checks.

The payout workflow has a predictable login and a clear final state. I used e2e's locators for the login, then `agent.act()` to ask the agent to approve the pending payout and confirm the transfer. The test checks that the status is Approved and the expected account is visible.

This gives the agent a goal for the approval journey while keeping the outcome explicit. The first run above used three model calls. The second replayed the verified action.

For more on how e2e differs from other testing tools, see [e2e's framework comparisons](https://e2e.com/compare).

## Using e2e in production CI

The same test style can be used in a larger suite. e2e's [CI guide](https://github.com/e2e-inc/e2e/blob/main/docs/ci.mdx) describes a few useful controls:

- **Parallel runs:** Set the worker count with `--workers`. Tests running in parallel need independent starting data.
- **Action replay:** Share verified recordings from `.e2e/cache/` with CI. CI defaults to a read-only cache. A replayed `agent.act()` needs no model call; a cache miss may still call the model.
- **Predictable checks:** Use exact assertions for release-critical outcomes. With committed recordings, `--strict-cache` fails stale replays instead of handing them back to the agent.
- **Release gates:** Run the suite on pull requests and make the CI job a required check. Retries and flaky results are reported by the runner.

This repo demonstrates one local workflow. It does not include a production CI deployment or a load benchmark.

## Quick start

### Prerequisites

- Node.js 22.22.3+ on the 22.x line or 24.8+
- A [Google AI Studio API key](https://aistudio.google.com/api-keys) with access to the configured model

### Install and run in PowerShell

```powershell
git clone https://github.com/mehra-deepak/agentic-payout-verification.git
cd agentic-payout-verification
npm ci
$env:GOOGLE_GENERATIVE_AI_API_KEY = "YOUR_KEY"
npm test
```

### Install and run on macOS, Linux or WSL

```bash
git clone https://github.com/mehra-deepak/agentic-payout-verification.git
cd agentic-payout-verification
npm ci
export GOOGLE_GENERATIVE_AI_API_KEY="YOUR_KEY"
npm test
```

The runner starts the app at `http://localhost:4173`. Chromium may download on the first run. Run `npm test` again to observe whether e2e replays the action. Gemini API quotas are separate from Google AI subscriptions.

For a manual walkthrough, run `npm start` and open `http://localhost:4173`. Stop the manual server before running the test.

## Project structure

```text
index.html                    # Mock login, dashboard and confirmation modal
server.mjs                    # Local HTTP server
e2e.config.ts                 # Web target and Gemini model
tests/payout-approval.spec.ts  # Hybrid e2e test
package.json                  # Scripts and pinned dependencies
package-lock.json             # Reproducible installation
```

## Scope and limitations

VaultPay is fictional. Login accepts any valid email and nonempty password, and approval changes only local UI state. No real money moves and no backend authentication occurs. Use dummy inputs.

## Feedback for the e2e team

> [!TIP]
> **Two things that would have helped during setup**
>
> - **Provider examples:** I started with Vercel AI Gateway and needed `AI_GATEWAY_API_KEY`. I switched to `@ai-sdk/google` to use my Google AI Studio key. A copy-paste Google provider example alongside the gateway quick start would make that choice easier to find.
> - **Model availability:** Google rejected `gemini-2.5-flash` for new users and suggested `gemini-3.5-flash-lite`. Both runs above passed after the switch. A short note on checking model availability near the config example could save a failed first run.


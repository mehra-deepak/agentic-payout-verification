# Agentic Payout Verification

[Walkthrough video (2 min)](https://docs.google.com/videos/d/1T8rS8k8b8e0gtIx857pWxYW1xDTHuPDacHo5k780v2U/play?usp=sharing)

A fictional fintech approval workflow demonstrating **zero-leak agentic testing**: deterministic login keeps credentials out of the AI agent's context, `agent.act()` drives the payout approval UI, and exact assertions plus a canary search across `.e2e/` verify nothing leaked into reports or action caches.

---

## Problem statement

Consider a fintech operations team reviewing a high-value payout. The operator signs in, reviews the account and transfer details, and confirms the release in a dialog. A test needs to verify that the intended payout reaches the Approved state without exposing credentials to an AI model.

In practice, that creates a trade-off:
- **Scripted tests** keep login deterministic and credentials out of any LLM context, but dialog and button label changes can make the approval journey brittle.
- **Agent-driven tests** handle UI shifts gracefully, but handing the login step to an agent risks sending credentials into prompts, model logs, or test artifacts.

This project isolates the two: login uses deterministic locators with synthetic env vars, `agent.act()` runs only on the authenticated dashboard, and exact assertions verify the outcome. A canary check confirms the dummy password does not end up in `.e2e/` reports or caches.

This mock isolates the UI workflow. A production payout test would also need to verify the backend transaction and its resulting state.

## What the demo shows

- Sign in to the local VaultPay Admin mock using deterministic locators and synthetic env vars (`process.env.TEST_EMAIL`, `process.env.TEST_PASSWORD`).
- Ask `e2e` to approve a pending `$12,500` payout and confirm the modal via `agent.act()`.
- Assert that the status is `Approved` and the masked account (`•••• 4820`) remains visible.
- Observe a subsequent run replaying the verified agent action with zero model calls.
- Verify with a canary string (`CANARY_SECRET_DO_NOT_LEAK_9912`) that synthetic credentials stay out of `.e2e/` artifacts and action caches.

## High-level design

```mermaid
sequenceDiagram
    participant T as e2e test
    participant UI as VaultPay mock
    participant A as e2e agent / replay
    T->>UI: Fill login fields with env vars and sign in
    T->>A: Approve pending payout and confirm
    A->>UI: Open approval modal
    A->>UI: Confirm release
    T->>UI: Assert Approved and masked account
```

The application is a single HTML file (`index.html`) with client-side state. The login form resets on submit so raw inputs do not linger in the DOM. The `e2e` runner starts the local Node server and uses Gemini through `@ai-sdk/google` for the agent step.

## Measured results

Two developer-reported runs on `e2e` 0.26.1 with `gemini-3.5-flash-lite` produced the following results.

| Metric | First run (live) | Repeat run (replayed) |
|---|---:|---:|
| Tests passed | 1/1 | 1/1 |
| Total duration | 28.36 s | 1.92 s |
| Agent step | 24.60 s | 329 ms |
| Model calls reported | 3 (20.3k tokens, 48% cached) | 0 |
| e2e action cache | 1 missed | 1 replayed |
| Canary matches in `.e2e/` | — | 0 |

These two runs are illustrative and do not establish a general benchmark.

## Zero-leak verification (canary check)

To verify that `TEST_PASSWORD` never ended up in the agent context, action cache, or run report, run the test with a synthetic canary (`CANARY_SECRET_DO_NOT_LEAK_9912`) and search `.e2e/`:

**PowerShell:**
```powershell
Get-ChildItem -Path ".e2e" -Recurse -File | Select-String -Pattern "CANARY_SECRET_DO_NOT_LEAK_9912"
```

**macOS, Linux or WSL:**
```bash
grep -rn "CANARY_SECRET_DO_NOT_LEAK_9912" .e2e/
```

**What this caught:**
On the first check, the search hit one line:
```text
.e2e\report.json:476: "label": "getByText(\"CANARY_SECRET_DO_NOT_LEAK_9912\")"
```
`e2e` did **not** leak the password during `fill()` or inside `agent.act()`—it appeared because I had passed `TEST_PASSWORD` into a negative `screen.getByText(TEST_PASSWORD)` assertion, and `e2e` logs locator labels to `report.json`. Removing that assertion and re-running produced **0 matches** across `.e2e/`.

## Why e2e for this workflow?

### What is e2e?

[e2e](https://e2e.com/) is an open-source testing framework for web and mobile apps. It supports regular scripted steps, and it also lets you describe a UI goal in plain language for an agent to carry out. Both styles can be used in the same test.

When an agent action has been verified, `e2e` can record and replay it on later runs. A new or stale action may need a model call.

### Why I chose it

On the web, `e2e` drives browsers through Playwright underneath (`playwright-core`), so the deterministic login and final assertions behave like standard Playwright actions.

What `e2e` adds is mixing runtime `agent.act()` goals directly into the test alongside deterministic steps, then replaying recorded actions on subsequent runs. That keeps credentials strictly inside code during login while delegating the approval journey to the agent.

For more on how `e2e` differs from other testing tools, see [e2e's framework comparisons](https://e2e.com/compare).

## Using e2e in production CI

The same test style can be used in a larger suite. `e2e`'s [CI guide](https://github.com/e2e-inc/e2e/blob/main/docs/ci.mdx) describes a few useful controls:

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

The runner starts the app at `http://localhost:4173`. Chromium may download on the first run. Run `npm test` again to observe whether `e2e` replays the action. Gemini API quotas are separate from Google AI subscriptions.

For a manual walkthrough, run `npm start` and open `http://localhost:4173`. Stop the manual server before running the test.

## Project structure

```text
index.html                     # Mock login, dashboard and confirmation modal
server.mjs                     # Local HTTP server
e2e.config.ts                  # Web target and Gemini model
tests/payout-approval.spec.ts  # Hybrid e2e test
package.json                   # Scripts and pinned dependencies
package-lock.json              # Reproducible installation
```

## Scope and limitations

VaultPay is fictional. Login accepts any valid email and nonempty password, and approval changes only local UI state. No real money moves and no backend authentication occurs. Use dummy inputs.

## Feedback for the e2e team

> [!TIP]
> **Two things that would have helped during setup**
>
> - **Provider examples:** I started with Vercel AI Gateway and needed `AI_GATEWAY_API_KEY`. I switched to `@ai-sdk/google` to use my Google AI Studio key. A copy-paste Google provider example alongside the gateway quick start would make that choice easier to find.
> - **Model availability:** Google rejected `gemini-2.5-flash` for new users and suggested `gemini-3.5-flash-lite`. Both runs above passed after the switch. A short note on checking model availability near the config example could save a failed first run.
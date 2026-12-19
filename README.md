<div align="center">

# Agentic Payout Verification

### Verify a high-value payout with e2e agent actions and exact assertions.

[![e2e](https://img.shields.io/badge/e2e-0.26.1-536DFE)](https://e2e.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22.22.3%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Gemini](https://img.shields.io/badge/Model-Gemini_3.5_Flash_Lite-4285F4?logo=googlegemini&logoColor=white)](https://ai.google.dev/)

A fictional fintech approval workflow demonstrating how a test can combine scripted interactions, an agent-driven UI journey, and deterministic verification.

</div>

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

On the web, e2e uses Playwright underneath. When an agent action has been verified, e2e can record and replay it on later runs. A new or stale action may need a model call.

### Why we chose it

I chose e2e to show how a team can put an agent-driven approval journey in the same test as exact login steps and outcome checks. The test uses `agent.act()` for the approval goal, then checks that the status is Approved and the expected account is visible.

The two runs above show the workflow in action. The first used three model calls; the second replayed the verified action. This is the behavior I wanted to explore with the demo.

| Tool | Where it fits |
|---|---|
| [e2e](https://e2e.com/compare/playwright) | Combines scripted checks with runtime agent goals and action replay. Its web engine uses Playwright. The agent needs a model when there is no usable recording. |
| [Playwright](https://playwright.dev/docs/intro) | A good fit for a fully scripted browser test with built-in assertions, parallelism and tracing. [Playwright Test Agents](https://playwright.dev/docs/test-agents) can also help plan, generate and repair tests. |
| [Selenium](https://www.selenium.dev/documentation/overview/) | Useful for WebDriver-based suites and existing multi-language test stacks. [Selenium Grid](https://www.selenium.dev/documentation/grid/) distributes browser sessions across machines. |
| [Cypress](https://docs.cypress.io/app/core-concepts/introduction-to-cypress) | Useful for web and component tests with an interactive runner. Its docs also cover AI-assisted test generation. |

### What to compare next

The results above compare a live e2e run with its replay. No head-to-head timings against the other tools were collected.

For a fair comparison, implement the same payout journey and assertions in each runner, use the same machine and browser, and repeat each run several times. Report median duration, failure rate and setup effort. For agent runs, record model calls and token usage separately, and distinguish fresh runs from replay. A UI change to the confirmation button would also make a useful follow-up for measuring test maintenance.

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

---

<div align="center">

**Script the starting point. Delegate the journey. Assert the outcome.**

</div>

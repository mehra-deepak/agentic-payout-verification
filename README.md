<div align="center">

# Agentic Payout Verification

### Verify a high-value payout with e2e agent actions and exact assertions.

[![e2e](https://img.shields.io/badge/e2e-0.26.1-536DFE)](https://e2e.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22.22.3%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Gemini](https://img.shields.io/badge/Model-Gemini_3.5_Flash_Lite-4285F4?logo=googlegemini&logoColor=white)](https://ai.google.dev/)

[▶ Watch the 2-minute walkthrough](assets/walkthrough.mp4)

A fictional fintech approval workflow demonstrating how a test can combine scripted interactions, an agent-driven UI journey, and deterministic verification.

</div>

---

## The problem

An approval workflow has a predictable starting point and a precise outcome. The middle of the journey can change as the interface evolves. This project explores where a natural-language action fits alongside exact locators and assertions.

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

## Product feedback

The first configuration used Vercel AI Gateway and required `AI_GATEWAY_API_KEY`. For this demo, switching to the direct `@ai-sdk/google` provider let the test use a Google AI Studio key. A provider example for each supported model service would make initial setup easier to navigate.

The initial `gemini-2.5-flash` run failed because Google reported that the model was unavailable to new users. Switching to the suggested `gemini-3.5-flash-lite` allowed both the live agent run and the replay to pass. A model-availability note alongside the example config could help developers avoid that first failed run.

---

<div align="center">

**Script the starting point. Delegate the journey. Assert the outcome.**

</div>

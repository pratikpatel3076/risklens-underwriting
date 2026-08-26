# RiskLens Underwriting

RiskLens Underwriting is a transparent credit decisioning workbench for reviewing synthetic loan applications. It combines risk scoring, explainable model factors, consent and fairness guardrails, fraud monitoring, behavioral events, and a durable-in-process audit timeline in one React application.

The project is designed as a local demonstration and development environment. Application data is seeded in memory when the server starts, so changes are available immediately during a session and reset when the server restarts.

## What the project does

An underwriter can:

- Browse a queue of applications and portfolio-level risk metrics.
- Open an application and run the `risklens-v2.1` analysis.
- Inspect risk score, risk band, confidence, fraud score, and contributing factors.
- Toggle consent for alternative data and see restricted signals excluded from analysis.
- Approve, decline, or send an application for human review with an explanation.
- Record behavior events such as payments, income changes, and credit inquiries.
- Review risk history and application events over time.
- Inspect fairness results by age band and review fraud alerts.
- Follow AI recommendations and human decisions in the audit timeline.
- View the configured model settings, thresholds, weights, and cost profile.

## Technology

- React 18 with Vite
- Wouter for client-side routing
- TanStack Query for server state, mutations, and cache refreshes
- Tailwind CSS with PostCSS
- Express for the JSON API
- Node.js ES modules
- `concurrently` for running the API and frontend together

## Project structure

```text
.
├── server/
│   ├── engine.js       Scoring, explainability, fairness, and fraud logic
│   ├── index.js        Express API and production static-file server
│   ├── selftest.js     Server-side module checks
│   └── store.js        Seed data, in-memory state, events, and audit records
├── src/
│   ├── App.jsx         Query client and application routes
│   ├── index.css       Global styles and Tailwind layers
│   ├── components/     Shared layout and UI components
│   ├── lib/             API and display-formatting helpers
│   └── pages/           Command center and workflow screens
├── public/              Static assets
├── index.html            Vite HTML entry point
├── package.json          Scripts and dependencies
└── vite.config.js        Vite configuration and API proxy
```

## Run locally

### Requirements

- Node.js with npm
- Windows, macOS, or Linux

### Install dependencies

```bash
npm install
```

### Start the development environment

```bash
npm run dev
```

This starts two processes:

- API server: `http://localhost:5000`
- Vite UI: `http://localhost:5173`

If port `5173` is already in use, Vite selects the next available port and prints the actual URL. During development, requests beginning with `/api` are proxied from Vite to the API at `http://127.0.0.1:5000`.

The API and UI can also be started independently:

```bash
npm run server
npm run client
```

## Production build

Build the frontend first:

```bash
npm run build
```

Then serve the built UI and API together:

```bash
npm start
```

The production server listens on port `5000` by default and serves the compiled frontend from `dist/`. Set `PORT` to use another port:

```bash
PORT=8080 npm start
```

On Windows PowerShell:

```powershell
$env:PORT = 8080
npm start
```

## Main application routes

| Route | Purpose |
| --- | --- |
| `/` | Command center queue, KPIs, and risk distribution |
| `/analyzer?id=RL-1048` | Single-application analysis and human review controls |
| `/monitoring?id=RL-1048` | Risk history and behavior events |
| `/fairness` | Approval rates and adverse impact ratio by age band |
| `/fraud` | Applications with elevated fraud signals |
| `/audit?id=RL-1048` | AI recommendations and human decision timeline |
| `/settings` | Model thresholds, weights, and cost profile |

Application IDs are seeded by the server. The current dataset includes `RL-1042` through `RL-1048`.

## How the workflow works

1. The command center loads the seeded application portfolio from the API.
2. The underwriter selects an application and opens the analyzer.
3. Running analysis recalculates the application and records an `AI_RECOMMENDATION` audit entry.
4. The analyzer presents the score, risk band, confidence, fraud score, feature contributions, and plain-language explanation.
5. Consent determines whether alternative behavior signals can be used. Without consent, alternative data is excluded and the recommendation remains `REVIEW`.
6. The underwriter can approve, decline, or save a review note. The decision updates the application recommendation and adds a completed human decision to the audit timeline.
7. TanStack Query refreshes the current application and portfolio views after mutations so the new decision is immediately visible.
8. Monitoring, fairness, fraud, and audit pages read the updated in-memory state.

## Scoring and guardrails

The scoring engine is implemented in `server/engine.js` and uses transparent feature contributions. It considers:

- Bureau score
- Repayment history
- Consented alternative score
- Requested amount relative to income
- Previous defaults
- Fraud score
- Employment type

The calculated risk score is clamped between `8` and `96` and mapped to these bands:

- `LOW`: below `30`
- `MEDIUM`: `30` through `61`
- `HIGH`: `62` and above

The model can recommend `APPROVE` when the risk is low, fraud is below the approval threshold, and there are no previous defaults. High-risk, fraud-flagged, or non-consented applications are routed to `REVIEW`.

Protected attributes are displayed for fairness reporting but are not used as scoring features. Fairness reporting calculates approval rate by age band and an adverse impact ratio. Fraud reporting highlights high fraud scores and applications with multiple flags.

Displayed model identifiers:

- Engine version: `risklens-v2.1`
- Display version: `RL-4.1.0`

## API endpoints

All API responses are JSON.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/applications` | List seeded applications sorted by latest update |
| `GET` | `/api/applications/:id` | Get one application |
| `POST` | `/api/applications/:id/analyze` | Recalculate analysis and record an AI audit entry |
| `GET` | `/api/applications/:id/risk-history` | Get risk history points |
| `GET` | `/api/applications/:id/events` | Get behavior events |
| `POST` | `/api/applications/:id/events` | Add an event and update risk history |
| `GET` | `/api/applications/:id/audit` | Get the application audit timeline |
| `GET` | `/api/fairness` | Generate fairness metrics |
| `GET` | `/api/fraud` | Generate fraud alerts |
| `POST` | `/api/consent` | Update alternative-data consent |
| `POST` | `/api/underwriter/decision` | Save an approve, decline, or review decision |

Example decision request:

```json
{
	"applicationId": "RL-1048",
	"decision": "Approve",
	"reason": "Stable repayment history and low fraud score."
}
```

Valid decision values used by the UI are `Approve`, `Decline`, and `Review`. Invalid application IDs or missing required fields return a `400` response for mutation endpoints, while missing application resources return `404`.

## Available scripts

| Command | Description |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start API and Vite together |
| `npm run server` | Start only the Express API |
| `npm run client` | Start only the Vite UI |
| `npm run build` | Create the production frontend build |
| `npm start` | Serve the production build and API |
| `npm run preview` | Preview the Vite build |
| `node server/selftest.js` | Run server module checks |

## Testing and verification

Run the lightweight server checks:

```bash
node server/selftest.js
```

Validate the frontend bundle:

```bash
npm run build
```

The self-test covers event creation, consent updates, decision recording, fairness data, fraud alerts, and application analysis.

## Data and deployment limitations

- The store is in memory. Restarting the server restores the original seed data.
- There is no authentication or authorization layer.
- The application data is synthetic and must not be used for real underwriting decisions.
- The API enables CORS for local development.
- Settings are currently presented as the configured model profile; there is no persistent settings management endpoint.
- Production serving requires `npm run build` before `npm start`.

## License

This project is private and intended for local development and demonstration.

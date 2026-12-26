# Cricket Strategy Support App (CrickSkill Pro)

CrickSkill Pro helps cricket players explore batting, bowling, and field-placement decisions using cricket datasets and an interactive coaching interface. It is intended as a practice and learning aid, particularly for players who have limited access to professional coaching.

## Features

| Module | What it helps players do |
| --- | --- |
| Batting strategy | Select batting style, bowler style, ball type, and variation to get a recommended shot and a confidence score. |
| Bowling strategy | Explore bowling variations and field placements for a given batting style and shot. |
| Field Placement Lab | Move fielders on an interactive diagram to explore shot coverage. |
| Player profile and reports | Review strategy search history and export a player report as a PDF. |

## How recommendations work

The current web application loads cricket records from `public/data/shots_data.csv` and `public/data/bowling_field_data.csv`. The TypeScript engine in `src/lib/stumpLogicEngine.ts` filters options based on the selected inputs and ranks matching records using weighted scoring and confidence calculations. The React interface presents the results and lets players experiment with different scenarios.

```text
Cricket CSV datasets
        |
        v
Input filtering + weighted recommendation engine
        |
        v
Batting / bowling suggestions and field-placement learning
        |
        v
Player history and PDF report
```

Confidence values are recommendation scores, not independently validated probabilities of success in a live match. The tool is designed to support practice and decision-making, not replace coaching.

## Technology

- React, TypeScript, Vite, Tailwind CSS and shadcn/ui for the interface
- Node.js and Express for the local API, with Google sign-in integration and JSON-backed storage
- CSV datasets and a TypeScript recommendation engine for strategy suggestions
- jsPDF for report generation
- Vitest and ESLint for development checks
- Capacitor configuration for mobile integration

## Local development

Run these commands from the repository root using a current Node.js LTS release and npm.

```sh
npm ci
npm run server
```

In a second terminal:

```sh
npm run dev
```

Open the URL printed by Vite. The frontend uses `VITE_API_URL` when configured, otherwise it connects to the API at `http://localhost:3001`. The protected strategy pages require sign-in; Google sign-in also depends on a compatible OAuth client configuration and authorized origin.

Before exposing a deployment publicly, configure authentication and storage appropriately for that environment. Do not commit real user records or private credentials.

## Development checks

```sh
npm run test
npm run lint
npm run build
```

These are the existing scripts defined in `package.json`.

## Repository guide

| Path | Purpose |
| --- | --- |
| `src/pages/` | Authentication, batting, bowling, field learning, and profile screens |
| `src/lib/stumpLogicEngine.ts` | Data loading, filtering, and recommendation scoring |
| `src/lib/pdfReport.ts` | Player PDF report generation |
| `public/data/` | Cricket strategy CSV inputs |
| `server.js` | Local Express API |
| `src/test/` | Vitest test setup and tests |

## Credits

Developed by SYNCDD Labs.

# Polymarket Trade Viewer

A small web app that shows the recent Polymarket trades of an Ethereum address, whether you paste a Polymarket proxy wallet or the wallet (EOA) that owns it.

**Status:** prototype built in one day (12 commits on 27 January 2026). It runs locally in development mode. It is not deployed.

## What it does

- Checks the address as you type and normalises it to its EIP-55 checksum form (viem).
- Derives the two Polymarket proxy wallets that an EOA can own on Polygon:
  - the **Safe proxy**, with `deriveSafe` from Polymarket's `@polymarket/builder-relayer-client` SDK;
  - the **Magic proxy**, with CREATE2 in viem: factory `0xaB45c5A4B0c941a2F231C04C3f49182e1A254052`, salt `keccak256(abi.encodePacked(eoa))`.
- Queries the public Polymarket Data API (`GET /activity?user=…&type=TRADE&limit=200`) for the address itself, the Safe proxy and the Magic proxy, in parallel. The first one with trades wins, in this order: the address itself, Safe, Magic.
- Lists each trade: date, buy or sell, market title with a link to polymarket.com, outcome, trader pseudonym, price, size, USDC amount (size × price) and a link to the transaction on Polygonscan.
- Shows which wallet was used and why, with copy-to-clipboard and a Polygonscan link.
- Handles loading, empty and error states (rate limit, timeout, API down) with a retry button.
- Keeps the address in the URL (`?eoa=0x…`), so a search can be shared and the browser back button works.

## How it is built

```mermaid
flowchart LR
    UI["React app<br/>Vite, port 5173"] -->|"GET /api/trades?eoa="| API["Express API<br/>port 3001"]
    API --> DER["Proxy derivation<br/>viem, Polymarket SDK"]
    API -->|"3 requests in parallel"| PM["data-api.polymarket.com<br/>/activity"]
```

- **Monorepo** managed with pnpm workspaces: `apps/frontend`, `apps/backend`, `packages/shared`.
- **Frontend:** React 19, Vite 6, Tailwind CSS 4, shadcn/ui (Radix) components, TanStack Query, sonner for toasts.
- **Backend:** Express 4 with one endpoint, `GET /api/trades`, plus `GET /api/health`. Calls to Polymarket have a 10 second timeout and their responses are validated with Zod.
- **Shared package:** Zod schemas and TypeScript types for trades, addresses, responses and error codes, used by both apps.
- **Tests:** Vitest, 211 test cases in 16 files: 62 for the backend (with Supertest), 105 for the frontend (Testing Library, happy-dom), 44 for the shared schemas. Both derivations are pinned by regression tests.
- **Size:** about 1,900 lines of TypeScript in 38 source files, tests excluded.

## How it was built

I built it with AI coding agents, following the BMAD Method: short specifications, then user stories, then implementation and code review story by story. I wrote the requirements and steered the agents story by story; the agents wrote the code and the tests. The planning documents stayed outside the repository; the commit messages follow the stories (2.2 to 3.4) and their review fixes.

## Run it

You need Node.js 20 or later and pnpm. npm must also be on your PATH: the root `dev` script calls it.

```bash
pnpm install
pnpm dev        # frontend on http://127.0.0.1:5173, backend on http://localhost:3001
pnpm -r test    # runs the tests of the three packages
```

No API key is needed. Optional backend variables:

| Variable | Default |
| --- | --- |
| `PORT` | `3001` |
| `POLYMARKET_API_BASE_URL` | `https://data-api.polymarket.com` |

The frontend calls `http://localhost:3001` directly (`apps/frontend/src/hooks/useTrades.ts`), so if you change `PORT`, change that line too.

## Repository layout

```
apps/
  backend/src/
    routes/trades.routes.ts    GET /api/trades: derive, fetch, select
    services/derivation.ts     Safe and Magic proxy derivation
    services/polymarket.ts     Data API client: timeout, errors, validation
  frontend/src/
    App.tsx                    page states: idle, loading, empty, error, results
    components/                trade list, trade row, address badge, states
    hooks/                     address validation, URL sync, trades query
packages/
  shared/src/schemas/          Zod schemas shared by both apps
```

## Limits and next steps

- Only the latest 200 trades per wallet, in one request: no pagination, no totals or profit and loss.
- Only trades (`type=TRADE`), only Polygon mainnet.
- The backend URL is hard-coded in the frontend and CORS only accepts `localhost` and `127.0.0.1`, so it is not ready to deploy. The Vite `/api` proxy is configured but not used.
- The Safe derivation uses deep imports from `@polymarket/builder-relayer-client` 0.0.8, which are not part of its public API and may break on update.
- The regression values in the derivation tests were not checked against on-chain data in this repository.
- There is no CI pipeline.

Next steps: read the API URL from an environment variable, add pagination and simple totals, then deploy.

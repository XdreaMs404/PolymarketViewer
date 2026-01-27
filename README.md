# Polymarket Trade Viewer

A web application to view Polymarket trading activity for any Ethereum address.

## Features

- 🔍 **EOA to Proxy Conversion** - Automatically derives Safe and Magic proxy addresses from EOAs
- 📊 **Trade Display** - Shows trading history with market details, prices, and outcomes
- 🔗 **Shareable Links** - URL state sync for sharing search results
- 🎨 **Modern UI** - Dark theme with responsive design

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [pnpm](https://pnpm.io/) package manager

```bash
# Install pnpm if not installed
npm install -g pnpm
```

### Installation

```bash
# Clone the repository
git clone https://github.com/XdreaMs404/PolymarketViewer.git
cd PolymarketViewer

# Install dependencies
pnpm install

# Start development servers
pnpm dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001

## Usage

### Search by Proxy Address (Leaderboard)

Paste a proxy address from the [Polymarket Leaderboard](https://polymarket.com/leaderboard):

```
0x2005d16a84ceefa912d4e380cd32e7ff827875ea  (RN1)
0x6a72f61820b26b1fe4d956e17b6dc2a1ea3033ee  (kch123)
0x006cc834cc092684f1b56626e23bedb3835c16ea  (Bleak-Lava)
```

### Search by EOA (Your Wallet)

Enter your MetaMask or MagicLink wallet address. The app will:
1. Derive your Safe proxy address
2. Derive your Magic proxy address
3. Check both for trading activity

## Technical Details

### Address Conversion (EOA → Proxy)

Polymarket uses proxy wallets for trading:

| Wallet Type | Derivation Method |
|-------------|-------------------|
| **Safe** (MetaMask) | `@polymarket/builder-relayer-client` SDK |
| **Magic** (Email) | CREATE2 with factory `0xaB45c5A4B0c941a2F231C04C3f49182e1A254052` |

### API

The backend fetches trades from Polymarket's Data API:
```
GET https://data-api.polymarket.com/activity?user={proxyAddress}&type=TRADE
```

## Project Structure

```
├── apps/
│   ├── frontend/     # React + Vite + TailwindCSS
│   └── backend/      # Express.js API
├── packages/
│   └── shared/       # Shared TypeScript schemas
```

## Tech Stack

- **Frontend**: React 19, Vite, TailwindCSS, TanStack Query
- **Backend**: Express.js, TypeScript
- **Shared**: Zod schemas, viem for Ethereum utils

## License

MIT

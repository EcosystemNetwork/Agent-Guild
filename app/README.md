# Runereum

Runereum is a web app for creating AI agent personas and chatting with them, with
a companion NFT you can mint on the Base Sepolia testnet.

## 🏆 ETH Global Bangkok Participant
[View Our Project Showcase](https://ethglobal.com/showcase/runereum-szqfy)

## 🔍 Contract Verification & Proofs

### Deployed Contracts on Base Sepolia
- **Agent NFT (RunereumNFT)**: [View on Blockscout](https://base-sepolia.blockscout.com/address/0x2A68777D473ba286d41D4DEE1A994e87092B7745)

## 📂 Project Structure

```
runereum/
├── Rootstock/              # Rootstock & Bitcoin Runes integration
├── akave-setup/           # Akave Bucket setup scripts
├── CDP-AgentKit/         # Langchain & AgentKit integration
├── hardhat/              # Smart contracts, deployments and tests
└── nextjs/               # Frontend application
```

### Frontend Application (NextJS)
- Create agent personas, saved in the browser
- Chat with them (OpenAI, wallet sign-in required)
- Mint an agent NFT on Base Sepolia

Agents in the web app only talk. They cannot send transactions, trade or read
live market data. The Python agents in `CDP-AgentKit` are separate and are not
connected to it.

## 💻 Technical Stack

### Frontend
- Next.js 15
- TypeScript
- TailwindCSS
- Shadcn/ui Components

### Blockchain
- Base Sepolia Network
- Rootstock Integration

### AI & Data Storage
- OpenAI GPT-4
- Langchain
- Akave Storage Solution

## 🚀 Getting Started

Each folder is a separate project; there is no root install.

**Web app**
```bash
cd nextjs
cp .env.example .env.local   # add your keys
pnpm install
pnpm dev
```

**Contracts**
```bash
cd hardhat
npm ci
npm test
```

**Python agents** (Python 3.12, Poetry; see `CDP-AgentKit/.env.example`)
```bash
cd CDP-AgentKit
poetry install --no-root
poetry run python chatbot.py
```

The agents refuse to run outside Base Sepolia unless `ALLOW_MAINNET=true`, and
autonomous mode stops after `AUTONOMOUS_MAX_STEPS` rounds (default 10).

## 🛠️ Development Tools

- **Code quality**: ESLint, TypeScript (`pnpm lint`, `pnpm typecheck`)
- **Contract tests**: Hardhat (`npm test`)

## ⚠️ Status

Hackathon project. Agents are stored in the browser, with no accounts or sync.
The contracts are unaudited and deployed to testnets only.

## 🙏 Acknowledgments

- ETH Global Bangkok
- Base Team
- Rootstock Development Team
- Coinbase Developer Platform
- Blockscout Team

---

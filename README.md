# ⚔️ GameFi NFT Marketplace

**Author:** Siddhesh Narvekar  
**Stack:** Hardhat v2 · Next.js 13 · Ethers v5 · ERC721 · Node 18

A fully local GameFi NFT Marketplace — mint, list, and buy gaming NFTs using MetaMask on a Hardhat local network.

---

## 🚀 Quick Setup (3 terminals)

### Prerequisites
- Node.js 18+
- MetaMask browser extension
- Git

---

### Terminal 1 — Install & compile contracts

```bash
cd gamefi-nft-marketplace
npm install
npx hardhat compile
```

---

### Terminal 2 — Start Hardhat local blockchain

```bash
npx hardhat node
```

Keep this running. It prints 20 test accounts with private keys — copy one for MetaMask.

---

### Terminal 3 — Deploy contracts + start frontend

```bash
# Deploy contracts (auto-copies ABIs to frontend)
npx hardhat run scripts/deploy.js --network localhost

# Install frontend deps and start dev server
cd frontend
npm install
npm run dev
```

Open: **http://localhost:3000**

---

## 🦊 MetaMask Setup

1. Open MetaMask → **Add a network manually**:
   - Network Name: `Hardhat Local`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency: `ETH`

2. **Import a test account**:
   - From Terminal 2 output, copy any private key (accounts have 10,000 ETH)
   - MetaMask → Import Account → Paste private key

3. Switch to the Hardhat Local network in MetaMask.

---

## 📁 Project Structure

```
gamefi-nft-marketplace/
├── contracts/
│   ├── GameFiNFT.sol           ERC721 with type & rarity
│   └── GameFiMarketplace.sol   list / buy / cancel
├── scripts/
│   └── deploy.js               deploys + exports ABIs
├── hardhat.config.js
├── frontend/
│   ├── pages/
│   │   ├── index.js            Marketplace (buy)
│   │   ├── mint.js             Mint new NFTs
│   │   └── my-nfts.js         Manage your collection
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── NFTCard.js
│   │   └── utils/
│   │       ├── web3.js         Ethers v5 helpers
│   │       └── useWallet.js    React wallet hook
│   └── styles/globals.css
```

---

## ✨ Features

| Feature | Details |
|---|---|
| Mint NFTs | 4 types × 4 rarities × custom name |
| List for Sale | Set ETH price + 0.001 ETH listing fee |
| Buy NFTs | Direct on-chain purchase |
| Cancel Listing | Reclaim NFT from marketplace |
| MetaMask | window.ethereum only, no Alchemy/Infura |
| Auto-connect | Re-connects on page refresh |
| Gaming Theme | Dark UI, Rajdhani font, rarity colors |

---

## ⚠️ Troubleshooting

**"Contracts not deployed yet"** — Run the deploy script (Terminal 3 first command)  
**MetaMask nonce error** — Settings → Advanced → Reset Account  
**Wrong network** — Switch MetaMask to Hardhat Local (Chain ID 31337)  
**Port 8545 in use** — Kill other Hardhat instances: `pkill -f hardhat`

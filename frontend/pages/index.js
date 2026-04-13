import { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import Navbar from "../src/components/Navbar";
import NFTCard from "../src/components/NFTCard";
import { useWallet } from "../src/utils/useWallet";
import { fetchMarketItems, buyNFT, getProvider } from "../src/utils/web3";

export default function Marketplace() {
  const { account, balance, signer, provider, connecting, error: walletErr, connect } = useWallet();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [txMsg, setTxMsg] = useState(null);
  const [txErr, setTxErr] = useState(null);
  const [contractError, setContractError] = useState(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setContractError(null);
    try {
      const prov = provider || (await getProvider());
      if (!prov) { setLoading(false); return; }
      const data = await fetchMarketItems(prov);
      setItems(data);
    } catch (e) {
      if (e.message.includes("not deployed")) setContractError(e.message);
      else setContractError("Failed to load market items. Is Hardhat node running?");
    } finally {
      setLoading(false);
    }
  }, [provider]);

  useEffect(() => { loadItems(); }, [loadItems]);

  async function handleBuy(item) {
    if (!signer) { alert("Please connect your wallet first."); return; }
    setTxMsg("Purchasing NFT...");
    setTxErr(null);
    try {
      await buyNFT({ signer, itemId: item.itemId, priceEth: item.price });
      setTxMsg("✅ Purchase successful!");
      await loadItems();
    } catch (e) {
      setTxErr(e.message || "Transaction failed");
      setTxMsg(null);
    }
  }

  return (
    <>
      <Head>
        <title>GameFi NFT Marketplace</title>
        <meta name="description" content="GameFi NFT Marketplace by Siddhesh Narvekar" />
      </Head>

      <Navbar
        account={account}
        balance={balance}
        onConnect={connect}
        connecting={connecting}
      />

      <main className="container" style={styles.main}>
        {/* Hero */}
        <div style={styles.hero}>
          <div style={styles.heroBadge}>⚔️ GameFi Universe</div>
          <h1 style={styles.heroTitle}>NFT Marketplace</h1>
          <p style={styles.heroSub}>Trade rare gaming characters, weapons & gear on-chain</p>
          <div style={styles.heroStats}>
            <div style={styles.stat}>
              <span style={styles.statNum}>{items.length}</span>
              <span style={styles.statLabel}>Listed</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.stat}>
              <span style={styles.statNum}>4</span>
              <span style={styles.statLabel}>Item Types</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.stat}>
              <span style={styles.statNum}>4</span>
              <span style={styles.statLabel}>Rarities</span>
            </div>
          </div>
        </div>

        {/* Network warning */}
        {account && (
          <div style={styles.networkNote}>
            💡 Make sure MetaMask is on <strong>Localhost 8545</strong> (Chain ID: 31337)
          </div>
        )}

        {/* Messages */}
        {walletErr && <div style={styles.errBox}>{walletErr}</div>}
        {txMsg && <div style={styles.successBox}>{txMsg}</div>}
        {txErr && <div style={styles.errBox}>{txErr}</div>}
        {contractError && (
          <div style={styles.errBox}>
            <strong>⚠️ Contract not found.</strong>
            <br />Run: <code style={styles.code}>npx hardhat node</code> then{" "}
            <code style={styles.code}>npx hardhat run scripts/deploy.js --network localhost</code>
          </div>
        )}

        {/* Items grid */}
        {loading ? (
          <div style={styles.center}>
            <div className="spinner" style={{ width: 36, height: 36 }} />
            <p style={{ color: "#475569", marginTop: 16 }}>Loading marketplace...</p>
          </div>
        ) : items.length === 0 && !contractError ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>🏪</div>
            <h3 style={styles.emptyTitle}>Marketplace is Empty</h3>
            <p style={styles.emptySub}>Mint some NFTs and list them for sale to get started.</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {items.map((item, i) => (
              <div key={item.itemId} style={{ animationDelay: `${i * 60}ms` }} className="animate-fade-in">
                <NFTCard item={item} onBuy={handleBuy} />
              </div>
            ))}
          </div>
        )}
      </main>

      <footer style={styles.footer}>
        <p>GameFi NFT Marketplace • Built by <strong>Siddhesh Narvekar</strong> • Hardhat + Next.js + Ethers v5</p>
      </footer>
    </>
  );
}

const styles = {
  main: { paddingTop: 40, paddingBottom: 60, minHeight: "calc(100vh - 64px)" },
  hero: { textAlign: "center", marginBottom: 48 },
  heroBadge: {
    display: "inline-block",
    background: "rgba(37,99,235,0.12)",
    border: "1px solid rgba(37,99,235,0.3)",
    borderRadius: 20,
    padding: "4px 14px",
    fontSize: 13,
    color: "#60a5fa",
    marginBottom: 16,
    letterSpacing: 1,
  },
  heroTitle: {
    fontFamily: "var(--font-display)",
    fontSize: "clamp(36px, 5vw, 60px)",
    fontWeight: 700,
    background: "linear-gradient(135deg, #e2e8f0 0%, #3b82f6 50%, #8b5cf6 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: 2,
    marginBottom: 12,
  },
  heroSub: { color: "#64748b", fontSize: 16, marginBottom: 32 },
  heroStats: { display: "flex", justifyContent: "center", alignItems: "center", gap: 24 },
  stat: { display: "flex", flexDirection: "column", alignItems: "center", gap: 2 },
  statNum: { fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700, color: "#3b82f6" },
  statLabel: { fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: 1 },
  statDivider: { width: 1, height: 32, background: "#1e3a5f" },
  networkNote: {
    background: "rgba(245,158,11,0.08)",
    border: "1px solid rgba(245,158,11,0.2)",
    borderRadius: 8,
    padding: "10px 16px",
    color: "#fbbf24",
    fontSize: 13,
    marginBottom: 24,
    textAlign: "center",
  },
  errBox: {
    background: "rgba(239,68,68,0.08)",
    border: "1px solid rgba(239,68,68,0.25)",
    borderRadius: 8,
    padding: "12px 16px",
    color: "#fca5a5",
    fontSize: 14,
    marginBottom: 24,
    lineHeight: 1.6,
  },
  successBox: {
    background: "rgba(16,185,129,0.08)",
    border: "1px solid rgba(16,185,129,0.25)",
    borderRadius: 8,
    padding: "12px 16px",
    color: "#6ee7b7",
    fontSize: 14,
    marginBottom: 24,
  },
  code: {
    background: "rgba(255,255,255,0.08)",
    borderRadius: 4,
    padding: "2px 6px",
    fontFamily: "monospace",
    fontSize: 13,
  },
  center: { display: "flex", flexDirection: "column", alignItems: "center", padding: "80px 0" },
  empty: { textAlign: "center", padding: "80px 0" },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontFamily: "var(--font-display)", fontSize: 24, color: "#e2e8f0", marginBottom: 8 },
  emptySub: { color: "#475569", fontSize: 15 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: 20,
  },
  footer: {
    borderTop: "1px solid #1e3a5f",
    padding: "20px 24px",
    textAlign: "center",
    color: "#334155",
    fontSize: 13,
  },
};

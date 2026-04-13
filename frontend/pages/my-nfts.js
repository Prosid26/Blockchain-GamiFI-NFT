import { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import Navbar from "../src/components/Navbar";
import NFTCard from "../src/components/NFTCard";
import { useWallet } from "../src/utils/useWallet";
import {
  getTokensOwnedByAddress,
  fetchMyListings,
  listNFT,
  cancelListing,
} from "../src/utils/web3";

export default function MyNFTs() {
  const { account, balance, signer, provider, connecting, error: walletErr, connect } = useWallet();

  const [ownedTokens, setOwnedTokens] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("owned"); // "owned" | "listed"
  const [txMsg, setTxMsg] = useState(null);
  const [txErr, setTxErr] = useState(null);

  // List modal state
  const [listModal, setListModal] = useState(null); // item to list
  const [listPrice, setListPrice] = useState("");
  const [listing, setListing] = useState(false);

  const loadData = useCallback(async () => {
    if (!account || !provider || !signer) return;
    setLoading(true);
    try {
      const [owned, listed] = await Promise.all([
        getTokensOwnedByAddress(provider, account),
        fetchMyListings(signer),
      ]);
      setOwnedTokens(owned);
      setMyListings(listed);
    } catch (e) {
      setTxErr("Failed to load NFTs. Is Hardhat node running?");
    } finally {
      setLoading(false);
    }
  }, [account, provider, signer]);

  useEffect(() => { loadData(); }, [loadData]);

  async function handleList(item) {
    setListModal(item);
    setListPrice("");
    setTxErr(null);
  }

  async function submitList() {
    if (!listPrice || isNaN(listPrice) || parseFloat(listPrice) <= 0) {
      setTxErr("Enter a valid price in ETH"); return;
    }
    setListing(true);
    setTxErr(null);
    setTxMsg(null);
    try {
      await listNFT({ signer, tokenId: listModal.tokenId, priceEth: listPrice });
      setTxMsg(`✅ ${listModal.name} listed for ${listPrice} ETH`);
      setListModal(null);
      await loadData();
    } catch (e) {
      setTxErr(e.message || "Listing failed");
    } finally {
      setListing(false);
    }
  }

  async function handleCancel(item) {
    if (!confirm(`Cancel listing for Token #${item.tokenId}?`)) return;
    setTxMsg(null);
    setTxErr(null);
    try {
      await cancelListing({ signer, itemId: item.itemId });
      setTxMsg("✅ Listing cancelled. NFT returned to your wallet.");
      await loadData();
    } catch (e) {
      setTxErr(e.message || "Cancel failed");
    }
  }

  const displayItems = tab === "owned" ? ownedTokens : myListings;

  return (
    <>
      <Head><title>My NFTs — GameFi</title></Head>
      <Navbar account={account} balance={balance} onConnect={connect} connecting={connecting} />

      <main className="container" style={styles.main}>
        <div style={styles.header}>
          <h1 style={styles.title}>My Collection</h1>
          <p style={styles.sub}>Manage your GameFi NFTs</p>
        </div>

        {!account ? (
          <div style={styles.connectPrompt}>
            <span style={{ fontSize: 40 }}>🎒</span>
            <p>Connect your wallet to view your NFTs</p>
            <button style={styles.connectBtn} onClick={connect} disabled={connecting}>
              {connecting ? <span className="spinner" /> : "Connect MetaMask"}
            </button>
          </div>
        ) : (
          <>
            {/* Stats bar */}
            <div style={styles.statsBar}>
              <div style={styles.statItem}>
                <span style={styles.statNum}>{ownedTokens.length}</span>
                <span style={styles.statLabel}>In Wallet</span>
              </div>
              <div style={styles.statDivider} />
              <div style={styles.statItem}>
                <span style={styles.statNum}>{myListings.length}</span>
                <span style={styles.statLabel}>Listed</span>
              </div>
              <div style={styles.statDivider} />
              <div style={styles.statItem}>
                <span style={styles.statNum}>{parseFloat(balance).toFixed(3)}</span>
                <span style={styles.statLabel}>ETH Balance</span>
              </div>
            </div>

            {/* Tabs */}
            <div style={styles.tabs}>
              <button
                style={{ ...styles.tab, ...(tab === "owned" ? styles.tabActive : {}) }}
                onClick={() => setTab("owned")}
              >
                🎒 In Wallet ({ownedTokens.length})
              </button>
              <button
                style={{ ...styles.tab, ...(tab === "listed" ? styles.tabActive : {}) }}
                onClick={() => setTab("listed")}
              >
                🏷️ Listed ({myListings.length})
              </button>
            </div>

            {/* Messages */}
            {walletErr && <div style={styles.errBox}>{walletErr}</div>}
            {txMsg && <div style={styles.successBox}>{txMsg}</div>}
            {txErr && !listModal && <div style={styles.errBox}>{txErr}</div>}

            {/* Grid */}
            {loading ? (
              <div style={styles.center}>
                <div className="spinner" style={{ width: 36, height: 36 }} />
                <p style={{ color: "#475569", marginTop: 16 }}>Loading your NFTs...</p>
              </div>
            ) : displayItems.length === 0 ? (
              <div style={styles.empty}>
                <span style={{ fontSize: 56 }}>{tab === "owned" ? "🎒" : "🏷️"}</span>
                <h3 style={styles.emptyTitle}>
                  {tab === "owned" ? "No NFTs in wallet" : "No active listings"}
                </h3>
                <p style={styles.emptySub}>
                  {tab === "owned"
                    ? "Mint some NFTs on the Mint page or buy from the marketplace."
                    : "List some of your NFTs from the 'In Wallet' tab."}
                </p>
              </div>
            ) : (
              <div style={styles.grid}>
                {displayItems.map((item, i) => (
                  <div key={item.tokenId || item.itemId} style={{ animationDelay: `${i * 50}ms` }} className="animate-fade-in">
                    <NFTCard
                      item={item}
                      onList={tab === "owned" ? handleList : undefined}
                      onCancel={tab === "listed" ? handleCancel : undefined}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* List Modal */}
      {listModal && (
        <div style={styles.overlay} onClick={() => setListModal(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>List for Sale</h2>
            <p style={styles.modalSub}>
              <strong style={{ color: "#e2e8f0" }}>{listModal.name}</strong> · Token #{listModal.tokenId}
            </p>

            <div style={styles.field}>
              <label style={styles.label}>Price (ETH)</label>
              <input
                style={styles.input}
                type="number"
                min="0.001"
                step="0.001"
                placeholder="0.05"
                value={listPrice}
                onChange={(e) => setListPrice(e.target.value)}
                autoFocus
              />
              <p style={styles.feeNote}>+ 0.001 ETH listing fee</p>
            </div>

            {txErr && <div style={styles.errBox}>{txErr}</div>}

            <div style={styles.modalBtns}>
              <button style={styles.cancelModalBtn} onClick={() => setListModal(null)}>
                Cancel
              </button>
              <button
                style={{ ...styles.listSubmitBtn, opacity: listing ? 0.7 : 1 }}
                onClick={submitList}
                disabled={listing}
              >
                {listing ? <><span className="spinner" /> Listing...</> : "List NFT"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const styles = {
  main: { paddingTop: 48, paddingBottom: 80, minHeight: "calc(100vh - 64px)" },
  header: { textAlign: "center", marginBottom: 40 },
  title: {
    fontFamily: "var(--font-display)",
    fontSize: "clamp(32px, 4vw, 52px)",
    fontWeight: 700,
    background: "linear-gradient(135deg, #e2e8f0, #8b5cf6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: 2, marginBottom: 10,
  },
  sub: { color: "#64748b", fontSize: 15 },
  connectPrompt: {
    display: "flex", flexDirection: "column", alignItems: "center",
    gap: 16, padding: "80px 0", color: "#475569", fontSize: 15,
  },
  connectBtn: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff", border: "none", borderRadius: 8,
    padding: "10px 28px", fontSize: 15, fontWeight: 600,
    cursor: "pointer", fontFamily: "var(--font-body)",
    display: "flex", alignItems: "center", gap: 8,
  },
  statsBar: {
    display: "flex", justifyContent: "center", alignItems: "center",
    gap: 32, marginBottom: 32,
    background: "#111827", border: "1px solid #1e3a5f",
    borderRadius: 12, padding: "16px 40px",
    width: "fit-content", margin: "0 auto 32px",
  },
  statItem: { display: "flex", flexDirection: "column", alignItems: "center", gap: 2 },
  statNum: { fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700, color: "#8b5cf6" },
  statLabel: { fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: 1 },
  statDivider: { width: 1, height: 28, background: "#1e3a5f" },
  tabs: { display: "flex", gap: 8, marginBottom: 28 },
  tab: {
    padding: "8px 20px", border: "1px solid #1e3a5f", borderRadius: 8,
    background: "transparent", color: "#475569", cursor: "pointer",
    fontSize: 14, fontWeight: 500, fontFamily: "var(--font-body)",
    transition: "all 0.2s",
  },
  tabActive: {
    borderColor: "#8b5cf6", background: "rgba(139,92,246,0.12)", color: "#a78bfa",
  },
  errBox: {
    background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
    borderRadius: 8, padding: "12px 16px", color: "#fca5a5",
    fontSize: 13, marginBottom: 20,
  },
  successBox: {
    background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)",
    borderRadius: 8, padding: "12px 16px", color: "#6ee7b7",
    fontSize: 14, marginBottom: 20,
  },
  center: { display: "flex", flexDirection: "column", alignItems: "center", padding: "60px 0" },
  empty: { textAlign: "center", padding: "60px 0" },
  emptyTitle: { fontFamily: "var(--font-display)", fontSize: 22, color: "#e2e8f0", marginTop: 16, marginBottom: 8 },
  emptySub: { color: "#475569", fontSize: 14 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
    gap: 20,
  },
  // Modal
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 200, backdropFilter: "blur(4px)",
  },
  modal: {
    background: "#111827", border: "1px solid #1e3a5f", borderRadius: 16,
    padding: 32, width: "100%", maxWidth: 400,
    display: "flex", flexDirection: "column", gap: 20,
  },
  modalTitle: { fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, color: "#e2e8f0" },
  modalSub: { color: "#64748b", fontSize: 14 },
  field: { display: "flex", flexDirection: "column", gap: 8 },
  label: { fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 1 },
  input: {
    background: "#0d1420", border: "1px solid #1e3a5f",
    borderRadius: 8, padding: "10px 14px", fontSize: 16,
    color: "#e2e8f0", fontFamily: "var(--font-body)", outline: "none",
  },
  feeNote: { fontSize: 12, color: "#475569" },
  modalBtns: { display: "flex", gap: 12 },
  cancelModalBtn: {
    flex: 1, background: "transparent", border: "1px solid #1e3a5f",
    borderRadius: 8, padding: "10px", color: "#64748b",
    cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 14, fontWeight: 600,
  },
  listSubmitBtn: {
    flex: 2,
    background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
    color: "#fff", border: "none", borderRadius: 8,
    padding: "10px", fontSize: 14, fontWeight: 700,
    cursor: "pointer", fontFamily: "var(--font-body)",
    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    transition: "opacity 0.2s",
  },
};

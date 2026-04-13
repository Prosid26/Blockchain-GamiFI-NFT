import { useState } from "react";
import Head from "next/head";
import Navbar from "../src/components/Navbar";
import { useWallet } from "../src/utils/useWallet";
import { mintNFT, ITEM_TYPES, RARITIES, RARITY_COLORS, TYPE_ICONS } from "../src/utils/web3";

const ITEM_SUGGESTIONS = {
  0: ["Dragon Knight", "Void Assassin", "Storm Mage", "Iron Berserker", "Shadow Ranger"],
  1: ["Shadow Blade", "Thunder Axe", "Void Staff", "Chaos Bow", "Soul Reaper"],
  2: ["Crystal Shield", "Phoenix Plate", "Mage Robe", "Shadow Cloak", "Dragon Helm"],
  3: ["Health Elixir", "Mana Flask", "Speed Brew", "Fire Potion", "Invisibility Vial"],
};

export default function MintPage() {
  const { account, balance, signer, connecting, error: walletErr, connect } = useWallet();

  const [form, setForm] = useState({ name: "", itemType: 0, rarity: 0 });
  const [minting, setMinting] = useState(false);
  const [mintedId, setMintedId] = useState(null);
  const [txErr, setTxErr] = useState(null);

  function set(key, val) {
    setForm((f) => ({ ...f, [key]: val }));
    if (key === "itemType") setForm((f) => ({ ...f, itemType: val, name: "" }));
  }

  async function handleMint() {
    if (!signer) { alert("Connect your wallet first."); return; }
    if (!form.name.trim()) { alert("Enter an item name."); return; }
    setMinting(true);
    setTxErr(null);
    setMintedId(null);
    try {
      const id = await mintNFT({ signer, name: form.name.trim(), itemType: form.itemType, rarity: form.rarity });
      setMintedId(id);
      setForm({ name: "", itemType: 0, rarity: 0 });
    } catch (e) {
      setTxErr(e.message || "Mint failed");
    } finally {
      setMinting(false);
    }
  }

  const rarityColor = RARITY_COLORS[form.rarity];

  return (
    <>
      <Head><title>Mint NFT — GameFi</title></Head>
      <Navbar account={account} balance={balance} onConnect={connect} connecting={connecting} />

      <main className="container" style={styles.main}>
        <div style={styles.header}>
          <h1 style={styles.title}>Forge New Item</h1>
          <p style={styles.sub}>Create a unique gaming NFT on the Hardhat local network</p>
        </div>

        {!account && (
          <div style={styles.connectPrompt}>
            <span style={{ fontSize: 32 }}>🔐</span>
            <p>Connect your wallet to mint NFTs</p>
            <button style={styles.connectBtn} onClick={connect} disabled={connecting}>
              {connecting ? <span className="spinner" /> : "Connect MetaMask"}
            </button>
          </div>
        )}

        {account && (
          <div style={styles.formWrap}>
            {/* Preview card */}
            <div style={styles.preview}>
              <div style={{ ...styles.previewCard, borderColor: rarityColor + "66" }}>
                <div style={{ ...styles.previewArt, background: `radial-gradient(circle, ${rarityColor}20 0%, #0d1420 70%)` }}>
                  <span style={{ fontSize: 80 }}>{TYPE_ICONS[form.itemType]}</span>
                </div>
                <div style={styles.previewInfo}>
                  <div style={styles.previewName}>{form.name || "Your Item Name"}</div>
                  <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                    <span style={{ ...styles.badge, background: rarityColor + "22", color: rarityColor, borderColor: rarityColor + "44" }}>
                      {RARITIES[form.rarity]}
                    </span>
                    <span style={{ ...styles.badge, background: "rgba(255,255,255,0.05)", color: "#94a3b8", borderColor: "#1e3a5f" }}>
                      {ITEM_TYPES[form.itemType]}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div style={styles.form}>
              {/* Item Type */}
              <div style={styles.field}>
                <label style={styles.label}>Item Type</label>
                <div style={styles.typeGrid}>
                  {ITEM_TYPES.map((t, i) => (
                    <button
                      key={i}
                      style={{ ...styles.typeBtn, ...(form.itemType === i ? styles.typeBtnActive : {}) }}
                      onClick={() => set("itemType", i)}
                    >
                      <span style={{ fontSize: 22 }}>{TYPE_ICONS[i]}</span>
                      <span style={{ fontSize: 12 }}>{t}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Rarity */}
              <div style={styles.field}>
                <label style={styles.label}>Rarity</label>
                <div style={styles.rarityGrid}>
                  {RARITIES.map((r, i) => (
                    <button
                      key={i}
                      style={{
                        ...styles.rarityBtn,
                        borderColor: form.rarity === i ? RARITY_COLORS[i] : "#1e3a5f",
                        background: form.rarity === i ? RARITY_COLORS[i] + "18" : "transparent",
                        color: form.rarity === i ? RARITY_COLORS[i] : "#475569",
                      }}
                      onClick={() => set("rarity", i)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name */}
              <div style={styles.field}>
                <label style={styles.label}>Item Name</label>
                <input
                  style={styles.input}
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder={`e.g. ${ITEM_SUGGESTIONS[form.itemType][0]}`}
                  maxLength={40}
                />
                <div style={styles.suggestions}>
                  {ITEM_SUGGESTIONS[form.itemType].map((s) => (
                    <button key={s} style={styles.suggChip} onClick={() => set("name", s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Errors & success */}
              {walletErr && <div style={styles.errBox}>{walletErr}</div>}
              {txErr && <div style={styles.errBox}>{txErr}</div>}
              {mintedId && (
                <div style={styles.successBox}>
                  ✅ NFT minted! Token ID: <strong>#{mintedId}</strong>
                  <br /><span style={{ fontSize: 12, opacity: 0.7 }}>Go to "My NFTs" to list it for sale.</span>
                </div>
              )}

              <button
                style={{ ...styles.mintBtn, opacity: minting ? 0.7 : 1 }}
                onClick={handleMint}
                disabled={minting}
              >
                {minting ? (
                  <><span className="spinner" /> Forging...</>
                ) : (
                  "⚒️ Forge NFT"
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

const styles = {
  main: { paddingTop: 48, paddingBottom: 80, minHeight: "calc(100vh - 64px)" },
  header: { textAlign: "center", marginBottom: 48 },
  title: {
    fontFamily: "var(--font-display)",
    fontSize: "clamp(32px, 4vw, 52px)",
    fontWeight: 700,
    background: "linear-gradient(135deg, #e2e8f0, #f59e0b)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: 2,
    marginBottom: 10,
  },
  sub: { color: "#64748b", fontSize: 15 },
  connectPrompt: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
    padding: "80px 0", color: "#475569", fontSize: 15,
  },
  connectBtn: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff", border: "none", borderRadius: 8,
    padding: "10px 28px", fontSize: 15, fontWeight: 600,
    cursor: "pointer", fontFamily: "var(--font-body)", display: "flex", alignItems: "center", gap: 8,
  },
  formWrap: {
    display: "grid",
    gridTemplateColumns: "1fr 1.6fr",
    gap: 40,
    maxWidth: 860,
    margin: "0 auto",
    alignItems: "start",
  },
  preview: { position: "sticky", top: 80 },
  previewCard: {
    background: "#111827",
    border: "1px solid",
    borderRadius: 16,
    overflow: "hidden",
    transition: "border-color 0.3s",
  },
  previewArt: {
    height: 200,
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "background 0.3s",
  },
  previewInfo: { padding: "14px 18px 18px" },
  previewName: { fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "#e2e8f0" },
  badge: {
    border: "1px solid", borderRadius: 4,
    padding: "2px 8px", fontSize: 11, fontWeight: 700,
    letterSpacing: 0.5, textTransform: "uppercase",
  },
  form: {
    background: "#111827",
    border: "1px solid #1e3a5f",
    borderRadius: 16,
    padding: 28,
    display: "flex", flexDirection: "column", gap: 24,
  },
  field: { display: "flex", flexDirection: "column", gap: 10 },
  label: { fontSize: 12, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: 1 },
  typeGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 },
  typeBtn: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
    padding: "10px 4px",
    background: "transparent", border: "1px solid #1e3a5f",
    borderRadius: 8, color: "#475569", cursor: "pointer",
    transition: "all 0.2s", fontFamily: "var(--font-body)",
  },
  typeBtnActive: {
    borderColor: "#3b82f6", background: "rgba(59,130,246,0.12)", color: "#60a5fa",
  },
  rarityGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 },
  rarityBtn: {
    padding: "8px 4px", border: "1px solid",
    borderRadius: 8, fontSize: 12, fontWeight: 700,
    cursor: "pointer", background: "transparent",
    letterSpacing: 0.5, transition: "all 0.2s", fontFamily: "var(--font-body)",
  },
  input: {
    background: "#0d1420", border: "1px solid #1e3a5f",
    borderRadius: 8, padding: "10px 14px",
    fontSize: 15, color: "#e2e8f0", fontFamily: "var(--font-body)",
    outline: "none", width: "100%",
  },
  suggestions: { display: "flex", flexWrap: "wrap", gap: 6 },
  suggChip: {
    background: "rgba(255,255,255,0.04)", border: "1px solid #1e3a5f",
    borderRadius: 4, padding: "3px 10px", fontSize: 12,
    color: "#64748b", cursor: "pointer", fontFamily: "var(--font-body)",
    transition: "all 0.15s",
  },
  errBox: {
    background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
    borderRadius: 8, padding: "12px 16px", color: "#fca5a5", fontSize: 13,
  },
  successBox: {
    background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.25)",
    borderRadius: 8, padding: "12px 16px", color: "#6ee7b7", fontSize: 14, lineHeight: 1.7,
  },
  mintBtn: {
    background: "linear-gradient(135deg, #d97706, #b45309)",
    color: "#fff", border: "none", borderRadius: 10,
    padding: "14px", fontSize: 16, fontWeight: 700,
    cursor: "pointer", fontFamily: "var(--font-display)",
    letterSpacing: 1, display: "flex", alignItems: "center",
    justifyContent: "center", gap: 8, transition: "opacity 0.2s",
  },
};

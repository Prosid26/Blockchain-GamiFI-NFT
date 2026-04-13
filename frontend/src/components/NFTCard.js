import { ITEM_TYPES, RARITIES, RARITY_COLORS, TYPE_ICONS } from "../utils/web3";

const ITEM_ART = {
  0: ["🐲", "🧙", "⚡", "🦸", "🥷"],   // Characters
  1: ["⚔️", "🗡️", "🪄", "🏹", "💣"],   // Weapons
  2: ["🛡️", "🧣", "🪖", "💍", "🧤"],   // Armor
  3: ["🧪", "💊", "🍶", "✨", "🔮"],   // Potions
};

function getArt(tokenId, itemType) {
  const arr = ITEM_ART[itemType] || ITEM_ART[0];
  return arr[(parseInt(tokenId) - 1) % arr.length];
}

export default function NFTCard({ item, onBuy, onList, onCancel, isOwner, listingMode }) {
  const rarityColor = RARITY_COLORS[item.rarity ?? 0];
  const rarityName = RARITIES[item.rarity ?? 0];
  const typeName = ITEM_TYPES[item.itemType ?? 0];
  const typeIcon = TYPE_ICONS[item.itemType ?? 0];
  const art = getArt(item.tokenId || item.itemId, item.itemType ?? 0);

  return (
    <div style={{ ...styles.card, borderColor: rarityColor + "44" }}>
      {/* Rarity glow */}
      <div style={{ ...styles.glow, background: `radial-gradient(circle, ${rarityColor}22 0%, transparent 70%)` }} />

      {/* Art area */}
      <div style={styles.artWrap}>
        <div style={{ ...styles.artBg, background: `radial-gradient(circle, ${rarityColor}15 0%, #111827 70%)` }}>
          <span style={styles.art}>{art}</span>
        </div>
        <div style={{ ...styles.rarityBadge, background: rarityColor + "22", borderColor: rarityColor + "55", color: rarityColor }}>
          {rarityName}
        </div>
        <div style={styles.typeBadge}>
          {typeIcon} {typeName}
        </div>
      </div>

      {/* Info */}
      <div style={styles.info}>
        <div style={styles.name}>{item.name || `GameFi #${item.tokenId}`}</div>
        <div style={styles.tokenId}>Token #{item.tokenId || item.itemId}</div>

        {item.price && (
          <div style={styles.priceRow}>
            <span style={styles.priceLabel}>Price</span>
            <span style={styles.price}>{item.price} ETH</span>
          </div>
        )}

        {item.seller && (
          <div style={styles.seller}>
            Seller: {item.seller.slice(0, 6)}…{item.seller.slice(-4)}
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={styles.actions}>
        {onBuy && (
          <button style={styles.buyBtn} onClick={() => onBuy(item)}>
            Buy Now
          </button>
        )}
        {onList && (
          <button style={styles.listBtn} onClick={() => onList(item)}>
            List for Sale
          </button>
        )}
        {onCancel && (
          <button style={styles.cancelBtn} onClick={() => onCancel(item)}>
            Cancel Listing
          </button>
        )}
      </div>
    </div>
  );
}

const styles = {
  card: {
    position: "relative",
    background: "#111827",
    border: "1px solid",
    borderRadius: 12,
    overflow: "hidden",
    transition: "transform 0.2s, box-shadow 0.2s",
    cursor: "default",
    animation: "fadeIn 0.4s ease both",
  },
  glow: {
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    zIndex: 0,
  },
  artWrap: {
    position: "relative",
    height: 160,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  artBg: {
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  art: { fontSize: 72, filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.5))" },
  rarityBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    border: "1px solid",
    borderRadius: 4,
    padding: "2px 8px",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  typeBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    background: "rgba(0,0,0,0.5)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 4,
    padding: "2px 8px",
    fontSize: 11,
    color: "#94a3b8",
  },
  info: { padding: "12px 16px", zIndex: 1, position: "relative" },
  name: {
    fontFamily: "var(--font-display)",
    fontSize: 18,
    fontWeight: 700,
    color: "#e2e8f0",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  tokenId: { fontSize: 12, color: "#475569", marginBottom: 8 },
  priceRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "rgba(37,99,235,0.08)",
    border: "1px solid rgba(37,99,235,0.2)",
    borderRadius: 6,
    padding: "6px 10px",
    marginBottom: 6,
  },
  priceLabel: { fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 1 },
  price: { fontSize: 16, fontWeight: 700, color: "#3b82f6", fontFamily: "var(--font-display)" },
  seller: { fontSize: 11, color: "#475569", fontFamily: "monospace" },
  actions: { padding: "0 16px 14px", zIndex: 1, position: "relative" },
  buyBtn: {
    width: "100%",
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "10px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "var(--font-body)",
    letterSpacing: 0.5,
  },
  listBtn: {
    width: "100%",
    background: "linear-gradient(135deg, #059669, #047857)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "10px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "var(--font-body)",
  },
  cancelBtn: {
    width: "100%",
    background: "rgba(239,68,68,0.1)",
    color: "#ef4444",
    border: "1px solid rgba(239,68,68,0.3)",
    borderRadius: 8,
    padding: "10px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "var(--font-body)",
  },
};

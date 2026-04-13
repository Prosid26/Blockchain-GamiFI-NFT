import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

export default function Navbar({ account, balance, onConnect, connecting }) {
  const router = useRouter();

  const navLinks = [
    { href: "/", label: "Marketplace" },
    { href: "/mint", label: "Mint NFT" },
    { href: "/my-nfts", label: "My NFTs" },
  ];

  const shortAddr = account
    ? `${account.slice(0, 6)}…${account.slice(-4)}`
    : null;

  return (
    <nav style={styles.nav}>
      <div className="container" style={styles.inner}>
        {/* Logo */}
        <Link href="/" style={styles.logo}>
          <span style={styles.logoIcon}>⚔️</span>
          <span style={styles.logoText}>GameFi</span>
          <span style={styles.logoSub}>NFT Market</span>
        </Link>

        {/* Nav links */}
        <div style={styles.links}>
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              style={{
                ...styles.link,
                ...(router.pathname === l.href ? styles.linkActive : {}),
              }}
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Wallet */}
        <div style={styles.wallet}>
          {account ? (
            <div style={styles.accountBadge}>
              <div style={styles.dot} />
              <div>
                <div style={styles.addr}>{shortAddr}</div>
                <div style={styles.bal}>{parseFloat(balance).toFixed(4)} ETH</div>
              </div>
            </div>
          ) : (
            <button
              style={styles.connectBtn}
              onClick={onConnect}
              disabled={connecting}
            >
              {connecting ? <span className="spinner" /> : "Connect Wallet"}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    background: "rgba(8,12,20,0.9)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid #1e3a5f",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  inner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: 64,
    gap: 24,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    textDecoration: "none",
    flexShrink: 0,
  },
  logoIcon: { fontSize: 22 },
  logoText: {
    fontFamily: "var(--font-display)",
    fontSize: 22,
    fontWeight: 700,
    color: "#3b82f6",
    letterSpacing: 1,
  },
  logoSub: {
    fontFamily: "var(--font-display)",
    fontSize: 14,
    color: "#475569",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  links: { display: "flex", gap: 4, flex: 1, justifyContent: "center" },
  link: {
    padding: "6px 16px",
    borderRadius: 6,
    fontSize: 14,
    fontWeight: 500,
    color: "#94a3b8",
    textDecoration: "none",
    transition: "all 0.2s",
    fontFamily: "var(--font-body)",
    letterSpacing: 0.5,
  },
  linkActive: {
    color: "#3b82f6",
    background: "rgba(59,130,246,0.1)",
    border: "1px solid rgba(59,130,246,0.2)",
  },
  wallet: { flexShrink: 0 },
  connectBtn: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "8px 20px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "var(--font-body)",
    display: "flex",
    alignItems: "center",
    gap: 8,
    transition: "opacity 0.2s",
  },
  accountBadge: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "rgba(30,58,95,0.4)",
    border: "1px solid #1e3a5f",
    borderRadius: 8,
    padding: "6px 12px",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#10b981",
    boxShadow: "0 0 6px #10b981",
    flexShrink: 0,
  },
  addr: { fontSize: 13, fontWeight: 600, color: "#e2e8f0", fontFamily: "monospace" },
  bal: { fontSize: 11, color: "#94a3b8" },
};

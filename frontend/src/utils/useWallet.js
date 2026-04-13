import { useState, useEffect, useCallback } from "react";
import { connectWallet, getProvider } from "../utils/web3";
import { ethers } from "ethers";

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState("0");
  const [signer, setSigner] = useState(null);
  const [provider, setProvider] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [chainId, setChainId] = useState(null);

  const refreshBalance = useCallback(async (addr, prov) => {
    if (!addr || !prov) return;
    try {
      const bal = await prov.getBalance(addr);
      setBalance(ethers.utils.formatEther(bal));
    } catch {}
  }, []);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      const result = await connectWallet();
      setAccount(result.address);
      setBalance(result.balance);
      setSigner(result.signer);
      setProvider(result.provider);
      setChainId(result.chainId);
    } catch (e) {
      setError(e.message);
    } finally {
      setConnecting(false);
    }
  }, []);

  // Auto-connect if previously connected
  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return;
    const tryAutoConnect = async () => {
      const prov = await getProvider();
      if (!prov) return;
      const accounts = await prov.listAccounts();
      if (accounts.length > 0) {
        await connect();
      }
    };
    tryAutoConnect();
  }, []);

  // Listen for account/chain changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return;

    const handleAccounts = async (accounts) => {
      if (accounts.length === 0) {
        setAccount(null);
        setSigner(null);
        setBalance("0");
      } else {
        await connect();
      }
    };
    const handleChain = () => connect();

    window.ethereum.on("accountsChanged", handleAccounts);
    window.ethereum.on("chainChanged", handleChain);
    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccounts);
      window.ethereum.removeListener("chainChanged", handleChain);
    };
  }, [connect]);

  // Refresh balance every 15s
  useEffect(() => {
    if (!account || !provider) return;
    const interval = setInterval(() => refreshBalance(account, provider), 15000);
    return () => clearInterval(interval);
  }, [account, provider, refreshBalance]);

  return { account, balance, signer, provider, connecting, error, chainId, connect };
}

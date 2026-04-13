import { ethers } from "ethers";

// Contract addresses and ABIs are loaded from the deployed contracts
let _addresses = null;
let _marketplaceABI = null;
let _nftABI = null;

async function loadContracts() {
  if (_addresses) return { addresses: _addresses, marketplaceABI: _marketplaceABI, nftABI: _nftABI };
  try {
    const addresses = (await import("../contracts/addresses.json")).default;
    const marketplace = (await import("../contracts/GameFiMarketplace.json")).default;
    const nft = (await import("../contracts/GameFiNFT.json")).default;
    _addresses = addresses;
    _marketplaceABI = marketplace.abi;
    _nftABI = nft.abi;
    return { addresses, marketplaceABI: marketplace.abi, nftABI: nft.abi };
  } catch (e) {
    throw new Error("Contracts not deployed yet. Please run: npx hardhat run scripts/deploy.js --network localhost");
  }
}

export async function connectWallet() {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask not found. Please install MetaMask.");
  }
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  const signer = provider.getSigner();
  const address = await signer.getAddress();
  const balance = await provider.getBalance(address);
  const network = await provider.getNetwork();

  return {
    provider,
    signer,
    address,
    balance: ethers.utils.formatEther(balance),
    chainId: network.chainId,
  };
}

export async function getProvider() {
  if (typeof window === "undefined" || !window.ethereum) return null;
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  return provider;
}

export async function getContracts(signerOrProvider) {
  const { addresses, marketplaceABI, nftABI } = await loadContracts();
  const marketplace = new ethers.Contract(addresses.marketplace, marketplaceABI, signerOrProvider);
  const nft = new ethers.Contract(addresses.nft, nftABI, signerOrProvider);
  return { marketplace, nft, addresses };
}

export async function mintNFT({ signer, name, itemType, rarity }) {
  const { nft } = await getContracts(signer);
  const address = await signer.getAddress();
  const uri = `data:application/json;base64,${btoa(
    JSON.stringify({ name, itemType, rarity, creator: address })
  )}`;
  const tx = await nft.mintNFT(address, uri, name, itemType, rarity);
  const receipt = await tx.wait();
  const event = receipt.events?.find((e) => e.event === "NFTMinted");
  return event?.args?.tokenId?.toString();
}

export async function listNFT({ signer, tokenId, priceEth }) {
  const { marketplace, nft, addresses } = await getContracts(signer);
  const listingFee = await marketplace.getListingFee();

  // Approve marketplace if needed
  const isApproved = await nft.isApprovedForAll(await signer.getAddress(), addresses.marketplace);
  if (!isApproved) {
    const approveTx = await nft.setApprovalForAll(addresses.marketplace, true);
    await approveTx.wait();
  }

  const price = ethers.utils.parseEther(priceEth.toString());
  const tx = await marketplace.listItem(addresses.nft, tokenId, price, { value: listingFee });
  await tx.wait();
}

export async function buyNFT({ signer, itemId, priceEth }) {
  const { marketplace, addresses } = await getContracts(signer);
  const price = ethers.utils.parseEther(priceEth.toString());
  const tx = await marketplace.buyItem(addresses.nft, itemId, { value: price });
  await tx.wait();
}

export async function cancelListing({ signer, itemId }) {
  const { marketplace, addresses } = await getContracts(signer);
  const tx = await marketplace.cancelListing(addresses.nft, itemId);
  await tx.wait();
}

export async function fetchMarketItems(provider) {
  const { marketplace } = await getContracts(provider);
  const items = await marketplace.fetchMarketItems();
  return items.map(normalizeItem);
}

export async function fetchMyNFTs(signer) {
  const { marketplace } = await getContracts(signer);
  const items = await marketplace.fetchMyNFTs();
  return items.map(normalizeItem);
}

export async function fetchMyListings(signer) {
  const { marketplace } = await getContracts(signer);
  const items = await marketplace.fetchItemsListed();
  return items.map(normalizeItem);
}

export async function getTokensOwnedByAddress(provider, address) {
  const { nft } = await getContracts(provider);
  const total = await nft.totalSupply();
  const owned = [];
  for (let i = 1; i <= total.toNumber(); i++) {
    try {
      const owner = await nft.ownerOf(i);
      if (owner.toLowerCase() === address.toLowerCase()) {
        const name = await nft.itemName(i);
        const type = await nft.itemType(i);
        const rarity = await nft.itemRarity(i);
        owned.push({ tokenId: i.toString(), name, itemType: type, rarity });
      }
    } catch {}
  }
  return owned;
}

function normalizeItem(item) {
  return {
    itemId: item.itemId.toString(),
    tokenId: item.tokenId.toString(),
    seller: item.seller,
    owner: item.owner,
    price: ethers.utils.formatEther(item.price),
    sold: item.sold,
    active: item.active,
  };
}

export const ITEM_TYPES = ["Character", "Weapon", "Armor", "Potion"];
export const RARITIES = ["Common", "Rare", "Epic", "Legendary"];
export const RARITY_COLORS = {
  0: "#9ca3af",
  1: "#3b82f6",
  2: "#a855f7",
  3: "#f59e0b",
};
export const TYPE_ICONS = { 0: "⚔️", 1: "🗡️", 2: "🛡️", 3: "🧪" };

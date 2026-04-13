const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // 1. Deploy Marketplace first (NFT needs marketplace address)
  const Marketplace = await hre.ethers.getContractFactory("GameFiMarketplace");
  const marketplace = await Marketplace.deploy();
  await marketplace.deployed();
  console.log("✅ GameFiMarketplace deployed to:", marketplace.address);

  // 2. Deploy NFT with marketplace address
  const NFT = await hre.ethers.getContractFactory("GameFiNFT");
  const nft = await NFT.deploy(marketplace.address);
  await nft.deployed();
  console.log("✅ GameFiNFT deployed to:", nft.address);

  // 3. Save contract addresses + ABIs to frontend
  const frontendDir = path.join(__dirname, "../frontend/src/contracts");
  if (!fs.existsSync(frontendDir)) {
    fs.mkdirSync(frontendDir, { recursive: true });
  }

  // Save addresses
  const addresses = {
    marketplace: marketplace.address,
    nft: nft.address,
    network: "localhost",
    chainId: 31337,
    deployedAt: new Date().toISOString(),
  };
  fs.writeFileSync(
    path.join(frontendDir, "addresses.json"),
    JSON.stringify(addresses, null, 2)
  );
  console.log("✅ Contract addresses saved to frontend/src/contracts/addresses.json");

  // Save Marketplace ABI
  const marketplaceArtifact = await hre.artifacts.readArtifact("GameFiMarketplace");
  fs.writeFileSync(
    path.join(frontendDir, "GameFiMarketplace.json"),
    JSON.stringify(marketplaceArtifact, null, 2)
  );

  // Save NFT ABI
  const nftArtifact = await hre.artifacts.readArtifact("GameFiNFT");
  fs.writeFileSync(
    path.join(frontendDir, "GameFiNFT.json"),
    JSON.stringify(nftArtifact, null, 2)
  );
  console.log("✅ Contract ABIs saved to frontend/src/contracts/");

  // 4. Mint some sample NFTs for demo
  console.log("\n🎮 Minting sample gaming NFTs...");
  const sampleItems = [
    { name: "Shadow Blade", type: 1, rarity: 2, uri: "ipfs://Qm_shadow_blade" },
    { name: "Dragon Knight", type: 0, rarity: 3, uri: "ipfs://Qm_dragon_knight" },
    { name: "Crystal Shield", type: 2, rarity: 1, uri: "ipfs://Qm_crystal_shield" },
    { name: "Void Assassin", type: 0, rarity: 2, uri: "ipfs://Qm_void_assassin" },
    { name: "Thunder Axe", type: 1, rarity: 3, uri: "ipfs://Qm_thunder_axe" },
  ];

  for (const item of sampleItems) {
    const tx = await nft.mintNFT(
      deployer.address,
      item.uri,
      item.name,
      item.type,
      item.rarity
    );
    await tx.wait();
    console.log(`  ✓ Minted: ${item.name}`);
  }

  console.log("\n🚀 Deployment complete!");
  console.log("   Marketplace:", marketplace.address);
  console.log("   NFT:        ", nft.address);
  console.log("\n📝 Next steps:");
  console.log("   1. Keep 'npx hardhat node' running");
  console.log("   2. Run: cd frontend && npm run dev");
  console.log("   3. Add Hardhat network to MetaMask (localhost:8545, chainId: 31337)");
  console.log("   4. Import a Hardhat test account private key into MetaMask");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

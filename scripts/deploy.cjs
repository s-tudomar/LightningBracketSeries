const hre = require("hardhat");

async function main() {
  console.log("\n🚀 Deploying Lightning Bracket Series...\n");
  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deploying from:", deployer.address);
  console.log("💰 Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH\n");

  const Contract = await hre.ethers.getContractFactory("LightningBracketSeries");
  const contract = await Contract.deploy();
  await contract.waitForDeployment();
  const address = await contract.getAddress();

  console.log("✅ Deployed to:", address);
  console.log("\n📝 Update frontend/src/constants/contracts.ts:");
  console.log(`   LIGHTNING_BRACKET_SERIES_ADDRESS = "${address}"\n`);
  console.log("🔗 Sepolia Etherscan:");
  console.log(`   https://sepolia.etherscan.io/address/${address}\n`);
}

main().then(() => process.exit(0)).catch((error) => {
  console.error(error);
  process.exit(1);
});

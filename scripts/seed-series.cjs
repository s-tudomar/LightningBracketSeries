const hre = require("hardhat");

async function main() {
  console.log("\n🌱 Seeding Lightning Bracket Series with test data...\n");

  const contractAddress = "0xb8eF65BbA82FA269a7f5E7D309721Fb87b899AE6";
  const [deployer] = await hre.ethers.getSigners();

  console.log("📍 Seeding from:", deployer.address);
  console.log("💰 Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH\n");

  const contract = await hre.ethers.getContractAt("LightningBracketSeries", contractAddress);

  // Series 1: Active - Short duration (15 minutes)
  console.log("Creating Series 1: Cyber Showdown 2077 (15 min)...");
  try {
    const tx1 = await contract.createReplicaSeries(
      "series-cyber-2077",
      "Cyber Showdown 2077",
      hre.ethers.parseEther("0.001"),
      15 * 60 // 15 minutes
    );
    await tx1.wait();
    console.log("✅ Series 1 created\n");
  } catch (error) {
    console.log("⚠️  Series 1 already exists or error:", error.message, "\n");
  }

  // Series 2: Active - Medium duration (1 hour)
  console.log("Creating Series 2: Neon Nights Battle (1 hour)...");
  try {
    const tx2 = await contract.createReplicaSeries(
      "series-neon-nights",
      "Neon Nights Battle",
      hre.ethers.parseEther("0.0005"),
      60 * 60 // 1 hour
    );
    await tx2.wait();
    console.log("✅ Series 2 created\n");
  } catch (error) {
    console.log("⚠️  Series 2 already exists or error:", error.message, "\n");
  }

  // Series 3: Active - Long duration (3 hours)
  console.log("Creating Series 3: Data Heist Championship (3 hours)...");
  try {
    const tx3 = await contract.createReplicaSeries(
      "series-data-heist",
      "Data Heist Championship",
      hre.ethers.parseEther("0.002"),
      3 * 60 * 60 // 3 hours
    );
    await tx3.wait();
    console.log("✅ Series 3 created\n");
  } catch (error) {
    console.log("⚠️  Series 3 already exists or error:", error.message, "\n");
  }

  // Series 4: Active - Very short (11 minutes - just above minimum)
  console.log("Creating Series 4: Lightning Strike (11 min)...");
  try {
    const tx4 = await contract.createReplicaSeries(
      "series-lightning-strike",
      "Lightning Strike",
      hre.ethers.parseEther("0.00035"), // Minimum fee
      11 * 60 // 11 minutes
    );
    await tx4.wait();
    console.log("✅ Series 4 created\n");
  } catch (error) {
    console.log("⚠️  Series 4 already exists or error:", error.message, "\n");
  }

  // Series 5: Active - Very long (24 hours)
  console.log("Creating Series 5: Quantum Nexus Marathon (24 hours)...");
  try {
    const tx5 = await contract.createReplicaSeries(
      "series-quantum-nexus",
      "Quantum Nexus Marathon",
      hre.ethers.parseEther("0.0015"),
      24 * 60 * 60 // 24 hours
    );
    await tx5.wait();
    console.log("✅ Series 5 created\n");
  } catch (error) {
    console.log("⚠️  Series 5 already exists or error:", error.message, "\n");
  }

  // Series 6: Active - 30 minutes
  console.log("Creating Series 6: Neural Network Clash (30 min)...");
  try {
    const tx6 = await contract.createReplicaSeries(
      "series-neural-network",
      "Neural Network Clash",
      hre.ethers.parseEther("0.0008"),
      30 * 60 // 30 minutes
    );
    await tx6.wait();
    console.log("✅ Series 6 created\n");
  } catch (error) {
    console.log("⚠️  Series 6 already exists or error:", error.message, "\n");
  }

  console.log("✅ Seeding completed!");
  console.log("\n📊 Summary:");
  console.log("   - 6 test series created");
  console.log("   - Durations: 11min, 15min, 30min, 1hr, 3hrs, 24hrs");
  console.log("   - Entry fees: 0.00035 - 0.002 ETH");
  console.log("\n🔗 View on contract:");
  console.log(`   https://sepolia.etherscan.io/address/${contractAddress}\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

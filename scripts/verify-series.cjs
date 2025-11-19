const hre = require("hardhat");

async function main() {
  console.log("\n🔍 Verifying test series data...\n");

  const contractAddress = "0xb8eF65BbA82FA269a7f5E7D309721Fb87b899AE6";
  const contract = await hre.ethers.getContractAt("LightningBracketSeries", contractAddress);

  // Get all series IDs
  const seriesIds = await contract.listReplicaSeriesIds();
  console.log(`📋 Total Series: ${seriesIds.length}\n`);

  // Display each series
  for (let i = 0; i < seriesIds.length; i++) {
    const id = seriesIds[i];
    const series = await contract.getReplicaSeries(id);
    const lockTime = new Date(Number(series.lockTime) * 1000);
    const now = new Date();
    const timeLeft = Math.max(0, (lockTime - now) / 1000 / 60);

    console.log(`Series ${i + 1}: ${series.headline}`);
    console.log(`   ID: ${id}`);
    console.log(`   Entry Fee: ${hre.ethers.formatEther(series.entryFee)} ETH`);
    console.log(`   Lock Time: ${lockTime.toLocaleString()}`);
    console.log(`   Time Left: ${Math.floor(timeLeft)} minutes`);
    console.log(`   Prize Pool: ${hre.ethers.formatEther(series.prizePool)} ETH`);
    console.log(`   Status: ${series.settled ? 'Settled' : series.cancelled ? 'Cancelled' : 'Active'}`);
    console.log();
  }

  console.log("✅ Verification complete!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

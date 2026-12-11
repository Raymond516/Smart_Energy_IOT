const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

async function main() {
  const EnergyData = await hre.ethers.getContractFactory("EnergyData");
  const energyData = await EnergyData.deploy();
  await energyData.deployed();

  console.log("✅ EnergyData deployed to:", energyData.address);

  const configPath = path.join(__dirname, "../config/contractInfo.json");
  const contractInfo = {
    address: energyData.address,
    abiPath: "artifacts/contracts/EnergyData.sol/EnergyData.json",
    networkUrl: "http://127.0.0.1:8545",
  };

  fs.writeFileSync(configPath, JSON.stringify(contractInfo, null, 2));
  console.log("📝 Updated config/contractInfo.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

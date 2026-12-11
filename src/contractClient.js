const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");

function getEnergyContract() {
  const configPath = path.join(__dirname, "../config/contractInfo.json");
  const info = JSON.parse(fs.readFileSync(configPath, "utf8"));

  const abiFullPath = path.join(__dirname, "..", info.abiPath);
  const artifact = JSON.parse(fs.readFileSync(abiFullPath, "utf8"));

  const provider = new ethers.providers.JsonRpcProvider(info.networkUrl);
  const signer = provider.getSigner(0);
  const contract = new ethers.Contract(info.address, artifact.abi, signer);

  return { provider, signer, contract, info };
}

module.exports = { getEnergyContract };

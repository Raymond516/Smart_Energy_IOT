const { getEnergyContract } = require("../src/contractClient");

async function main() {
  const { provider, contract } = getEnergyContract();
  const network = await provider.getNetwork();
  const code = await provider.getCode(contract.address);
  const blockNumber = await provider.getBlockNumber();
  const count = await contract.getCount();

  console.log("🌐 chainId:", network.chainId);
  console.log("✅ Contract:", contract.address);
  console.log("📦 Code length:", code.length);
  console.log("🧱 Block:", blockNumber);
  console.log("📊 getCount():", count.toNumber());

  if (count.toNumber() > 0) {
    const lastIndex = count.toNumber() - 1;
    const lastRecord = await contract.getRecord(lastIndex);
    console.log(`📦 getRecord(${lastIndex}):`, lastRecord);
  }
}

main().catch(console.error);

const mqtt = require("mqtt");
const crypto = require("crypto");
const { getEnergyContract } = require("./src/contractClient");

const BROKER_URL = "mqtt://127.0.0.1:1884";
const TOPIC = "smart-energy/binus/data";

const { contract } = getEnergyContract();
const client = mqtt.connect(BROKER_URL);

let txQueue = Promise.resolve();

function enqueueTx(task) {
  txQueue = txQueue.then(task).catch((err) => {
    console.error("❌ Blockchain tx error:", err.message);
  });
  return txQueue;
}

client.on("connect", () => {
  console.log(`✅ Processor connected to MQTT: ${BROKER_URL}`);
  client.subscribe(TOPIC, (err) => {
    if (!err) console.log(`📥 Subscribed to topic: ${TOPIC}`);
  });
});

client.on("error", (err) => {
  console.error("❌ MQTT Processor error:", err.message);
});

client.on("message", (topic, message) => {
  try {
    const raw = message.toString();
    const data = JSON.parse(raw);
    const dataHash = crypto.createHash("sha256").update(raw).digest("hex");

    console.log(`⚡ Received ${data.deviceId} (${data.watt}W) -> Hash: ${dataHash.slice(0, 12)}...`);

    enqueueTx(async () => {
      const tx = await contract.storeData(data.deviceId, dataHash);
      await tx.wait();
      console.log("✅ Stored on-chain! Tx:", tx.hash);
    });
  } catch (error) {
    console.error("❌ Failed to process message:", error.message);
  }
});

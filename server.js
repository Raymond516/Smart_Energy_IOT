const express = require("express");
const mqtt = require("mqtt");
const path = require("path");
const net = require("net");
const aedesPkg = require("aedes");
const { getEnergyContract } = require("./src/contractClient");

const app = express();
const PORT = 3000;
const MQTT_PORT = 1884;
const BROKER_URL = `mqtt://127.0.0.1:${MQTT_PORT}`;
const DATA_TOPIC = "smart-energy/binus/data";
const CONTROL_TOPIC = "smart-energy/binus/control";

app.use(express.static(path.join(__dirname, "public")));

let latestSensor = null;
const sensorHistory = [];
let mqttClient = null;
let sensorActive = true;

async function init() {
  const broker =
    aedesPkg.Aedes && typeof aedesPkg.Aedes.createBroker === "function"
      ? await aedesPkg.Aedes.createBroker()
      : typeof aedesPkg === "function"
      ? aedesPkg()
      : new aedesPkg.Aedes();

  const mqttServer = net.createServer((socket) => broker.handle(socket));

  mqttServer.listen(MQTT_PORT, "127.0.0.1", () => {
    console.log(`📡 Local MQTT Broker running at ${BROKER_URL}`);

    mqttClient = mqtt.connect(BROKER_URL);
    mqttClient.on("connect", () => {
      console.log("🌐 Dashboard server connected to local MQTT");
      mqttClient.subscribe(DATA_TOPIC);
    });

    mqttClient.on("message", (topic, message) => {
      if (topic !== DATA_TOPIC) return;
      try {
        const data = JSON.parse(message.toString());
        const now = new Date().toISOString();
        const ts = data.timestamp || data.timeStamp || now;
        latestSensor = { ...data, timestamp: ts, updatedAt: now };

        sensorHistory.push({
          deviceId: data.deviceId,
          watt: Number(data.watt),
          timestamp: ts,
        });
        if (sensorHistory.length > 20) sensorHistory.shift();
      } catch (e) {
        console.error("Invalid MQTT JSON:", e.message);
      }
    });
  });

  // Endpoint untuk mematikan / menyalakan sensor dari dashboard
  app.post("/api/sensor/toggle", (req, res) => {
    sensorActive = !sensorActive;
    if (mqttClient && mqttClient.connected) {
      mqttClient.publish(CONTROL_TOPIC, JSON.stringify({ active: sensorActive }), { retain: true });
    }
    console.log(sensorActive ? "▶️ Dashboard turned sensor ON" : "⏹️ Dashboard turned sensor OFF");
    res.json({ active: sensorActive });
  });

  app.get("/sensor-history", (req, res) => {
    res.json(sensorHistory);
  });

  app.get("/api/dashboard", async (req, res) => {
    try {
      const { provider, contract, info } = getEnergyContract();
      const latestBlock = await provider.getBlockNumber();
      const countBN = await contract.getCount();
      const totalRecords = countBN.toNumber();

      const records = [];
      const start = Math.max(0, totalRecords - 30);
      for (let i = totalRecords - 1; i >= start; i--) {
        const rec = await contract.getRecord(i);
        records.push({
          index: i,
          deviceId: rec[0],
          hash: rec[1],
          timestamp: rec[2].toNumber() * 1000,
        });
      }

      res.json({
        contractAddress: info.address,
        latestBlock,
        totalRecords,
        latestSensor,
        sensorActive,
        records,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  app.listen(PORT, () => {
    console.log(`🚀 Smart Energy IoT Dashboard running at http://localhost:${PORT}`);
  });
}

init().catch((err) => console.error("❌ Failed to start server:", err));

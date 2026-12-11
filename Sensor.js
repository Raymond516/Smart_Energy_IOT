const mqtt = require("mqtt");

const BROKER_URL = "mqtt://127.0.0.1:1884";
const DATA_TOPIC = "smart-energy/binus/data";
const CONTROL_TOPIC = "smart-energy/binus/control";
const DEVICES = ["sensor-001", "sensor-002"];

let isRunning = true;

console.log(`🔄 Connecting sensor to ${BROKER_URL}...`);
const client = mqtt.connect(BROKER_URL);

client.on("connect", () => {
  console.log(`📡 Sensor connected to MQTT broker: ${BROKER_URL}`);
  client.subscribe(CONTROL_TOPIC);

  setInterval(() => {
    if (!isRunning) return;

    const deviceId = DEVICES[Math.floor(Math.random() * DEVICES.length)];
    const payload = {
      deviceId,
      watt: Math.floor(Math.random() * 400) + 150,
      timestamp: new Date().toISOString(),
    };

    client.publish(DATA_TOPIC, JSON.stringify(payload));
    console.log("📤 Published:", payload);
  }, 3000);
});

client.on("message", (topic, message) => {
  if (topic === CONTROL_TOPIC) {
    try {
      const cmd = JSON.parse(message.toString());
      isRunning = Boolean(cmd.active);
      console.log(isRunning ? "▶️ Sensor STARTED from dashboard" : "⏸️ Sensor STOPPED from dashboard");
    } catch (e) {
      console.error("Invalid control command:", e.message);
    }
  }
});

client.on("error", (err) => {
  console.error("❌ MQTT Sensor error:", err.message);
});

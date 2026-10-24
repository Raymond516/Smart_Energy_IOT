const mqtt = require("mqtt");

const BROKER_URL = "mqtt://broker.hivemq.com";

const TOPIC = "jaliko/smart-energy/energy/data";

const client= mqtt.connect(BROKER_URL, {
    connectTimeout: 10_000,
    reconnectPeriod:2_000,
});

client.on("connect", () => {
    console.log ("sensor connected to MQTT broker:", BROKER_URL);

    setInterval(() => {
        const payload = {
            deviceId: "sensor-001",
            watt: Math.floor(Math.random()*1000) + 1,//1.1000
            timeStamp: new Date().toISOString(),
        };

        const message = JSON.stringify(payload);

        client.publish(TOPIC, message, {qos:0}, (err) => {
            if(err) {
                console.error("Publish error:", err.message);
            } else {
                console.log ("Publised:", message);
            }
        });
    }, 5000);
});


client.on("reconnect", () => console.log("Reconnecting..."));
client.on("error", (err)=> console.error("MQTT error:", err.message));
client.on("close", () => console.log("Connection closed"));
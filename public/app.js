let cachedRecords = [];
let lastSensorUpdatedAt = null;
let wattChart = null;

function shortenHash(hash) {
  if (!hash || hash.length < 18) return hash;
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
}

function copyHash(fullHash, btn) {
  navigator.clipboard.writeText(fullHash).then(() => {
    const original = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => {
      btn.textContent = original;
    }, 1200);
  });
}

function updateToggleButton(isActive) {
  const btn = document.getElementById("toggleSensorBtn");
  if (!btn) return;
  if (isActive) {
    btn.textContent = "Turn Off";
    btn.classList.remove("on");
    btn.classList.add("off");
  } else {
    btn.textContent = "Turn On";
    btn.classList.remove("off");
    btn.classList.add("on");
  }
}

async function toggleSensor() {
  const btn = document.getElementById("toggleSensorBtn");
  btn.disabled = true;
  try {
    const res = await fetch("/api/sensor/toggle", { method: "POST" });
    const data = await res.json();
    updateToggleButton(data.active);
  } catch (err) {
    console.error("Failed to toggle sensor:", err);
  } finally {
    btn.disabled = false;
  }
}

function updateLiveIndicator() {
  const dot = document.getElementById("liveDot");
  const text = document.getElementById("liveText");
  if (!lastSensorUpdatedAt) {
    dot.classList.remove("online");
    text.textContent = "Offline";
    return;
  }
  const diffSeconds = (Date.now() - new Date(lastSensorUpdatedAt).getTime()) / 1000;
  if (diffSeconds < 10) {
    dot.classList.add("online");
    text.textContent = "Live";
  } else {
    dot.classList.remove("online");
    text.textContent = "Stale (>10s)";
  }
}

function renderTable() {
  const filter = document.getElementById("deviceFilter").value;
  const tbody = document.getElementById("recordsBody");

  const filtered = filter === "all"
    ? cachedRecords
    : cachedRecords.filter((r) => r.deviceId === filter);

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">No records found for selected filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .slice(0, 10)
    .map(
      (r) => `
      <tr>
        <td>${r.index}</td>
        <td><span class="badge">${r.deviceId}</span></td>
        <td class="mono" title="${r.hash}">${shortenHash(r.hash)}</td>
        <td><button class="btn-copy" onclick="copyHash('${r.hash}', this)">Copy Hash</button></td>
        <td>${new Date(r.timestamp).toLocaleString()}</td>
      </tr>
    `
    )
    .join("");
}

function initChart() {
  const ctx = document.getElementById("wattChart").getContext("2d");
  wattChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: [],
      datasets: [
        {
          label: "Power (Watt)",
          data: [],
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.1)",
          borderWidth: 2,
          tension: 0.3,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      animation: false,
      scales: {
        y: { beginAtZero: true },
      },
    },
  });
}

async function fetchChartHistory() {
  try {
    const res = await fetch("/sensor-history");
    const history = await res.json();
    if (!wattChart) return;

    wattChart.data.labels = history.map((h) =>
      `${new Date(h.timestamp).toLocaleTimeString()} (${h.deviceId})`
    );
    wattChart.data.datasets[0].data = history.map((h) => h.watt);
    wattChart.update("none");
  } catch (err) {
    console.error("Failed to fetch sensor history:", err);
  }
}

async function fetchDashboard() {
  try {
    const res = await fetch("/api/dashboard");
    const data = await res.json();
    if (data.error) return;

    document.getElementById("latestBlock").textContent = data.latestBlock;
    document.getElementById("totalRecords").textContent = data.totalRecords;
    document.getElementById("contractAddress").textContent = data.contractAddress;

    if (typeof data.sensorActive === "boolean") {
      updateToggleButton(data.sensorActive);
    }

    if (data.latestSensor) {
      lastSensorUpdatedAt = data.latestSensor.updatedAt;
      document.getElementById("sensorDevice").textContent = data.latestSensor.deviceId;
      document.getElementById("sensorWatt").textContent = `${data.latestSensor.watt} W`;
      document.getElementById("sensorTimestamp").textContent = new Date(data.latestSensor.timestamp).toLocaleString();
      document.getElementById("sensorUpdated").textContent = new Date(data.latestSensor.updatedAt).toLocaleString();
    }

    cachedRecords = data.records || [];
    renderTable();
    updateLiveIndicator();
  } catch (err) {
    console.error("Failed to fetch dashboard:", err);
  }
}

document.getElementById("deviceFilter").addEventListener("change", renderTable);

initChart();
fetchDashboard();
fetchChartHistory();
setInterval(() => {
  fetchDashboard();
  fetchChartHistory();
}, 2000);
setInterval(updateLiveIndicator, 1000);

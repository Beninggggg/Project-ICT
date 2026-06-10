const backendBaseUrl = (window.APP_CONFIG && window.APP_CONFIG.backendBaseUrl) || "../sistemiot";
const historyBody = document.getElementById("history-body");
const refreshButton = document.getElementById("refresh-history");
const tabs = document.querySelectorAll(".history-tab");

let activeType = "sensor";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderRows(rows) {
  if (!rows.length) {
    historyBody.innerHTML = '<tr><td colspan="7" class="history-empty">Belum ada data history.</td></tr>';
    return;
  }

  historyBody.innerHTML = rows.map((row) => `
    <tr>
      <td>${escapeHtml(row.id)}</td>
      <td>${escapeHtml(row.serial_number)}</td>
      <td>${escapeHtml(row.sensor_actuator)}</td>
      <td>${escapeHtml(row.name)}</td>
      <td>${escapeHtml(row.value)}</td>
      <td>${escapeHtml(row.mqtt_topic)}</td>
      <td>${escapeHtml(row.created_time)}</td>
    </tr>
  `).join("");
}

function loadHistory() {
  historyBody.innerHTML = '<tr><td colspan="7" class="history-empty">Memuat data...</td></tr>';

  fetch(`${backendBaseUrl}/api/history-data.php?type=${encodeURIComponent(activeType)}&limit=100`)
    .then((response) => response.json())
    .then((payload) => {
      if (!payload.success) {
        throw new Error(payload.message || "Data gagal dimuat");
      }
      renderRows(payload.data || []);
    })
    .catch((error) => {
      historyBody.innerHTML = `<tr><td colspan="7" class="history-empty">${escapeHtml(error.message)}</td></tr>`;
    });
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    activeType = tab.dataset.type;
    loadHistory();
  });
});

refreshButton.addEventListener("click", loadHistory);
loadHistory();

/* Q&A page logic */

document.addEventListener("DOMContentLoaded", () => {
  renderSelectionBadge("selection-badge");
  applySelectionToLinks();
  showConfigWarning("config-warning");
  loadQa();
});

async function loadQa() {
  const selection = getSelectedConfig();
  let data = { headers: [], rows: [] };
  let usedSample = false;

  if (isConfigured(selection.testConfig.qaSheetUrl)) {
    try {
      data = await fetchPublicSheet(selection.testConfig.qaSheetUrl);
    } catch (error) {
      usedSample = true;
      data.headers = Object.keys(SAMPLE_QA[0] || {});
      data.rows = SAMPLE_QA;
    }
  } else {
    usedSample = true;
    data.headers = Object.keys(SAMPLE_QA[0] || {});
    data.rows = SAMPLE_QA;
  }

  if (usedSample) {
    showFetchWarning("fetch-warning");
  }

  const items = normalizeQaRows(data.rows);
  renderQa(items);
  setupCopy(items);
}

function normalizeQaRows(rows) {
  return rows.map((row) => {
    const question = row.Question || row.question || row.Q || row.q || row["Short Question"] || "";
    const answer = row.Answer || row.answer || row.A || row.a || row["Short Answer"] || "";
    return { Question: question, Answer: answer };
  }).filter((item) => String(item.Question).trim().length > 0 || String(item.Answer).trim().length > 0);
}

function renderQa(items) {
  const grid = document.getElementById("qa-grid");
  const summary = document.getElementById("qa-summary");
  if (!grid || !summary) {
    return;
  }

  if (!items.length) {
    grid.innerHTML = "";
    summary.textContent = "No Q&A items found yet.";
    return;
  }

  grid.innerHTML = items
    .map((item) => {
      return `<div class="qa-card"><h3>${escapeHtml(item.Question)}</h3><p>${escapeHtml(item.Answer)}</p></div>`;
    })
    .join("");

  summary.textContent = `${items.length} Q&A item${items.length === 1 ? "" : "s"}`;
}

function setupCopy(items) {
  const copyBtn = document.getElementById("copy-qa-html");
  const status = document.getElementById("copy-status");
  if (!copyBtn || !status) {
    return;
  }

  copyBtn.addEventListener("click", async () => {
    const html = buildQaHtml(items);
    try {
      await downloadAsClipboard(html);
      status.textContent = "HTML copied to clipboard.";
    } catch (error) {
      status.textContent = "Copy failed. Use the export tool instead.";
    }
  });
}

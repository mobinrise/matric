/* Q&A export tool logic */

document.addEventListener("DOMContentLoaded", () => {
  renderSelectionBadge("selection-badge");
  applySelectionToLinks();
  showConfigWarning("config-warning");
  loadQaExport();
});

async function loadQaExport() {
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

  const items = data.rows.map((row) => {
    return {
      Question: row.Question || row.question || row.Q || row.q || row["Short Question"] || "",
      Answer: row.Answer || row.answer || row.A || row.a || row["Short Answer"] || ""
    };
  }).filter((item) => String(item.Question).trim().length > 0 || String(item.Answer).trim().length > 0);

  const html = buildQaHtml(items);
  const textarea = document.getElementById("qa-export-text");
  if (textarea) {
    textarea.value = html;
  }

  const copyBtn = document.getElementById("copy-export");
  const status = document.getElementById("copy-export-status");
  if (copyBtn && status) {
    copyBtn.addEventListener("click", async () => {
      try {
        await downloadAsClipboard(html);
        status.textContent = "HTML copied.";
      } catch (error) {
        status.textContent = "Copy failed. Select and copy manually.";
      }
    });
  }
}

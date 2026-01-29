/* Config generator tool logic */

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("csv-input");
  const fileInput = document.getElementById("csv-file");
  const output = document.getElementById("config-output");
  const generateBtn = document.getElementById("generate-config");
  const copyBtn = document.getElementById("copy-config");
  const status = document.getElementById("generate-status");
  const copyStatus = document.getElementById("copy-status");

  function sanitizeUrl(value) {
    return String(value || "").trim();
  }

  function parseCsvRows(text) {
    return parseCsv(text).filter((row) => row.some((cell) => String(cell).trim().length > 0));
  }

  function buildConfigFromRows(rows) {
    const chapterTitles = getChapterList().reduce((acc, chapter) => {
      acc[chapter.key] = chapter.title;
      return acc;
    }, {});
    const chapters = {};
    rows.forEach((row, index) => {
      if (index === 0 && row[0] && row[0].toLowerCase().includes("chapter")) {
        return;
      }

      const chapter = String(row[0] || "").trim();
      const test = String(row[1] || "").trim().toUpperCase();
      const formUrl = sanitizeUrl(row[2]);
      const resultsUrl = sanitizeUrl(row[3]);
      const qaUrl = sanitizeUrl(row[4]);

      if (!chapter || !test) {
        return;
      }

      if (!chapters[chapter]) {
        const title = chapterTitles[chapter] || `Chapter ${chapter}`;
        chapters[chapter] = { title, tests: {} };
      }

      chapters[chapter].tests[test] = {
        formEmbedUrl: formUrl,
        resultsSheetUrl: resultsUrl,
        qaSheetUrl: qaUrl
      };
    });

    return {
      chapters,
      GOOGLE_FORM_EMBED_URL: "",
      RESULTS_SHEET_PUBLIC_URL: "",
      QA_SHEET_PUBLIC_URL: ""
    };
  }

  function stringifyConfig(config) {
    return `const CONFIG = ${JSON.stringify(config, null, 2)};`;
  }

  function handleGenerate() {
    if (!input || !output) {
      return;
    }
    const rows = parseCsvRows(input.value || "");
    if (!rows.length) {
      output.value = "";
      if (status) {
        status.textContent = "Paste CSV data first.";
      }
      return;
    }

    const config = buildConfigFromRows(rows);
    output.value = stringifyConfig(config);
    if (status) {
      status.textContent = "CONFIG generated. Review titles as needed.";
    }
  }

  if (generateBtn) {
    generateBtn.addEventListener("click", handleGenerate);
  }

  if (fileInput && input) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) {
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        input.value = String(reader.result || "");
        if (status) {
          status.textContent = "CSV loaded. Click Generate CONFIG.";
        }
      };
      reader.onerror = () => {
        if (status) {
          status.textContent = "Failed to read CSV file.";
        }
      };
      reader.readAsText(file);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await downloadAsClipboard(output.value || "");
        if (copyStatus) {
          copyStatus.textContent = "Output copied.";
        }
      } catch (error) {
        if (copyStatus) {
          copyStatus.textContent = "Copy failed. Select and copy manually.";
        }
      }
    });
  }
});

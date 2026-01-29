/* Shared helpers for the Chemistry 10th MCQ site */

const SAMPLE_RESULTS = [
  {
    "Student Name": "Amina Rahman",
    "Class": "10-A",
    "Chapter": "Chemical Equilibrium",
    "Score": "18/20",
    "Date": "2026-01-20"
  },
  {
    "Student Name": "David Kim",
    "Class": "10-B",
    "Chapter": "Acids, Bases and Salts",
    "Score": "16/20",
    "Date": "2026-01-21"
  },
  {
    "Student Name": "Sara Patel",
    "Class": "10-A",
    "Chapter": "Organic Chemistry",
    "Score": "19/20",
    "Date": "2026-01-22"
  }
];

const SAMPLE_QA = [
  {
    "Question": "What is dynamic equilibrium?",
    "Answer": "A state where forward and reverse reactions occur at equal rates."
  },
  {
    "Question": "Define a base according to Arrhenius.",
    "Answer": "A substance that increases OH- ion concentration in aqueous solution."
  },
  {
    "Question": "What is an organic compound?",
    "Answer": "A compound primarily composed of carbon and hydrogen."
  }
];

const DEFAULT_SELECTION = { chapter: "1", test: "A" };
const STORAGE_KEYS = { chapter: "chem10_selectedChapter", test: "chem10_selectedTest" };

function isConfigured(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function normalizeChapter(value) {
  const num = Number.parseInt(value, 10);
  if (Number.isNaN(num) || num < 1 || num > 8) {
    return null;
  }
  return String(num);
}

function normalizeTest(value) {
  const test = String(value || "").toUpperCase();
  return test === "A" || test === "B" ? test : null;
}

function getStoredSelection() {
  try {
    const chapter = normalizeChapter(localStorage.getItem(STORAGE_KEYS.chapter));
    const test = normalizeTest(localStorage.getItem(STORAGE_KEYS.test));
    if (chapter && test) {
      return { chapter, test };
    }
  } catch (error) {
    return null;
  }
  return null;
}

function setSelection(chapter, test) {
  try {
    localStorage.setItem(STORAGE_KEYS.chapter, chapter);
    localStorage.setItem(STORAGE_KEYS.test, test);
  } catch (error) {
    // Ignore storage errors in private mode.
  }
}

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const chapterParam = normalizeChapter(params.get("chapter"));
  const testParam = normalizeTest(params.get("test"));

  if (!chapterParam && !testParam) {
    return null;
  }

  const stored = getStoredSelection() || DEFAULT_SELECTION;
  return {
    chapter: chapterParam || stored.chapter,
    test: testParam || stored.test
  };
}

function getSelectedKeys() {
  const urlSelection = readUrlParams();
  if (urlSelection) {
    setSelection(urlSelection.chapter, urlSelection.test);
    return urlSelection;
  }

  const stored = getStoredSelection();
  if (stored) {
    return stored;
  }

  setSelection(DEFAULT_SELECTION.chapter, DEFAULT_SELECTION.test);
  return DEFAULT_SELECTION;
}

function getLegacyConfig() {
  const legacy = {
    formEmbedUrl: (CONFIG && CONFIG.GOOGLE_FORM_EMBED_URL) ? CONFIG.GOOGLE_FORM_EMBED_URL : "",
    resultsSheetUrl: (CONFIG && CONFIG.RESULTS_SHEET_PUBLIC_URL) ? CONFIG.RESULTS_SHEET_PUBLIC_URL : "",
    qaSheetUrl: (CONFIG && CONFIG.QA_SHEET_PUBLIC_URL) ? CONFIG.QA_SHEET_PUBLIC_URL : ""
  };
  legacy.hasAny = [legacy.formEmbedUrl, legacy.resultsSheetUrl, legacy.qaSheetUrl].some(isConfigured);
  return legacy;
}

function getChaptersConfig() {
  return (CONFIG && CONFIG.chapters) ? CONFIG.chapters : {};
}

function getTestConfig(chapterKey, testKey) {
  const chapters = getChaptersConfig();
  const legacy = getLegacyConfig();
  const chapter = chapters[chapterKey] || {};
  const tests = chapter.tests || {};
  const testConfig = tests[testKey] || {};

  const config = {
    formEmbedUrl: testConfig.formEmbedUrl || "",
    resultsSheetUrl: testConfig.resultsSheetUrl || "",
    qaSheetUrl: testConfig.qaSheetUrl || ""
  };

  if (chapterKey === "1" && testKey === "A" && legacy.hasAny) {
    if (!isConfigured(config.formEmbedUrl)) {
      config.formEmbedUrl = legacy.formEmbedUrl;
    }
    if (!isConfigured(config.resultsSheetUrl)) {
      config.resultsSheetUrl = legacy.resultsSheetUrl;
    }
    if (!isConfigured(config.qaSheetUrl)) {
      config.qaSheetUrl = legacy.qaSheetUrl;
    }
  }

  return {
    chapterTitle: chapter.title || `Chapter ${chapterKey}`,
    testConfig: config
  };
}

function getSelectedConfig() {
  const selection = getSelectedKeys();
  const { chapterTitle, testConfig } = getTestConfig(selection.chapter, selection.test);
  const missing = {
    formEmbedUrl: !isConfigured(testConfig.formEmbedUrl),
    resultsSheetUrl: !isConfigured(testConfig.resultsSheetUrl),
    qaSheetUrl: !isConfigured(testConfig.qaSheetUrl)
  };
  const isAvailable = !missing.formEmbedUrl && !missing.resultsSheetUrl && !missing.qaSheetUrl;

  return {
    chapterKey: selection.chapter,
    testKey: selection.test,
    chapterTitle,
    testConfig,
    missing,
    isAvailable
  };
}

function buildPageLinkWithSelection(path, selection) {
  const link = path || "";
  if (!link || link.startsWith("http") || link.startsWith("mailto:") || link.startsWith("#")) {
    return link;
  }
  const separator = link.includes("?") ? "&" : "?";
  return `${link}${separator}chapter=${selection.chapter}&test=${selection.test}`;
}

function applySelectionToLinks(selectionOverride) {
  const selection = selectionOverride || getSelectedKeys();
  document.querySelectorAll("a[data-preserve-selection='true']").forEach((anchor) => {
    const href = anchor.getAttribute("href");
    anchor.setAttribute("href", buildPageLinkWithSelection(href, selection));
  });
}

function renderSelectionBadge(containerId) {
  const badge = document.getElementById(containerId);
  if (!badge) {
    return;
  }
  const selection = getSelectedConfig();
  badge.textContent = `Chapter ${selection.chapterKey} - Test ${selection.testKey}`;
}

function showBanner(containerId, message) {
  const container = document.getElementById(containerId);
  if (!container) {
    return;
  }
  container.innerHTML = `<div class="banner">${message}</div>`;
}

function showConfigWarning(containerId) {
  const selection = getSelectedConfig();
  const missing = selection.missing.formEmbedUrl || selection.missing.resultsSheetUrl || selection.missing.qaSheetUrl;
  if (missing) {
    showBanner(containerId, "Configure <strong>config.js</strong> with your published Google Form and Sheet URLs.");
  }
}

function showFetchWarning(containerId) {
  showBanner(containerId, "Using sample data - check sheet publish/share or config URLs.");
}

function getChapterList() {
  const chapters = getChaptersConfig();
  const list = [];
  for (let i = 1; i <= 8; i += 1) {
    const key = String(i);
    list.push({
      key,
      title: (chapters[key] && chapters[key].title) ? chapters[key].title : `Chapter ${key}`
    });
  }
  return list;
}

function buildQaHtml(items) {
  return items
    .map((item) => {
      const question = escapeHtml(item.Question || item.question || "Question");
      const answer = escapeHtml(item.Answer || item.answer || "Answer");
      return `<div><h3>${question}</h3><p>${answer}</p></div>`;
    })
    .join("");
}

function initIndexPage() {
  const selection = getSelectedKeys();
  const chapterSelect = document.getElementById("chapter-select");
  const testSelect = document.getElementById("test-select");
  const startButton = document.getElementById("start-button");
  const chapterGrid = document.getElementById("chapter-grid");

  if (chapterSelect) {
    chapterSelect.innerHTML = getChapterList()
      .map((chapter) => `<option value="${chapter.key}">${chapter.title}</option>`)
      .join("");
    chapterSelect.value = selection.chapter;
  }

  if (testSelect) {
    testSelect.innerHTML = ["A", "B"].map((test) => `<option value="${test}">Test ${test}</option>`).join("");
    testSelect.value = selection.test;
  }

  function updateSelectionFromInputs() {
    const chapter = chapterSelect ? chapterSelect.value : selection.chapter;
    const test = testSelect ? testSelect.value : selection.test;
    setSelection(chapter, test);
    const link = buildPageLinkWithSelection("quiz.html", { chapter, test });
    if (startButton) {
      startButton.setAttribute("href", link);
    }
    applySelectionToLinks({ chapter, test });
  }

  if (chapterSelect) {
    chapterSelect.addEventListener("change", updateSelectionFromInputs);
  }
  if (testSelect) {
    testSelect.addEventListener("change", updateSelectionFromInputs);
  }

  updateSelectionFromInputs();

  if (chapterGrid) {
    chapterGrid.innerHTML = getChapterList()
      .map((chapter) => {
        const testA = getTestConfig(chapter.key, "A");
        const testB = getTestConfig(chapter.key, "B");
        const selectionA = { chapter: chapter.key, test: "A" };
        const selectionB = { chapter: chapter.key, test: "B" };
        const completeA = testA.testConfig && isConfigured(testA.testConfig.formEmbedUrl) && isConfigured(testA.testConfig.resultsSheetUrl) && isConfigured(testA.testConfig.qaSheetUrl);
        const completeB = testB.testConfig && isConfigured(testB.testConfig.formEmbedUrl) && isConfigured(testB.testConfig.resultsSheetUrl) && isConfigured(testB.testConfig.qaSheetUrl);

        const buttonA = completeA
          ? `<a class="btn btn-primary" data-preserve-selection="false" href="${buildPageLinkWithSelection("quiz.html", selectionA)}">Test A</a>`
          : `<span class="btn btn-disabled">Test A - Coming soon</span>`;

        const buttonB = completeB
          ? `<a class="btn btn-secondary" data-preserve-selection="false" href="${buildPageLinkWithSelection("quiz.html", selectionB)}">Test B</a>`
          : `<span class="btn btn-disabled">Test B - Coming soon</span>`;

        return `
          <div class="chapter-card">
            <h3>${chapter.title}</h3>
            <div class="chapter-actions">${buttonA}${buttonB}</div>
          </div>
        `;
      })
      .join("");
  }

  applySelectionToLinks();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }
  const rows = [];
  let row = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(current);
      current = "";
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') {
        i += 1;
      }
      row.push(current);
      if (row.length > 1 || row[0].trim() !== "") {
        rows.push(row);
      }
      row = [];
      current = "";
      continue;
    }

    current += char;
  }

  row.push(current);
  if (row.length > 1 || row[0].trim() !== "") {
    rows.push(row);
  }

  return rows;
}

function rowsToObjects(headers, rows) {
  return rows.map((row) => {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = row[index] ?? "";
    });
    return obj;
  });
}

function normalizeHeaders(headers) {
  return headers.map((header, index) => {
    const clean = (header || "").trim();
    return clean.length ? clean : `Column ${index + 1}`;
  });
}

function detectHeaders(rows) {
  if (!rows.length) {
    return { headers: [], dataRows: [] };
  }
  const firstRow = rows[0];
  const hasText = firstRow.some((cell) => String(cell).trim().length > 0);
  if (!hasText) {
    return { headers: [], dataRows: rows };
  }
  return { headers: normalizeHeaders(firstRow), dataRows: rows.slice(1) };
}

function parseGviz(text) {
  const match = text.match(/setResponse\((.*)\);?\s*$/s);
  if (!match) {
    throw new Error("Invalid gviz response");
  }
  const json = JSON.parse(match[1]);
  const table = json.table || { cols: [], rows: [] };
  const headers = normalizeHeaders(table.cols.map((col) => col.label || col.id || ""));
  const rows = table.rows.map((row) => {
    return row.c.map((cell) => {
      if (!cell) {
        return "";
      }
      return cell.f ?? cell.v ?? "";
    });
  });
  return { headers, rows };
}

async function fetchPublicSheet(url) {
  if (!isConfigured(url)) {
    return { headers: [], rows: [] };
  }
  const response = await fetch(url);
  const text = await response.text();

  if (url.includes("gviz")) {
    const { headers, rows } = parseGviz(text);
    return { headers, rows: rowsToObjects(headers, rows) };
  }

  const csvRows = parseCsv(text);
  const { headers, dataRows } = detectHeaders(csvRows);
  const finalHeaders = headers.length ? headers : normalizeHeaders(dataRows[0] || []);
  const normalizedRows = headers.length ? dataRows : dataRows.slice(1);
  return { headers: finalHeaders, rows: rowsToObjects(finalHeaders, normalizedRows) };
}

function downloadAsClipboard(text) {
  return navigator.clipboard.writeText(text);
}

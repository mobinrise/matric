/* Results page logic */

document.addEventListener("DOMContentLoaded", () => {
  renderSelectionBadge("selection-badge");
  applySelectionToLinks();
  showConfigWarning("config-warning");
  loadResults();
});

async function loadResults() {
  const selection = getSelectedConfig();
  let data = { headers: [], rows: [] };
  let usedSample = false;

  if (isConfigured(selection.testConfig.resultsSheetUrl)) {
    try {
      data = await fetchPublicSheet(selection.testConfig.resultsSheetUrl);
    } catch (error) {
      usedSample = true;
      data.headers = Object.keys(SAMPLE_RESULTS[0] || {});
      data.rows = SAMPLE_RESULTS;
    }
  } else {
    usedSample = true;
    data.headers = Object.keys(SAMPLE_RESULTS[0] || {});
    data.rows = SAMPLE_RESULTS;
  }

  if (usedSample) {
    showFetchWarning("fetch-warning");
  }

  setupFilters(data.headers, data.rows);
  renderTable(data.headers, data.rows);
}

function findColumn(headers, keywords) {
  const lowered = headers.map((h) => h.toLowerCase());
  for (const keyword of keywords) {
    const index = lowered.findIndex((h) => h.includes(keyword));
    if (index >= 0) {
      return headers[index];
    }
  }
  return null;
}

function uniqueValues(rows, column) {
  const values = new Set();
  rows.forEach((row) => {
    const val = row[column];
    if (val !== undefined && val !== null && String(val).trim().length > 0) {
      values.add(String(val));
    }
  });
  return Array.from(values).sort();
}

function setupFilters(headers, rows) {
  const filterContainer = document.getElementById("filter-fields");
  const searchInput = document.getElementById("search-input");
  if (!filterContainer || !searchInput) {
    return;
  }

  const columnMap = {
    name: findColumn(headers, ["name", "student"]),
    class: findColumn(headers, ["class", "section"]),
    chapter: findColumn(headers, ["chapter", "unit"]),
    score: findColumn(headers, ["score", "marks", "points"]),
    date: findColumn(headers, ["date", "timestamp", "submitted"])
  };

  filterContainer.innerHTML = "";

  if (columnMap.name) {
    filterContainer.appendChild(buildTextInput("name-filter", `Filter by ${columnMap.name}`));
  }

  if (columnMap.class) {
    const select = buildSelect("class-filter", "All classes", uniqueValues(rows, columnMap.class));
    filterContainer.appendChild(select);
  }

  if (columnMap.chapter) {
    filterContainer.appendChild(buildTextInput("chapter-filter", `Filter by ${columnMap.chapter}`));
  }

  if (columnMap.score) {
    filterContainer.appendChild(buildNumberInput("score-min", `Min ${columnMap.score}`));
    filterContainer.appendChild(buildNumberInput("score-max", `Max ${columnMap.score}`));
  }

  if (columnMap.date) {
    filterContainer.appendChild(buildDateInput("date-from", `From ${columnMap.date}`));
    filterContainer.appendChild(buildDateInput("date-to", `To ${columnMap.date}`));
  }

  const controls = [searchInput, ...filterContainer.querySelectorAll("input, select")];
  controls.forEach((control) => {
    control.addEventListener("input", () => applyFilters(headers, rows, columnMap));
    control.addEventListener("change", () => applyFilters(headers, rows, columnMap));
  });
}

function buildTextInput(id, placeholder) {
  const input = document.createElement("input");
  input.type = "text";
  input.id = id;
  input.placeholder = placeholder;
  return input;
}

function buildNumberInput(id, placeholder) {
  const input = document.createElement("input");
  input.type = "number";
  input.id = id;
  input.placeholder = placeholder;
  input.step = "any";
  return input;
}

function buildDateInput(id, placeholder) {
  const input = document.createElement("input");
  input.type = "date";
  input.id = id;
  input.placeholder = placeholder;
  return input;
}

function buildSelect(id, placeholder, values) {
  const select = document.createElement("select");
  select.id = id;
  const placeholderOption = document.createElement("option");
  placeholderOption.value = "";
  placeholderOption.textContent = placeholder;
  select.appendChild(placeholderOption);
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
  return select;
}

function parseScore(value) {
  const match = String(value ?? "").match(/[-+]?[0-9]*\.?[0-9]+/);
  return match ? Number(match[0]) : NaN;
}

function parseDateValue(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function applyFilters(headers, rows, columnMap) {
  const searchValue = document.getElementById("search-input").value.toLowerCase();
  const nameValue = document.getElementById("name-filter")?.value.toLowerCase() || "";
  const classValue = document.getElementById("class-filter")?.value || "";
  const chapterValue = document.getElementById("chapter-filter")?.value.toLowerCase() || "";
  const scoreMinValue = document.getElementById("score-min")?.value || "";
  const scoreMaxValue = document.getElementById("score-max")?.value || "";
  const dateFromValue = document.getElementById("date-from")?.value || "";
  const dateToValue = document.getElementById("date-to")?.value || "";

  const filtered = rows.filter((row) => {
    if (searchValue) {
      const hit = headers.some((header) => String(row[header]).toLowerCase().includes(searchValue));
      if (!hit) {
        return false;
      }
    }

    if (columnMap.name && nameValue) {
      if (!String(row[columnMap.name]).toLowerCase().includes(nameValue)) {
        return false;
      }
    }

    if (columnMap.class && classValue) {
      if (String(row[columnMap.class]) !== classValue) {
        return false;
      }
    }

    if (columnMap.chapter && chapterValue) {
      if (!String(row[columnMap.chapter]).toLowerCase().includes(chapterValue)) {
        return false;
      }
    }

    if (columnMap.score && (scoreMinValue || scoreMaxValue)) {
      const score = parseScore(row[columnMap.score]);
      if (scoreMinValue && score < Number(scoreMinValue)) {
        return false;
      }
      if (scoreMaxValue && score > Number(scoreMaxValue)) {
        return false;
      }
    }

    if (columnMap.date && (dateFromValue || dateToValue)) {
      const date = parseDateValue(row[columnMap.date]);
      if (!date) {
        return false;
      }
      if (dateFromValue) {
        const from = new Date(dateFromValue);
        if (date < from) {
          return false;
        }
      }
      if (dateToValue) {
        const to = new Date(dateToValue);
        to.setHours(23, 59, 59, 999);
        if (date > to) {
          return false;
        }
      }
    }

    return true;
  });

  renderTable(headers, filtered);
}

function renderTable(headers, rows) {
  const tableHead = document.getElementById("results-head");
  const tableBody = document.getElementById("results-body");
  const summary = document.getElementById("results-summary");

  if (!tableHead || !tableBody || !summary) {
    return;
  }

  if (!headers.length) {
    tableHead.innerHTML = "";
    tableBody.innerHTML = "";
    summary.textContent = "No data available yet.";
    return;
  }

  tableHead.innerHTML = `<tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>`;
  tableBody.innerHTML = rows
    .map((row) => {
      const cells = headers.map((header) => `<td>${escapeHtml(row[header])}</td>`).join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");

  summary.textContent = `${rows.length} response${rows.length === 1 ? "" : "s"} shown`;
}

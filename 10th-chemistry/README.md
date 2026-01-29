# Chemistry 10th MCQ Project (GitHub Pages)

A static HTML/CSS/JS site that supports 8 chapters with two tests per chapter (Test A and Test B). Each test uses its own Google Form, results sheet, and Q&A sheet. No backend and no API keys required.

## Project Structure

- `index.html`
- `quiz.html`
- `results.html`
- `qa.html`
- `qa-export.html`
- `assets/styles.css`
- `assets/app.js`
- `assets/results.js`
- `assets/qa.js`
- `assets/qa-export.js`
- `config.js`

## 1) Create 16 Google Forms (8 chapters x Test A/B)

Create forms using a clear naming pattern:

- Chapter 1 Test A
- Chapter 1 Test B
- ...
- Chapter 8 Test A
- Chapter 8 Test B

## 2) Create a NEW results sheet for each form

For each form:

1. Open **Responses**.
2. Click **Link to Sheets**.
3. Choose **Create a new spreadsheet** (one sheet per test).

You should end up with 16 separate Results sheets.

## 3) Create 16 Q&A sheets

For each test, create a separate Google Sheet with columns:

- A1 = `Question`
- B1 = `Answer`

Keep these sheets separate from the form response sheets.

## 4) Publish each sheet (no API key required)

Use either **Published CSV** or the **Google Visualization (gviz)** endpoint.

### Option A: Publish to Web (CSV)

1. Open the Google Sheet.
2. Go to **File -> Share -> Publish to web**.
3. Choose the sheet/tab to publish.
4. Pick format **CSV** and click **Publish**.
5. Copy the published URL.

### Option B: Google Visualization API (gviz)

Use your sheet ID from the URL:

`https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit#gid=<GID>`

Build a gviz endpoint:

`https://docs.google.com/spreadsheets/d/<SHEET_ID>/gviz/tq?gid=<GID>`

Tip: If you want to use a named tab instead of `gid`:

`https://docs.google.com/spreadsheets/d/<SHEET_ID>/gviz/tq?sheet=ShortQA`

Make sure sharing is set to **Anyone with the link: Viewer**.

## 5) Get the Google Form embed URLs

For each form:

1. Click **Send**.
2. Choose the **<> Embed** option.
3. Copy only the `src` URL from the iframe.

## 6) Fill in `config.js`

Open `config.js` and paste URLs for every chapter/test:

```js
const CONFIG = {
  chapters: {
    "1": {
      title: "Chapter 1: Chemical Equilibrium",
      tests: {
        "A": {
          formEmbedUrl: "https://docs.google.com/forms/d/e/.../viewform?embedded=true",
          resultsSheetUrl: "https://docs.google.com/spreadsheets/d/.../gviz/tq?gid=0",
          qaSheetUrl: "https://docs.google.com/spreadsheets/d/.../gviz/tq?gid=111"
        },
        "B": {
          formEmbedUrl: "",
          resultsSheetUrl: "",
          qaSheetUrl: ""
        }
      }
    }
  }
};
```

If any URL is empty, that test is shown as **Coming soon** and uses sample data.

## 7) Deploy to GitHub Pages

1. Create a GitHub repository and push this project.
2. Open **Settings -> Pages**.
3. Set **Source** to **Deploy from a branch**.
4. Select the branch (e.g., `main`) and root folder.
5. Save and open the Pages URL once it is published.

## 8) Use the Q&A Export Tool

1. Open `/qa-export.html` in your deployed site.
2. Select a chapter/test if needed.
3. Click **Copy HTML**.
4. Paste the HTML string into a Google Sheets cell, sidebar, or external document.

## Notes

- Selection is saved in `localStorage` and can be overridden by URL params, e.g. `?chapter=3&test=B`.
- If a sheet fetch fails, the site shows a banner: "Using sample data - check sheet publish/share or config URLs."
- Results table supports search plus filters for name, class, chapter, score, and date when those columns exist.

## Checklist (only edit these)

- Paste each test's URLs in `config.js` under its chapter and test.

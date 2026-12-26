# ATS CV Checker

A free, fully client-side tool that checks whether your CV can be read correctly by applicant tracking systems (ATS). Your file never leaves your device: all parsing and analysis happen in your browser.

**Live:** https://burcuxx.github.io/ats-checker/

## Features
- Reads PDF, DOCX and TXT files, including detection of two-column layouts
- ATS score with format, structure and content sub-scores
- Prioritised list of fixes
- CV bullets that need strengthening (numbers, action verbs, length)
- Keyword match against a job ad, plus a requirements comparison (years of experience, education, languages, driving licence)
- X-ray view showing how an ATS reads your CV: headings, weak bullets, matched keywords and contact details
- English and Turkish interface, light and dark themes

## Privacy
Your CV is never uploaded. Anonymous usage statistics (Google Analytics) are collected only if you accept them. See the [privacy policy](https://burcuxx.github.io/ats-checker/privacy.html).

## Tech
A single `index.html` file in plain HTML, CSS and JavaScript, with no build step. PDFs are parsed with [pdf.js](https://mozilla.github.io/pdf.js/) and DOCX files with [mammoth.js](https://github.com/mwilliamson/mammoth.js), both loaded from cdnjs with Subresource Integrity checks.

## Run locally
Serve the folder with any static server, then open http://localhost:8765:

```bash
python3 -m http.server 8765
```

## Next version
The app is being rebuilt as an English-only product. The live site stays on `index.html` until the new version replaces it.

- [`apps/web`](apps/web): the site, built with Next.js, React, TypeScript and Tailwind CSS. It is exported as static files, and CVs are still read only in the browser.
- [`apps/mcp`](apps/mcp): an MCP server that gives AI assistants the same CV analysis and a search through CV writing guidelines. See its [README](apps/mcp/README.md).

```bash
cd apps/web
npm install
npm run dev    # http://localhost:3001/ats-checker/
npm test
```

## Samples
The `samples/` folder contains fictional CVs for testing.

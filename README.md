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

The `samples/` folder contains fictional CVs for testing.

# ATS CV Checker

A free tool that checks whether your CV can be read correctly by applicant tracking systems (ATS). Your file never leaves your device: all parsing and analysis happen in your browser.

**Live:** https://burcuxx.github.io/ats-checker/

## Features
- Reads PDF, DOCX and TXT files, including detection of two-column layouts
- ATS score with format, structure and content sub-scores
- Prioritised list of fixes
- CV bullets that need strengthening (numbers, action verbs, length)
- Keyword match against a job ad, plus a requirements comparison (years of experience, education, languages, driving licence)
- ATS view that shows your CV as plain text, with headings, weak bullets, matched keywords and contact details marked
- Report that can be saved as a PDF
- Light and dark themes

The analysis is made for CVs in English.

## Privacy
Your CV is never uploaded. Google Analytics counts visits only for people who accept it. A content security policy also limits the requests of the page to its own address and Google Analytics. See the [privacy policy](https://burcuxx.github.io/ats-checker/privacy/).

## Structure
- [`apps/web`](apps/web): the site, built with Next.js, React, TypeScript and Tailwind CSS and exported as static files. PDFs are read with [PDF.js](https://mozilla.github.io/pdf.js/) and DOCX files with [mammoth.js](https://github.com/mwilliamson/mammoth.js).
- `samples`: fictional CVs for testing.

## Run locally
```bash
cd apps/web
npm install
npm run dev    # http://localhost:3001/ats-checker/
npm test
npm run build && npm run e2e    # browser tests, need Chrome
```

Every push to `main` tests the site and publishes it to GitHub Pages.

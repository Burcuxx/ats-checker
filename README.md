# ATS CV Checker

A free tool that checks whether your CV can be read correctly by applicant tracking systems (ATS). The scan runs in your browser, and your file is never uploaded.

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

In development, and not part of the live site yet:
- Suggestions that adapt CV bullets to a job ad, and a cover letter tool. Both work from the facts in the CV, and a check looks for invented ones.
- A blog, written in Strapi with an AI writing assistant in the editor.

## Privacy
The scan never uploads your CV. The AI tools will send its text, without email, phone number and links, to Anthropic, and only after the visitor agrees. Google Analytics counts visits only for people who accept it. A content security policy also limits the requests of the page to its own address and Google Analytics. See the [privacy policy](https://burcuxx.github.io/ats-checker/privacy/).

## Structure
- [`apps/web`](apps/web): the site, built with Next.js, React, TypeScript and Tailwind CSS and exported as static files. PDFs are read with [PDF.js](https://mozilla.github.io/pdf.js/) and DOCX files with [mammoth.js](https://github.com/mwilliamson/mammoth.js).
  Files that end in `.server.ts` or `.server.tsx` need a server: they run in development and in a build with `WITH_SERVER=true`.
- `apps/web/src/lib/ai`: the AI tools. [LangGraph.js](https://github.com/langchain-ai/langgraphjs) runs the steps, a local embedding model finds the matching parts of the CV and of the [writing guide](apps/web/content/writing-guide), and Claude writes.
- [`apps/cms`](apps/cms): the admin panel of the blog, built with [Strapi](https://strapi.io).
- `samples`: fictional CVs for testing.

## Run locally
```bash
cd apps/web
npm install
npm run dev    # http://localhost:3001/ats-checker/
npm test
npm run build && npm run e2e    # browser tests, need Chrome
npm run e2e:server    # browser tests of the AI tools, with made-up answers
```

The AI tools need `npm run download-model` once (about 130 MB) and `ANTHROPIC_API_KEY` in `apps/web/.env.local`.
[`.env.example`](apps/web/.env.example) lists all settings, such as the AI model.

The blog needs Strapi:
```bash
cd apps/cms
npm install
cp .env.example .env    # then fill in the secrets
npm run dev    # http://localhost:1337/admin
```

Every push to `main` tests the site and publishes it to GitHub Pages.

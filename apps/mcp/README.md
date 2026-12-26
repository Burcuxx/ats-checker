# ATS Checker MCP server

Lets AI assistants use the CV analysis of ATS Checker, and search its CV writing guidelines, through the [Model Context Protocol](https://modelcontextprotocol.io). It shares the analyzer with the web app, so a CV gets the same result here as when its text is pasted into the web app. Both are made for CVs in English.

## Tools

| Tool | Input | Result |
| --- | --- | --- |
| `analyze_cv` | `cvText`, `jobAd` (optional) | Score, action plan, weak bullets, and with a job ad: matching skills and requirements |
| `check_bullets` | `bullets` | What makes each bullet weak, for example after a rewrite |
| `search_guidelines` | `query`, `limit` (optional, 5 by default) | The sections of the guidelines that are closest in meaning |

The scores come from fixed rules, not from a language model, so the same CV always gets the same result. The one exception is a job that is still ongoing: its length is counted up to today.

## Setup

```bash
npm install              # about 600 MB, mostly the library that runs the model
npm run download-model   # about 130 MB, once; also builds the server
```

Run `npm run build` after changing the code. Without the model, everything except `search_guidelines` works.

Then add the server to your MCP client. Most clients use this format:

```json
{
  "mcpServers": {
    "ats-checker": {
      "command": "node",
      "args": ["/absolute/path/to/apps/mcp/dist/index.js"]
    }
  }
}
```

## How the search works

The guidelines are still short enough for an assistant to read in full. The search is built for what comes next: long blog posts, which would not fit into every conversation.

1. **Chunks:** the files in `knowledge/` are split at their headings, so each result answers one question on its own.
2. **Embeddings:** [multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small) turns every chunk into two vectors, one for its title and one for the whole text. It runs locally, so no text leaves the computer.
3. **Vector store:** the vectors are stored in Postgres with pgvector. [PGlite](https://pglite.dev) runs Postgres inside the server process, so there is no database to install.
4. **Search:** the question is embedded too, and the chunks with the smallest cosine distance to it are returned.

`npm run eval` measures the search with two sets of questions. One was used to choose between methods, the other only to check the choice:

| Questions | Correct result in top 3 | In top 5 |
| --- | --- | --- |
| Tuning (35) | 77% | 86% |
| Check (23) | 87% | 87% |

With the text vector alone, 69% of the tuning questions and 83% of the check questions had a correct result in the top 3. Combining it with keyword search did not help. The sets are small and were written by the author of the guidelines, so real questions may do worse.

## Privacy

The server runs on your computer. It stores nothing and makes no network requests; only `npm run download-model` does. The AI assistant you connect it to does see the CV, and usually sends it to its own provider.

## Limits

The server reads plain text, so it cannot check columns, tables or images. Use the web app for that.

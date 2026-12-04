# Doppelganger Crew

A [Kiro Crew](https://kiro.dev/docs/crew/apps.md) app that stops an agent from inventing code. The `doppelganger` agent answers questions about a local JavaScript or TypeScript repository, and before it replies it checks every function, class and `file:line` it cites against the source.

It is the Crew companion to [Doppelgänger](https://github.com/letstakeabreak/kiroween-doppelganger), our Kiroween 2026 entry, which measures how often a model's answers about a repository match the code. This app moves that check into the moment the answer is written.

![Doppelganger Crew page inside Kiro Crew: 6 claims, 4 match the source, 1 not in repo, 1 wrong line](docs/crew-check-claims.png)

*Running inside Kiro Crew 0.14.1. One pasted answer, checked against the Doppelgänger repository: two names and two citations match, `rankMissedFacts` does not exist, and `src/steer.js:90` points at no definition.*

![Doppelganger agent in a Kiro Crew chat: it calls repo map and check answer, then reports the ghost](docs/crew-agent-chat.png)

*Ask the Doppelganger agent sends the same answer to a Crew chat. The agent calls `repo_map` and `check_answer` through the app's MCP server and names `rankMissedFacts` as the ghost.*

## What is in the app

| Part | File | What it does |
|---|---|---|
| Manifest | `app.json` | Registers the agent, skill, MCP server, backend and dashboard page |
| Agent | `agents/doppelganger.json` | Reads the repo map first, cites `file:line`, calls `check_answer` and only replies when ghosts is 0 |
| Skill | `skills/verify-repo-claims/SKILL.md` | The step-by-step procedure and what each status means |
| MCP server | `mcp/server.mjs` | Zero-dependency stdio server with `repo_map`, `who_defines`, `check_answer` |
| Checker | `lib/repo.mjs`, `lib/facts.js` | Static fact extraction (definitions, imports) reused from Doppelgänger under MIT |
| Backend | `backend/server.py` | `POST /check` for the page; verifies the gateway's `X-KiroCrew-Proxy` HMAC and fails closed |
| Page | `ui/src/App.tsx` → `ui/dist/index.mjs` | Paste any answer, even one from another assistant, and see each claim marked. **Ask the Doppelganger agent** opens a Crew chat with that answer |

## Claim statuses

- `verified`: the symbol is defined in the repo, or a definition sits within 3 lines of the cited line.
- `drifted`: the cited file exists but nothing is defined near that line.
- `ghost`: no definition anywhere in the repo.

Only backticked symbols (`createServer`, `app.listen()`) and `file.js:LINE` citations are checked. A few config words (`json`, `exports`, `main`) are ignored.

## Install

Needs Kiro Crew 0.13+ and Node.js 18+ on the gateway host. The UI bundle is committed, so there is no build step.

```sh
kirocrew app install https://github.com/letstakeabreak/kiroween-doppelganger-crew.git
```

Crew blocks third-party app code by default. Open **Apps → Library**, select **Enable** on Doppelganger Crew and trust it in the dialog. The app's MCP server is mounted for the agent as `@doppelganger-crew:doppelganger-crew`.

## Test

```sh
npm test          # 7 tests: analysis, claim parsing, statuses, MCP stdio protocol
```

To run the agent loop without Crew, point a Kiro CLI agent at the same MCP server:

```json
{ "mcpServers": { "doppelganger-crew": { "command": "node", "args": ["<app>/mcp/server.mjs"] } },
  "tools": ["@doppelganger-crew"] }
```

## Limits

- It checks that names and lines exist, not that the description of their behavior is right.
- JS/TS only, up to 2,000 files; `node_modules`, `dist`, `build`, `.git` are skipped.
- A symbol defined only in a dependency counts as a ghost.

## License

MIT. `lib/facts.js` is copied from Doppelgänger (MIT, same author).

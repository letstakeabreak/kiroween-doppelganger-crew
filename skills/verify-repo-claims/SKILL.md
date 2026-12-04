---
name: verify-repo-claims
description: Check every function, class and file:line in an answer about a JS/TS repository against the source before sending it, using the doppelganger-crew MCP tools.
triggers: [repo, repository, codebase, function, defined, where is, which file, doppelganger]
always: false
---

# Verify repository claims before answering

Use this whenever an answer names code in a local JavaScript or TypeScript repository.

1. `repo_map(path)` lists each file with its definitions as `kind name:line`. Read it first. Do not guess names that are not on the map.
2. Write each symbol in backticks (`createServer`) and each location as `src/server.js:42`. The checker only sees backticked symbols and `file:line` citations, so an unmarked claim is an unchecked claim.
3. `check_answer(path, answer)` returns one row per claim:
   - `verified`: the symbol is defined in the repo, or a definition sits within 3 lines of the cited line.
   - `drifted`: the file exists but nothing is defined near that line. Look up the right line with `who_defines`.
   - `ghost`: no definition anywhere. Remove it or say the code does not exist.
4. Repeat until `ghosts` is 0, then send. Close with `Doppelganger check: N claims, N verified`.

Limits: the checker matches names, not behavior. A verified name can still be described wrongly, so keep descriptions tied to what the file shows. Only JS/TS files are analyzed (`.js .ts .jsx .tsx .mjs .cjs`), up to 2,000 files; `node_modules`, `dist`, `build` and `.git` are skipped.

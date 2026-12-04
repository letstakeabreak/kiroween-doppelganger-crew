#!/usr/bin/env node
// Used by the app backend: reads {"path","answer"} JSON on stdin, prints the check result.
import { analyse, checkAnswer, repoMap } from './repo.mjs';
let input = '';
process.stdin.on('data', c => (input += c));
process.stdin.on('end', async () => {
  try {
    const { path, answer } = JSON.parse(input);
    const a = await analyse(path);
    const { map, ...summary } = repoMap(a);
    process.stdout.write(JSON.stringify({ repo: summary, result: checkAnswer(a, answer ?? '') }));
  } catch (err) {
    process.stdout.write(JSON.stringify({ error: err.message }));
    process.exitCode = 1;
  }
});

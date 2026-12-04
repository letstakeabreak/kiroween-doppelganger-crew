import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { analyse, checkAnswer, extractClaims, repoMap, whoDefines } from '../lib/repo.mjs';

const FIXTURE = fileURLToPath(new URL('./fixture', import.meta.url));
const SERVER = fileURLToPath(new URL('../mcp/server.mjs', import.meta.url));

test('repo map lists definitions with relative paths and lines', async () => {
  const m = repoMap(await analyse(FIXTURE));
  assert.equal(m.fileCount, 2);
  assert.match(m.map, /src\/server\.js\n  export function createServer:3/);
});

test('who_defines finds a symbol and returns nothing for an invented one', async () => {
  const a = await analyse(FIXTURE);
  assert.deepEqual(whoDefines(a, 'createServer').map(d => `${d.file}:${d.line}`), ['src/server.js:3']);
  assert.deepEqual(whoDefines(a, 'startServer'), []);
});

test('extractClaims reads backticked symbols, member calls and citations', () => {
  const c = extractClaims('Call `app.createServer()` then `null`; see `src/server.js:3` and src/router.js:1.');
  assert.deepEqual(c.symbols, ['createServer']);
  assert.deepEqual(c.citations.map(x => `${x.file}:${x.line}`), ['src/server.js:3', 'src/router.js:1']);
});

test('checkAnswer separates verified, ghost and drifted claims', async () => {
  const a = await analyse(FIXTURE);
  const r = checkAnswer(a, '`createServer` (`src/server.js:3`) uses `route` and `startServer`, cached at `src/server.js:40`.');
  assert.equal(r.claims, 5);
  assert.equal(r.verified, 3);
  assert.deepEqual(r.symbols.filter(s => s.status === 'ghost').map(s => s.symbol), ['startServer']);
  assert.equal(r.citations.find(c => c.citation === 'src/server.js:40').status, 'drifted');
});

test('analyse rejects a path that is not a directory', async () => {
  await assert.rejects(analyse(FIXTURE + '/missing'), /Not a readable directory/);
});

test('MCP server answers initialize, tools/list and tools/call over stdio', async () => {
  const child = spawn(process.execPath, [SERVER]);
  const lines = [];
  let buf = '';
  child.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { lines.push(JSON.parse(buf.slice(0, i))); buf = buf.slice(i + 1); } });
  const send = m => child.stdin.write(JSON.stringify(m) + '\n');
  send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } });
  send({ jsonrpc: '2.0', method: 'notifications/initialized' });
  send({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  send({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'who_defines', arguments: { path: FIXTURE, symbol: 'Cache' } } });
  send({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'repo_map', arguments: {} } });
  while (lines.length < 4) await new Promise(r => setTimeout(r, 20));
  child.kill();
  const byId = Object.fromEntries(lines.map(l => [l.id, l]));
  assert.equal(byId[1].result.serverInfo.name, 'doppelganger-crew');
  assert.deepEqual(byId[2].result.tools.map(t => t.name), ['repo_map', 'who_defines', 'check_answer']);
  assert.deepEqual(JSON.parse(byId[3].result.content[0].text).definedAt.map(d => d.line), [7]);
  assert.equal(byId[4].result.isError, true);
});

test('config words in backticks are not reported as ghost symbols', () => {
  assert.deepEqual(extractClaims('Reads the `exports` field of `package.json` as `json`.').symbols, []);
});

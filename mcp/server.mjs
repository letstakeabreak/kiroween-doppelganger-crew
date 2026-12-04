#!/usr/bin/env node
// doppelganger-crew MCP server: stdio, newline-delimited JSON-RPC 2.0, no dependencies.
import { createInterface } from 'node:readline';
import { analyse, repoMap, whoDefines, checkAnswer } from '../lib/repo.mjs';

const cache = new Map(); // root -> { at, analysis }
async function load(path) {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.at < 60_000) return hit.analysis;
  const analysis = await analyse(path);
  cache.set(path, { at: Date.now(), analysis });
  return analysis;
}

const pathProp = { type: 'string', description: 'Absolute path to a local repository checkout' };
const TOOLS = [
  { name: 'repo_map', description: 'Read this BEFORE answering any question about a JS/TS repository. Returns every file with its definitions (kind, name, line).', inputSchema: { type: 'object', properties: { path: pathProp }, required: ['path'] } },
  { name: 'who_defines', description: 'Return the file and line where a symbol is defined. An empty list means the symbol does not exist in the repo.', inputSchema: { type: 'object', properties: { path: pathProp, symbol: { type: 'string' } }, required: ['path', 'symbol'] } },
  { name: 'check_answer', description: 'Check a drafted answer before sending it. Every `backticked` symbol and file:line citation is matched against the source; ghosts are claims with no definition.', inputSchema: { type: 'object', properties: { path: pathProp, answer: { type: 'string' } }, required: ['path', 'answer'] } },
];

async function callTool(name, args = {}) {
  if (typeof args.path !== 'string' || !args.path) throw new Error('path is required');
  const a = await load(args.path);
  if (name === 'repo_map') return repoMap(a);
  if (name === 'who_defines') return { symbol: args.symbol, definedAt: whoDefines(a, String(args.symbol ?? '')) };
  if (name === 'check_answer') return checkAnswer(a, String(args.answer ?? ''));
  throw new Error(`Unknown tool: ${name}`);
}

function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }

async function handle(req) {
  const { id, method, params } = req;
  if (id === undefined) return; // notification
  try {
    if (method === 'initialize') return send({ jsonrpc: '2.0', id, result: { protocolVersion: params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'doppelganger-crew', version: '0.1.4' } } });
    if (method === 'ping') return send({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    if (method === 'tools/call') {
      try {
        const out = await callTool(params?.name, params?.arguments);
        return send({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] } });
      } catch (err) {
        return send({ jsonrpc: '2.0', id, result: { isError: true, content: [{ type: 'text', text: err.message }] } });
      }
    }
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (err) {
    send({ jsonrpc: '2.0', id, error: { code: -32603, message: err.message } });
  }
}

createInterface({ input: process.stdin }).on('line', line => {
  if (!line.trim()) return;
  let req;
  try { req = JSON.parse(line); } catch { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }); }
  handle(req);
});

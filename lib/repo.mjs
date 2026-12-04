// Repository map and claim checker built on the Doppelganger fact extractor (lib/facts.js).
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, extname, resolve, relative } from 'node:path';
import { extractFacts } from './facts.js';

const EXTS = new Set(['.js', '.ts', '.jsx', '.tsx', '.mjs', '.cjs']);
const SKIP = new Set(['node_modules', '.git', 'dist', 'build', '.cache', 'coverage']);
export const MAX_FILES = 2000;

async function collect(dir) {
  const out = [];
  async function walk(cur) {
    let entries;
    try { entries = await readdir(cur, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (out.length >= MAX_FILES) return;
      const full = join(cur, e.name);
      if (e.isDirectory()) { if (!SKIP.has(e.name)) await walk(full); }
      else if (EXTS.has(extname(e.name).toLowerCase())) out.push(full);
    }
  }
  await walk(dir);
  return out.sort();
}

/** Analyse every JS/TS file under root. Paths in the result are relative to root. */
export async function analyse(root) {
  const abs = resolve(root);
  const s = await stat(abs).catch(() => null);
  if (!s || !s.isDirectory()) throw new Error(`Not a readable directory: ${root}`);
  const files = await collect(abs);
  const definitions = [], imports = [], errors = [];
  for (const f of files) {
    const rel = relative(abs, f);
    try {
      const facts = extractFacts(await readFile(f, 'utf8'), rel);
      definitions.push(...facts.definitions);
      imports.push(...facts.imports);
    } catch (err) { errors.push({ file: rel, error: err.message }); }
  }
  return { root: abs, fileCount: files.length, truncated: files.length >= MAX_FILES, definitions, imports, errors };
}

/** Compact map an agent can read before answering: files with their exported definitions. */
export function repoMap(a, limit = 400) {
  const byFile = new Map();
  for (const d of a.definitions) {
    if (!byFile.has(d.filePath)) byFile.set(d.filePath, []);
    byFile.get(d.filePath).push(`${d.exported ? 'export ' : ''}${d.kind} ${d.name}:${d.line}`);
  }
  const lines = [];
  for (const [file, defs] of byFile) { if (lines.length >= limit) break; lines.push(`${file}\n  ${defs.join('\n  ')}`); }
  return { fileCount: a.fileCount, definitionCount: a.definitions.length, parseErrors: a.errors.length, truncated: a.truncated || byFile.size > lines.length, map: lines.join('\n') };
}

export function whoDefines(a, symbol) {
  return a.definitions.filter(d => d.name === symbol).map(d => ({ file: d.filePath, line: d.line, kind: d.kind, exported: d.exported }));
}

const IDENT = /^[A-Za-z_$][\w$]*$/;
const KEYWORDS = new Set(['true', 'false', 'null', 'undefined', 'this', 'new', 'return', 'async', 'await', 'const', 'let', 'var', 'function', 'class', 'import', 'export', 'default', 'npm', 'node', 'git',
  // Plain words people put in backticks that are config keys or formats, not code symbols.
  'json', 'exports', 'main', 'module', 'require', 'package', 'string', 'number', 'boolean', 'object', 'array', 'type', 'types', 'bin', 'scripts', 'dependencies', 'stdin', 'stdout', 'stderr']);

/** Pull the code identifiers an answer claims exist: `foo`, `foo()`, `Foo.bar` (checks `bar`), and file:line citations. */
export function extractClaims(answer) {
  const symbols = new Set();
  const citations = [];
  for (const m of answer.matchAll(/`([^`\n]+)`/g)) {
    const token = m[1].trim();
    const cite = token.match(/^([\w./-]+\.(?:m?[jt]sx?|cjs)):(\d+)$/);
    if (cite) { citations.push({ file: cite[1], line: Number(cite[2]) }); continue; }
    const name = token.replace(/\(.*\)$/, '').split('.').pop();
    if (IDENT.test(name) && !KEYWORDS.has(name) && name.length > 1) symbols.add(name);
  }
  for (const m of answer.matchAll(/(?<![\w`])([\w./-]+\.(?:m?[jt]sx?|cjs)):(\d+)(?![\w`])/g)) citations.push({ file: m[1], line: Number(m[2]) });
  return { symbols: [...symbols], citations };
}

/** Check every claimed symbol and citation against the repository facts. */
export function checkAnswer(a, answer) {
  const { symbols, citations } = extractClaims(answer);
  const symbolResults = symbols.map(s => {
    const where = whoDefines(a, s);
    return { symbol: s, status: where.length ? 'verified' : 'ghost', definedAt: where };
  });
  const citationResults = citations.map(c => {
    const defs = a.definitions.filter(d => d.filePath === c.file || d.filePath.endsWith('/' + c.file));
    const fileKnown = defs.length > 0 || a.imports.some(i => i.filePath === c.file);
    const near = defs.filter(d => Math.abs(d.line - c.line) <= 3).map(d => `${d.name}:${d.line}`);
    return { citation: `${c.file}:${c.line}`, status: near.length ? 'verified' : fileKnown ? 'drifted' : 'ghost', nearby: near };
  });
  const all = [...symbolResults, ...citationResults];
  const verified = all.filter(r => r.status === 'verified').length;
  return { claims: all.length, verified, ghosts: all.filter(r => r.status === 'ghost').length, drifted: all.filter(r => r.status === 'drifted').length, symbols: symbolResults, citations: citationResults };
}

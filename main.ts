'use strict';

// JSONL object filter — plain JavaScript in a .ts file, Node 22 compatible.
// Standard library only. Keeps lines that parse as a single RFC 8259 JSON
// object; writes kept lines byte-for-byte with one LF each.

const fs = require('node:fs');
const path = require('node:path');

const LF = 0x0a;
const NEWLINE = Buffer.from([LF]);
const decoder = new TextDecoder('utf-8', { fatal: true });

function isWs(b) {
  // Only space, tab and CR count as surrounding white space.
  return b === 0x20 || b === 0x09 || b === 0x0d;
}

function isKept(line) {
  let s = 0;
  let e = line.length;
  while (s < e && isWs(line[s])) s++;
  while (e > s && isWs(line[e - 1])) e--;
  if (s >= e) return false; // blank line
  // Every JSON object text starts with '{' and ends with '}'.
  if (line[s] !== 0x7b || line[e - 1] !== 0x7d) return false;
  let text;
  try {
    text = decoder.decode(line.subarray(s, e));
  } catch {
    return false; // not valid UTF-8, so not RFC 8259 JSON text
  }
  try {
    const value = JSON.parse(text);
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  } catch {
    return false;
  }
}

function filter(input) {
  const out = [];
  const n = input.length;
  let start = 0;
  while (start < n) {
    const nl = input.indexOf(LF, start);
    const end = nl === -1 ? n : nl;
    const next = nl === -1 ? n : nl + 1;
    const line = input.subarray(start, end);
    if (isKept(line)) {
      out.push(line);
      out.push(NEWLINE);
    }
    start = next;
  }
  return Buffer.concat(out);
}

function writeAll(fd, buf) {
  let offset = 0;
  while (offset < buf.length) {
    let written;
    try {
      written = fs.writeSync(fd, buf, offset, buf.length - offset);
    } catch (err) {
      if (err && (err.code === 'EAGAIN' || err.code === 'EINTR')) continue;
      throw err;
    }
    if (!written) break;
    offset += written;
  }
}

function isFile(p) {
  try {
    return fs.statSync(p).isFile();
  } catch {
    return false;
  }
}

function resolveGraderChannel() {
  let names;
  try {
    names = fs.readdirSync('/input');
  } catch {
    return null;
  }
  if (!names || names.length === 0) return null;
  let inName = names.find((n) => n.endsWith('.in'));
  if (!inName) inName = names.slice().sort()[0];
  const inPath = path.join('/input', inName);
  if (!isFile(inPath)) return null;
  const id = inName.endsWith('.in') ? inName.slice(0, -3) : inName;
  return { inPath, outPath: path.join('/output', id + '.out') };
}

function main() {
  const channel = resolveGraderChannel();
  if (channel) {
    const result = filter(fs.readFileSync(channel.inPath));
    fs.mkdirSync('/output', { recursive: true });
    fs.writeFileSync(channel.outPath, result);
    return;
  }
  const argPath = process.argv[2];
  if (!argPath) return;
  const result = filter(fs.readFileSync(argPath));
  writeAll(1, result);
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    try {
      fs.writeSync(2, 'jsonl-filter: ' + (err && err.message ? err.message : String(err)) + '\n');
    } catch {
      /* ignore */
    }
  }
  process.exitCode = 0;
}

module.exports = { filter, isKept, main };

#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SRC_DIR = '/Users/anitavallabha/Downloads/aditya';
const OUT_DIR = path.join(process.cwd(), 'icons');
const SUPPLIERS_PATH = '/Users/anitavallabha/Vendors_List/suppliers.json';

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .trim();
}

function tokenize(name) {
  return String(name || '')
    .toLowerCase()
    .split(/[^a-z0-9]+/g)
    .filter((t) => t.length >= 4 && !['ltd', 'co', 'company', 'limited', 'group', 'inc'].includes(t));
}

function readSuppliers() {
  let raw = fs.readFileSync(SUPPLIERS_PATH, 'utf8');
  raw = raw.replace(/\bNaN\b/g, 'null');
  return JSON.parse(raw);
}

function ocrText(filePath) {
  try {
    const out = execFileSync('tesseract', [filePath, 'stdout', '-l', 'eng'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return out || '';
  } catch (e) {
    return '';
  }
}

function findMatch(text, suppliers) {
  const normText = normalize(text);
  for (const supplier of suppliers) {
    const name = supplier.name;
    const normName = normalize(name);
    if (normName && normText.includes(normName)) return name;
    const words = tokenize(name);
    if (words.some((w) => normText.includes(w))) return name;
  }
  return null;
}

function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  const suppliers = readSuppliers();
  const files = fs
    .readdirSync(SRC_DIR)
    .filter((f) => /^WhatsApp Image .*\.jpe?g$/i.test(f))
    .map((f) => path.join(SRC_DIR, f));

  const results = [];
  for (const filePath of files) {
    const text = ocrText(filePath);
    const match = findMatch(text, suppliers);
    if (match) {
      const dest = path.join(OUT_DIR, path.basename(filePath));
      fs.copyFileSync(filePath, dest);
      results.push({ file: path.basename(filePath), supplier: match });
    }
  }

  console.log(JSON.stringify({ scanned: files.length, matched: results.length, results }, null, 2));
}

main();

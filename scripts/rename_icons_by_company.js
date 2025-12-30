#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ICONS_DIR = path.join(process.cwd(), 'icons');
const SUPPLIERS_PATH = '/Users/anitavallabha/Vendors_List/suppliers.json';

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .trim();
}

function slugify(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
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
  const suppliers = readSuppliers();
  const files = fs
    .readdirSync(ICONS_DIR)
    .filter((f) => /\.(png|jpe?g)$/i.test(f))
    .map((f) => path.join(ICONS_DIR, f));

  const nameToCount = new Map();
  const renames = [];

  for (const filePath of files) {
    const ext = path.extname(filePath).toLowerCase();
    const base = path.basename(filePath, ext);

    let supplierName = null;
    const supplierByFilename = suppliers.find((s) => normalize(s.name) === normalize(base));
    if (supplierByFilename) supplierName = supplierByFilename.name;

    if (!supplierName) {
      const text = ocrText(filePath);
      supplierName = findMatch(text, suppliers);
    }

    if (!supplierName) continue;

    const slug = slugify(supplierName);
    const count = (nameToCount.get(slug) || 0) + 1;
    nameToCount.set(slug, count);
    const suffix = count > 1 ? `-${count}` : '';
    const newName = `${slug}${suffix}${ext}`;
    const newPath = path.join(ICONS_DIR, newName);

    if (path.resolve(filePath) !== path.resolve(newPath)) {
      renames.push({ from: filePath, to: newPath });
    }
  }

  for (const move of renames) {
    if (!fs.existsSync(move.to)) {
      fs.renameSync(move.from, move.to);
    }
  }

  console.log(JSON.stringify({ total: files.length, renamed: renames.length }, null, 2));
}

main();

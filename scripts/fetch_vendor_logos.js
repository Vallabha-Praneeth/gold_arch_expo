#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const SOURCE_PATH = '/Users/anitavallabha/Vendors_List/suppliers.json';
const OUT_DIR = path.join(process.cwd(), 'icons');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function readSuppliers() {
  let raw = fs.readFileSync(SOURCE_PATH, 'utf8');
  raw = raw.replace(/\bNaN\b/g, 'null');
  return JSON.parse(raw);
}

function firstUrl(str) {
  if (!str) return null;
  const text = String(str).trim();
  const urlMatch = text.match(/https?:\/\/[^\s]+/i);
  if (urlMatch) return urlMatch[0];
  const token = text.split(/\s+/).find((t) => /\.[a-z]{2,}/i.test(t));
  if (!token) return null;
  return token.startsWith('http') ? token : `https://${token}`;
}

function extractDomain(urlStr) {
  try {
    const u = new URL(urlStr);
    return u.hostname.replace(/^www\./i, '');
  } catch (e) {
    return null;
  }
}

function fetchUrl(url, destPath, maxRedirects = 3) {
  return new Promise((resolve) => {
    const client = url.startsWith('https:') ? https : http;
    const req = client.get(
      url,
      { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VendorLogoFetcher/1.0)' } },
      (res) => {
      if (res.statusCode !== 200) {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && maxRedirects > 0) {
          const redirectUrl = new URL(res.headers.location, url).toString();
          res.resume();
          fetchUrl(redirectUrl, destPath, maxRedirects - 1).then(resolve);
          return;
        }
        res.resume();
        resolve({ ok: false, reason: `status ${res.statusCode}`, logoUrl: url });
        return;
      }
      const contentType = res.headers['content-type'] || '';
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        if (!buf.length) {
          resolve({ ok: false, reason: 'empty', logoUrl: url });
          return;
        }
        fs.writeFileSync(destPath, buf);
        resolve({ ok: true, contentType, size: buf.length, logoUrl: url });
      });
    }
    );
    req.setTimeout(8000, () => {
      req.destroy(new Error('timeout'));
    });
    req.on('error', (err) => {
      resolve({ ok: false, reason: err.message, logoUrl: url });
    });
  });
}

async function fetchLogo(domain, destPath) {
  const paths = ['/favicon.ico', '/favicon.png', '/favicon.svg'];
  let lastResult = { ok: false, reason: 'unknown', logoUrl: null };

  for (const pathPart of paths) {
    const httpsUrl = `https://${domain}${pathPart}`;
    const httpsResult = await fetchUrl(httpsUrl, destPath);
    if (httpsResult.ok) return httpsResult;
    lastResult = httpsResult;

    const httpUrl = `http://${domain}${pathPart}`;
    const httpResult = await fetchUrl(httpUrl, destPath);
    if (httpResult.ok) return httpResult;
    lastResult = httpResult;
  }

  return lastResult;
}

async function runLimited(items, limit, fn) {
  const results = [];
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const i = index++;
      results[i] = await fn(items[i], i);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, worker);
  await Promise.all(workers);
  return results;
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  const suppliers = readSuppliers();
  const manifest = [];

  const tasks = suppliers.map((supplier) => async () => {
    const name = supplier.name || 'unknown';
    const url = firstUrl(supplier.website);
    const domain = extractDomain(url);
    const slug = slugify(name || String(supplier.id || 'supplier'));
    const destPath = path.join(OUT_DIR, `${slug}.png`);

    if (!domain) {
      manifest.push({ id: supplier.id, name, website: supplier.website || null, status: 'missing-website' });
      return;
    }

    const result = await fetchLogo(domain, destPath);
    manifest.push({
      id: supplier.id,
      name,
      website: supplier.website || null,
      domain,
      file: result.ok ? path.basename(destPath) : null,
      status: result.ok ? 'downloaded' : 'failed',
      reason: result.ok ? null : result.reason,
      source: result.ok ? result.logoUrl : null,
    });
  });

  await runLimited(tasks, 5, (task) => task());

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  const totals = manifest.reduce(
    (acc, m) => {
      acc[m.status] = (acc[m.status] || 0) + 1;
      return acc;
    },
    { total: manifest.length }
  );
  console.log(JSON.stringify(totals, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

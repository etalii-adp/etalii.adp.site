#!/usr/bin/env node
/*
 * Tells the search engines that take part in IndexNow which pages a site has, after a publication (etalii.adp spec 118,
 * FR-020 to FR-024). It reads the addresses from the live sitemap (following a sitemap index), adds those of a file
 * when one is named, and sends them for the sitemap's host with the key whose file the site serves at its root.
 *
 *   node indexnow.mjs --key <key file> --sitemap <address of the sitemap> [--also <file with one address per line>]
 *
 * A request that fails is reported as a warning and never fails the run: the publication has already happened.
 */
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const args = process.argv.slice(2);
const option = name => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 ? args[at + 1] : undefined;
};
const keyFile = option('key');
const sitemap = option('sitemap');
const also = option('also');
if (!keyFile || !sitemap) {
  console.error('usage: node indexnow.mjs --key <key file> --sitemap <address of the sitemap> [--also <file>]');
  process.exit(2);
}

const key = readFileSync(keyFile, 'utf8').trim();
if (!/^[0-9a-f]{32}$/.test(key) || basename(keyFile) !== `${key}.txt`) {
  console.error(`${keyFile} is no IndexNow key file: it must be named <key>.txt and hold the key`);
  process.exit(2);
}
const host = new URL(sitemap).host;
const keyLocation = `https://${host}/${key}.txt`;
const warn = message => {
  console.log(`::warning::IndexNow for ${host}: ${message}`);
};
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/* the published site can take a moment to answer with the new files */
async function text(address) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(address, { headers: { 'user-agent': 'indexnow-publication' } });
      if (response.ok) return await response.text();
      if (attempt >= 5) throw new Error(`${address} answered ${response.status}`);
    } catch (error) {
      if (attempt >= 5) throw error;
    }
    await sleep(30_000);
  }
}

async function addresses(address, seen = new Set()) {
  if (seen.has(address)) return [];
  seen.add(address);
  const xml = await text(address);
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(([, loc]) => loc.replace(/&amp;/g, '&'));
  if (/<sitemapindex[\s>]/.test(xml)) return (await Promise.all(locs.map(loc => addresses(loc, seen)))).flat();
  return locs;
}

try {
  const served = (await text(keyLocation)).trim();
  if (served !== key) {
    warn(`${keyLocation} does not serve the key; nothing was sent`);
    process.exit(0);
  }
  const listed = await addresses(sitemap);
  const extra = also ? readFileSync(also, 'utf8').split(/\r?\n/).map(line => line.trim()).filter(Boolean) : [];
  const urlList = [...new Set([...listed, ...extra])].filter(address => new URL(address).host === host);
  if (!urlList.length) {
    warn('no address to send');
    process.exit(0);
  }
  for (let start = 0; start < urlList.length; start += 10_000) {
    const batch = urlList.slice(start, start + 10_000);
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation, urlList: batch }),
    });
    if (response.status === 200 || response.status === 202) console.log(`IndexNow for ${host}: ${batch.length} addresses sent, answered ${response.status}`);
    else warn(`${batch.length} addresses answered ${response.status} ${await response.text()}`);
  }
} catch (error) {
  warn(error.message);
}

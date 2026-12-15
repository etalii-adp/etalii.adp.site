/* Puts the publication of etalii.net together (etalii.adp spec 104, contracts/site-layout.md):
   node assemble.mjs [--akmeon <folder>] [--notion <folder>] [--out <folder>]

   From the build of Akmeon (`dist/` of a clone of etalii.adp.ide.akmeon, `akmeon/` by default) it writes, under /adp/:
   a redirect page for every page of Akmeon, leading to that page at https://akmeon.net with its query and fragment, and
   every schema file at its former address, the same bytes. Nothing of that list is kept here: it is read from the build
   every time (principle II). Then the principles page at /adp/, root/ at the domain's root, and a not-found page that
   sends any other /adp/ address to akmeon.net. Plicea's former showcase at /adp/experiment/hosting/ leads to the same
   page at https://plicea.net. `/adp/sitemap.xml` lists the pages of etalii.net a search engine should find: the
   splash and the principles page, never a redirect. With --notion, the built Notion add-ons (a folder) go to /adp-notion/. `version.json` says
   what the publication was built from. Anything wrong ends the run with a code other than 0, so nothing is published. */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const option = (name, otherwise) => {
  const at = process.argv.indexOf(name);
  return at > 0 && process.argv[at + 1] ? process.argv[at + 1] : otherwise;
};
const akmeon = resolve(option('--akmeon', join(here, 'akmeon')));
const notion = option('--notion', '') && resolve(option('--notion', ''));
const out = resolve(option('--out', join(here, 'dist')));
const built = join(akmeon, 'dist');
const AKMEON = 'https://akmeon.net';
const PLICEA = 'https://plicea.net';
const SHOWCASE = '/adp/experiment/hosting/';

function files(folder, under = '') {
  const found = [];
  for (const entry of readdirSync(join(folder, under), { withFileTypes: true })) {
    const path = under ? `${under}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...files(folder, path));
    else found.push(path);
  }
  return found;
}

function commitOf(folder, variable) {
  if (process.env[variable]) return process.env[variable];
  if (!folder) return undefined;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: folder, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/* a page that sends the browser on to `to`, keeping the query and fragment it was opened with; without scripting the
   refresh still leads there, without them. It names `to` as canonical and does not say noindex, so a search engine
   follows it and hands the former address's standing to the new one (etalii.adp spec 118, FR-001) */
function redirectPage(to) {
  const href = escape(to);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved to ${escape(new URL(to).host)}</title>
<link rel="canonical" href="${href}">
<script>location.replace(${JSON.stringify(to)} + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=${href}">
</head>
<body><p>This page moved to <a href="${href}">${href}</a>.</p></body>
</html>
`;
}

/* the address a redirect page of Akmeon's build leads to, if it is one */
const refreshTarget = html => /<meta http-equiv="refresh" content="0; ?url=([^"]+)"/.exec(html)?.[1];

if (!existsSync(join(built, 'index.html'))) {
  console.error(`No built site of Akmeon in ${built}: run npm ci and npm run build in ${akmeon} first.`);
  process.exit(1);
}

const problems = [];
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'adp'), { recursive: true });

let redirects = 0;
/* the former addresses, which `node indexnow.mjs --also` can announce once (etalii.adp spec 118, FR-024) */
const forwarded = [];
let schemas = 0;
for (const path of files(built)) {
  const target = join(out, 'adp', ...path.split('/'));
  if (/^[a-z]+\/schema\/[^/]+\/[^/]+\.json$/.test(path)) {
    /* a schema, at its former address, the same bytes (FR-023) */
    mkdirSync(dirname(target), { recursive: true });
    cpSync(join(built, ...path.split('/')), target);
    schemas++;
    continue;
  }
  if (!path.endsWith('index.html') || path === 'index.html') continue;
  const page = '/' + path.slice(0, -'index.html'.length);
  const html = readFileSync(join(built, ...path.split('/')), 'utf8');
  /* a redirect page of Akmeon leads straight to where it leads, so no chain forms */
  const onward = refreshTarget(html);
  const to = onward ? new URL(onward, `${AKMEON}${page}`).href : `${AKMEON}${page}`;
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, redirectPage(to));
  forwarded.push(`https://etalii.net/adp${page}`);
  redirects++;
}

/* the splash at /adp/ and the principles page at /adp/principles/ (FR-027) */
if (existsSync(join(out, 'adp', 'principles'))) problems.push('/adp/principles/ is in what Akmeon built; the principles page would replace it');
cpSync(join(here, 'principles'), join(out, 'adp'), { recursive: true });
/* the domain's root */
cpSync(join(here, 'root'), out, { recursive: true });
/* any other address under /adp/ goes to the same address at akmeon.net; anything else is told where to go */
writeFileSync(join(out, '404.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Not found – ADP</title>
<meta name="robots" content="noindex">
<script>
if (location.pathname.startsWith(${JSON.stringify(SHOWCASE)})) location.replace(${JSON.stringify(PLICEA)} + location.pathname.slice(${SHOWCASE.length - 1}) + location.search + location.hash);
else if (location.pathname.startsWith('/adp/')) location.replace(${JSON.stringify(AKMEON)} + location.pathname.slice(4) + location.search + location.hash);
</script>
<style>:root { color-scheme: dark light; } body { margin: 0; padding: 2rem 1rem; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; } a { color: #2a9d3a; }</style>
</head>
<body>
<h1>Not found</h1>
<p>The documentation of ADP's tools and languages is at <a href="https://akmeon.net/">akmeon.net</a>, Plicea is at <a href="https://plicea.net/">plicea.net</a>, and the thinking behind ADP is at <a href="/adp/">etalii.net/adp</a>.</p>
</body>
</html>
`);

if (notion) {
  if (!existsSync(join(notion, 'index.html'))) problems.push(`no built Notion add-ons in ${notion}`);
  else cpSync(notion, join(out, 'adp-notion'), { recursive: true });
}
/* Plicea's former showcase: its start page leads to plicea.net, and the not-found page sends its other pages there */
if (existsSync(join(out, 'adp', 'experiment'))) problems.push('/adp/experiment/ is in what Akmeon built; the forward to plicea.net would replace it');
else {
  mkdirSync(join(out, 'adp', 'experiment', 'hosting'), { recursive: true });
  writeFileSync(join(out, 'adp', 'experiment', 'hosting', 'index.html'), redirectPage(`${PLICEA}/`));
}

writeFileSync(
  join(out, 'adp', 'version.json'),
  JSON.stringify({ site: commitOf(here, 'COMMIT_SITE'), akmeon: commitOf(akmeon, 'COMMIT_AKMEON'), notion: commitOf(notion && dirname(notion), "COMMIT_NOTION"), built: new Date().toISOString() }, null, 2) + '\n',
);

const required = ['index.html', '404.html', 'adp/index.html', 'adp/principles/index.html', 'adp/docs/index.html', 'adp/tools/index.html', 'adp/about/index.html'];
if (notion) required.push('adp-notion/index.html');
required.push('adp/experiment/hosting/index.html');
for (const path of required) {
  if (!existsSync(join(out, ...path.split('/')))) problems.push(`/${path} is missing`);
}
if (!schemas) problems.push('no schema was found in the build of Akmeon');
if (readFileSync(join(out, 'adp', 'index.html'), 'utf8').includes('http-equiv="refresh"')) problems.push('/adp/ is a redirect, not the principles page');

/* The pages a search engine should find: the splash and the principles page. The redirects lead to akmeon.net and
   plicea.net, which have sitemaps of their own, and say noindex. Each page says it is at its own address, with a title
   and a description. */
const indexed = ['adp/index.html', 'adp/principles/index.html'];
if (existsSync(join(out, 'adp', 'sitemap.xml'))) problems.push('/adp/sitemap.xml is in what Akmeon built; the sitemap of etalii.net would replace it');
const addressOf = page => 'https://etalii.net/' + page.replace(/index\.html$/, '');
for (const page of indexed) {
  const file = join(out, ...page.split('/'));
  if (!existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  const canonical = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];
  if (canonical !== addressOf(page)) problems.push(`/${page} says its address is ${canonical}, not ${addressOf(page)}`);
  if (!/<title>[^<]+<\/title>/.test(html)) problems.push(`/${page} has no title`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) problems.push(`/${page} has no description`);
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) problems.push(`/${page} asks not to be indexed`);
}
writeFileSync(
  join(out, 'adp', 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    indexed.map(page => `  <url><loc>${addressOf(page)}</loc></url>\n`).join('') +
    '</urlset>\n',
);

/* a forwarding page hands its address on and never asks not to be indexed (spec 118, FR-001); the IndexNow key is
   served at the root of the host (FR-020, FR-021) */
for (const path of files(join(out, 'adp'))) {
  if (!path.endsWith('.html')) continue;
  const html = readFileSync(join(out, 'adp', ...path.split('/')), 'utf8');
  if (refreshTarget(html) && /<meta name="robots" content="[^"]*noindex/.test(html)) problems.push(`/adp/${path} forwards but says noindex`);
}
const keys = readdirSync(out).filter(name => /^[0-9a-f]{32}\.txt$/.test(name) && readFileSync(join(out, name), 'utf8').trim() === name.slice(0, -4));
if (keys.length !== 1) problems.push(`the root holds ${keys.length} IndexNow key files, not one`);
writeFileSync('forwarded.txt', forwarded.sort().join('\n') + '\n');

if (problems.length) {
  console.error(`etalii.net cannot be published:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`etalii.net is in ${relative(process.cwd(), out) || '.'}${sep}: ${redirects} redirect pages, ${schemas} schemas, ${files(out).length} files`);

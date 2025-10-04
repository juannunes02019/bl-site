/* Bounded Site Scan via chrome-devtools (Puppeteer)
   Limits per user spec:
   - DEPTH=1, MAX_PAGES=8
   - NAVIGATION_TIMEOUT=15s
   - NETWORK_IDLE_TIMEOUT=2s OR 8s wall-clock per page
   - MAX_REQUESTS_PER_PAGE=200; ignore ws/sse
   - BLOCKLIST: analytics|tagmanager|doubleclick|ads|pixel|sentry|hotjar|intercom|segment
   - PERF_TRACE_ONLY_ON_START_URL=true
*/
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const START_URL = process.env.START_URL || 'http://localhost:3000/#/';
const OUT_DIR = path.resolve(process.cwd(), 'artifacts');

const LIMITS = {
  DEPTH: 1,
  MAX_PAGES: 8,
  NAV_TIMEOUT_MS: 15000,
  NETWORK_IDLE_MS: 2000,
  PAGE_WALLCLOCK_MS: 8000,
  MAX_REQUESTS_PER_PAGE: 200,
  BLOCKLIST_RE: /(analytics|tagmanager|doubleclick|ads|pixel|sentry|hotjar|intercom|segment)/i,
};

function sameOrigin(a, b) {
  try { return new URL(a).origin === new URL(b).origin; } catch { return false; }
}

function slugFromUrl(u) {
  const url = new URL(u);
  let slug = 'root';
  if (url.hash && url.hash !== '#/' && url.hash !== '#') slug = url.hash.replace(/^#\/?/, '');
  slug = slug || 'root';
  return slug.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'root';
}

async function ensureDir(p) { await fs.mkdir(p, { recursive: true }); }

async function waitNetworkIdleOrTimeout(page, idleMs, wallClockMs) {
  return new Promise((resolve) => {
    let inflight = 0;
    let idleTimer = null;
    const end = () => {
      page.off('request', onReq);
      page.off('requestfinished', onDone);
      page.off('requestfailed', onDone);
      if (idleTimer) clearTimeout(idleTimer);
      resolve();
    };
    const reset = () => {
      if (idleTimer) clearTimeout(idleTimer);
      if (inflight === 0) idleTimer = setTimeout(end, idleMs);
    };
    const onReq = (req) => { inflight++; reset(); };
    const onDone = () => { if (inflight > 0) inflight--; reset(); };
    page.on('request', onReq);
    page.on('requestfinished', onDone);
    page.on('requestfailed', onDone);
    setTimeout(end, wallClockMs);
  });
}

async function collectSameOriginLinks(page, origin, limit = 20) {
  const links = await page.evaluate(() => Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href')));
  const out = [];
  for (const href of links) {
    if (!href || href.startsWith('javascript:')) continue;
    let abs; try { abs = new URL(href, page.url()).href; } catch { continue; }
    if (new URL(abs).origin === origin) { out.push(abs); }
    if (out.length >= limit) break;
  }
  return Array.from(new Set(out));
}

async function run() {
  await ensureDir(OUT_DIR);
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox','--disable-setuid-sandbox'] });
  const context = await browser.createIncognitoBrowserContext();
  const start = new URL(START_URL);

  const queue = [{ url: START_URL, depth: 0 }];
  const seen = new Set();
  const pagesSummaries = [];
  let pagesScanned = 0;

  while (queue.length && pagesScanned < LIMITS.MAX_PAGES) {
    const { url, depth } = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);

    const page = await context.newPage();
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
    await page.setDefaultNavigationTimeout(LIMITS.NAV_TIMEOUT_MS);

    const client = await page.target().createCDPSession();
    await client.send('Network.enable');

    // Request interception for blocklist and request cap
    let reqCount = 0;
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = req.url();
      const resType = req.resourceType();
      if (LIMITS.BLOCKLIST_RE.test(url)) return req.abort();
      if (resType === 'websocket' || url.startsWith('ws:') || url.startsWith('wss:')) return req.abort();
      if (reqCount >= LIMITS.MAX_REQUESTS_PER_PAGE) return req.abort();
      reqCount++;
      req.continue();
    });

    const network = new Map();
    client.on('Network.requestWillBeSent', (e) => {
      network.set(e.requestId, {
        url: e.request.url,
        method: e.request.method,
        type: e.type,
        status: null,
        transfer: 0,
      });
    });
    client.on('Network.responseReceived', (e) => {
      const rec = network.get(e.requestId) || { url: e.response.url };
      rec.status = e.response.status;
      rec.type = e.type || rec.type;
      network.set(e.requestId, rec);
    });
    client.on('Network.loadingFinished', (e) => {
      const rec = network.get(e.requestId);
      if (rec) rec.transfer = e.encodedDataLength || rec.transfer;
    });

    const consoleErrors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const slug = slugFromUrl(url);
    const dir = path.join(OUT_DIR, slug);
    await ensureDir(dir);

    // Only trace on start URL
    let traceSaved = null;
    if (url === START_URL) {
      try {
        await client.send('Tracing.start', { categories: 'devtools.timeline,blink.user_timing', transferMode: 'ReturnAsStream' });
      } catch {}
    }

    const started = Date.now();
    let resp = null;
    try {
      resp = await page.goto(url, { waitUntil: 'domcontentloaded' });
    } catch {}
    await waitNetworkIdleOrTimeout(page, LIMITS.NETWORK_IDLE_MS, LIMITS.PAGE_WALLCLOCK_MS);
    const loadMs = Date.now() - started;

    // If tracing was started, reload once and stop
    if (url === START_URL) {
      try {
        await page.reload({ waitUntil: 'domcontentloaded', timeout: LIMITS.NAV_TIMEOUT_MS });
        await waitNetworkIdleOrTimeout(page, LIMITS.NETWORK_IDLE_MS, LIMITS.PAGE_WALLCLOCK_MS);
        const tracePath = path.join(dir, 'trace.json');
        const tracingComplete = new Promise(async (resolve) => {
          client.once('Tracing.tracingComplete', async ({ stream }) => {
            const chunks = [];
            let eof = false;
            while (!eof) {
              const { data, base64Encoded, eof: isEof } = await client.send('IO.read', { handle: stream, size: 1048576 });
              if (data) chunks.push(base64Encoded ? Buffer.from(data, 'base64') : Buffer.from(data));
              eof = Boolean(isEof);
            }
            await client.send('IO.close', { handle: stream }).catch(() => {});
            await fs.writeFile(tracePath, Buffer.concat(chunks));
            resolve();
          });
        });
        await client.send('Tracing.end');
        await tracingComplete;
        traceSaved = path.posix.join('artifacts', slug, 'trace.json');
      } catch {}
    }

    // Screenshot (desktop)
    const screenshotPath = path.join(dir, 'desktop.png');
    try { await page.screenshot({ path: screenshotPath, fullPage: true }); } catch {}

    const title = await page.title().catch(() => null);
    const finalUrl = page.url();
    const status = resp?.status() || 0;

    // Top 10 requests by size (excluding ws)
    const netArr = Array.from(network.values()).filter(r => r && r.url && !(r.url.startsWith('ws:') || r.url.startsWith('wss:')));
    netArr.sort((a,b) => (b.transfer||0) - (a.transfer||0));
    const top10 = netArr.slice(0, 10).map(r => ({ method: r.method, url: r.url, status: r.status, type: r.type, transferKB: Math.round((r.transfer||0)/1024) }));
    await fs.writeFile(path.join(dir, 'top10_requests.json'), JSON.stringify(top10, null, 2));
    await fs.writeFile(path.join(dir, 'console.txt'), consoleErrors.join('\n'));

    pagesSummaries.push({
      url: finalUrl,
      status,
      title,
      load_ms: loadMs,
      screenshot: path.posix.join('artifacts', slug, 'desktop.png'),
      top10_requests: top10,
      console_errors: consoleErrors,
      trace: traceSaved,
    });

    // Only enqueue links from start page (DEPTH=1)
    if (depth === 0) {
      try {
        const links = await collectSameOriginLinks(page, start.origin, 20);
        for (const l of links) {
          if (pagesScanned + queue.length >= LIMITS.MAX_PAGES) break;
          if (sameOrigin(l, START_URL)) queue.push({ url: l, depth: 1 });
        }
      } catch {}
    }

    pagesScanned++;
    await page.close();
  }

  await browser.close();

  const report = {
    scanned_at: new Date().toISOString(),
    start_url: START_URL,
    pages: pagesSummaries,
  };
  await fs.writeFile(path.resolve(process.cwd(), 'site-report.json'), JSON.stringify(report, null, 2));
}

run().catch((e) => { console.error(e); process.exitCode = 1; });


import fs from 'fs/promises';
import path from 'path';
import puppeteer from 'puppeteer';

const START_URL = process.argv[2] || process.env.URL || 'http://localhost:3000/';
const OUT_DIR = path.resolve(process.cwd(), 'artifacts', 'perf');

function toCsvRow(fields) {
  return fields
    .map((v) => {
      if (v === null || v === undefined) return '';
      const s = String(v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    })
    .join(',');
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
    const onReq = () => { inflight++; reset(); };
    const onDone = () => { if (inflight > 0) inflight--; reset(); };
    page.on('request', onReq);
    page.on('requestfinished', onDone);
    page.on('requestfailed', onDone);
    setTimeout(end, wallClockMs);
  });
}

async function main() {
  await ensureDir(OUT_DIR);
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox','--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

  // Observe LCP, CLS, LongTasks early
  await page.evaluateOnNewDocument(() => {
    window.__perf = { lcp: null, cls: 0, longTasks: [] };
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          // @ts-ignore
          window.__perf.lcp = e.startTime;
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          // @ts-ignore
          if (!e.hadRecentInput) window.__perf.cls += e.value || 0;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    } catch {}
    try {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          // @ts-ignore
          window.__perf.longTasks.push({ name: e.name, duration: e.duration, startTime: e.startTime });
        }
      }).observe({ type: 'longtask', buffered: true });
    } catch {}
  });

  const client = await page.target().createCDPSession();
  await client.send('Network.enable');
  const network = new Map();
  client.on('Network.requestWillBeSent', (e) => {
    network.set(e.requestId, { url: e.request.url, method: e.request.method, type: e.type, status: null, transfer: 0 });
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

  // Start tracing
  let tracePath = path.join(OUT_DIR, 'trace.json');
  try {
    await client.send('Tracing.start', { categories: 'devtools.timeline,blink.user_timing', transferMode: 'ReturnAsStream' });
  } catch {}

  const navStart = Date.now();
  let resp = null;
  try {
    resp = await page.goto(START_URL, { waitUntil: 'domcontentloaded', timeout: 15000 });
  } catch {}
  await waitNetworkIdleOrTimeout(page, 2000, 8000);
  const loadMs = Date.now() - navStart;

  // Stop tracing
  try {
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
  } catch {}

  // Screenshot
  const shotPath = path.join(OUT_DIR, 'screenshot.png');
  try { await page.screenshot({ path: shotPath, fullPage: true }); } catch {}

  // Paint + nav timings
  const perf = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const paints = performance.getEntriesByType('paint');
    const fp = paints.find(p => p.name === 'first-paint')?.startTime || null;
    const fcp = paints.find(p => p.name === 'first-contentful-paint')?.startTime || null;
    const ttfb = nav ? nav.responseStart - nav.startTime : null;
    const dcl = nav ? nav.domContentLoadedEventEnd - nav.startTime : null;
    const load = nav ? nav.loadEventEnd - nav.startTime : null;
    // @ts-ignore
    const lcp = window.__perf?.lcp ?? null;
    // @ts-ignore
    const cls = window.__perf?.cls ?? null;
    // @ts-ignore
    const longTasks = (window.__perf?.longTasks || []).slice().sort((a,b) => b.duration - a.duration).slice(0, 5);
    return { ttfb_ms: ttfb, dcl_ms: dcl, load_ms: load, fp_ms: fp, fcp_ms: fcp, lcp_ms: lcp, cls, longTasks };
  });

  // Network CSV
  const netCsv = path.join(OUT_DIR, 'network.csv');
  const rows = [['method','url','status','type','transferKB']];
  for (const r of network.values()) rows.push([r.method, r.url, r.status, r.type, Math.round((r.transfer||0)/1024)]);
  await fs.writeFile(netCsv, rows.map(toCsvRow).join('\n'));

  const report = {
    url: page.url(),
    status: resp?.status() || 0,
    page_title: await page.title().catch(() => null),
    timings: { ...perf, measured_load_ms: loadMs },
    artifacts: {
      screenshot: path.posix.join('artifacts','perf','screenshot.png'),
      trace: path.posix.join('artifacts','perf','trace.json'),
      network: path.posix.join('artifacts','perf','network.csv'),
    }
  };

  await fs.writeFile(path.join(OUT_DIR, 'perf-report.json'), JSON.stringify(report, null, 2));

  await browser.close();
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => { console.error('perf_check failed:', e); process.exitCode = 1; });


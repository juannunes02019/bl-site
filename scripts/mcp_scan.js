/*
  Non-destructive site scan using Chrome DevTools via Puppeteer.
  Mirrors the task defined in pics/task.txt.
*/

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const START_URL = process.env.START_URL || 'http://localhost:3000/#/';
const MAX_DEPTH = Number(process.env.DEPTH || 2);
const OUT_DIR = path.resolve(process.cwd(), 'artifacts');

const viewports = {
  desktop: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
};

function sameOrigin(u1, u2) {
  try {
    const a = new URL(u1);
    const b = new URL(u2);
    return a.origin === b.origin;
  } catch {
    return false;
  }
}

function slugFromUrl(u) {
  const url = new URL(u);
  let slug = 'root';
  if (url.hash && url.hash !== '#/' && url.hash !== '#') {
    slug = url.hash.replace(/^#\/?/, '');
  }
  slug = slug || 'root';
  return slug.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'root';
}

async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true });
}

function toCsvRow(fields) {
  return fields
    .map((v) => {
      if (v === null || v === undefined) return '';
      const s = String(v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    })
    .join(',');
}

async function collectMeta(page) {
  return await page.evaluate(() => {
    const byName = (name) => document.querySelector(`meta[name="${name}"]`)?.getAttribute('content') || null;
    const byProp = (prop) => Array.from(document.querySelectorAll('meta[property]'))
      .filter(m => m.getAttribute('property')?.toLowerCase().startsWith(prop))
      .reduce((acc, m) => { acc[m.getAttribute('property')] = m.getAttribute('content'); return acc; }, {});
    const twitter = Array.from(document.querySelectorAll('meta[name^="twitter:"]'))
      .reduce((acc, m) => { acc[m.getAttribute('name')] = m.getAttribute('content'); return acc; }, {});
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || null;
    const robots = byName('robots');
    return {
      title: document.title || null,
      description: byName('description'),
      canonical,
      robots,
      og: byProp('og:'),
      twitter,
    };
  });
}

async function collectHeadings(page) {
  return await page.evaluate(() => {
    const grab = (sel) => Array.from(document.querySelectorAll(sel)).map(el => (el.textContent || '').trim()).filter(Boolean);
    return { h1: grab('h1'), h2: grab('h2'), h3: grab('h3') };
  });
}

async function collectLinks(page, baseOrigin) {
  const { internal, external } = await page.evaluate((baseOrigin) => {
    const anchors = Array.from(document.querySelectorAll('a[href]'));
    const internal = new Map();
    const external = new Map();
    for (const a of anchors) {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('javascript:')) continue;
      let abs;
      try { abs = new URL(href, window.location.href).href; } catch { continue; }
      const text = (a.innerText || a.getAttribute('aria-label') || a.getAttribute('title') || '').trim();
      const key = abs;
      const rec = { url: abs, text };
      if (new URL(abs).origin === baseOrigin) {
        if (!internal.has(key)) internal.set(key, rec);
      } else {
        if (!external.has(key)) external.set(key, rec);
      }
    }
    return { internal: Array.from(internal.values()), external: Array.from(external.values()) };
  }, baseOrigin);
  return { internal, external };
}

function humanKb(bytes) {
  if (bytes == null) return null;
  return Math.round((bytes / 1024) * 100) / 100;
}

async function collectA11y(page) {
  return await page.evaluate(() => {
    const missingAlt = Array.from(document.querySelectorAll('img')).filter(img => !img.hasAttribute('alt') || img.getAttribute('alt') === '').map(img => img.outerHTML.slice(0, 120));
    function hasName(el) {
      const text = (el.innerText || '').trim();
      const aria = el.getAttribute('aria-label');
      const title = el.getAttribute('title');
      return Boolean(text || aria || title);
    }
    const unnamed = Array.from(document.querySelectorAll('a,button')).filter(el => !hasName(el)).map(el => el.outerHTML.slice(0, 120));
    const ids = Array.from(document.querySelectorAll('[id]')).map(el => el.id);
    const dupMap = ids.reduce((acc, id) => { acc[id] = (acc[id] || 0) + 1; return acc; }, {});
    const duplicateIds = Object.entries(dupMap).filter(([k,v]) => v > 1).map(([k]) => k);

    function getContrast(el) {
      const s = getComputedStyle(el);
      function parseColor(c) {
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.fillStyle = c; // parses color
        const rgb = ctx.fillStyle.match(/^#?[0-9a-fA-F]{6}$/) ? ctx.fillStyle : '#000000';
        const r = parseInt(rgb.slice(1,3), 16) / 255;
        const g = parseInt(rgb.slice(3,5), 16) / 255;
        const b = parseInt(rgb.slice(5,7), 16) / 255;
        const lum = [r,g,b].map(v => v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4));
        return 0.2126*lum[0] + 0.7152*lum[1] + 0.0722*lum[2];
      }
      // naive background: parent background-color
      let bg = s.backgroundColor;
      let p = el.parentElement;
      while ((!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') && p) {
        const ps = getComputedStyle(p);
        bg = ps.backgroundColor;
        p = p.parentElement;
      }
      const fgLum = parseColor(s.color || '#000');
      const bgLum = parseColor(bg || '#fff');
      const L1 = Math.max(fgLum, bgLum) + 0.05;
      const L2 = Math.min(fgLum, bgLum) + 0.05;
      const ratio = L1 / L2;
      return ratio;
    }

    const textNodes = Array.from(document.querySelectorAll('h1,h2,h3,p,li,a')).slice(0, 100);
    const lowContrast = [];
    for (const el of textNodes) {
      try {
        const ratio = getContrast(el);
        if (ratio && ratio < 4.5) {
          lowContrast.push({ text: (el.innerText || '').trim().slice(0, 80), ratio: Math.round(ratio*100)/100 });
        }
      } catch {}
    }
    return { missing_alt: missingAlt, unnamed_links_buttons: unnamed, duplicate_ids: duplicateIds, low_contrast_examples: lowContrast };
  });
}

async function waitForNetworkIdle(page, timeoutMs = 10000, idleMs = 500) {
  return new Promise((resolve) => {
    let timer = null;
    let inflight = 0;
    const onReq = () => { inflight++; reset(); };
    const onDone = () => { if (inflight > 0) inflight--; reset(); };
    const reset = () => {
      if (timer) clearTimeout(timer);
      if (inflight === 0) timer = setTimeout(finish, idleMs);
    };
    const finish = () => {
      page.off('request', onReq);
      page.off('requestfinished', onDone);
      page.off('requestfailed', onDone);
      resolve();
    };
    page.on('request', onReq);
    page.on('requestfinished', onDone);
    page.on('requestfailed', onDone);
    setTimeout(finish, timeoutMs);
  });
}

async function saveRobotsAndSitemap(origin) {
  const rootDir = path.join(OUT_DIR, 'root');
  await ensureDir(rootDir);
  const robotsUrl = new URL('/robots.txt', origin).href;
  const sitemapUrl = new URL('/sitemap.xml', origin).href;
  const resRobots = await fetch(robotsUrl).catch(() => null);
  if (resRobots && resRobots.ok) {
    await fs.writeFile(path.join(rootDir, 'robots.txt'), await resRobots.text());
  }
  const resSitemap = await fetch(sitemapUrl).catch(() => null);
  if (resSitemap && resSitemap.ok) {
    await fs.writeFile(path.join(rootDir, 'sitemap.xml'), await resSitemap.text());
  }
}

async function scan() {
  const start = new URL(START_URL);
  await ensureDir(OUT_DIR);
  await saveRobotsAndSitemap(start.origin);

  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox','--disable-setuid-sandbox'] });
  const context = await browser.createIncognitoBrowserContext();

  const queue = [{ url: START_URL, depth: 0 }];
  const seen = new Set();
  const pagesReport = [];

  while (queue.length) {
    const { url, depth } = queue.shift();
    if (seen.has(url)) continue;
    seen.add(url);

    const slug = slugFromUrl(url);
    const dir = path.join(OUT_DIR, slug);
    await ensureDir(dir);

    const page = await context.newPage();
    const client = await page.target().createCDPSession();
    await client.send('Network.enable');

    const network = new Map();
    client.on('Network.requestWillBeSent', (e) => {
      network.set(e.requestId, {
        requestId: e.requestId,
        method: e.request.method,
        url: e.request.url,
        type: e.type,
        initiator: e.initiator?.type || 'other',
        status: null,
        mimeType: null,
        transferSize: null,
      });
    });
    client.on('Network.responseReceived', (e) => {
      const rec = network.get(e.requestId) || { requestId: e.requestId };
      rec.status = e.response.status;
      rec.mimeType = e.response.mimeType;
      rec.type = e.type || rec.type;
      network.set(e.requestId, rec);
    });
    client.on('Network.loadingFinished', (e) => {
      const rec = network.get(e.requestId);
      if (rec) {
        rec.transferSize = e.encodedDataLength;
      }
    });

    const consoleMessages = [];
    page.on('console', (msg) => {
      consoleMessages.push(`[${msg.type()}] ${msg.text()}`);
    });
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(`PageError: ${err.message}`));

    // Navigation
    await page.setViewport(viewports.desktop);
    const navStart = Date.now();
    const resp = await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 }).catch(() => null);
    await waitForNetworkIdle(page);
    const loadMs = Date.now() - navStart;

    const page_title = await page.title().catch(() => null);
    const final_url = page.url();
    const status_code = resp?.status() || 0;

    // SEO/meta
    const meta = await collectMeta(page);
    const headings = await collectHeadings(page);
    const { internal: internalLinks, external: externalLinks } = await collectLinks(page, start.origin);

    // DOM HTML
    const domHtml = await page.content();
    await fs.writeFile(path.join(dir, 'dom.html'), domHtml);

    // Screenshots
    await page.screenshot({ path: path.join(dir, 'desktop.png'), fullPage: true });

    // Mobile screenshot (above-the-fold)
    await page.setViewport(viewports.mobile);
    await waitForNetworkIdle(page);
    await page.screenshot({ path: path.join(dir, 'mobile.png'), fullPage: false });

    // Performance snapshot: trace and simple metrics
    let lcp_ms = null;
    let cls = null;
    // Try to compute CLS via Performance entries
    try {
      cls = await page.evaluate(() => {
        let total = 0;
        (performance.getEntriesByType('layout-shift') || []).forEach((e) => {
          // @ts-ignore
          if (!e.hadRecentInput) total += e.value || 0;
        });
        return Math.round(total * 1000) / 1000;
      });
    } catch {}

    // Raw trace via CDP Tracing
    let tracePath = path.join(dir, 'trace.json');
    try {
      await client.send('Tracing.start', {
        categories: 'devtools.timeline,disabled-by-default-lighthouse,blink.user_timing',
        transferMode: 'ReturnAsStream',
      });
      await page.reload({ waitUntil: 'networkidle2', timeout: 15000 });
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
    } catch (e) {
      // Fallback: write minimal trace placeholder
      await fs.writeFile(tracePath, JSON.stringify({ error: String(e) }));
    }

    // Network CSV
    const rows = [
      ['method', 'url', 'status', 'type', 'mimeType', 'transferSizeKB', 'initiator'],
    ];
    const issues = { http_errors: [], oversized_assets: [] };
    for (const rec of network.values()) {
      const kb = humanKb(rec.transferSize);
      rows.push([
        rec.method,
        rec.url,
        rec.status,
        rec.type,
        rec.mimeType,
        kb,
        rec.initiator,
      ]);
      // highlight issues
      if (rec.status >= 400) {
        issues.http_errors.push({ url: rec.url, status: rec.status });
      }
      const mt = (rec.mimeType || '').toLowerCase();
      if (kb != null) {
        if ((mt.includes('javascript') || mt.includes('ecmascript') || mt.includes('css')) && kb > 300) {
          issues.oversized_assets.push({ url: rec.url, type: mt.includes('css') ? 'css' : 'js', kb });
        }
        if ((mt.includes('image')) && kb > 500) {
          issues.oversized_assets.push({ url: rec.url, type: 'image', kb });
        }
      }
    }
    await fs.writeFile(path.join(dir, 'network.csv'), rows.map(toCsvRow).join('\n'));

    // Console logs
    await fs.writeFile(path.join(dir, 'console.txt'), [...consoleMessages, ...pageErrors].join('\n'));

    // Accessibility (static quick checks)
    const a11y = await collectA11y(page);

    // Add to report
    const pageEntry = {
      url: final_url,
      status: status_code,
      title: meta.title || page_title || null,
      meta: {
        description: meta.description,
        canonical: meta.canonical,
        robots: meta.robots,
        og: meta.og,
        twitter: meta.twitter,
      },
      headings,
      metrics: { load_ms: loadMs, lcp_ms, cls, long_tasks: [] },
      issues: { ...issues, a11y },
      artifacts: {
        desktop_screenshot: path.posix.join('artifacts', slug, 'desktop.png'),
        mobile_screenshot: path.posix.join('artifacts', slug, 'mobile.png'),
        dom: path.posix.join('artifacts', slug, 'dom.html'),
        network_csv: path.posix.join('artifacts', slug, 'network.csv'),
        trace: path.posix.join('artifacts', slug, 'trace.json'),
        console: path.posix.join('artifacts', slug, 'console.txt'),
      },
      internal_links: internalLinks.map(l => l.url),
    };
    pagesReport.push(pageEntry);

    // Enqueue internal links (same-origin only) up to depth
    if (depth < MAX_DEPTH) {
      for (const l of internalLinks) {
        if (sameOrigin(l.url, START_URL)) {
          queue.push({ url: l.url, depth: depth + 1 });
        }
      }
    }

    await page.close();
  }

  await browser.close();

  const siteReport = {
    scanned_at: new Date().toISOString(),
    start_url: START_URL,
    pages: pagesReport,
    robots_txt: path.posix.join('artifacts', 'root', 'robots.txt'),
    sitemap_xml: path.posix.join('artifacts', 'root', 'sitemap.xml'),
  };

  await fs.writeFile(path.resolve(process.cwd(), 'site-report.json'), JSON.stringify(siteReport, null, 2));
}

scan().catch(async (e) => {
  console.error('Scan failed:', e);
  process.exitCode = 1;
});


// Page survey for checking outside feedback against what the page already does.
//
//   node <skill-dir>/scripts/survey.mjs <url> [--widths 1440] [--quotes <file>] [--json]
//
// Per top-level section of <main>: its ground colour, boxed blocks (cards, framed
// tables, step boxes), list items, the longest paragraph in words, and paragraphs
// over 45 words. Flags two boxed sections back to back and two sections on the same
// ground in a row. With --quotes, checks each line of the file (one quoted phrase per
// line: headings, copy, labels the reviewer cites) against the page text, so feedback
// that only describes the current page shows up as "already there".
//
// Run from the project root (reads .claude/ux-gate/config.json through the ux-gate
// lib). Runs with reduced motion so scroll-reveal content is visible.
import fs from 'node:fs';
import { loadConfig, loadPlaywright, launch } from '../../ux-gate/scripts/lib.mjs';

const { chromium } = loadPlaywright(loadConfig());

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const optValues = new Set(['--widths', '--quotes'].map((n) => opt(n, null)).filter(Boolean));
const url = args.find((a) => !a.startsWith('--') && !optValues.has(a));
const widths = opt('--widths', '1440').split(',').map(Number);
const quotesFile = opt('--quotes', null);
const asJson = args.includes('--json');
if (!url) {
  console.error('usage: survey.mjs <url> [--widths 1440] [--quotes <file>] [--json]');
  process.exit(2);
}
const quotes = quotesFile
  ? fs.readFileSync(quotesFile, 'utf8').split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  : [];

const browser = await launch(chromium);
const out = [];

for (const width of widths) {
  const ctx = await browser.newContext({
    viewport: { width, height: 900 },
    isMobile: width < 768,
    hasTouch: width < 768,
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });

  const result = await page.evaluate((quotes) => {
    const words = (t) => t.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length;
    const norm = (t) =>
      t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')
        .replace(/\s+/g, ' ').trim().toLowerCase();
    const main = document.querySelector('main') ?? document.body;
    const sections = [...main.children].filter((el) => el.getBoundingClientRect().height > 40);

    // The colour a section actually shows: its own background, or the nearest ancestor's.
    const ground = (el) => {
      for (let n = el; n; n = n.parentElement) {
        const bg = getComputedStyle(n).backgroundColor;
        if (bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg)) return bg;
      }
      return 'rgb(255, 255, 255)';
    };
    // A box: a block at least 150×60 with a visible border on all four sides, or a
    // background that differs from the ground around it. Outermost boxes only.
    const isBox = (el, around) => {
      const r = el.getBoundingClientRect();
      if (r.width < 150 || r.height < 60) return false;
      const c = getComputedStyle(el);
      const sides = ['Top', 'Right', 'Bottom', 'Left'];
      const visible = (col) => col !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(col);
      // Transparent borders (hover-only frames) don't count.
      const framed = sides.every(
        (s) => parseFloat(c[`border${s}Width`]) >= 1 && c[`border${s}Style`] !== 'none' && visible(c[`border${s}Color`])
      );
      const filled = c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== around;
      return framed || filled;
    };

    const rows = sections.map((s) => {
      const around = ground(s);
      const all = [...s.querySelectorAll('*')].filter((el) => isBox(el, around));
      const boxes = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
      const paras = [...s.querySelectorAll('p')].map((p) => words(p.innerText)).filter((n) => n > 0);
      const heading = s.querySelector('h1, h2');
      return {
        section: s.id || s.querySelector('[id]')?.id || (heading?.innerText ?? '').slice(0, 40),
        heading: (heading?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 60),
        ground: around,
        boxes: boxes.length,
        listItems: s.querySelectorAll('li').length,
        longestPara: Math.max(0, ...paras),
        over45: paras.filter((n) => n > 45).length,
      };
    });

    const flags = [];
    rows.forEach((r, i) => {
      const next = rows[i + 1];
      if (!next) return;
      if (r.boxes >= 2 && next.boxes >= 2) flags.push(`boxed back to back: ${r.section} → ${next.section}`);
      if (r.ground === next.ground) flags.push(`same ground in a row: ${r.section} → ${next.section} (${r.ground})`);
    });

    const text = norm(document.body.innerText);
    const quoteHits = quotes.map((q) => ({ quote: q, onPage: text.includes(norm(q)) }));
    return { sections: rows, flags, quotes: quoteHits };
  }, quotes);

  out.push({ width, ...result });
  await ctx.close();
}
await browser.close();

if (asJson) {
  console.log(JSON.stringify(out, null, 2));
} else {
  for (const r of out) {
    console.log(`\n${r.width}px`);
    console.table(r.sections);
    console.log(r.flags.length ? r.flags.map((f) => `  ! ${f}`).join('\n') : '  no adjacency flags');
    if (r.quotes.length) {
      const found = r.quotes.filter((q) => q.onPage).length;
      console.log(`\n  quotes on the page: ${found}/${r.quotes.length}`);
      for (const q of r.quotes) console.log(`  ${q.onPage ? 'yes' : ' no'}  ${q.quote}`);
    }
  }
}

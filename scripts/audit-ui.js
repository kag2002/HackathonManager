import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pubDir = path.resolve(__dirname, '../public');

const html = fs.readFileSync(path.join(pubDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(pubDir, 'styles.css'), 'utf8');
const js = fs.readFileSync(path.join(pubDir, 'app.js'), 'utf8');

const stripHtml = html.replace(/<!--[\s\S]*?-->/g, '');
const stripCss = css.replace(/\/\*[\s\S]*?\*\//g, '');
const stripJs = js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const all = `${stripHtml}\n${stripCss}\n${stripJs}`;

const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const checks = [
  ['1. Zero innerHTML / dangerouslySetInnerHTML', !/innerHTML|dangerouslySetInnerHTML/.test(all)],
  ['2. Zero emoji characters in HTML/CSS/JS', !emojiRe.test(all)],
  ['3. Zero purple/indigo/violet colors', !/purple|indigo|violet|#6366f1|#8b5cf6|#7c3aed|#a855f7/i.test(all)],
  ['4. Zero hover:scale / scale transform on hover', !/hover:scale|transform\s*:\s*scale/i.test(stripCss)],
  ['5. Zero transition: all', !/transition\s*:\s*all/i.test(stripCss)],
  ['6. Zero gradient text', !/background-clip\s*:\s*text/i.test(stripCss)],
  ['7. Zero animate-pulse / pulsing dots', !/animate-pulse|@keyframes\s+pulse/i.test(all)],
  ['8. Native <dialog> + semantic landmarks + lang="vi"', stripHtml.includes('<dialog') && stripHtml.includes('<aside') && stripHtml.includes('<main') && stripHtml.includes('lang="vi"')],
  ['9. prefers-reduced-motion + focus-visible present', stripCss.includes('prefers-reduced-motion') && stripCss.includes(':focus-visible')],
  ['10. Crisp Vietnamese labels without cryptic abbreviations (no MSSV/BGK/4 ĐK)', !/\b(MSSV|BGK)\b|4 ĐK/.test(stripHtml + '\n' + stripJs)]
];

let pass = 0;
for (const [name, ok] of checks) {
  console.log(`[${ok ? 'PASS' : 'FAIL'}] ${name}`);
  if (ok) pass += 1;
}
console.log(`\nANTI-AI-SLOP SCORE: ${pass}/${checks.length}`);
if (pass < checks.length) process.exit(1);

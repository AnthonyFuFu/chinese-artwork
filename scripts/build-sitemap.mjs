// 依建置後的頁面產生 sitemap.xml：只收錄網址等於自己主要網址、而且沒有 noindex 的頁面
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const site = 'https://anthonyfufu.github.io/chinese-artwork/';
const root = process.argv[2] ?? 'dist/chinese-artwork/browser';

const urls = readdirSync(root, { recursive: true })
  .filter((file) => file === 'index.html' || file.endsWith('/index.html'))
  .filter((file) => {
    const html = readFileSync(join(root, file), 'utf8');
    const folder = relative('.', dirname(file));
    const url = site + (folder ? `${folder}/` : '');
    return html.includes(`rel="canonical" href="${url}"`) && !html.includes('content="noindex"');
  })
  .map((file) => site + (dirname(file) === '.' ? '' : `${dirname(file)}/`))
  .sort();

if (urls.length === 0) throw new Error(`${root} 沒有可以收錄的頁面`);

writeFileSync(
  join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((url) => `  <url><loc>${url}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
);
console.log(`sitemap.xml：${urls.length} 頁`);

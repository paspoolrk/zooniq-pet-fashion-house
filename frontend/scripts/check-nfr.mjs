import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

const MAX_JS_GZIP_BYTES = 120 * 1024; // 120 KB
const MAX_CSS_GZIP_BYTES = 15 * 1024; // 15 KB

const EXPECTED_SEO_ROUTES = [
  '/',
  '/dogs',
  '/cats',
  '/utsav',
  '/bespoke',
  '/policies/returns',
  '/breed/golden-retriever',
  '/breed/shih-tzu',
  '/breed/pug',
  '/breed/beagle',
  '/breed/dachshund',
  '/breed/pomeranian',
  '/breed/indian-pariah-indie',
  '/breed/labrador-retriever',
  '/breed/persian-cat',
  '/breed/indie-cat',
  '/breed/maine-coon',
  '/breed/siamese-cat',
];

const failures = [];

function check(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function gzipSize(filePath) {
  return zlib.gzipSync(fs.readFileSync(filePath)).length;
}

check(fs.existsSync(distDir), 'dist/ directory does not exist. Run npm run build first.');

if (fs.existsSync(distDir)) {
  // 1. Performance: Bundle size budgets
  const assetsDir = path.join(distDir, 'assets');
  check(fs.existsSync(assetsDir), 'dist/assets/ directory is missing.');
  if (fs.existsSync(assetsDir)) {
    const assetFiles = fs.readdirSync(assetsDir);
    const jsFiles = assetFiles.filter((f) => f.endsWith('.js'));
    const cssFiles = assetFiles.filter((f) => f.endsWith('.css'));

    check(jsFiles.length > 0, 'No JS bundle found in dist/assets/');
    check(cssFiles.length > 0, 'No CSS bundle found in dist/assets/');

    const totalJsGzip = jsFiles.reduce((sum, f) => sum + gzipSize(path.join(assetsDir, f)), 0);
    const totalCssGzip = cssFiles.reduce((sum, f) => sum + gzipSize(path.join(assetsDir, f)), 0);

    console.log(
      `[NFR] JS gzip: ${(totalJsGzip / 1024).toFixed(2)} KB (limit ${(MAX_JS_GZIP_BYTES / 1024).toFixed(0)} KB)`
    );
    console.log(
      `[NFR] CSS gzip: ${(totalCssGzip / 1024).toFixed(2)} KB (limit ${(MAX_CSS_GZIP_BYTES / 1024).toFixed(0)} KB)`
    );

    check(
      totalJsGzip <= MAX_JS_GZIP_BYTES,
      `JS gzipped bundle (${(totalJsGzip / 1024).toFixed(2)} KB) exceeds ${MAX_JS_GZIP_BYTES / 1024} KB budget`
    );
    check(
      totalCssGzip <= MAX_CSS_GZIP_BYTES,
      `CSS gzipped bundle (${(totalCssGzip / 1024).toFixed(2)} KB) exceeds ${MAX_CSS_GZIP_BYTES / 1024} KB budget`
    );
  }

  // 2. SEO & Redirect Hygiene: flat .html files (no directory/index.html 308 redirects)
  for (const route of EXPECTED_SEO_ROUTES) {
    if (route === '/') {
      const htmlPath = path.join(distDir, 'index.html');
      check(fs.existsSync(htmlPath), 'Missing dist/index.html');
      if (fs.existsSync(htmlPath)) {
        const html = fs.readFileSync(htmlPath, 'utf-8');
        check(html.includes('<title>'), 'dist/index.html missing <title>');
        check(html.includes('<h1>'), 'dist/index.html missing semantic <h1> content');
        check(html.includes('<meta name="description"'), 'dist/index.html missing meta description');
        check(
          html.includes('<link rel="canonical" href="https://www.zooniq.store/"'),
          'dist/index.html missing canonical link'
        );
      }
    } else {
      const clean = route.replace(/^\/+/, '');
      const flatHtml = path.join(distDir, `${clean}.html`);
      const dirIndex = path.join(distDir, clean, 'index.html');
      check(fs.existsSync(flatHtml), `Missing flat prerendered file: dist/${clean}.html`);
      check(!fs.existsSync(dirIndex), `Found directory index (causes 308 redirect): dist/${clean}/index.html`);
      if (fs.existsSync(flatHtml)) {
        const html = fs.readFileSync(flatHtml, 'utf-8');
        check(html.includes('<title>'), `dist/${clean}.html missing <title>`);
        check(html.includes('<h1>'), `dist/${clean}.html missing semantic <h1> content`);
        check(html.includes('<meta name="description"'), `dist/${clean}.html missing meta description`);
        check(
          html.includes(`<link rel="canonical" href="https://www.zooniq.store${route}"`),
          `dist/${clean}.html missing canonical link for ${route}`
        );
      }
    }
  }

  // 3. Security & Crawlability artifacts
  const robotsPath = path.join(distDir, 'robots.txt');
  check(fs.existsSync(robotsPath), 'Missing dist/robots.txt');
  if (fs.existsSync(robotsPath)) {
    const robots = fs.readFileSync(robotsPath, 'utf-8');
    check(robots.includes('Disallow: /admin'), 'dist/robots.txt must disallow /admin');
    check(robots.includes('Sitemap: https://www.zooniq.store/'), 'dist/robots.txt missing www.zooniq.store Sitemap');
  }

  const securityTxtPath = path.join(distDir, '.well-known/security.txt');
  check(fs.existsSync(securityTxtPath), 'Missing dist/.well-known/security.txt');

  const headersPath = path.join(distDir, '_headers');
  check(fs.existsSync(headersPath), 'Missing dist/_headers');
  if (fs.existsSync(headersPath)) {
    const headers = fs.readFileSync(headersPath, 'utf-8');
    for (const required of [
      'Content-Security-Policy',
      'X-Content-Type-Options: nosniff',
      'X-Frame-Options: DENY',
      'Referrer-Policy:',
    ]) {
      check(headers.includes(required), `dist/_headers missing ${required}`);
    }
  }
}

if (failures.length > 0) {
  console.error('\n[NFR] FAILED checks:');
  for (const f of failures) {
    console.error(`  - ${f}`);
  }
  process.exit(1);
}

console.log(`[NFR] All frontend performance, SEO (${EXPECTED_SEO_ROUTES.length} routes), and security header checks passed.`);

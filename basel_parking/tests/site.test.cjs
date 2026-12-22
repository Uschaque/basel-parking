const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');

const site = path.resolve(__dirname, '../../basel-parking-netlify');
const read = name => fs.readFileSync(path.join(site, name), 'utf8').replace(/\r\n/g, '\n');
const [scope, ...lines] = read('_headers').trim().split('\n');
const headers = Object.fromEntries(lines.map(line => {
  const colon = line.indexOf(':');
  return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
}));

test('Netlify serves the policy used by the local browser tests', () => {
  assert.equal(scope, '/*');
  assert.deepEqual(headers, require('./headers.json'));
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['Referrer-Policy'], 'no-referrer');
  assert.match(headers['Strict-Transport-Security'], /^max-age=31536000; includeSubDomains/);
  for (const feature of ['geolocation', 'camera', 'microphone', 'payment']) {
    assert(headers['Permissions-Policy'].split(', ').includes(feature + '=()'));
  }
});

test('CSP only allows local scripts, the configuration hash and expected data origins', () => {
  const policy = headers['Content-Security-Policy'].split(';').map(d => d.trim());
  const config = read('index.html').match(/<script id="config" type="application\/json">(.+?)<\/script>/)[1];
  const hash = createHash('sha256').update(config).digest('base64');
  const required = [
    "default-src 'none'", "style-src 'self'", "script-src 'self' 'sha256-" + hash + "'",
    "connect-src 'self' https://data.bs.ch", "img-src 'self' data:", "font-src 'self'",
    "manifest-src 'self'", "frame-ancestors 'none'", "form-action 'none'", "object-src 'none'",
    "base-uri 'none'", 'upgrade-insecure-requests'
  ];
  assert.deepEqual(policy.sort(), required.sort());
});

for (const name of fs.readdirSync(site).filter(f => f.endsWith('.html'))) {
  test(name + ' uses local assets and has no inline styles or event handlers', () => {
    const page = read(name);
    assert.doesNotMatch(page, /<style\b|\sstyle\s*=|\son[a-z]+\s*=/i);
    for (const [tag] of page.matchAll(/<script\b[^>]*>|<link rel="stylesheet"[^>]*>/gi)) {
      if (tag.includes('type="application/json"')) continue;
      const source = tag.match(/(?:src|href)="\/?(assets\/[\w.-]+)"/);
      assert(source && fs.existsSync(path.join(site, source[1])), tag);
    }
  });
}

test('published study has its own CSS and the same measured results as the offline report', () => {
  const html = read('data-study.html');
  assert(html.includes('href="assets/study.css"'));
  const text = s => s.replace(/<style>[\s\S]*?<\/style>/g,'').replace(/<[^>]*>/g,'').trim();
  assert.equal(text(html), text(read('../analysis/report.html')));
  const css = read('assets/study.css');
  for (const [, bar] of html.matchAll(/<i class="(bar-\d+)">/g)) assert(css.includes('.track .' + bar + ' '));
});

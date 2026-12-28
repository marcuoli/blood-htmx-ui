// Run with Node and playwright-core. Intercept every request, including assets.
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const out = process.argv[2];
const read = name => fs.readFileSync(path.join(out, name));
const asset = name => read('assets/ui/' + name);
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

async function test(browser) {
  const scripts = ['ui-core.js', 'ui-runtime.js', 'ui-feedback.js'];
  for (const name of scripts) {
    assert.equal(digest(asset(name)), digest(read('rust/' + name)), name);
    if (name !== 'ui-core.js') {
      assert.ok(read('go.sha256').toString().includes(digest(asset(name)) + '  ' + name));
    }
  }
  const page = await browser.newPage({ reducedMotion: 'reduce', colorScheme: 'light' });
  const errors = [];
  let loads = 0;
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:8124') {
      const p = url.pathname;
      if (p === '/') return route.fulfill({body:read('blood.html'),contentType:'text/html'});
      if (p === '/next') return route.fulfill({body:'Updated ' + ++loads,contentType:'text/html'});
      for (const file of [...scripts, 'blood-ui.css']) {
        if (p === '/assets/ui/' + file) return route.fulfill({
          body:asset(file),contentType:file.endsWith('.js')?'application/javascript':'text/css'
        });
      }
    }
    errors.push(url.href);
    return route.abort();
  });
  const reports = {};
  for (const lang of ['go','rust','blood']) {
    reports[lang] = await page.evaluate(source => {
      const d = new DOMParser().parseFromString(source,'text/html');
      const app = d.querySelector('[data-ui-app]').dataset;
      return {
        defaults:[app.uiTheme,app.uiMode,app.uiDensity],
        themes:[...d.querySelectorAll('[data-ui-theme-select] option')].map(o=>o.value),
        statuses:[...d.querySelectorAll('.ghtui-status')].map(s=>[
          s.dataset.tone, s.dataset.pulse,s.dataset.pulseStyle,
          s.querySelector('.ghtui-status-dot').getAttribute('aria-hidden'),
          s.querySelector('.ghtui-status-label').textContent,s.title,s.getAttribute('aria-label')
        ]),
        metrics:[...d.querySelectorAll('.ghtui-metric-card')].map(m=>[
          m.querySelector('.ghtui-metric-label').textContent,
          m.querySelector('.ghtui-metric-value').title,
          m.querySelector('.ghtui-metric-note')?.textContent ?? null
        ])
      };
    },read(lang+'.html').toString());
  }
  const actual = reports.blood;
  assert.equal(actual.statuses.pop()[4],'Before');
  assert.deepEqual(actual.defaults,['standard','system','comfortable']);
  assert.deepEqual(actual.themes,['standard','ocean','forest']);
  assert.deepEqual(actual.metrics,[['Requests','42','Today'],['Large','1234567',null]]);
  assert.equal(actual.statuses.length,6);
  assert.equal(actual.statuses[0][1],'false');
  assert.equal(actual.statuses[1][4],'A <B> & C');
  for (const lang of ['go','rust']) assert.deepEqual(actual,reports[lang],lang+' DOM contract');
  console.log('PASS Go/Rust/Blood defaults, palette, six statuses, metric titles, notes and asset hashes');
  await page.goto('http://127.0.0.1:8124/');
  page.setDefaultTimeout(5000);
  assert.deepEqual(await page.locator('script').evaluateAll(nodes=>nodes.map(n=>n.src.split('/').pop())),scripts);
  assert.equal(await page.locator('.ghtui-status-label b').count(),0);
  assert.equal(await page.locator('[data-pulse=true] .ghtui-status-dot').first()
    .evaluate(el=>getComputedStyle(el,'::after').animationName),'none');
  await page.getByLabel('Theme').selectOption('forest');
  assert.equal(await page.locator('main').getAttribute('data-ui-theme'),'forest');
  await page.locator('[data-ui-mode-toggle]').click();
  assert.equal(await page.locator('main').getAttribute('data-ui-mode'),'dark');
  for (let n=1;n<=2;n++) {
    await page.getByRole('button',{name:'Refresh'}).click();
    await page.getByText('Updated '+n,{exact:true}).waitFor();
  }
  await page.setViewportSize({width:360,height:740});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log('PASS real shared runtime, reduced motion, mobile layout, palette, dark mode and two HTMX swaps');
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
  try { await test(browser); } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });

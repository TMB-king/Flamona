/* The teaching dashboard in real Chromium, with the smoke test's own stub. */
const fs = require('fs'); const http = require('http');
const { chromium } = require('playwright');
const D = require('path').join(__dirname, '..') + '/';
/* the stripped copy is scratch, so it lives in the temp dir, not in the repo */
const TMP = require('path').join(require('os').tmpdir(), 'flamona-smoke') + '/';
fs.mkdirSync(TMP, { recursive: true });

const smoke = fs.readFileSync(D + 'scripts/smoke-teacher-dashboard.js', 'utf8');
const start = smoke.indexOf('const CLS = [');
const end = smoke.indexOf('w.VW = VW;');
if (start < 0 || end < 0) { console.log('FAIL: could not find the stub'); process.exit(1); }
const stub = 'const w = window;\n' + smoke.slice(start, end) +
  `
VW.teach.updateMaterial = async () => ({ ok: true });
VW.teach.classMaterials = async () => ({ ok: true, rows: [] });
VW.teach.setClassShares = async () => ({ ok: true });
VW.teach.quota = async () => ({ ok: true, limit: 4, used: 1, left: 3 });
VW.teach.createAssignment = async () => ({ ok: true });
VW.teach.closeAssignment = async () => ({ ok: true });
VW.teach.leaderboard = async () => ({ ok: true, rows: [] });
VW.material.quizMine = async () => ({ done: false });
VW.material.quizSubmit = async () => ({ ok: true, score: 1, total: 1, marked: [] });
VW.material.progress = async () => ({ ok: true });
VW.material.open = async () => ({ ok: false, error: 'forbidden' });
VW.speakerSvg = () => '<i></i>';
VW.pronounce = function () {};
w.VW = VW;
`;

const raw = fs.readFileSync(D + 'teacher.html', 'utf8');
fs.writeFileSync(TMP + 'teacher-stripped.html', raw.replace(/<script[^>]*>[\s\S]*?<\/script>/g, ''));

const server = http.createServer((req, res) => {
  const rel = req.url.split('?')[0].replace(/^\//, '');
  let buf = null;
  for (const root of [TMP, D]) {
    try { buf = fs.readFileSync(root + rel); break; } catch (e) { buf = null; }
  }
  if (buf) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(buf); }
  else { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('no'); }
}).listen(8100);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  await page.goto('http://127.0.0.1:8100/teacher-stripped.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(stub);
  await page.addScriptTag({ content: fs.readFileSync(D + 'teach.js', 'utf8') });
  await page.addScriptTag({ content: fs.readFileSync(D + 'dash.js', 'utf8') });

  const out = await page.evaluate(async () => {
    const rep = [];
    const $ = id => document.getElementById(id);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const check = (l, fn, x) => {
      let c = false, why = x;
      try { c = typeof fn === 'function' ? fn() : fn; } catch (e) { c = false; why = 'threw: ' + e.message; }
      rep.push((c ? 'PASS ' : 'FAIL ') + l + (c ? '' : ' — ' + (why || '')));
    };
    try { await window.__boot(); } catch (e) { rep.push('FAIL boot threw — ' + (e && e.stack || e)); }
    await wait(300);
    try {
      check('dashboard is shown', () => !$('dash').hasAttribute('hidden'));
      check('gate stays hidden', () => $('gate').hasAttribute('hidden'));

      // go to the vocabulary view where the shelf lives
      const railBtn = document.querySelector('.rail-row[data-view="vocab"]');
      if (railBtn) railBtn.click();
      await wait(300);

      const shelf = $('vBooks');
      check('the shelf painted', () => !!shelf && shelf.querySelectorAll('.book').length >= 1,
        shelf ? shelf.innerHTML.slice(0, 160) : 'no #vBooks');
      check('every book offers Edit', () => shelf.querySelectorAll('[data-edit]').length >= 1);

      // open the editor on the first book
      shelf.querySelector('[data-edit]').click();
      await wait(250);
      check('the editor opened', () => !!document.getElementById('eTitle'));
      check('title is filled in', () => document.getElementById('eTitle').value.length > 0,
        document.getElementById('eTitle') && document.getElementById('eTitle').value);
      check('level is a real choice', () => document.getElementById('eLevel').options.length === 7);
      check('a book says where its words are edited', () => !document.getElementById('eBody'));
      // close it
      const x = document.querySelector('.sheet-x, [data-sheet-close], .sheet .btn-quiet');
      if (x) x.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      await wait(200);

      // the listening shelf
      const lb = document.querySelector('.rail-row[data-view="listening"]');
      if (lb) { lb.click(); await wait(300); }
      const ll = $('lList');
      check('listening shelf offers Edit', () => !!ll && ll.querySelectorAll('[data-edit]').length >= 1,
        ll ? ll.innerHTML.slice(0, 160) : 'no #lList');
      if (ll && ll.querySelector('[data-edit]')) {
        ll.querySelector('[data-edit]').click();
        await wait(250);
        check('a listening editor has its link', () => !!document.getElementById('eUrl'));
        check('a listening editor has its transcript', () => !!document.getElementById('eBody'));
        check('questions can be added', () => !!document.querySelector('[data-qadd]'));
        const before = document.querySelectorAll('[data-qrow]').length;
        document.querySelector('[data-qadd]').click();
        await wait(80);
        check('a question row appears', () => document.querySelectorAll('[data-qrow]').length === before + 1,
          before + ' -> ' + document.querySelectorAll('[data-qrow]').length);
      }
    } catch (e) { rep.push('FAIL run stopped — ' + (e && e.stack || e)); }
    return rep;
  });

  console.log(out.join('\n'));
  const f = out.filter(r => r.startsWith('FAIL')).length;
  console.log('\n' + (out.length - f) + '/' + out.length + ' passed');
  if (errors.length) console.log('\nERRORS:\n' + errors.join('\n'));
  await browser.close(); server.close();
  process.exit(f || errors.length ? 1 : 0);
})();

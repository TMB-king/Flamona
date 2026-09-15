/* material.html — the single-material page, in real Chromium. */
const fs = require('fs'); const http = require('http');
const { chromium } = require('playwright');
const D = require('path').join(__dirname, '..') + '/';
/* the stripped copy is scratch, so it lives in the temp dir, not in the repo */
const TMP = require('path').join(require('os').tmpdir(), 'flamona-smoke') + '/';
fs.mkdirSync(TMP, { recursive: true });
const raw = fs.readFileSync(D + 'material.html', 'utf8');
const inline = [...raw.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).find(b => b.includes('VW.boot'));
fs.writeFileSync(TMP + 'material-stripped.html', raw.replace(/<script[^>]*>[\s\S]*?<\/script>/g, ''));

const STUB = `
window.Protect = { on(){}, off(){} };
const PAY = {ok:true,mine:false,teacher:{name:'Dilnoza',username:'dilnoza'},progress:{pct:0},
  material:{id:'m2',kind:'article',title:'Quiet cities',level:'B1',word_count:12,visibility:'private',
    data:{body:'First para.\\n\\nSecond para.',questions:[{q:'Why?',a:'Because'}]}}};
window.VW = { boot: fn => { window.__boot = fn; }, initTheme(){}, requireAuth:()=>true, mountFooter(){},
  speakerSvg:()=>'<i></i>', pronounce(){}, profileHref:u=>'u.html?u='+u,
  esc:s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])),
  auth:{current:()=>({id:'s1',name:'Nargiza',username:'nargiza'})},
  material:{ label:k=>({book:'Vocabulary book',article:'Article'})[k]||'Material',
    href:id=>'material.html?m='+id, hrefFor:m=>'material.html?m='+m.id,
    open:async()=>PAY, quizMine:async()=>({done:false}), quizSubmit:async()=>({ok:true,score:1,total:1,marked:[]}),
    progress:async()=>({ok:true}) } };
`;

const server = http.createServer((req, res) => {
  const rel = req.url.split('?')[0].replace(/^\//, '');
  let buf = null;
  for (const root of [TMP, D]) {
    try { buf = fs.readFileSync(root + rel); break; } catch (e) { buf = null; }
  }
  if (buf) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(buf); }
  else { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('no'); }
}).listen(8101);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = []; page.on('pageerror', e => errors.push('page error: ' + e.message));
  await page.goto('http://127.0.0.1:8101/material-stripped.html?m=m2', { waitUntil: 'domcontentloaded' });
  await page.evaluate(STUB);
  await page.addScriptTag({ content: fs.readFileSync(D + 'teach.js', 'utf8') });
  await page.addScriptTag({ content: fs.readFileSync(D + 'matview.js', 'utf8') });
  await page.evaluate(inline);

  const out = await page.evaluate(async () => {
    const rep = []; const $ = id => document.getElementById(id);
    const check = (l, fn, x) => { let c = false, why = x;
      try { c = typeof fn === 'function' ? fn() : fn; } catch (e) { c = false; why = 'threw: ' + e.message; }
      rep.push((c ? 'PASS ' : 'FAIL ') + l + (c ? '' : ' — ' + (why || ''))); };
    try { await window.__boot(); } catch (e) { rep.push('FAIL boot threw — ' + (e && e.stack || e)); }
    await new Promise(r => setTimeout(r, 250));
    check('page shown', () => !$('main').hasAttribute('hidden'));
    check('gate stays hidden', () => $('gate').hasAttribute('hidden'));
    check('title in the bar', () => $('barTitle').textContent === 'Quiet cities', $('barTitle').textContent);
    check('drawn by matview', () => !!$('view').querySelector('.mv-open'));
    check('article column', () => $('view').querySelectorAll('.reader p').length === 2);
    check('questions offered', () => !$('view').querySelector('[data-quiz]').hidden);
    check('lock note shown to a student', () => !$('lockNote').hidden);
    check('back points at the class', () => $('topBack').getAttribute('href') === 'my-class.html');
    return rep;
  });
  console.log(out.join('\n'));
  const f = out.filter(r => r.startsWith('FAIL')).length;
  console.log('\n' + (out.length - f) + '/' + out.length + ' passed');
  if (errors.length) console.log('\nERRORS:\n' + errors.join('\n'));
  await browser.close(); server.close();
  process.exit(f || errors.length ? 1 : 0);
})();

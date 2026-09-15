/* My class -> Articles / Listening in class mode, and the one-time menu hint.
   Runs the real pages in real Chromium with the network stubbed out (the npm
   registry is closed in this container, so there is no jsdom).

   What it pins down:
     * the class rail lists Articles and Listening as rows of their own, and
       the Vocabulary pane no longer carries readings or clips
     * clicking Articles goes to articles.html?class=<id> in the SAME tab
     * articles.html / listening.html KEEP their left column in class mode and
       fill it with the class rail — same rows, same order, same place as My
       class — checked against computed style, not source
     * light/dark is the account's on every page: Articles no longer keeps a
       theme of its own that can drift away from the rest of the app
     * the rail is in place before first paint (no blink), and neither page
       folds the column away on arrival in class mode
     * the menu hint offers both positions, applies the pick at once, names
       Settings -> Menu, and never asks twice

   Run:  node scripts/run-classmode.js            (from the repo root) */
const fs = require('fs');
const { chromium } = require('playwright');
const D = require('path').join(__dirname, '..') + '/';
const TMP = require('path').join(require('os').tmpdir(), 'flamona-classmode') + '/';
fs.mkdirSync(TMP, { recursive: true });

/* the pages are served over http, not file://, because they read localStorage
   and an about:blank origin is not allowed to */
const http = require('http'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' };
const server = http.createServer((req, res) => {
  const rel = req.url.split('?')[0].split('#')[0].replace(/^\//, '') || 'index.html';
  let buf = null;
  for (const root of [TMP, D]) { try { buf = fs.readFileSync(root + rel); break; } catch (e) {} }
  if (buf) { res.writeHead(200, { 'Content-Type': MIME[path.extname(rel)] || 'text/plain' }); res.end(buf); }
  else { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('no ' + rel); }
}).listen(8099);


const pick = f => {
  const raw = fs.readFileSync(D + f, 'utf8');
  const blocks = [...raw.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const inline = blocks.find(b => b.includes('VW.boot'));
  /* the class-mode stamp is part of what is under test, so it survives the strip */
  fs.writeFileSync(TMP + 'x-' + f, raw.replace(/<script[^>]*>[\s\S]*?<\/script>/g,
    m => (m.includes("classList.add('class-mode')") ? m : '')));
  return inline;
};

const CLS = [
  { id: 'c1', name: 'Evening B1', level: 'B1', teacher: 'Dilnoza', teacher_id: 't1', group_id: 'g1', members: 24, joined: new Date().toISOString() },
  { id: 'c2', name: 'Saturday A2', level: 'A2', teacher: 'Dilnoza', teacher_id: 't1', members: 9, joined: new Date().toISOString() },
];

const BASE_STUB = `
const ok = x => Object.assign({ok:true}, x);
window.__nav = [];
window.VW = {
  boot: fn => { window.__boot = fn; }, ready: Promise.resolve(),
  initTheme(){}, requireAuth:()=>true, isTeacher:()=>false, mountFooter(){}, applyTheme(){},
  speakerSvg:()=>'<i></i>', pronounce(){}, sfx(){}, renderFab(){},
  esc:s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])),
  auth:{current:()=>({id:'s1',name:'Nargiza'})},
  profileHref:u=>'u.html?u='+u,
  applyNav: m => window.__nav.push(m),
  navMode: () => 'top',
  dismissFlag: f => { window.__dismissed = (window.__dismissed||[]).concat(f); return Promise.resolve({ok:true}); },
  appOnboarding: async () => ({ tg_prompt:false, guide:false, nav_hint:true, promo_reveal:{show:false,code:''} }),
  myGift: async () => ({found:false}),
  material:{ href:id=>'material.html?m='+id, icon:()=>'', label:k=>k, hrefFor:m=>'material.html?m='+(m&&m.id),
    open:async()=>({ok:false}), quizMine:async()=>({done:false}), progress:async()=>({ok:true}) },
  klass:{ mine:async()=>${JSON.stringify(CLS)},
    assignments:async()=>[],
    materialIds:async()=>[{id:'m2',kind:'article'},{id:'m3',kind:'listening'},{id:'m1',kind:'book'}],
    classMaterials:async()=>ok({rows:[
      {id:'m1',kind:'book',title:'Unit 4 words',level:'B1',word_count:24,visibility:'private',my_pct:40},
      {id:'m2',kind:'article',title:'Quiet cities',level:'B1',word_count:640,visibility:'private',my_pct:100,my_done:true},
      {id:'m3',kind:'listening',title:'A short talk',level:'B1',visibility:'private',my_pct:0}]}),
    leaderboard:async()=>ok({rows:[]}), join:async()=>ok({}) },
  chat:{ groups:async()=>ok({rows:[]}), people:async()=>ok({rows:[]}), thread:async()=>ok({rows:[]}),
    dmThread:async()=>ok({rows:[]}), send:async()=>ok({}), dmSend:async()=>ok({}), live:()=>()=>{} }
};
`;

const inject = (page, css) => page.evaluate(c => {
  const s = document.createElement('style'); s.textContent = c; document.head.appendChild(s);
}, css.replace(/@import[^;]+;/g, ''));

const CID = '29934321-7da2-4313-9464-3fea10c50264';

/* what listening.html asks of the outside world, answered with nothing */
const LS_STUB = `
window.VW.sb = {
  auth: { getSession: async () => ({ data: { session: { access_token: 't' } } }) },
  functions: { invoke: async () => ({ data: { ok: true, items: [] } }) },
  channel: () => ({ on(){ return this; }, subscribe(){ return this; } }),
  removeChannel(){}
};
window.VW.klass.materialIds = async () => [];
window.VW.hasAI = () => true;
window.VW.aiUpsell = () => {};
window.VW.level = () => 1;
window.VW.state = { streak: 0, xp: 0, theme: 'light' };
window.VW.sfx = () => {};
window.VW.vocabLookup = async () => null;
`;

const rep = [];
const say = (ok, l, why) => rep.push((ok ? 'PASS ' : 'FAIL ') + l + (ok ? '' : ' — ' + (why || '')));

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium/chrome-linux/chrome' }).catch(() => chromium.launch());
  const errors = [];

  /* ---------- 1. My class sidebar ---------- */
  {
    const inline = pick('my-class.html');
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('my-class: ' + e.message));
    await page.goto('http://127.0.0.1:8099/x-my-class.html?class=c1', { waitUntil: 'domcontentloaded' });
    await page.evaluate(BASE_STUB);
    await page.evaluate(fs.readFileSync(D + 'teach.js', 'utf8'));
    await page.evaluate(fs.readFileSync(D + 'matview.js', 'utf8'));
    await page.evaluate(inline);
    const r = await page.evaluate(async () => {
      const out = [];
      const $ = id => document.getElementById(id);
      const wait = ms => new Promise(r => setTimeout(r, ms));
      try { await window.__boot(); } catch (e) { out.push(['boot did not throw', false, String(e)]); }
      await wait(400);
      const names = [...document.querySelectorAll('.side-item[data-tab] .nm, .side-item[data-go] .nm')].map(n => n.textContent);
      out.push(['rail has Articles and Listening rows', names.includes('Articles') && names.includes('Listening'), names.join('|')]);
      out.push(['Material row is gone', !names.includes('Material'), names.join('|')]);
      out.push(['Vocabulary row kept', names.includes('Vocabulary'), names.join('|')]);
      out.push(['rail order: Work, Articles, Listening, Vocabulary, Ranking, Classmates, Chat',
        names.join(',') === 'Work,Articles,Listening,Vocabulary,Ranking,Classmates,Chat', names.join(',')]);
      out.push(['articles badge counts 1', $('nArt').textContent === '1', $('nArt').textContent]);
      out.push(['listening badge counts 1', $('nLis').textContent === '1', $('nLis').textContent]);
      out.push(['vocabulary badge counts 1', $('nMat').textContent === '1', $('nMat').textContent]);
      document.querySelector('.side-item[data-tab="mat"]').click();
      await wait(200);
      const shelf = $('paneMat').textContent;
      out.push(['vocab pane shows the book', /Unit 4 words/.test(shelf), shelf.slice(0, 160)]);
      out.push(['vocab pane hides the reading', !/Quiet cities/.test(shelf), shelf.slice(0, 160)]);
      out.push(['vocab pane hides the clip', !/A short talk/.test(shelf), shelf.slice(0, 160)]);
      out.push(['the Articles row exists to be clicked',
        !!document.querySelector('.side-item[data-go="articles"]'), 'row missing']);
      return out;
    });
    r.forEach(([l, ok, why]) => say(ok, 'my-class: ' + l, why));

    /* where it actually goes — a real click and a real navigation, because the
       point of the change is that it does NOT open a second window */
    await Promise.all([
      page.waitForNavigation({ timeout: 3000 }).catch(() => null),
      page.click('.side-item[data-go="articles"]'),
    ]);
    say(/articles\.html\?class=c1/.test(page.url()),
      'my-class: Articles row navigates to articles.html?class=c1 in the same tab', page.url());
    await page.close();
  }

  /* ---------- 2. articles.html in class mode ---------- */
  {
    const inline = pick('articles.html');
    for (const [label, url, expectHidden] of [
      ['class mode', 'http://127.0.0.1:8099/x-articles.html?class=29934321-7da2-4313-9464-3fea10c50264', true],
      ['plain mode', 'http://127.0.0.1:8099/x-articles.html', false],
    ]) {
      const page = await browser.newPage();
      page.on('pageerror', e => errors.push('articles ' + label + ': ' + e.message));
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      const stamped = await page.evaluate(() => document.documentElement.classList.contains('class-mode'));
      say(stamped === expectHidden, 'articles ' + label + ': class-mode stamped before paint = ' + expectHidden, String(stamped));
      // the page's own <style> block was stripped with the scripts; re-add it
      const styles = [...fs.readFileSync(D + 'articles.html', 'utf8').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
      await inject(page, fs.readFileSync(D + 'app.css', 'utf8') + '\n' + styles);
      const r = await page.evaluate(() => {
        const vis = el => el && getComputedStyle(el).display !== 'none';
        return {
          side: vis(document.querySelector('.art-side')),
          brand: vis(document.querySelector('.art-side .side-brand')),
          marginLeft: getComputedStyle(document.querySelector('.art-main')).marginLeft,
        };
      });
      say(r.side, 'articles ' + label + ': left column is there', JSON.stringify(r));
      say(r.brand, 'articles ' + label + ': brand row kept', JSON.stringify(r));
      say(r.marginLeft === '268px', 'articles ' + label + ': main column still clears it', r.marginLeft);
      await page.close();
    }
  }

  /* ---------- 3. listening.html in class mode ---------- */
  {
    pick('listening.html');
    const styles = [...fs.readFileSync(D + 'listening.html', 'utf8').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
    for (const [label, url, expectHidden] of [
      ['class mode', 'http://127.0.0.1:8099/x-listening.html?class=29934321-7da2-4313-9464-3fea10c50264', true],
      ['plain mode', 'http://127.0.0.1:8099/x-listening.html', false],
    ]) {
      const page = await browser.newPage();
      page.on('pageerror', e => errors.push('listening ' + label + ': ' + e.message));
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      const stamped = await page.evaluate(() => document.documentElement.classList.contains('class-mode'));
      say(stamped === expectHidden, 'listening ' + label + ': class-mode stamped before paint = ' + expectHidden, String(stamped));
      await inject(page, fs.readFileSync(D + 'app.css', 'utf8') + '\n' + styles);
      const r = await page.evaluate(() => {
        const vis = el => el && getComputedStyle(el).display !== 'none';
        return {
          side: vis(document.querySelector('.ls-side')),
          head: vis(document.querySelector('.cls-head')),
          marginLeft: getComputedStyle(document.querySelector('.ls-main')).marginLeft,
        };
      });
      say(r.side, 'listening ' + label + ': left column is there', JSON.stringify(r));
      say(r.head === expectHidden, 'listening ' + label + ': class header visible = ' + expectHidden, JSON.stringify(r));
      say(r.marginLeft === '268px', 'listening ' + label + ': main column still clears it', r.marginLeft);
      await page.close();
    }
  }

  /* ---------- 3b. the class rail, mounted on a page that is not My class ---------- */
  {
    const inline = pick('articles.html');
    const styles = [...fs.readFileSync(D + 'articles.html', 'utf8').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('class rail: ' + e.message));
    await page.goto('http://127.0.0.1:8099/x-articles.html?class=c1', { waitUntil: 'domcontentloaded' });
    await page.evaluate(BASE_STUB);
    await inject(page, fs.readFileSync(D + 'app.css', 'utf8') + '\n' + styles);
    await page.evaluate(fs.readFileSync(D + 'classnav.js', 'utf8'));
    const r = await page.evaluate(() => {
      const out = [];
      const side = document.getElementById('artSide');
      window.VW.classNav({ side, classId: 'c1', here: 'articles' });
      window.VW.classNavCounts(side, { articles: 3, listening: 2, vocab: 0 });
      const rows = [...side.querySelectorAll('[data-cn]')];
      const names = rows.map(b => b.querySelector('span').textContent.trim());
      out.push(['the rail carries every My class row',
        names.join(',') === 'Work,Articles,Listening,Vocabulary,Ranking,Classmates,Chat', names.join(',')]);
      out.push(['the page you are on is the lit row',
        rows.filter(b => b.classList.contains('on')).map(b => b.dataset.cn).join(',') === 'articles',
        rows.filter(b => b.classList.contains('on')).map(b => b.dataset.cn).join(',')]);
      out.push(['the brand still says My class',
        side.querySelector('.side-brand b').textContent === 'My class',
        side.querySelector('.side-brand b').textContent]);
      out.push(['both sections are labelled, as in My class',
        [...side.querySelectorAll('.side-lbl')].filter(e => e.getClientRects().length)
          .map(e => e.textContent).join(',') === 'Your classes,This class',
        [...side.querySelectorAll('.side-lbl')].filter(e => e.getClientRects().length).map(e => e.textContent).join(',')]);
      out.push(['the theme button survives',
        !!side.querySelector('#themeToggle') && getComputedStyle(side.querySelector('.side-brand')).display !== 'none', 'gone']);
      out.push(['the collapse button survives', !!side.querySelector('#sideCollapse'), 'gone']);
      out.push(['the foot survives',
        getComputedStyle(side.querySelector('.side-foot')).display !== 'none', 'hidden']);
      /* not rendered, but still in the DOM — the page's own code reads these
         buttons and must not trip over a missing element */
      out.push(['this page own library menu is out of the way',
        !!side.querySelector('#navAll') && side.querySelector('#navAll').getClientRects().length === 0,
        !side.querySelector('#navAll') ? 'deleted, which would break the page' : 'All articles is still on screen']);
      out.push(['counts land on the right rows',
        side.querySelector('[data-ct="articles"]').textContent === '3' &&
        side.querySelector('[data-ct="listening"]').textContent === '2' &&
        side.querySelector('[data-ct="vocab"]').textContent === '',
        [...side.querySelectorAll('[data-ct]')].map(e => e.dataset.ct + '=' + e.textContent).join(',')]);
      return out;
    });
    r.forEach(([l, ok, why]) => say(ok, 'class rail: ' + l, why));

    /* Your classes fills in from the server, so it is checked after it lands */
    await page.waitForTimeout(300);
    const sw = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('#clsSwitch [data-cls]')];
      return {
        names: rows.map(b => b.querySelector('.nm').textContent).join(','),
        levels: rows.map(b => (b.querySelector('.ct') || {}).textContent || '').join(','),
        on: rows.filter(b => b.classList.contains('on')).map(b => b.dataset.cls).join(','),
      };
    });
    say(sw.names === 'Evening B1,Saturday A2', 'class rail: your classes are still listed', JSON.stringify(sw));
    say(sw.levels === 'B1,A2', 'class rail: each class still shows its level', JSON.stringify(sw));
    say(sw.on === 'c1', 'class rail: the class you are in is the lit one', JSON.stringify(sw));

    /* switching class keeps you on the page you are on */
    await Promise.all([
      page.waitForNavigation({ timeout: 3000 }).catch(() => null),
      page.click('#clsSwitch [data-cls="c2"]'),
    ]);
    say(/articles\.html\?class=c2/.test(page.url()),
      'class rail: switching class stays on Articles', page.url());

    /* the rows navigate, in this same tab */
    for (const [row, want] of [['listening', 'listening.html?class=c1'], ['rank', 'my-class.html?class=c1&tab=rank']]) {
      await page.goto('http://127.0.0.1:8099/x-articles.html?class=c1', { waitUntil: 'domcontentloaded' });
      await page.evaluate(BASE_STUB);
      await page.evaluate(fs.readFileSync(D + 'classnav.js', 'utf8'));
      await page.evaluate(() => window.VW.classNav({ side: document.getElementById('artSide'), classId: 'c1', here: 'articles' }));
      await Promise.all([
        page.waitForNavigation({ timeout: 3000 }).catch(() => null),
        page.click('[data-cn="' + row + '"]'),
      ]);
      say(page.url().includes(want), 'class rail: the ' + row + ' row goes to ' + want, page.url());
    }
    await page.close();
  }

  /* ---------- 3b2. the rail is up before anything is painted ----------
     The blink the user saw was the page's own menu painting first and being
     swapped a moment later. Two things stop it, and both are checked here:
     the class-mode stamp hides the page's own menu in CSS with no script at
     all, and classnav.js mounts itself rather than waiting for the app. */
  {
    pick('articles.html');
    const styles = [...fs.readFileSync(D + 'articles.html', 'utf8').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('no-blink: ' + e.message));
    await page.goto('http://127.0.0.1:8099/x-articles.html?class=' + CID, { waitUntil: 'domcontentloaded' });
    await inject(page, fs.readFileSync(D + 'app.css', 'utf8') + '\n' + styles);
    /* no VW, no classnav — pure CSS, exactly what the first paint sees */
    const bare = await page.evaluate(() => ({
      ownMenu: [...document.querySelectorAll('.art-side > .side-nav')].some(e => e.getClientRects().length),
      brandShowing: getComputedStyle(document.querySelector('.side-brand b')).visibility === 'visible',
    }));
    say(!bare.ownMenu, 'no blink: the page own menu never paints in class mode', JSON.stringify(bare));
    say(!bare.brandShowing, 'no blink: the page own name never paints in class mode', JSON.stringify(bare));

    /* now the script lands — and mounts without being asked */
    await page.evaluate(BASE_STUB);
    await page.evaluate(fs.readFileSync(D + 'classnav.js', 'utf8'));
    const after = await page.evaluate(() => ({
      rail: !!document.querySelector('#artSide .cn-rail'),
      rows: [...document.querySelectorAll('#artSide [data-cn]')].length,
      lit: [...document.querySelectorAll('#artSide [data-cn].on')].map(b => b.dataset.cn).join(','),
      brand: document.querySelector('.side-brand b').textContent,
      brandShowing: getComputedStyle(document.querySelector('.side-brand b')).visibility === 'visible',
    }));
    say(after.rail && after.rows === 7, 'no blink: classnav mounts itself, unasked', JSON.stringify(after));
    say(after.lit === 'articles', 'no blink: it works out which page it is on', JSON.stringify(after));
    say(after.brand === 'My class' && after.brandShowing, 'no blink: the name appears already correct', JSON.stringify(after));
    await page.close();
  }

  /* ---------- 3b3. arriving must not fold the column away ----------
     Listening folds its column away on arrival to give Videos the full width.
     That is right in the library and wrong in a class, where the column IS
     the class — folding it looked like the window had closed. page.evaluate
     rejects if the script throws, so a resolved call proves the whole inline
     block ran, collapse line included. */
  {
    const inline = pick('listening.html');
    const styles = [...fs.readFileSync(D + 'listening.html', 'utf8').matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
    for (const [label, qs, expectCollapsed] of [
      ['class mode', '?class=' + CID, false],
      ['plain mode', '', true],
    ]) {
      const page = await browser.newPage();
      page.on('pageerror', e => errors.push('collapse ' + label + ': ' + e.message));
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto('http://127.0.0.1:8099/x-listening.html' + qs, { waitUntil: 'domcontentloaded' });
      await page.evaluate(BASE_STUB);
      await page.evaluate(LS_STUB);
      await inject(page, fs.readFileSync(D + 'app.css', 'utf8') + '\n' + styles);
      await page.evaluate(fs.readFileSync(D + 'classnav.js', 'utf8'));
      let threw = null;
      try { await page.evaluate(inline); await page.evaluate(async () => { await window.__boot(); }); }
      catch (e) { threw = String(e.message || e).split('\n')[0]; }
      say(!threw, 'collapse ' + label + ': the page ran end to end', threw || '');
      if (!threw) {
        await page.waitForTimeout(200);
        const got = await page.evaluate(() => ({
          collapsed: document.body.classList.contains('side-collapsed'),
          sideX: Math.round(document.querySelector('.ls-side').getBoundingClientRect().x),
        }));
        say(got.collapsed === expectCollapsed,
          'collapse ' + label + ': column folded on arrival = ' + expectCollapsed, JSON.stringify(got));
        if (!expectCollapsed) say(got.sideX === 0, 'collapse ' + label + ': the class menu is on screen', JSON.stringify(got));
      }
      await page.close();
    }
  }

  /* ---------- 3c. light/dark is the account's, on every page ---------- */
  {
    const inline = pick('articles.html');
    for (const [label, appTheme, expectDark] of [['app is light', 'light', false], ['app is dark', 'dark', true]]) {
      const page = await browser.newPage();
      page.on('pageerror', e => errors.push('theme ' + label + ': ' + e.message));
      await page.goto('http://127.0.0.1:8099/x-articles.html', { waitUntil: 'domcontentloaded' });
      /* the account says one thing; the page used to remember another */
      await page.evaluate(t => {
        localStorage.clear();
        localStorage.setItem('vw_theme', t);
        localStorage.setItem('vw_uid', 's1');
        localStorage.setItem('vw_art_theme_s1', t === 'light' ? 'dark' : 'light');
      }, appTheme);
      await page.evaluate(BASE_STUB);
      await page.evaluate(`window.VW.applyTheme = m => {
        document.documentElement.classList.toggle('dark', m === 'dark');
        try { localStorage.setItem('vw_theme', m); } catch (e) {}
      };
      window.VW.state = { theme: '${appTheme}' };`);
      await page.evaluate(fs.readFileSync(D + 'classnav.js', 'utf8'));
      await page.evaluate(inline);
      await page.evaluate(async () => { try { await window.__boot(); } catch (e) {} });
      await page.waitForTimeout(250);
      const got = await page.evaluate(() => ({
        dark: document.documentElement.classList.contains('dark'),
        stale: localStorage.getItem('vw_art_theme_s1'),
        app: localStorage.getItem('vw_theme'),
      }));
      say(got.dark === expectDark, 'theme: Articles follows the account when ' + label, JSON.stringify(got));
      say(got.stale === null, 'theme: the old per-page theme key is cleared (' + label + ')', JSON.stringify(got));
      say(got.app === appTheme, 'theme: the account setting is not overwritten (' + label + ')', JSON.stringify(got));
      await page.close();
    }
  }

  /* ---------- 4. the one-time menu hint ---------- */
  {
    const page = await browser.newPage();
    page.on('pageerror', e => errors.push('nav hint: ' + e.message));
    await page.goto('http://127.0.0.1:8099/x-my-class.html', { waitUntil: 'domcontentloaded' });
    await page.evaluate(BASE_STUB);
    await inject(page, fs.readFileSync(D + 'app.css', 'utf8'));
    await page.evaluate(fs.readFileSync(D + 'nav.js', 'utf8'));
    const r = await page.evaluate(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      window.VW.navHint(function () { window.__hintClosed = true; });
      await wait(100);
      const m = document.getElementById('vwNavHint');
      const out = [];
      out.push(['modal appears', !!m, 'not on the page']);
      if (!m) return out;
      out.push(['it names where to change it later', /Settings\s*→\s*Menu/.test(m.textContent), m.textContent]);
      out.push(['it offers both positions', m.querySelectorAll('[data-nh]').length === 2, String(m.querySelectorAll('[data-nh]').length)]);
      out.push(['top is shown as the current one', m.querySelector('[data-nh="top"]').classList.contains('on'), m.innerHTML.slice(0, 200)]);
      m.querySelector('[data-nh="side"]').click();
      await wait(50);
      out.push(['picking Side applies it at once', window.__nav.join(',') === 'side', window.__nav.join(',')]);
      document.getElementById('vwNavHintOk').click();
      await wait(50);
      out.push(['closing marks it seen', (window.__dismissed || []).includes('nav_hint'), String(window.__dismissed)]);
      out.push(['modal is gone', !document.getElementById('vwNavHint'), 'still there']);
      out.push(['the queue moves on after it', window.__hintClosed === true, 'callback never fired']);
      return out;
    });
    r.forEach(([l, ok, why]) => say(ok, 'menu hint: ' + l, why));
    await page.close();
  }

  console.log(rep.join('\n'));
  const f = rep.filter(r => r.startsWith('FAIL')).length;
  console.log('\n' + (rep.length - f) + '/' + rep.length + ' passed');
  if (errors.length) console.log('\nPAGE ERRORS:\n' + errors.join('\n'));
  await browser.close();
  server.close();
  process.exit(f ? 1 : 0);
})();

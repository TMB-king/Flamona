/* Same checks as scripts/smoke-my-class.js, run in real Chromium instead of
   jsdom (the npm registry is closed in this container). */
const fs = require('fs');
const { chromium } = require('playwright');
const http = require('http');
const D = require('path').join(__dirname, '..') + '/';
/* the stripped copy is scratch, so it lives in the temp dir, not in the repo */
const TMP = require('path').join(require('os').tmpdir(), 'flamona-smoke') + '/';
fs.mkdirSync(TMP, { recursive: true });

const raw = fs.readFileSync(D + 'my-class.html', 'utf8');
const inline = [...raw.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).find(b => b.includes('VW.boot'));
if (!inline) { console.log('FAIL: inline block not found'); process.exit(1); }
const html = raw.replace(/<script[^>]*>[\s\S]*?<\/script>/g, '');

const STUB = `
const ok = x => Object.assign({ok:true}, x);
const CLS=[{id:'c1',name:'Evening B1',level:'B1',teacher:'Dilnoza',teacher_id:'t1',group_id:'g1',group_name:'Evening B1',members:24,joined:new Date().toISOString(),schedule:'Mon'},
           {id:'c2',name:'Saturday A2',level:'A2',teacher:'Dilnoza',teacher_id:'t1',group_id:null,members:9,joined:new Date().toISOString()}];
const MAT_FULL = {
  m1:{ok:true,mine:false,teacher:{name:'Dilnoza',username:'dilnoza'},progress:{pct:40,opens:2},
       material:{id:'m1',kind:'book',title:'Unit 4 words',level:'B1',word_count:4,visibility:'private',
         data:{units:[{name:'Feelings',subtitle:'how people feel',words:[{word:'bold',uz:'jasur',ipa:'/bəʊld/',pos:'adjective',en:'brave',example:'She made a bold choice.',example_uz:'U jasur qaror qildi.'},{word:'calm',uz:'xotirjam'}]},
                      {name:'Actions',subtitle:'what people do',words:[{word:'rush',uz:'shoshmoq'},{word:'linger',uz:'qolmoq'}]}]}}},
  m2:{ok:true,mine:false,teacher:{name:'Dilnoza',username:'dilnoza'},progress:{pct:100,done_at:'x'},
       material:{id:'m2',kind:'article',title:'Quiet cities',level:'B1',word_count:640,visibility:'private',
         data:{body:'One paragraph.\\n\\nAnother paragraph.',questions:[{q:'Why?',a:'Because'}]}}}
};
window.VW = {
  boot: fn => { window.__boot = fn; }, initTheme(){}, requireAuth:()=>true, isTeacher:()=>false,
  mountFooter(){}, applyTheme(){}, speakerSvg:()=>'<i></i>', pronounce(){},
  esc:s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])),
  auth:{current:()=>({id:'s1',name:'Nargiza',avatar:'https://x.test/a.jpg'})},
  profileHref:u=>'u.html?u='+u,
  material:{
    href:id=>'material.html?m='+id, icon:()=>'', label:k=>({book:'Vocabulary book',article:'Article',listening:'Listening'})[k]||'Material',
    hrefFor:m=>'material.html?m='+(m&&m.id),
    open:async id=>MAT_FULL[id]||{ok:false,error:'forbidden'},
    quizMine:async()=>({done:false}), quizSubmit:async()=>({ok:true,score:1,total:1,marked:[]}),
    progress:async()=>({ok:true})
  },
  klass:{ mine:async()=>CLS,
    assignments:async()=>[{id:'a1',class_id:'c1',title:'Unit 4',word_count:24,require_pct:90,due_at:new Date(Date.now()+864e5).toISOString(),passed:false,attempts:1,best_pct:70,closed:false,overdue:false}],
    classMaterials:async()=>ok({rows:[
      {id:'m1',kind:'book',title:'Unit 4 words',level:'B1',word_count:24,visibility:'private',my_pct:40,my_done:false,my_opens:2,has_questions:false},
      {id:'m2',kind:'article',title:'Quiet cities',level:'B1',word_count:640,visibility:'private',my_pct:100,my_done:true,my_opens:1,has_questions:true,my_answers:'2/2'}]}),
    leaderboard:async()=>ok({rows:[{user_id:'s1',name:'Nargiza',points:120,streak:3}]}),
    join:async()=>ok({name:'x'}) },
  chat:{ groups:async()=>ok({rows:[{id:'g1',class_id:'c1',unread:2}]}),
    people:async()=>ok({rows:[{user_id:'t1',unread:1,online:true,last_seen:new Date().toISOString()}]}),
    thread:async()=>ok({rows:[{id:1,body:'salom',mine:false,name:'Dilnoza',kind:'text',created_at:new Date().toISOString()}]}),
    dmThread:async()=>ok({rows:[]}), send:async()=>ok({}), dmSend:async()=>ok({}), live:()=>()=>{} }
};
`;

fs.writeFileSync(TMP + 'stripped.html', fs.readFileSync(D + 'my-class.html', 'utf8').replace(/<script[^>]*>[\s\S]*?<\/script>/g, ''));
const server = http.createServer((req, res) => {
  const rel = req.url.split('?')[0].replace(/^\//, '');
  let buf = null;
  for (const root of [TMP, D]) {
    try { buf = fs.readFileSync(root + rel); break; } catch (e) { buf = null; }
  }
  if (buf) { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(buf); }
  else { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('no'); }
}).listen(8099);

(async () => {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium/chrome-linux/chrome' })
    .catch(() => chromium.launch());
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('page error: ' + e.message));
  await page.goto('http://127.0.0.1:8099/stripped.html', { waitUntil: 'domcontentloaded' });
  await page.evaluate(STUB);
  await page.addScriptTag({ content: fs.readFileSync(D + 'teach.js', 'utf8') });
  await page.addScriptTag({ content: fs.readFileSync(D + 'matview.js', 'utf8') });
  await page.evaluate(inline);

  const out = await page.evaluate(async () => {
    const rep = [];
    const check = (l, fn, x) => {
      let c = false, why = x;
      try { c = (typeof fn === 'function') ? fn() : fn; }
      catch (e) { c = false; why = 'threw: ' + e.message; }
      rep.push((c ? 'PASS ' : 'FAIL ') + l + (c ? '' : ' — ' + (why || '')));
    };
    const $ = id => document.getElementById(id);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const click = (el, what) => {
      if (!el) { rep.push('FAIL could not click ' + what + ' — not on the page'); return false; }
      el.click(); return true;
    };
    try { await window.__boot(); } catch (e) { rep.push('FAIL boot threw — ' + (e && e.stack || e)); }
    await wait(250);
    try {

    check('page shown', () => !$('dash').hasAttribute('hidden'));
    check('rail lists both classes', () => $('clsSwitch').querySelectorAll('[data-cls]').length === 2);
    check('current class marked', () => !!$('clsSwitch').querySelector('.rail-row.on'));
    check('class title in header', () => $('clsTitle').textContent === 'Evening B1', $('clsTitle').textContent);
    check('no icons left on the rail', () => document.querySelectorAll('.dash-rail .ic').length === 0,
      document.querySelectorAll('.dash-rail .ic').length + ' left');
    check('rail rows still name themselves', () => $('clsSwitch').querySelector('.nm').textContent === 'Evening B1');
    check('work pane open', () => !$('paneWork').hidden);
    check('no icon on a work row', () => $('paneWork').querySelectorAll('.row-ic').length === 0);
    check('work badge', () => $('nWork').textContent === '1' && !$('nWork').hidden, $('nWork').textContent);

    if (!click(document.querySelector('.rail-row[data-tab="mat"]'), 'document.querySelector(\'.rail-row[data-tab="mat"]\')')) return rep;
    await wait(200);
    check('material pane open', () => !$('paneMat').hidden && $('paneWork').hidden);
    check('a book sits on a shelf', () => $('paneMat').querySelectorAll('.mv-shelf .mv-book').length === 1,
      $('paneMat').innerHTML.slice(0, 200));
    check('a reading sits on a card', () => $('paneMat').querySelectorAll('.mv-grid .mv-card').length === 1);
    check('sections are named', () => /Vocabulary/.test($('paneMat').textContent) && /Reading/.test($('paneMat').textContent));
    check('own progress shown', () => $('paneMat').textContent.includes('40% in'), $('paneMat').textContent.slice(0, 200));
    check('finished one marked', () => $('paneMat').textContent.includes('finished'));
    check('answers shown', () => $('paneMat').textContent.includes('2/2'), $('paneMat').textContent.slice(0, 260));

    // open the book -> units, the way the Library shows them
    if (!click($('paneMat').querySelector('.mv-book'), "$('paneMat').querySelector('.mv-book')")) return rep;
    await wait(250);
    check('reader pane open', () => !$('paneRead').hidden && $('paneMat').hidden);
    check('Material stays lit in the rail', () => !!document.querySelector('.rail-row[data-tab="mat"].on'));
    check('units are cards', () => $('paneRead').querySelectorAll('.mv-units .mv-unit').length === 2,
      $('paneRead').innerHTML.slice(0, 300));
    check('unit names read through', () => $('paneRead').textContent.includes('Feelings'));

    if (!click($('paneRead').querySelector('.mv-unit'), "$('paneRead').querySelector('.mv-unit')")) return rep;
    await wait(150);
    check('a unit opens its words', () => $('paneRead').querySelectorAll('.mv-words .vw-card').length === 2);
    check('a word carries its Uzbek', () => $('paneRead').textContent.includes('jasur'));
    check('back to units offered', () => !!$('paneRead').querySelector('[data-units]'));
    if (!click($('paneRead').querySelector('[data-units]'), "$('paneRead').querySelector('[data-units]')")) return rep;
    await wait(120);
    check('back to units works', () => $('paneRead').querySelectorAll('.mv-units .mv-unit').length === 2);

    if (!click($('paneRead').querySelector('[data-back]'), "$('paneRead').querySelector('[data-back]')")) return rep;
    await wait(200);
    check('back returns to the shelf', () => !$('paneMat').hidden && $('paneRead').hidden);

    // open the reading
    if (!click($('paneMat').querySelector('.mv-card'), "$('paneMat').querySelector('.mv-card')")) return rep;
    await wait(250);
    check('a reading opens in the article column', () => $('paneRead').querySelectorAll('.reader p').length === 2,
      $('paneRead').innerHTML.slice(0, 300));
    check('its questions are offered', () => !$('paneRead').querySelector('[data-quiz]').hidden);
    check('finished button present', () => !!$('paneRead').querySelector('[data-done]'));

    if (!click(document.querySelector('.rail-row[data-tab="chat"]'), 'document.querySelector(\'.rail-row[data-tab="chat"]\')')) return rep;
    await wait(220);
    check('chat pane open', () => !$('paneChat').hidden);
    check('two conversations offered', () => $('chatPick').querySelectorAll('.chip').length === 2);

    if (!click($('clsSwitch').querySelectorAll('[data-cls]')[1], "$('clsSwitch').querySelectorAll('[data-cls]')[1]")) return rep;
    await wait(200);
    check('class switches', () => $('clsTitle').textContent === 'Saturday A2', $('clsTitle').textContent);

    if (!click($('railClose'), "$('railClose')")) return rep;
    check('rail collapses', () => $('dash').classList.contains('closed'));
    if (!click($('railOpen'), "$('railOpen')")) return rep;
    check('rail reopens', () => !$('dash').classList.contains('closed'));
    } catch (e) { rep.push('FAIL run stopped — ' + (e && e.stack || e)); }
    return rep;
  });

  console.log(out.join('\n'));
  const f = out.filter(r => r.startsWith('FAIL')).length;
  console.log('\n' + (out.length - f) + '/' + out.length + ' passed');
  if (errors.length) console.log('\nERRORS:\n' + errors.join('\n'));
  await browser.close();
  server.close();
  process.exit(f || errors.length ? 1 : 0);
})();

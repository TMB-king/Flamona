/* Flamona — a smoke test for the student's class page.
   jsdom, stubbed API, no network:  node scripts/smoke-my-class.js */
const fs = require('fs'); const { JSDOM } = require('jsdom');
const raw = fs.readFileSync(__dirname + '/../my-class.html','utf8');
/* the page's own inline block — matched by shape, not by position, so a new
   <script src> at the foot of the file cannot throw the slice off */
const inline = [...raw.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]).find(b => b.includes('VW.boot'));
const html = raw.replace(/<script[^>]*>[\s\S]*?<\/script>/g,'');
const dom = new JSDOM(html,{runScripts:'outside-only',url:'https://x.test/my-class.html',pretendToBeVisual:true});
const w = dom.window; const errors=[];
w.addEventListener('error', e => errors.push('window error: ' + e.message));
w.scrollTo=()=>{};
const ok = x => Object.assign({ok:true},x);
const CLS=[{id:'c1',name:'Evening B1',level:'B1',teacher:'Dilnoza',teacher_id:'t1',group_id:'g1',group_name:'Evening B1',members:24,joined:new Date().toISOString(),schedule:'Mon'},
           {id:'c2',name:'Saturday A2',level:'A2',teacher:'Dilnoza',teacher_id:'t1',group_id:null,members:9,joined:new Date().toISOString()}];
const MAT_FULL={
  m1:{ok:true,mine:false,teacher:{name:'Dilnoza',username:'dilnoza'},progress:{pct:40,opens:2},
      material:{id:'m1',kind:'book',title:'Unit 4 words',level:'B1',word_count:4,visibility:'private',
        data:{units:[{name:'Feelings',subtitle:'how people feel',words:[{word:'bold',uz:'jasur'},{word:'calm',uz:'xotirjam'}]},
                     {name:'Actions',subtitle:'what people do',words:[{word:'rush',uz:'shoshmoq'},{word:'linger',uz:'qolmoq'}]}]}}},
  m2:{ok:true,mine:false,teacher:{name:'Dilnoza',username:'dilnoza'},progress:{pct:100,done_at:'x'},
      material:{id:'m2',kind:'article',title:'Quiet cities',level:'B1',word_count:640,visibility:'private',
        data:{body:'One paragraph.\n\nAnother paragraph.',questions:[{q:'Why?',a:'Because'}]}}}
};
w.VW={ boot:fn=>{w.__boot=fn;}, initTheme(){}, requireAuth:()=>true, isTeacher:()=>false, mountFooter(){}, applyTheme(){},
  esc:s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])),
  auth:{current:()=>({id:'s1',name:'Nargiza',avatar:'https://x.test/a.jpg'})}, profileHref:u=>'u.html?u='+u,
  speakerSvg:()=>'<i></i>', pronounce(){},
  material:{href:id=>'material.html?m='+id, icon:()=>'',
    label:k=>({book:'Vocabulary book',article:'Article',listening:'Listening'})[k]||'Material',
    hrefFor:m=>'material.html?m='+(m&&m.id),
    open:async id=>MAT_FULL[id]||{ok:false,error:'forbidden'},
    quizMine:async()=>({done:false}), quizSubmit:async()=>({ok:true,score:1,total:1,marked:[]}),
    progress:async()=>({ok:true})},
  klass:{ mine:async()=>CLS,
          assignments:async()=>[{id:'a1',class_id:'c1',title:'Unit 4',word_count:24,require_pct:90,due_at:new Date(Date.now()+864e5).toISOString(),passed:false,attempts:1,best_pct:70,closed:false,overdue:false}],
          classMaterials:async()=>ok({rows:[
            {id:'m1',kind:'book',title:'Unit 4 words',level:'B1',word_count:24,visibility:'private',my_pct:40,my_done:false,my_opens:2,has_questions:false},
            {id:'m2',kind:'article',title:'Quiet cities',level:'B1',word_count:640,visibility:'private',my_pct:100,my_done:true,my_opens:1,has_questions:true,my_answers:'2/2'}]}),
          leaderboard:async()=>ok({rows:[{user_id:'s1',name:'Nargiza',points:120,streak:3}]}),
          join:async()=>ok({name:'x'}) },
  chat:{ groups:async()=>ok({rows:[{id:'g1',class_id:'c1',unread:2}]}), people:async()=>ok({rows:[{user_id:'t1',unread:1,online:true,last_seen:new Date().toISOString()}]}),
         thread:async()=>ok({rows:[{id:1,body:'salom',mine:false,name:'Dilnoza',kind:'text',created_at:new Date().toISOString()}]}),
         dmThread:async()=>ok({rows:[]}), send:async()=>ok({}), dmSend:async()=>ok({}), live:()=>()=>{} } };
w.eval(fs.readFileSync(__dirname + '/../teach.js','utf8'));
w.eval(fs.readFileSync(__dirname + '/../matview.js','utf8'));
w.eval(inline);
(async()=>{
  try { await w.__boot(); } catch(e){ errors.push('boot threw: '+(e&&e.stack||e)); }
  await new Promise(r=>setTimeout(r,200));
  const d=w.document, $=id=>d.getElementById(id), rep=[];
  const check=(l,c,x)=>rep.push((c?'PASS ':'FAIL ')+l+(c?'':' — '+(x||'')));
  check('page shown', !$('dash').hasAttribute('hidden'));
  check('no icons on the rail', d.querySelectorAll('.dash-rail .ic').length === 0);
  check('rail rows name themselves', $('clsSwitch').querySelector('.nm').textContent === 'Evening B1');
  check('no app nav on the page', d.querySelectorAll('nav.nav').length === 0);
  check('rail lists both classes', $('clsSwitch').querySelectorAll('[data-cls]').length === 2);
  check('current class marked', !!$('clsSwitch').querySelector('.rail-row.on'));
  check('class title in header', $('clsTitle').textContent === 'Evening B1', $('clsTitle').textContent);
  check('crumb says who and how many', $('crumb').textContent.includes('Dilnoza'), $('crumb').textContent);
  check('back to app is the wide button', !!d.querySelector('.rail-tools a.tool-wide[href="dashboard.html"]'));
  check('nothing else in the strip', d.querySelectorAll('.rail-tools .tool-btn').length === 0);
  check('no account sheet on the student page', !d.getElementById('meMenu') && !d.getElementById('railSettings'));
  check('the photo is used, not initials', /<img/.test(d.getElementById('meAva').innerHTML), d.getElementById('meAva').innerHTML);
  check('stats only on Work', !d.getElementById('sStats').hidden);
  check('four stat cells', $('sStats').querySelectorAll('.stat-cell').length === 4, $('sStats').textContent.slice(0,80));
  check('material read counted', $('sStats').textContent.includes('1/2'));
  check('work pane open', !$('paneWork').hidden);
  check('work badge', $('nWork').textContent === '1' && !$('nWork').hidden, $('nWork').textContent);
  check('chat badge = 3', $('nChat').textContent === '3', $('nChat').textContent);
  // material tab
  d.querySelector('.rail-row[data-tab="mat"]').click();
  await new Promise(r=>setTimeout(r,120));
  check('material pane open', !$('paneMat').hidden && $('paneWork').hidden);
  check('pane title follows', $('paneTitle').textContent === 'Material', $('paneTitle').textContent);
  check('a book sits on a shelf', $('paneMat').querySelectorAll('.mv-shelf .mv-book').length === 1);
  check('a reading sits on a card', $('paneMat').querySelectorAll('.mv-grid .mv-card').length === 1);
  check('sections are named', /Vocabulary/.test($('paneMat').textContent) && /Reading/.test($('paneMat').textContent));
  check('own progress shown', $('paneMat').textContent.includes('40% in'), $('paneMat').textContent.slice(0,200));
  check('finished one marked', $('paneMat').textContent.includes('finished'));
  check('answers shown', $('paneMat').textContent.includes('2/2'));
  check('no row icons left', $('paneMat').querySelectorAll('.row-ic').length === 0);
  // the reader, in the class
  $('paneMat').querySelector('.mv-book').click();
  await new Promise(r=>setTimeout(r,160));
  check('reader pane open', !$('paneRead').hidden && $('paneMat').hidden);
  check('Material stays lit', !!d.querySelector('.rail-row[data-tab="mat"].on'));
  check('units are cards', $('paneRead').querySelectorAll('.mv-units .mv-unit').length === 2);
  $('paneRead').querySelector('.mv-unit').click();
  await new Promise(r=>setTimeout(r,120));
  check('a unit opens its words', $('paneRead').querySelectorAll('.mv-words .vw-card').length === 2);
  check('the Uzbek is there', $('paneRead').textContent.includes('jasur'));
  $('paneRead').querySelector('[data-back]').click();
  await new Promise(r=>setTimeout(r,140));
  check('back returns to the shelf', !$('paneMat').hidden && $('paneRead').hidden);
  $('paneMat').querySelector('.mv-card').click();
  await new Promise(r=>setTimeout(r,180));
  check('a reading opens in the article column', $('paneRead').querySelectorAll('.reader p').length === 2);
  check('its questions are offered', !$('paneRead').querySelector('[data-quiz]').hidden);
  $('paneRead').querySelector('[data-back]').click();
  await new Promise(r=>setTimeout(r,140));
  // chat tab
  d.querySelector('.rail-row[data-tab="chat"]').click();
  await new Promise(r=>setTimeout(r,160));
  check('chat pane open', !$('paneChat').hidden);
  check('two conversations offered', $('chatPick').querySelectorAll('.chip').length===2);
  check('thread painted', $('sThread').querySelectorAll('.bub').length===1);
  // switch class
  $('clsSwitch').querySelectorAll('[data-cls]')[1].click();
  await new Promise(r=>setTimeout(r,150));
  check('class switches', $('clsTitle').textContent === 'Saturday A2', $('clsTitle').textContent);
  // rail collapse
  $('railClose').click();
  check('rail collapses', $('dash').classList.contains('closed'));
  $('railOpen').click();
  check('rail reopens', !$('dash').classList.contains('closed'));
  console.log(rep.join('\n'));
  const f=rep.filter(r=>r.startsWith('FAIL')).length;
  console.log('\n'+(rep.length-f)+'/'+rep.length+' passed');
  if(errors.length) console.log('\nERRORS:\n'+errors.join('\n'));
  process.exit(f||errors.length?1:0);
})();

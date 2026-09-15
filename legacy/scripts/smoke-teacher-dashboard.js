/* Flamona — a smoke test for the teaching dashboard.
   jsdom, stubbed API, no network:  node scripts/smoke-teacher-dashboard.js */
const fs = require('fs');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync(__dirname + '/../teacher.html', 'utf8')
  // no network in the smoke test: drop every <script src>, we inject by hand
  .replace(/<script src="[^"]*"[^>]*><\/script>/g, '');

const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://x.test/teacher.html?v=progress', pretendToBeVisual: true });
const w = dom.window;
const errors = [];
w.addEventListener('error', e => errors.push('window error: ' + e.message));
w.URL.createObjectURL = () => 'blob:x';
w.URL.revokeObjectURL = () => {};
w.scrollTo = () => {};
w.HTMLCanvasElement.prototype.getContext = () => ({ drawImage(){} });
w.HTMLElement.prototype.scrollIntoView = () => {};

/* ---- fixtures ---- */
const CLS = [
  { id: 'c1', name: 'Evening B1', level: 'B1', join_code: 'K7M2QX', members: 24, open_work: 3, pct: 74,
    schedule: 'Mon · Wed · Fri', next_due: new Date(Date.now()+864e5*3).toISOString(),
    group_id: 'g1', group_name: 'Evening B1', group_members: 24, created_at: new Date().toISOString() },
  { id: 'c2', name: 'Morning A2', level: 'A2', join_code: 'R4TP9D', members: 19, open_work: 0, pct: 61,
    schedule: 'Tue · Thu', next_due: null, group_id: null, created_at: new Date().toISOString() }
];
const MATS = [
  { id: 'm1', kind: 'book', title: 'Unit 4 — describing people', level: 'B1', word_count: 24, made_by_ai: true, visibility: 'private',
    data: { from: 'image', units: [ {n:1,id:'u1',name:'Unit 1',subtitle:'Feelings',words:[{word:'bold',uz:'jasur'}]},
                                    {n:2,id:'u2',name:'Unit 2',subtitle:'Actions',words:[{word:'reluctant',uz:'istamaydigan'}]} ],
            words: [{word:'bold',uz:'jasur'},{word:'reluctant',uz:'istamaydigan'}] } },
  { id: 'm2', kind: 'article', title: 'Why cities are getting quieter', level: 'B1', word_count: 640, data: { body: 'x', questions: [{q:'Q1',a:'A1'}] }, visibility: 'private' },
  { id: 'm3', kind: 'listening', title: 'A phone call', level: 'B1', data: { url: 'https://y', body: 't', questions: [{q:'Q',a:'A'}] }, visibility: 'private' }
];
const ok = x => Object.assign({ ok: true }, x);
const VW = {
  boot: fn => { w.__boot = fn; },
  initTheme(){}, requireAuth: () => true, isTeacher: () => true, mountFooter(){}, applyTheme(){},
  esc: s => String(s == null ? '' : s).replace(/[<>&"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])),
  auth: { current: () => ({ id: 'u1', name: 'Dilnoza Rasulova' }), logout: async () => {} },
  profileHref: u => 'u.html?u=' + u,
  material: {
    href: id => 'material.html?m=' + id,
    hrefFor: m => (m && m.kind === 'article' && m.data && m.data.article_id) ? 'articles.html#' + m.data.article_id
      : (m && m.kind === 'listening' && m.data && m.data.video_uid) ? 'listening.html#v=' + m.data.video_uid
      : 'material.html?m=' + (m && m.id),
    icon: k => ({book:'▤',article:'☷',listening:'▶'}[k] || '□'),
    label: k => ({book:'Vocabulary book',article:'Article',listening:'Listening'}[k] || 'Material'),
    quizReport: async () => ok({ questions:[{q:'Q1',a:'A1'}], rows:[{user_id:'s1',name:'Malika',score:1,total:1,attempts:1,updated_at:new Date().toISOString(),answers:[{ok:true,given:'A1'}]}] })
  },
  teach: {
    overview: async () => ok({ teacher:{name:'Dilnoza Rasulova'},
      stats:{classes:2,classes_with_work:1,students:43,joined_week:5,open_assignments:3,due_week:2,waiting:12,materials:3,public:0,assignments:4},
      ai:{limit:4,used:1,left:3,resets_at:new Date().toISOString()}, classes: CLS, due: [], flags: [] }),
    report: async () => ok({ weeks: Array.from({length:8},(_,i)=>({label:'W'+(i+1),pct:50+i*4,passed:i,total:10})),
      summary:{homework:82,score:74,active:91,material:68},
      attention:[{user_id:'s5',name:'Zarina Tosheva',pct:52,owing:3,class_name:'Morning A2',last_seen:new Date(Date.now()-5*864e5).toISOString()}] }),
    materials: async () => MATS,
    allShares: async () => ok({ rows: [{ material_id:'m1', class_ids:['c1'], class_names:['Evening B1'], students:0, done_by:2, opened_by:5 }] }),
    assignments: async () => ok({ rows: [
      { id:'a1', title:'Unit 4 vocabulary', word_count:24, require_pct:90, due_at:new Date(Date.now()+864e5).toISOString(), closed:false, overdue:false, set_for:24, passed:17 },
      { id:'a2', title:'Unit 3 vocabulary', word_count:20, require_pct:100, due_at:null, closed:true, overdue:false, set_for:24, passed:24 } ] }),
    roll: async () => ok({ students: [
      { user_id:'s1', name:'Malika Yusupova', pct:96, assigned:5, passed:5, last_seen:new Date().toISOString() },
      { user_id:'s2', name:'Bekzod Rahimov', pct:44, assigned:5, passed:2, last_seen:null } ] }),
    createClass: async () => ok({ class: Object.assign({}, CLS[0], { id:'c3', join_code:'ZZZ111' }) }),
    updateClass: async () => ok({}), removeMember: async () => ok({}),
    createMaterial: async () => ok({ material: { id:'m9', title:'x' } }),
    setUnits: async () => ok({}), addUnit: async () => ok({}), openBook: async () => ok({ units: [] }),
    publishArticle: async () => ok({ article_id:'class-x' }), unpublishArticle: async () => ok({}),
    publishListening: async () => ok({ video_uid:'v-x' }), unpublishListening: async () => ok({}),
    deleteMaterial: async () => ok({}), setShares: async () => ok({}), shares: async () => ok({classes:['c1'],students:[]}),
    makeBook: async () => ok({ material:{title:'New book'}, words:20 }),
    deleteAssignment: async () => ok({}), report: async () => ok({}),
    weekly: async () => ok({ weeks: Array.from({length:8},(_,i)=>({label:'W'+(i+1),pct:50+i*4,passed:i,total:10})), summary:{homework:82,score:74,active:91,material:68}, attention:[{user_id:'s5',name:'Zarina Tosheva',pct:52,owing:3,class_name:'Morning A2',last_seen:new Date(Date.now()-5*864e5).toISOString()}] })
  },
  chat: {
    groups: async () => ok({ rows: [{ id:'g1', name:'Evening B1', class_id:'c1', class_name:'Evening B1', members:24, mine:true, unread:3, last_body:'Ustoz, unit 4?', last_at:new Date().toISOString(), last_mine:false, last_name:'Malika Yusupova', created_at:new Date().toISOString() }] }),
    people: async () => ok({ rows: [{ user_id:'s1', name:'Malika Yusupova', sub:'Evening B1', unread:1, last_body:'rahmat', last_at:new Date().toISOString(), last_mine:false }] }),
    thread: async () => ok({ rows: [
      { id:1, body:'Guruh ochildi.', kind:'system', mine:true, name:'You', created_at:new Date().toISOString() },
      { id:2, body:'Ustoz, unit 4?', kind:'text', mine:false, name:'Malika Yusupova', created_at:new Date().toISOString() },
      { id:3, body:'Payshanba.', kind:'text', mine:true, name:'You', created_at:new Date().toISOString() } ] }),
    dmThread: async () => ok({ rows: [{ id:1, body:'salom', mine:false, created_at:new Date().toISOString() }] }),
    send: async () => ok({}), dmSend: async () => ok({}), read: async () => ok({}),
    members: async () => ok({ rows: [{ user_id:'u1', name:'Dilnoza', role:'owner', joined_at:new Date().toISOString() }] }),
    createGroup: async () => ok({ group:{ id:'g9', name:'x' } }), linkClass: async () => ok({}),
    renameGroup: async () => ok({}), deleteGroup: async () => ok({}), leaveGroup: async () => ok({}),
    removeMember: async () => ok({}),
    live: () => () => {}
  }
};
w.VW = VW;
w.eval(fs.readFileSync(__dirname + '/../teach.js', 'utf8'));   // defines window.T
w.eval(fs.readFileSync(__dirname + '/../dash.js', 'utf8'));    // calls VW.boot

(async () => {
  try { await w.__boot(); } catch (e) { errors.push('boot threw: ' + (e && e.stack || e)); }

  const d = w.document;
  const $ = id => d.getElementById(id);
  const report = [];
  const check = (label, cond, extra) => report.push((cond ? 'PASS ' : 'FAIL ') + label + (cond ? '' : ' — ' + (extra||'')));

  await new Promise(r => setTimeout(r, 150));
  check('dashboard is shown', !$('dash').hasAttribute('hidden'));
  check('gate stays hidden', $('gate').hasAttribute('hidden'));
  check('teacher name in rail', $('meName').textContent.includes('Dilnoza'), $('meName').textContent);
  check('5 stat cells', $('pStats').querySelectorAll('.stat-cell').length === 5);
  check('average stat is 68%', $('pStats').textContent.includes('68%'), $('pStats').textContent.slice(0,120));
  check('2 class rows', $('pClasses').querySelectorAll('.cls-row').length === 2);
  check('8 chart columns', $('pChart').querySelectorAll('.col').length === 8);
  check('summary has 4 lines', $('pSummary').querySelectorAll('.sum-line').length === 4);
  check('attention lists Zarina', $('pAttention').textContent.includes('Zarina'));
  check('rail average', $('railAvg').textContent === '68%', $('railAvg').textContent);
  check('quota widget', $('quotaBox').textContent.includes('3 of 4'), $('quotaBox').textContent);
  check('chat badge = 4', $('railUnread').textContent === '4', $('railUnread').textContent);

  // ---- class view ----
  d.querySelector('.rail-row[data-view="class"]').click();
  await new Promise(r => setTimeout(r, 60));
  check('class view on', $('v-class').classList.contains('on'));
  check('class title', $('cTitle').textContent === 'Evening B1', $('cTitle').textContent);
  check('join code shown', $('cBody').textContent.includes('K7M2QX'));
  check('group band linked', $('cBody').textContent.includes('Open group chat'));
  check('2 homework rows', $('cBody').querySelectorAll('.hw-row').length === 2);
  check('roll has 2', $('cBody').querySelectorAll('.roll-row').length === 2);
  check('overdue/done tags', $('cBody').textContent.includes('done'));
  check('rail class list', $('railClassList').querySelectorAll('button').length === 2);
  check('header title follows class', $('pageTitle').textContent === 'Evening B1', $('pageTitle').textContent);

  // second class: no group
  $('railClassList').querySelectorAll('button')[1].click();
  await new Promise(r => setTimeout(r, 60));
  check('class 2 offers to make a group', $('cBody').textContent.includes('Create group and link it'));

  // ---- chat ----
  d.querySelector('.rail-row[data-view="chat"]').click();
  await new Promise(r => setTimeout(r, 80));
  check('chat list painted', $('chatList').querySelectorAll('.chat-item').length === 1);
  check('thread bubbles', $('thread').querySelectorAll('.bub').length === 3, String($('thread').innerHTML).slice(0,150));
  check('system bubble', $('thread').querySelectorAll('.bub.sys').length === 1);
  check('own bubble on the right', $('thread').querySelectorAll('.bub.me').length === 1);
  check('composer open', !$('composer').hasAttribute('hidden'));
  d.querySelector('.seg button[data-tab="direct"]').click();
  await new Promise(r => setTimeout(r, 80));
  check('direct tab switches', $('chatList').textContent.includes('Malika'));

  // ---- vocab ----
  d.querySelector('.rail-row[data-view="vocab"]').click();
  await new Promise(r => setTimeout(r, 60));
  check('book shelf row', $('vBooks').querySelectorAll('.book').length === 1);
  check('units listed', $('vBooks').querySelectorAll('.unit-row').length === 2, String($('vBooks').innerHTML).slice(0,200));
  check('unit subtitle shown', $('vBooks').textContent.includes('Feelings'));
  check('add-unit button', !!$('vBooks').querySelector('[data-add-unit]'));
  check('target picker offers the book', $('vTarget').querySelectorAll('.chip').length === 2, $('vTarget').textContent);
  check('target defaults to a new book', $('vTarget').querySelector('.chip.on').textContent === 'New book');
  check('unit name field', !!$('vUnit'));
  check('book shows Deployed', $('vBooks').textContent.includes('Deployed'));
  check('book credits the photo', $('vBooks').textContent.includes('from a photo'));
  check('level chips', $('vLevel').querySelectorAll('.chip').length === 5);
  check('B1 preselected', $('vLevel').querySelector('.chip.on').textContent === 'B1');

  // ---- article ----
  d.querySelector('.rail-row[data-view="article"]').click();
  await new Promise(r => setTimeout(r, 60));
  check('no hand-written questions', !$('aQ'));
  check('no hand-written word list', !$('aV'));
  check('class ticks', $('aClasses').querySelectorAll('[data-c]').length === 2);
  check('deployed list', $('aList').textContent.includes('Why cities'));
  check('answers button', !!$('aList').querySelector('[data-answers]'));
  $('aBody').value = 'one two three'; $('aBody').dispatchEvent(new w.Event('input'));
  check('word counter', $('aCount').textContent.startsWith('3 words'), $('aCount').textContent);

  // ---- listening ----
  d.querySelector('.rail-row[data-view="listening"]').click();
  await new Promise(r => setTimeout(r, 60));
  check('no hand-written listening questions', !$('lQ'));
  check('listening shelf', $('lList').querySelectorAll('.hw-row').length === 1);
  check('listening answers button', !!$('lList').querySelector('[data-answers]'));

  // ---- speaking ----
  d.querySelector('.rail-row[data-view="speaking"]').click();
  check('speaking coming soon', $('v-speaking').textContent.includes('Coming soon'));

  // ---- rail collapse ----
  $('railClose').click();
  check('rail collapses', $('dash').classList.contains('closed'));
  $('railOpen').click();
  check('rail reopens', !$('dash').classList.contains('closed'));

  // ---- a sheet opens ----
  d.querySelector('.rail-row[data-view="class"]').click();
  await new Promise(r => setTimeout(r, 60));
  $('actB').click();   // New class
  await new Promise(r => setTimeout(r, 30));
  check('new-class sheet opens', !!d.querySelector('.sheet-back'));
  check('sheet asks for a timetable', !!d.getElementById('cSched'));
  check('sheet offers the group', !!d.getElementById('cGroup'));
  d.querySelector('.sheet-x').click();

  console.log(report.join('\n'));
  const fails = report.filter(r => r.startsWith('FAIL')).length;
  console.log('\n' + (report.length - fails) + '/' + report.length + ' passed');
  if (errors.length) console.log('\nRUNTIME ERRORS:\n' + errors.join('\n'));
  process.exit(fails || errors.length ? 1 : 0);
})();

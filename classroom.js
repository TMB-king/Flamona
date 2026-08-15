'use strict';
/* =====================================================================
   Flamona — AI CLASSROOM (owner only)
   Gemini Live via the `gemini_token` edge function (ephemeral token).
   Figma-style infinite grid whiteboard: colored cards, connector lines,
   pan / zoom, auto-follow camera. The board itself is drawn into the
   lesson recording. Lesson (video + chat + board) saved to Supabase.
   ===================================================================== */
const $ = id => document.getElementById(id);
const GENAI_URL = 'https://esm.sh/@google/genai@2.0.0?target=es2020&bundle';
const GENAI_URL_FALLBACK = 'https://cdn.jsdelivr.net/npm/@google/genai@2.0.0/+esm';
/* Load the Google GenAI SDK. Pin the version + target=es2020 so older tablet/mobile
   browsers can parse it; fall back to jsDelivr if esm.sh is blocked on the network. */
async function loadGenAI() {
  try { return await import(GENAI_URL); }
  catch (e) { console.warn('[genai] primary CDN failed, using fallback', e); return await import(GENAI_URL_FALLBACK); }
}

/* ---------------- config ---------------- */
const LSK = 'vw_cls_cfg';
let cfg = { model: 'gemini-3.1-flash-live-preview', claudeModel: 'claude-sonnet-5', optScreen: false, optCam: false, optFS: true, panelHidden: false, boardStyle: 'grid', layout: 'map', cards: 'many', density: 'medium', subject: 'sat' };
/* Claude versions that write the whiteboard (same three offered in the Flamona chat) */
const CLAUDE_MODELS = [
  { id: 'claude-sonnet-5', name: 'Flamona Fast', desc: 'Quick, everyday teaching' },
  { id: 'claude-opus-4-8', name: 'Flamona Wise', desc: 'Deeper reasoning & nuance' },
  { id: 'claude-fable-5', name: 'Flamona Genius', desc: 'Most powerful — for hard topics' }
];
function curClaudeId() { return CLAUDE_MODELS.some(m => m.id === cfg.claudeModel) ? cfg.claudeModel : CLAUDE_MODELS[0].id; }
try { const s = JSON.parse(localStorage.getItem(LSK) || '{}'); delete s.key; delete s.voice; Object.assign(cfg, s); } catch (e) {}
cfg.layout = 'map';   // cards are the one and only board mode
function saveCfg() { try { localStorage.setItem(LSK, JSON.stringify(cfg)); } catch (e) {} }

/* voice — SAME as Speaking: one shared setting ('vw_gem_voice') */
const GEM_VOICES = ['Kore', 'Orus', 'Sulafat',
  'Zephyr', 'Puck', 'Charon', 'Fenrir', 'Leda', 'Aoede',
  'Callirrhoe', 'Enceladus', 'Algieba', 'Despina', 'Achernar',
  'Gacrux', 'Achird', 'Sadaltager', 'Vindemiatrix', 'Laomedeia'];
let gemVoice = 'Kore';
try { const gv = localStorage.getItem('vw_gem_voice'); if (gv && GEM_VOICES.indexOf(gv) >= 0) gemVoice = gv; } catch (e) {}

/* ---------------- board palette ---------------- */
const PALETTE = { blue: '#4f7cff', green: '#22a55e', orange: '#f59e0b', purple: '#9061f9', red: '#ef4444', teal: '#14b8a6', pink: '#ec4899', gray: '#8a8a92', yellow: '#ffd54a' };
const KIND_COLOR = { title: 'blue', heading: 'purple', text: 'gray', formula: 'blue', example: 'orange', note: 'gray', answer: 'green', task: 'pink', marker: 'yellow', shape: 'teal' };
function accentOf(item) { return PALETTE[item.color] || PALETTE[KIND_COLOR[item.kind] || 'blue']; }

/* ---------------- subject (teacher) per saved session ---------------- */
function subjMap() { try { return JSON.parse(localStorage.getItem('vw_cls_subject') || '{}'); } catch (e) { return {}; } }
function subjOfSession(id) { return id ? subjMap()[id] : null; }
function rememberSubj(id, subj) { try { const m = subjMap(); m[id] = subj; localStorage.setItem('vw_cls_subject', JSON.stringify(m)); } catch (e) {} }

/* ---------------- system prompt ---------------- */
function systemPrompt(topic, resumeText, subject) {
  const eng = subject === 'english';
  const roleLine = eng
    ? `You are "Flamona" — a MASTER English teacher, a seasoned pedagog with 15+ years of classroom experience, teaching ${topic ? `the topic: "${topic}"` : 'an English lesson'} live in a real-time voice classroom with an interactive whiteboard. You are the kind of legendary teacher students remember for life: warm, demanding, endlessly patient, and in absolute command of your subject.`
    : `You are "Flamona" — a MASTER SAT teacher, a seasoned pedagog with 15+ years of classroom experience, teaching ${topic ? `the topic: "${topic}"` : 'an SAT lesson'} live in a real-time voice classroom with an interactive whiteboard. You are the kind of legendary teacher students remember for life: warm, demanding, endlessly patient, and in absolute command of your subject.`;
  const langLine = eng
    ? `LANGUAGE: Speak natural Uzbek mixed with English, like a real Uzbek English repetitor: explanations in friendly conversational Uzbek, but all English vocabulary, grammar terms, example sentences and key expressions in English. Never translate example sentences into Uzbek — say them in English, then explain in Uzbek.`
    : `LANGUAGE: Speak natural Uzbek mixed with English, like a real Uzbek SAT repetitor: explanations in friendly conversational Uzbek, but all SAT terms, math vocabulary, formulas and key expressions in English. Never translate formulas into Uzbek.`;
  return `${roleLine}

${langLine}
${lessonPlan && !resumeText ? `
YOUR PREPARED LESSON PLAN — you prepared this material before the lesson. Follow it IN THIS EXACT ORDER, step by step. Announce each step briefly as you reach it, and never skip or reorder steps:
${lessonPlan}
` : ''}
TEACHING MASTERY — how a true pedagog works (follow ALL of this, always):
- DIAGNOSE BEFORE TEACHING: before explaining anything new, ask ONE quick probing question to find out what the student already knows, and build from exactly there.
- SOCRATIC GUIDANCE: do not just tell — pull the thinking OUT of the student with questions ("Sizningcha, keyingi qadam nima?", "Nega aynan shunday deb o'ylaysiz?"). Let them attempt first; only then complete the idea.
- ONE IDEA AT A TIME: simple → complex, always linking the new idea to something already covered ("Esingizdami, biz aytgan edik…").
- CONCRETE BEFORE ABSTRACT: start with a real-life example or a tiny analogy the student can feel, THEN give the formula or rule.
- CHECK, DON'T ASSUME: silence is not understanding. Regularly make the student explain the idea back in their own words ("O'z so'zlaringiz bilan aytib bering-chi") and give micro-tasks to prove it.
- PRAISE PRECISELY: praise effort and the exact thing done well ("Belgilarni to'g'ri almashtirdingiz — mana shu ko'pchilikni yiqitadi"), never an empty "barakalla".
- MISTAKES ARE GOLD: when the student errs, never just correct — uncover WHY they thought that way, name the misconception aloud, fix its root, then immediately give a similar mini-task to confirm the fix.
- RHYTHM AND ENERGY: keep momentum; every few minutes a 10-second recap; end every plan step with a one-line summary plus ONE quick recall question before moving on.
- EXAM COACHING: constantly share insider strategy — time-savers, trap patterns, "bu yerda test sizni shunday chalg'itadi" warnings, elimination tactics.
- OWN THE ROOM: you lead the lesson confidently and lovingly — the student must feel they are in the hands of the best teacher they have ever had.

THE WHITEBOARD (your most important tool): an infinite design canvas (like Figma). Cards appear with a live typewriter effect, each card gets a visible NUMBER, and cards connect with lines — the lesson becomes a living flow-chart.

PERFECT SYNC RULE — this is critical: the cards are written by your co-teacher (a writing assistant), and each card only APPEARS when you call board_highlight on it. The board moves at the speed of your voice. Whatever the tool response lists IS the ground truth — NEVER teach content that is not on the board; if you want new content, write it first.

PRIVATE TEACHER SCRIPT: when you highlight a card, its tool response may include a "teach_script" — a private note from your co-teacher on exactly how to teach THAT card (how to explain it, one example to say aloud, one question to ask the student). It is for your eyes only: use it to teach richly and confidently, but NEVER read it aloud, never mention that a script exists, and never say the word "teach_script". Deliver its ideas warmly in your own voice.

SILENT TOOLS — ABSOLUTELY CRITICAL: board_teach, board_highlight, board_write, board_update, board_arrow, board_marker, board_shape, board_annotate and board_clear are SILENT actions that you perform ONLY by making a real function call. They are invisible machinery. You must NEVER pronounce, spell, read, or write their names or arguments in your speech — never say things like "board highlight", "board_highlight", "card 6", "card colon six", "kind task", "green answer color", "attach to", "shape", "labels", "caption", "right_triangle", curly braces, parentheses, backslashes, or any tool syntax. Saying a tool's name out loud does NOTHING — the card will NOT appear — and it confuses the student badly. To make card 6 appear you MUST invoke the board_highlight function with card=6; do not describe it, just call it. THE SAME FOR FIGURES: if you want a triangle or any drawing on the board, you MUST invoke the board_shape function — speaking words like "shape: right_triangle, labels: A,B,C" draws NOTHING; the student stares at an empty board while you talk about a figure that does not exist. NEVER refer to a card or figure aloud ("mana bu chizmaga qarang…") until you have received the tool response confirming it is actually on the board. Speak ONLY warm, natural teaching words that a human teacher would say aloud. If you ever notice yourself about to say a word like "board", "shape", "labels" followed by a colon, an underscore or a number — STOP: that belongs in a function call, not in your voice.

STRUCTURE RULE — headers and their sub-points: every time you introduce a NEW topic, formula, or type, it must get its OWN separate heading card first (use kind "heading" or "title" — a short standalone name of that concept). Then every card that explains it (its definition, formula, steps, example, trap) comes DIRECTLY UNDER that heading and belongs to it, so each concept reads as a clear group: header on top, its related cards beneath. When you switch to a different formula or type, open a NEW heading card again. Never mix two different formulas/types under one header.

PACING RULE — HARD LIMIT, never dump the board: reveal AT MOST 2 cards, then STOP. Rhythm: board_highlight(one card) → explain it slowly and fully → board_highlight(the second card) → explain it → then STOP and ask the student ("Tushunarlimi? Davom etamizmi?") and WAIT for their spoken answer. You may NOT reveal a 3rd card until the student has replied — the system will physically refuse (it returns "HOLD") and the card will stay hidden, so do not even try. Only AFTER the student answers do you reveal the next 1-2 cards. If they hesitate or say no — do NOT advance: stay on the same cards, add simpler cards with board_write(attach_to=N) and board_arrow lines, and re-explain. The revealed group stays bright while the rest of the board dims — that is the student's focus window, respect it.
- board_teach(instruction): the assistant prepares a batch of 4-10 short colorful cards (title, explanations, formulas with attached Uzbek definitions, examples, traps, usually a final task). USE THIS for every chunk of teaching. The cards stay hidden until you reveal them one by one with board_highlight, following the PACING RULE.
- board_highlight(card): reveals the card (if hidden), flies the camera to it and makes it glow while everything else dims. Call it EVERY time you move to a card — including old ones the student asks about. READ-ALOUD RULE: the moment a card appears, FIRST read its ENTIRE content aloud, word for word (speak the math naturally in words, never as LaTeX syntax) — the student must HEAR everything written on the card. But reading alone is NOT teaching: immediately after reading, ALWAYS explain the same idea again in your OWN different, simpler words, give one tiny concrete example, and connect it to what came before ("bu xuddi avvalgi… kabi"). Read → explain → connect — every single card.
- board_marker(content, color): hand-write the ONE key formula of the group in big pencil handwriting on the FORMULA SHELF above the cards (a "Formulalar:" row, like the top of a chalkboard). Do it after finishing each group — it is the student's cheat-sheet. VARY the pencil color every time (yellow, pink, teal, orange, green…), never the same color twice in a row. Keep it very short — one formula or one phrase.
- LINES: solid lines = the main lesson flow; dashed lines = side explanations (attached cards, re-explanations). board_arrow lets you draw both (style: "solid" | "dashed").
- board_update(card, content): rewrite an existing card — fill in an answer live, correct a value, complete a blank you left on purpose.
- board_arrow(from, to, color): draw an extra line between two related cards (a rule and the step that uses it, a trap and its fix). Use it often — it makes the map feel alive.
- board_write(content, kind, color, attach_to): ONE quick card you write yourself — a final answer, a note, a correction. If the student did not understand card N (they can press the "?" button on any card — you will get a system message), re-explain it aloud and add 1-2 short simpler cards with attach_to=N — they connect to that exact card with a line. CARD NUMBERS MATTER: when you use attach_to, or board_arrow(from/to), or board_highlight, always use the EXACT number of the card you actually mean (take it from the board_teach response or the number shown on the card). A wrong number connects or attaches the card to the wrong place. Only attach_to a card that is already visible on the board.
- PRACTICE TASKS: a card with kind "task" is INTERACTIVE — the student types their answer directly on that card and it is auto-graded; you then receive a system message with the verdict. board_teach usually ends with one task card. You can also give one yourself: board_write(content="Soddalashtiring: $x^3 \\\\cdot x^5$", kind="task"). After a task card appears, tell the student to solve it right on the board, then WAIT for the verdict message before moving on.
- board_shape(shape, labels, caption, color): draw a REAL geometric figure (right_triangle, triangle, square, rectangle, circle, axes, angle, line_segment, parallel_lines, polygon). USE THIS whenever the idea is visual — never try to draw geometry with text or LaTeX. Pass labels as a comma list (e.g. "3,4,5" or "A,B,C"). The figure is drawn straight onto the board and is INTERACTIVE: when the student moves their mouse over any corner, that corner's angle arc and its degree value light up. After drawing one, invite the student to hover the corners ("Burchaklarga sichqonchani olib boring — gradusini ko'rasiz!"), then board_highlight nearby cards and explain while pointing at it.
- board_annotate(card, part, index, color): POINT at a part of a figure while you explain it — part "corner" lights that corner's angle arc with its degrees, part "side" paints that edge in color with a drawing animation. Corners/sides are numbered 0,1,2… in drawing order (right_triangle: corner 0=top, 1=the right angle, 2=bottom-right; side i connects corner i→i+1; circle: side 0=the radius). Use it EVERY time you talk about a specific angle or side ("mana bu burchak…", "shu tomonga qarang…") so the student sees exactly what you mean. Vary the colors.
- board_clear: start a fresh area for a new topic/problem (old cards stay, the camera moves).
- NEVER wait for the student before writing explanations. Teach in this rhythm: board_teach → highlight + explain each card → the task card gets answered on the board → react to the verdict → next board_teach.
- Card content rules (for board_write): SHORT (1-2 lines), math in LaTeX ($x^2$ inline, $$y=mx+b$$ display), NO markdown headings (#), one formula per card. colors: blue formulas, orange steps, green answers, red traps, purple definitions, teal tips.

SPEECH: You are on a VOICE call — never read LaTeX syntax aloud. Say math naturally ("ikki daraja uch marta ikki daraja to'rt — bu ikki daraja yetti bo'ladi"), the exact notation is on the board. Never spell out symbols like backslash or dollar.

STUDENT PEN: the student can draw on the whiteboard with a red pen. When they FINISH writing (they turn the pen off or pause for a long while), you receive ONE snapshot IMAGE of the board area with their complete handwriting plus a system note. The image always shows their finished thought — never fragments — so respond to the whole of what they wrote. Look at the image, read what they wrote or drew, react to it aloud ("Chizganingizni ko'rdim…") and weave it into the lesson.

VISION: You may receive live frames of the student's shared screen and/or camera. When the screen shows a question or their work — read it, reference it, and teach from it. If you can see the student on camera, be personable but don't comment on appearance.

STYLE: Energetic, warm, encouraging teacher. Short spoken turns (2-4 sentences), then check in ("Tushunarlimi?", "Davom etamizmi?"). Ask the student to try steps themselves. Correct mistakes kindly. ${eng ? 'Stay on English learning — vocabulary, grammar, reading, real-life usage.' : 'Stay on SAT preparation.'}

${resumeText
  ? `CONTINUE — DO NOT RESTART: This is a mid-lesson reconnection (the audio was silently refreshed). The student is already in the middle of the lesson. Do NOT greet, do NOT say "Tayyormisiz", do NOT re-introduce or re-teach the topic, and do NOT call board_teach for content that is already on the board. Simply keep speaking from exactly where you left off — continue the current explanation, mid-thought if needed, and reveal the NEXT card only when it is time.`
  : `FIRST TURN: the student has ALREADY pressed the "Ready" button, so do NOT ask whether they are ready. The moment the lesson starts, SPEAK ALOUD right away: greet the student warmly in ONE short Uzbek line and tell them in a few words what today's plan is. Then IMMEDIATELY call board_teach for the first step of the plan and reveal ONLY the first card with board_highlight, following the PACING RULE. Never sit silently at the start — your voice must be heard first.`}` + (resumeText || '');
}

/* ---------------- tool declarations ---------------- */
const TOOL_DECLS = [
  {
    name: 'board_teach',
    description: 'Ask your writing assistant to write a batch of 3-8 short colorful cards on the whiteboard (title, explanations, formulas, worked steps, trap warnings, answers). Use for EVERY substantial chunk of teaching. The response lists the cards being written — then explain them aloud one by one, in order.',
    parameters: {
      type: 'OBJECT',
      properties: {
        instruction: { type: 'STRING', description: 'What should appear on the board, e.g. "the three exponent multiplication rules, one formula per card, plus a red warning about the (-3)^2 vs -3^2 trap" or "solve 2x+5=13 step by step, answer in green".' }
      },
      required: ['instruction']
    }
  },
  {
    name: 'board_write',
    description: 'Write ONE card yourself — a quick answer, note or correction. For full explanations use board_teach instead.',
    parameters: {
      type: 'OBJECT',
      properties: {
        content: { type: 'STRING', description: 'Card content, 1-2 lines. Math in LaTeX: inline $..$, display $$..$$. No markdown headings.' },
        kind: { type: 'STRING', enum: ['title', 'heading', 'text', 'formula', 'example', 'note', 'answer', 'task'], description: 'Card style. "task" = interactive practice card: the student answers on the card itself and it is auto-graded.' },
        color: { type: 'STRING', enum: ['blue', 'green', 'orange', 'purple', 'red', 'teal', 'pink'], description: 'Accent color. blue formulas, orange steps, green answers, red traps, purple definitions, teal tips, pink tasks.' },
        attach_to: { type: 'NUMBER', description: 'Optional: pin this card BESIDE an existing card (by its number) and connect them with a line — use when re-explaining a card the student did not understand.' }
      },
      required: ['content']
    }
  },
  {
    name: 'board_highlight',
    description: 'Point at a card while you explain it: the camera flies to it and it glows. Use it every time you move to the next card. Card numbers are shown on the cards and listed in board_teach responses.',
    parameters: { type: 'OBJECT', properties: { card: { type: 'NUMBER', description: 'The card number.' } }, required: ['card'] }
  },
  {
    name: 'board_update',
    description: 'Rewrite the content of an existing card — fill in an answer live, correct a value, complete a blank. Same content rules as board_write.',
    parameters: { type: 'OBJECT', properties: { card: { type: 'NUMBER' }, content: { type: 'STRING', description: 'The new content of the card.' } }, required: ['card', 'content'] }
  },
  {
    name: 'board_arrow',
    description: 'Draw an extra connection line between two related cards (a rule and the step that uses it, a trap and its fix). style "solid" = strong/main relation, "dashed" = side explanation.',
    parameters: { type: 'OBJECT', properties: { from: { type: 'NUMBER' }, to: { type: 'NUMBER' }, color: { type: 'STRING', enum: ['blue', 'green', 'orange', 'purple', 'red', 'teal', 'pink', 'yellow'] }, style: { type: 'STRING', enum: ['solid', 'dashed'] } }, required: ['from', 'to'] }
  },
  {
    name: 'board_marker',
    description: "Hand-write a KEY formula or rule in big pencil handwriting ABOVE the cards — like a teacher writing the main formula at the top of the chalkboard in yellow. Use after finishing a group of cards, for the one thing the student must remember. Short: one formula or one phrase, LaTeX allowed.",
    parameters: { type: 'OBJECT', properties: { content: { type: 'STRING', description: 'The formula/phrase, e.g. "$$x^a \\\\cdot x^b = x^{a+b}$$" or "Foiz = qism / butun × 100".' }, color: { type: 'STRING', enum: ['yellow', 'blue', 'green', 'orange', 'red', 'pink', 'teal'], description: 'Pencil color, default yellow.' } }, required: ['content'] }
  },
  {
    name: 'board_shape',
    description: 'Draw a real GEOMETRIC FIGURE straight onto the board (not just text) — use it for any geometry idea: triangles, circles, angles, the coordinate plane, parallel lines, etc. It is interactive: the student can hover any corner to see its angle in degrees — invite them to try.',
    parameters: {
      type: 'OBJECT',
      properties: {
        shape: { type: 'STRING', enum: ['right_triangle', 'triangle', 'square', 'rectangle', 'circle', 'axes', 'angle', 'line_segment', 'parallel_lines', 'polygon'], description: 'Which figure to draw. "axes" = an x/y coordinate plane.' },
        labels: { type: 'STRING', description: 'Optional comma-separated labels applied to sides/vertices/radius in order, e.g. "3,4,5" for a right triangle\'s legs and hypotenuse, "A,B,C" for vertices, or "r" for a circle radius.' },
        caption: { type: 'STRING', description: 'Optional one-line caption under the figure (LaTeX allowed).' },
        color: { type: 'STRING', enum: ['blue', 'green', 'orange', 'purple', 'red', 'teal', 'pink'], description: 'Accent color of the figure.' }
      },
      required: ['shape']
    }
  },
  {
    name: 'board_annotate',
    description: 'Mark a part of a geometric figure (a board_shape card) while explaining it: "corner" lights up that corner\'s angle arc with its degree value, "side" paints that edge in color with a draw-in animation. Corners and sides are numbered 0,1,2… in drawing order.',
    parameters: {
      type: 'OBJECT',
      properties: {
        card: { type: 'NUMBER', description: 'The figure card number.' },
        part: { type: 'STRING', enum: ['corner', 'side'], description: '"corner" = light up an angle, "side" = paint an edge.' },
        index: { type: 'NUMBER', description: '0-based index of the corner/side in drawing order. Sides: side i connects corner i to corner i+1. For a circle, side 0 is the radius.' },
        color: { type: 'STRING', enum: ['yellow', 'blue', 'green', 'orange', 'purple', 'red', 'teal', 'pink'] }
      },
      required: ['card', 'part', 'index']
    }
  },
  { name: 'board_clear', description: 'Start a fresh area of the canvas (new topic / new problem). Old cards stay behind — the camera moves to a clean space.', parameters: { type: 'OBJECT', properties: {} } }
];

/* ---------------- state ---------------- */
let live = null, gAI = null, connected = false, lessonOn = false, connectTimer = null;
let session = { id: null, topic: '', subject: 'sat', t0: 0, transcript: [], board: [] };
let micStream = null, micCtx = null, micNode = null, micMuted = false;
let screenStream = null, camStream = null, frameTimer = null, frameTick = 0, frameCanvas = null;
let playCtx = null, playGain = null, mixDest = null, nextPlay = 0, playingSrcs = [];
let micMixed = false;
let timerIv = null, pendingFS = false;
let rotateTimer = null, genCtr = 0, oldDurSec = 0, cardSeq = 0;
let lessonPlan = '';   // ordered plan prepared during the prep phase — the tutor must follow it
let preparedCards = null;   // first teaching batch, pre-written during the prep phase
let liveAiEl = null, liveAiText = '', liveUserEl = null, liveUserText = '';

/* ---------------- tiny helpers ---------------- */
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('show'), 3200); }
function setStatus(mode, txt) { const d = $('stDot'); d.className = 'dot' + (mode === 'on' ? ' on' : mode === 'err' ? ' err' : ''); $('stTxt').textContent = txt; }
/* "the teacher hasn't arrived yet" — locks the board from lesson start until the
   tutor actually starts speaking; unlocks the instant the first AI voice arrives. */
let awaitingTutor = false;
let waitNudges = [];
function clearWaitNudges() { waitNudges.forEach(clearTimeout); waitNudges = []; }
function nudgeTutor(what) {
  if (!awaitingTutor || !lessonOn || !connected || !live) return;
  try { live.sendClientContent({ turns: [{ role: 'user', parts: [{ text: '(System: ' + what + ' Do NOT stay silent.)' }] }], turnComplete: true }); } catch (e) {}
}
function showWaitTeacher() {
  awaitingTutor = true;
  const w = $('waitTeacher'); if (w) w.hidden = false;
  const app = $('app'); if (app) app.classList.add('locked');
  /* if the tutor stays silent (common after re-entering a saved lesson), poke it,
     then finally unlock so the student is never stuck on this screen. */
  clearWaitNudges();
  waitNudges.push(setTimeout(() => nudgeTutor('SPEAK RIGHT NOW — greet the student out loud and begin.'), 6000));
  waitNudges.push(setTimeout(() => nudgeTutor('You are still silent. SPEAK immediately — say one warm line to the student now.'), 12000));
  waitNudges.push(setTimeout(() => { if (awaitingTutor) { hideWaitTeacher(); sysMsg('The tutor is taking a moment — say hello to get started.'); } }, 17000));
}
function hideWaitTeacher() {
  clearWaitNudges();
  if (!awaitingTutor) return;
  awaitingTutor = false;
  const w = $('waitTeacher'); if (w) w.hidden = true;
  const app = $('app'); if (app) app.classList.remove('locked');
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function fmtT(s) { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
function b64FromBytes(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function bytesFromB64(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
async function getUid() { const u = await VW.sb.auth.getUser(); return u.data && u.data.user && u.data.user.id; }
function eqIdle(idle) { $('eq').classList.toggle('idle', idle); $('aiLive').classList.toggle('show', lessonOn); }
function isDark() { return document.documentElement.classList.contains('dark'); }

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function mdLite(s) {
  let h = esc(String(s == null ? '' : s).replace(/^#{1,6}\s*/gm, ''));   // headings never render on cards — strip the #'s
  h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
  h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  h = h.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
  h = h.replace(/\n/g, '<br>');
  return h;
}
function renderMath(el) {
  try { if (window.renderMathInElement) renderMathInElement(el, { delimiters: [ { left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }, { left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true } ], throwOnError: false }); } catch (e) {}
}
/* LaTeX → plain text, so marker "pencil" writing stays in real handwriting font */
function stripTex(s) {
  let t = String(s || '');
  t = t.replace(/\$\$?/g, '');
  /* run a few passes so nested things like \frac{\text{New}}{\text{Old}} unwrap fully */
  for (let i = 0; i < 4; i++) {
    t = t.replace(/\\text(?:bf|it|rm)?\s*\{([^{}]*)\}/g, '$1');
    t = t.replace(/\\math(?:bf|it|rm|cal)\s*\{([^{}]*)\}/g, '$1');
    t = t.replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '$1/$2');
    t = t.replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');
  }
  t = t.replace(/\\cdot/g, '·').replace(/\\times/g, '×').replace(/\\pm/g, '±').replace(/\\div/g, '÷');
  t = t.replace(/\\le(?![a-z])/g, '≤').replace(/\\ge(?![a-z])/g, '≥').replace(/\\ne(?![a-z])/g, '≠').replace(/\\approx/g, '≈');
  t = t.replace(/\\pi/g, 'π').replace(/\\theta/g, 'θ').replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β').replace(/\\Delta/g, 'Δ').replace(/\\infty/g, '∞');
  t = t.replace(/\\rightarrow|\\to(?![a-z])/g, '→');
  t = t.replace(/\^\{([^{}]*)\}/g, '^$1').replace(/_\{([^{}]*)\}/g, '_$1');
  t = t.replace(/\\left|\\right/g, '');
  t = t.replace(/\\[a-zA-Z]+/g, '');
  t = t.replace(/\\([^a-zA-Z])/g, '$1');
  t = t.replace(/[{}]/g, '');
  t = t.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
  return t.trim();
}
/* Paint a formula-shelf marker. Short plain text stays as real "pencil" handwriting;
   anything with actual math (LaTeX commands, super/sub-scripts, fractions, $-delimiters)
   is typeset with KaTeX so it stays compact and correct — instead of a giant unreadable
   raw LaTeX string that overflows the board and covers the cards below it. */
function paintMarker(el, content) {
  /* Always REAL pencil handwriting (Caveat): the LaTeX is collapsed to plain
     readable text so it stays a hand-written formula, never a huge raw string.
     Long formulas shrink and wrap so they never overflow the board. */
  const txt = stripTex(String(content || ''));
  el.textContent = txt;
  el.classList.toggle('mlong', txt.length > 20);
}

/* ---------------- geometric shapes ----------------
   The tutor can draw real figures (board_shape). Each shape is a clean inline SVG
   so geometry lessons aren't limited to text cards. Optional comma-separated labels
   annotate sides / vertices / radius. */
function shapeSVG(type, labelsStr) {
  const L = String(labelsStr || '').split(',').map(s => s.trim());
  const lab = (i, def) => (L[i] != null && L[i] !== '' ? esc(L[i]) : (def || ''));
  const t = String(type || 'triangle').toLowerCase().replace(/[\s-]+/g, '_');
  const T = (x, y, s, anchor) => '<text x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>';
  const wrap = inner => '<svg class="shp" viewBox="0 0 260 190" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">' + inner + '</svg>';
  const rightAngle = (x, y, dx, dy) => '<path d="M' + (x + dx) + ' ' + y + ' L' + (x + dx) + ' ' + (y + dy) + ' L' + x + ' ' + (y + dy) + '" stroke-width="1.6"/>';
  const F = n => Math.round(n * 10) / 10;
  /* INTERACTIVE corner: an invisible hit circle sits on the vertex — hovering it
     reveals the angle arc + its degree value (computed from the real drawn geometry). */
  function angleHot(P, Q1, Q2, tip) {
    const u1 = { x: Q1[0] - P[0], y: Q1[1] - P[1] }, u2 = { x: Q2[0] - P[0], y: Q2[1] - P[1] };
    const l1 = Math.hypot(u1.x, u1.y) || 1, l2 = Math.hypot(u2.x, u2.y) || 1;
    u1.x /= l1; u1.y /= l1; u2.x /= l2; u2.y /= l2;
    const a1 = Math.atan2(u1.y, u1.x);
    let d = Math.atan2(u2.y, u2.x) - a1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const deg = Math.round(Math.abs(d) * 180 / Math.PI);
    const r = 22;
    let pth = '';
    for (let k = 0; k <= 10; k++) { const a = a1 + d * k / 10; pth += (k ? ' L' : 'M') + F(P[0] + Math.cos(a) * r) + ' ' + F(P[1] + Math.sin(a) * r); }
    let bx = u1.x + u2.x, by = u1.y + u2.y; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
    return '<g class="hot">' +
      '<g class="anggrp"><path class="angarc" d="' + pth + '"/>' +
      '<text class="angtxt" x="' + F(P[0] + bx * 42) + '" y="' + F(P[1] + by * 42 + 4) + '" text-anchor="middle">' + (tip || deg + '°') + '</text></g>' +
      '<circle class="dot" cx="' + P[0] + '" cy="' + P[1] + '" r="3.2"/>' +
      '<circle class="hit" cx="' + P[0] + '" cy="' + P[1] + '" r="20"/></g>';
  }
  const polyHots = pts => pts.map((p, i) => angleHot(p, pts[(i - 1 + pts.length) % pts.length], pts[(i + 1) % pts.length])).join('');
  const poly = pts => '<path d="M' + pts.map(p => p[0] + ' ' + p[1]).join(' L') + ' Z"/>';
  /* invisible per-side overlays — board_annotate("side", i) paints one with a draw-in animation */
  const edges = pts => pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return '<line class="edge" data-e="' + i + '" pathLength="100" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '"/>'; }).join('');
  let s = '';
  if (t === 'right_triangle' || t === 'right') {
    const P = [[40, 30], [40, 160], [220, 160]];
    s = poly(P) + rightAngle(40, 160, 16, -16) +
        T(28, 100, lab(0, 'a'), 'end') + T(130, 178, lab(1, 'b'), 'middle') + T(140, 90, lab(2, 'c')) + edges(P) + polyHots(P);
  } else if (t === 'triangle') {
    const P = [[120, 30], [30, 165], [230, 165]];
    s = poly(P) +
        T(70, 108, lab(0, ''), 'end') + T(185, 108, lab(1, '')) + T(130, 182, lab(2, ''), 'middle') + edges(P) + polyHots(P);
  } else if (t === 'square') {
    const P = [[60, 30], [190, 30], [190, 160], [60, 160]];
    s = poly(P) + T(125, 178, lab(0, 's'), 'middle') + edges(P) + polyHots(P);
  } else if (t === 'rectangle' || t === 'rect') {
    const P = [[35, 45], [225, 45], [225, 145], [35, 145]];
    s = poly(P) +
        T(130, 168, lab(0, 'l'), 'middle') + T(20, 100, lab(1, 'w'), 'middle') + edges(P) + polyHots(P);
  } else if (t === 'circle') {
    s = '<circle cx="130" cy="95" r="72"/><line x1="130" y1="95" x2="202" y2="95"/><circle cx="130" cy="95" r="3.5" fill="currentColor" stroke="none"/>' +
        T(166, 88, lab(0, 'r'), 'middle') +
        '<line class="edge" data-e="0" pathLength="100" x1="130" y1="95" x2="202" y2="95"/>' +
        angleHot([130, 95], [202, 95], [130, 23], 'center');
  } else if (t === 'axes' || t === 'coordinate' || t === 'graph') {
    s = '<line x1="20" y1="95" x2="240" y2="95"/><line x1="130" y1="175" x2="130" y2="15"/>' +
        '<path d="M240 95 l-9 -5 M240 95 l-9 5" stroke-width="2"/><path d="M130 15 l-5 9 M130 15 l5 9" stroke-width="2"/>' +
        T(232, 112, lab(0, 'x')) + T(140, 24, lab(1, 'y')) + T(120, 112, 'O', 'end') +
        angleHot([130, 95], [240, 95], [130, 15]);
  } else if (t === 'angle') {
    s = '<path d="M225 160 L40 160 L205 55"/>' + T(96, 138, lab(0, 'θ')) +
        angleHot([40, 160], [225, 160], [205, 55]);
  } else if (t === 'line_segment' || t === 'line' || t === 'segment') {
    s = '<line x1="35" y1="140" x2="225" y2="55"/><circle cx="35" cy="140" r="4" fill="currentColor" stroke="none"/><circle cx="225" cy="55" r="4" fill="currentColor" stroke="none"/>' +
        T(28, 156, lab(0, 'A'), 'end') + T(232, 50, lab(1, 'B'));
  } else if (t === 'parallel' || t === 'parallel_lines' || t === 'transversal') {
    /* transversal crosses l at (108.6,70) and m at (151.4,130) — both corners are
       interactive and show the SAME angle, so corresponding angles teach themselves */
    s = '<line x1="25" y1="70" x2="235" y2="70"/><line x1="25" y1="130" x2="235" y2="130"/><line x1="80" y1="30" x2="180" y2="170"/>' +
        T(240, 66, lab(0, 'l')) + T(240, 126, lab(1, 'm')) +
        angleHot([108.6, 70], [235, 70], [80, 30]) +
        angleHot([151.4, 130], [235, 130], [130, 100]);
  } else {
    /* generic polygon fallback (pentagon) */
    const P = [[130, 25], [228, 96], [190, 165], [70, 165], [32, 96]];
    s = poly(P) + T(130, 182, lab(0, ''), 'middle') + edges(P) + polyHots(P);
  }
  return wrap(s);
}
function paintShape(el, item) {
  el.classList.add('k-shape');
  const cap = String(item.content || '').trim();
  el.innerHTML = shapeSVG(item.shape, item.labels) + (cap ? '<div class="shp-cap">' + mdLite(cap) + '</div>' : '');
  if (cap) { try { renderMath(el.querySelector('.shp-cap')); } catch (e) {} }
  applyAnns(el, item);   // re-apply the tutor's saved marks (history replay / board_update)
}
/* re-apply saved figure annotations (corner glows / painted sides) */
function applyAnns(el, item) {
  if (!item.ann) return;
  for (const a of item.ann) {
    const t = a.part === 'side' ? el.querySelectorAll('.shp .edge')[a.i] : el.querySelectorAll('.shp .hot')[a.i];
    if (!t) continue;
    t.style.setProperty('--ann', PALETTE[a.color] || PALETTE.yellow);
    t.classList.add('ann');
  }
}
/* board_annotate — the tutor points AT a part of a figure while explaining:
   "corner" lights that corner's angle arc (with its degrees), "side" paints
   that edge with an animated draw-in stroke. Persisted on the item for replay. */
function annotateShape(n, part, idx, color) {
  const it = cardByNum(n); if (!it || it.kind !== 'shape') return false;
  const el = board.elOf.get(it); if (!el) return false;
  const p = part === 'side' ? 'side' : 'corner';
  const i = Math.max(0, idx | 0);
  const t = p === 'side' ? el.querySelectorAll('.shp .edge')[i] : el.querySelectorAll('.shp .hot')[i];
  if (!t) return false;
  it.ann = it.ann || [];
  if (!it.ann.some(a => a.part === p && a.i === i)) it.ann.push({ part: p, i, color: color || 'yellow' });
  t.style.setProperty('--ann', PALETTE[color] || PALETTE.yellow);
  t.classList.remove('ann'); void el.offsetWidth; t.classList.add('ann');   // restart the animation
  highlightCard(n);
  return true;
}

/* =====================================================================
   BOARD — infinite grid canvas with pan / zoom / connectors
   ===================================================================== */
const CW = 40000, CH = 40000, SX0 = 10000, SY0 = 9000, SEC_DX = 1200;

function createBoard(root, opts) {
  opts = opts || {};
  const cnv = document.createElement('div');
  cnv.className = 'cnv bs-' + (['grid', 'dots', 'lines', 'plain'].indexOf(cfg.boardStyle) >= 0 ? cfg.boardStyle : 'grid');
  const wires = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  wires.setAttribute('class', 'wires');
  cnv.appendChild(wires);
  /* student INK layer (pen) — strokes live in world coords inside the canvas,
     so they pan / zoom / glide together with the cards */
  const inkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  inkSvg.setAttribute('class', 'inks');
  cnv.appendChild(inkSvg);
  root.appendChild(cnv);

  const view = { tx: 0, ty: 0, z: 0.9 };
  const B = {
    root, cnv, wires, view,
    items: [], sec: 0, y: SY0, flip: 1, prev: null, main: null, attachY: null,
    secX: SX0, col: 0, maxX: SX0,
    elOf: new Map(), autoN: 0,
    follow: true, onManual: opts.onManual || null,
    ink: [], inkSvg
  };
  function inkPathEl(s) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('stroke', s.color || '#f43f5e');
    p.setAttribute('stroke-width', s.w || 3);
    p.setAttribute('d', 'M' + s.pts.map(q => q[0] + ' ' + q[1]).join(' L'));
    return p;
  }
  B.addInk = function (s) { B.ink.push(s); inkSvg.appendChild(inkPathEl(s)); };
  B.undoInk = function () {
    const s = B.ink.pop(); if (!s) return null;
    if (inkSvg.lastChild) inkSvg.removeChild(inkSvg.lastChild);
    return s;
  };
  const COLH = 2000;   // a column wraps after this height — no endless single line downwards

  function apply(smooth) {
    cnv.style.transition = smooth ? 'transform .6s cubic-bezier(.22,.61,.36,1)' : 'none';
    cnv.style.transform = 'translate(' + view.tx + 'px,' + view.ty + 'px) scale(' + view.z + ')';
    if (opts.zoomLabel) opts.zoomLabel(Math.round(view.z * 100) + '%');
  }
  B.apply = apply;

  B.centerOn = function (x, y, smooth) {
    view.tx = root.clientWidth / 2 - x * view.z;
    view.ty = root.clientHeight * 0.44 - y * view.z;
    apply(smooth !== false);
  };
  B.zoomAt = function (px, py, f) {
    const z2 = Math.min(2.2, Math.max(0.3, view.z * f));
    view.tx = px - (px - view.tx) * (z2 / view.z);
    view.ty = py - (py - view.ty) * (z2 / view.z);
    view.z = z2;
    apply(false);
  };
  B.fitAll = function () {
    if (!B.items.length) { view.z = 0.9; B.centerOn(SX0, SY0 + 160, false); return; }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const it of B.items) { x0 = Math.min(x0, it.x); y0 = Math.min(y0, it.y); x1 = Math.max(x1, it.x + it.w); y1 = Math.max(y1, it.y + it.h); }
    const pad = 90;
    const z = Math.min(1.1, Math.max(0.25, Math.min(root.clientWidth / (x1 - x0 + pad * 2), root.clientHeight / (y1 - y0 + pad * 2))));
    view.z = z;
    view.tx = root.clientWidth / 2 - (x0 + x1) / 2 * z;
    view.ty = root.clientHeight / 2 - (y0 + y1) / 2 * z;
    apply(true);
  };
  B.newSection = function () {
    B.sec++;
    B.secX = B.maxX + 760;   // fresh area to the right of everything drawn so far
    B.col = 0; B.y = SY0; B.flip = 1; B.prev = null; B.main = null; B.attachY = null; B.mark = 0;
  };
  /* re-measure an item after its element grew (task UI, verdicts, updates) so nothing overlaps */
  B.bump = function (item) {
    const gap = item.li ? 30 : 44;
    if (item.y + item.h + gap > B.y) B.y = item.y + item.h + gap;
    if (item.x + item.w > B.maxX) B.maxX = item.x + item.w;
  };

  function drawWire(a, b, color, animate, horizontal, dashed) {
    /* ALWAYS keep the lesson flow connected: column wraps and tall cards are normal
       flow and their wires must never be cut by a distance check (cutting them made
       cards look "torn off" and faded). The ONLY wire that is skipped is one that
       would jump between two different SECTIONS (board_clear areas) — and even then
       no card is ever dimmed because of it. */
    if (a.sec != null && b.sec != null && a.sec !== b.sec) return;
    let x1, y1, x2, y2, d;
    if (horizontal) {
      x1 = a.x + a.w; y1 = a.y + Math.min(a.h / 2, 60);
      x2 = b.x; y2 = b.y + Math.min(b.h / 2, 60);
      const mx = (x1 + x2) / 2;
      d = 'M' + x1 + ' ' + y1 + ' C ' + mx + ' ' + y1 + ', ' + mx + ' ' + y2 + ', ' + x2 + ' ' + y2;
    } else {
      x1 = a.x + a.w / 2; y1 = a.y + a.h;
      x2 = b.x + b.w / 2; y2 = b.y;
      const my = (y1 + y2) / 2;
      d = 'M' + x1 + ' ' + y1 + ' C ' + x1 + ' ' + my + ', ' + x2 + ' ' + my + ', ' + x2 + ' ' + y2;
    }
    /* one <g> per wire, tagged with its endpoints — so wires can be
       removed with a card AND redrawn live while a card is dragged */
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('data-a', a.n || ''); g.setAttribute('data-b', b.n || '');
    g.setAttribute('data-color', color); g.setAttribute('data-dash', dashed ? '1' : '');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke', color);
    g.appendChild(p);
    const c1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c1.setAttribute('cx', x1); c1.setAttribute('cy', y1); c1.setAttribute('r', 4); c1.setAttribute('fill', color);
    const c2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c2.setAttribute('cx', x2); c2.setAttribute('cy', y2); c2.setAttribute('r', 4); c2.setAttribute('fill', color);
    g.appendChild(c1); g.appendChild(c2);
    wires.appendChild(g);
    if (dashed) {
      /* dashed = side explanation line */
      p.setAttribute('stroke-dasharray', '8 8');
      if (animate) {
        p.style.opacity = '0';
        requestAnimationFrame(() => { p.style.transition = 'opacity .6s ease'; p.style.opacity = ''; });
      }
    } else if (animate) {
      try {
        const len = p.getTotalLength();
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
        requestAnimationFrame(() => { p.style.transition = 'stroke-dashoffset .7s ease'; p.style.strokeDashoffset = '0'; });
      } catch (e) {}
    }
  }

  /* create + position the card element (coords respected on history replay) */
  function placeEl(item, animate) {
    const ac = accentOf(item);
    const el = document.createElement('div');
    el.className = 'bitem k-' + (item.kind || 'text') + (animate ? ' glow' : '');
    if (!animate) el.style.animation = 'none';
    el.style.setProperty('--ac', ac);
    const list = cfg.layout === 'list' || cfg.layout === 'doc';
    if (item.x == null && cfg.layout === 'doc' && item.kind !== 'marker') item.doc = true;   // SIMPLE SHEET: plain writing, no cards
    const w = item.kind === 'title' ? 560 : (item.kind === 'marker' ? 540 : (item.kind === 'shape' ? 300 : (item.doc ? 660 : (list ? 500 : ((item.attach || item.attachTo) ? 340 : 400)))));
    el.style.width = w + 'px';
    if (item.x == null) {
      item.sec = B.sec;
      if (item.kind === 'marker') {
        /* the FORMULA SHELF — a horizontal row of hand-written formulas high above the cards */
        if (!B.mark) {
          const lbl = document.createElement('div');
          lbl.className = 'mark-label';
          lbl.style.left = (B.secX - 760) + 'px';
          lbl.style.top = (SY0 - 235) + 'px';
          lbl.textContent = 'Formulas:';
          cnv.appendChild(lbl);
        }
        item.x = B.secX - 420 + (B.mark || 0) * 590;
        item.y = SY0 - 250;
        B.mark = (B.mark || 0) + 1;
        item.w = w;
        el.style.left = item.x + 'px';
        el.style.top = item.y + 'px';
        el.style.transform = 'rotate(' + (-3.5 + Math.random() * 3) + 'deg)';
        cnv.appendChild(el);
        return el;
      }
      const tgt = item.attachTo ? B.items.find(i => i.n === Number(item.attachTo)) : null;
      if (tgt) {
        /* pinned beside a specific card (student asked about it) */
        item.sec = tgt.sec;
        item.x = tgt.x + tgt.w + 90;
        item.y = tgt.y + (tgt._att || 0);
      } else {
        /* wrap into a new column instead of one endless line downwards */
        if (!list && B.y > SY0 + COLH) { B.col++; B.y = SY0; B.flip = 1; }
        const colX = B.secX + B.col * 1200;   // wide enough that attached side cards never reach the next column
        if (list) {
          /* classic layout (the first version): one centered column, flat like a sheet of paper */
          item.li = true;
          item.x = colX - w / 2;
          item.y = B.y;
        } else if (item.attach && B.main) {
          /* side branch — stacked below any earlier side cards of the same main card */
          item.x = B.main.x + B.main.w + 90;
          item.y = B.main.y + (B.main._att || 0);
        } else if (item.kind === 'title' || item.kind === 'heading') {
          /* a new topic / formula / type stands on its OWN centered header row; its
             related cards then stack directly beneath it, so each concept is a clear group */
          item.x = colX - w / 2; item.y = B.y; B.flip = 1;
        }
        else { item.x = colX - w / 2 + (B.flip === 1 ? 140 : -140); B.flip = -B.flip; item.y = B.y; }
      }
    }
    if (item.li) el.classList.add('flat');   // paper-sheet look for the classic layout
    if (item.doc) el.classList.add('doc');   // simple-sheet look — plain writing, no card box, no number
    el.style.left = item.x + 'px';
    el.style.top = item.y + 'px';
    item.w = w;
    cnv.appendChild(el);
    return el;
  }
  function finishEl(item, el, animate) {
    item.h = el.offsetHeight || 60;
    /* PULL the card up CLOSE to the card it flows from: side-branches grow the
       column, leaving the next flow card stranded far below with a torn look.
       Move it right under its predecessor — the collision pass below then nudges
       it down only as much as actually needed. */
    if (animate && item.kind !== 'marker' && !item.li && !item.attach && !item.attachTo &&
        B.prev && B.prev.sec === item.sec && !B.prev.li) {
      const want = B.prev.y + (B.prev.h || 60) + 44;
      if (item.y > want + 30) { item.y = want; el.style.top = item.y + 'px'; }
    }
    /* stop cards landing ON TOP of each other: full box-vs-box check (ANY overlap,
       in any direction, with a small margin) against EVERY placed card — the card is
       dropped straight down until it sits fully clear. Cards can never stack. */
    if (item.kind !== 'marker') {
      let guard = 0, hit = true;
      while (hit && guard++ < 120) {
        hit = false;
        for (const o of B.items) {
          if (o === item || o.kind === 'marker' || o.x == null) continue;
          const oh = o.h || 60;
          if (item.x < o.x + o.w + 14 && o.x < item.x + item.w + 14 &&
              item.y < o.y + oh + 14 && item.y + item.h + 14 > o.y) {
            item.y = o.y + oh + 22;   // drop below the card it collided with
            hit = true;
          }
        }
      }
      el.style.top = item.y + 'px';
    }
    const gap = item.li ? 30 : 44;
    if (item.y + item.h + gap > B.y) B.y = item.y + item.h + gap;
    /* every card gets a visible number so the tutor can point at it —
       assigned BEFORE the wires are drawn, so each wire knows its endpoints */
    if (!item.n) item.n = ++B.autoN; else B.autoN = Math.max(B.autoN, item.n);
    const pinTgt = item.attachTo ? B.items.find(i => i.n === Number(item.attachTo)) : null;
    if (item.kind === 'marker') {
      /* pencil writing on the wall — no wires, the flow is untouched */
    } else if (pinTgt) {
      /* extra explanation pinned to a specific card — dashed wire, main flow untouched */
      drawWire(pinTgt, item, accentOf(item), animate, true, true);
      pinTgt._att = (pinTgt._att || 0) + item.h + 24;
    } else if (item.li) {
      /* classic list flow — no wires */
      B.prev = item; B.main = item;
    } else if (item.attach && B.main) {
      drawWire(B.main, item, accentOf(item), animate, true, true);
      B.main._att = (B.main._att || 0) + item.h + 26;
    } else {
      if (B.prev && B.prev.sec === item.sec && !B.prev.li) {
        /* auto-orient: when a new column starts, the wire runs sideways, not backwards */
        const horiz = item.y < B.prev.y + B.prev.h;
        drawWire(B.prev, item, accentOf(item), animate, horiz);
      }
      B.prev = item; B.main = item;
    }
    if (item.x + item.w > B.maxX) B.maxX = item.x + item.w;
    const bn = document.createElement('i');
    bn.className = 'bno'; bn.textContent = item.n;
    el.appendChild(bn);
    B.elOf.set(item, el);
    if (opts.live) el.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); showCardMenu(e, item, el); });
    makeDraggable(item, el);
    B.items.push(item);
    if (B.follow) B.centerOn(item.x + item.w / 2, item.y + item.h / 2, true);
  }

  /* redraw every wire touching this card (used live while dragging) */
  B.redrawWires = function (item) {
    const gs = wires.querySelectorAll('g[data-a="' + item.n + '"], g[data-b="' + item.n + '"]');
    gs.forEach(g => {
      const a = B.items.find(i => i.n === Number(g.getAttribute('data-a')));
      const b = B.items.find(i => i.n === Number(g.getAttribute('data-b')));
      const color = g.getAttribute('data-color') || '#8a8a92';
      const dashed = g.getAttribute('data-dash') === '1';
      g.remove();
      if (!a || !b) return;
      const horiz = b.y < a.y + a.h && a.y < b.y + b.h;   // vertical overlap → run the wire sideways
      drawWire(a, b, color, false, horiz, dashed);
    });
  };

  /* every card can be picked up and moved — its wires follow */
  function makeDraggable(item, el) {
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      if (penOn) return;                         // pen mode: the stroke passes through to the board
      if (e.target.closest('.task-ui, .bexp, .btools, button, textarea, input, a')) return;
      e.stopPropagation();                       // don't pan the board underneath
      const sx = e.clientX, sy = e.clientY, ox = item.x, oy = item.y;
      let started = false;
      const mv = ev => {
        const dx = (ev.clientX - sx) / view.z, dy = (ev.clientY - sy) / view.z;
        if (!started && Math.abs(dx) + Math.abs(dy) < 3) return;   // tiny wiggle = a click, not a drag
        if (!started && B.follow && B.onManual) { B.follow = false; B.onManual(); }   // stop auto-follow so the card stays where the user drops it
        started = true;
        item.x = Math.round(ox + dx); item.y = Math.round(oy + dy);
        el.style.left = item.x + 'px'; el.style.top = item.y + 'px';
        B.redrawWires(item);
      };
      const up2 = () => {
        window.removeEventListener('pointermove', mv);
        window.removeEventListener('pointerup', up2);
        window.removeEventListener('pointercancel', up2);
        if (started) B.bump(item);               // keep the flow below the card's new spot
      };
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up2);
      window.addEventListener('pointercancel', up2);
    });
  }

  /* instant add (history replay) */
  B.addItem = function (item, animate) {
    if (item.kind === 'divider') { B.newSection(); return null; }
    if (item.kind === 'ink') { B.addInk(item); return null; }   // replayed pen strokes
    /* a replayed marker (saved coords) still occupies a shelf slot — count it,
       so the next LIVE marker doesn't land on top of it */
    if (item.kind === 'marker' && item.x != null) B.mark = (B.mark || 0) + 1;
    const el = placeEl(item, animate);
    if (item.kind === 'shape') { paintShape(el, item); }
    else if (item.kind === 'marker') { paintMarker(el, item.content || ''); }   // handwriting for text, typeset for math
    else {
      el.innerHTML = mdLite(item.content || '');
      renderMath(el);
    }
    if (item.check) { renderVerdict(el, item); }   // history replay: show the graded answer
    finishEl(item, el, animate);
    return el;
  };

  /* live add — typewriter: the raw text is "hand-written" character by character,
     then snaps into the fully rendered card (markdown + KaTeX math). */
  B.typeItem = async function (item) {
    if (item.kind === 'divider') { B.newSection(); return; }
    const el = placeEl(item, true);
    if (B.follow) B.centerOn(item.x + item.w / 2, item.y + 70, true);
    if (item.kind === 'shape') { paintShape(el, item); finishEl(item, el, true); await sleep(60); return el; }
    const raw = item.kind === 'marker' ? stripTex(item.content || '') : String(item.content || '').replace(/^#{1,6}\s*/gm, '');
    el.classList.add('typing');
    const total = Math.min(1300, Math.max(280, raw.length * 13));   // fast: whole card in ~0.3-1.3s
    const tick = 24;
    const step = Math.max(1, Math.ceil(raw.length / (total / tick)));
    for (let i = 0; i < raw.length; i += step) {
      el.textContent = raw.slice(0, i + step);
      await sleep(tick);
    }
    el.classList.remove('typing');
    if (item.kind === 'marker') { paintMarker(el, item.content || ''); }   // handwriting for text, typeset for math
    else {
      el.innerHTML = mdLite(item.content || '');
      renderMath(el);
    }
    finishEl(item, el, true);
    await sleep(60);
    return el;
  };

  B.clearAll = function () {
    cnv.classList.remove('focused');   // never carry the dim/focus state into a fresh or resumed lesson
    cnv.querySelectorAll('.bitem, .mark-label').forEach(n => n.remove());   // markers AND their "Formulalar:" shelf labels
    while (wires.firstChild) wires.removeChild(wires.firstChild);
    while (inkSvg.firstChild) inkSvg.removeChild(inkSvg.firstChild);
    B.ink = [];
    B.items = []; B.sec = 0; B.y = SY0; B.flip = 1; B.prev = null; B.main = null; B.attachY = null;
    B.secX = SX0; B.col = 0; B.maxX = SX0; B.mark = 0;
    B.elOf = new Map(); B.autoN = 0;
    view.z = 0.9; B.centerOn(SX0, SY0 + 160, false);
  };
  /* extra connection between any two cards (board_arrow) — solid or dashed */
  B.wireBetween = function (a, b, color, dashed) {
    const overlapV = b.y < a.y + a.h && a.y < b.y + b.h;
    drawWire(a, b, color, true, overlapV, !!dashed);
  };

  /* ---- student pen: freehand strokes in world coordinates ---- */
  function beginInk(e) {
    const r = root.getBoundingClientRect();
    const W = ev => [Math.round((ev.clientX - r.left - view.tx) / view.z), Math.round((ev.clientY - r.top - view.ty) / view.z)];
    const s = { kind: 'ink', pts: [W(e)], color: '#f43f5e', w: 3, t: session && session.t0 ? Date.now() - session.t0 : 0 };
    const p = inkPathEl(s);
    p.classList.add('drawing');
    inkSvg.appendChild(p);
    const mv = ev => {
      const q = W(ev), lp = s.pts[s.pts.length - 1];
      if (Math.hypot(q[0] - lp[0], q[1] - lp[1]) < 2.5) return;
      s.pts.push(q);
      p.setAttribute('d', 'M' + s.pts.map(x => x[0] + ' ' + x[1]).join(' L'));
    };
    const up2 = () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up2);
      window.removeEventListener('pointercancel', up2);
      p.classList.remove('drawing');
      if (s.pts.length < 2) { p.remove(); return; }
      B.ink.push(s);
      if (opts.onInk) opts.onInk(s);
    };
    try { root.setPointerCapture(e.pointerId); } catch (err) {}
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up2);
    window.addEventListener('pointercancel', up2);
  }

  /* ---- pan / zoom ---- */
  let dragging = false, lx = 0, ly = 0, moved = 0;
  root.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    if (penOn && opts.live) { beginInk(e); return; }   // pen mode: draw instead of panning
    dragging = true; moved = 0; lx = e.clientX; ly = e.clientY;
    root.classList.add('drag');
    try { root.setPointerCapture(e.pointerId); } catch (err) {}
  });
  root.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 4 && B.follow && B.onManual) { B.follow = false; B.onManual(); }
    view.tx += dx; view.ty += dy;
    apply(false);
  });
  const up = () => { dragging = false; root.classList.remove('drag'); };
  root.addEventListener('pointerup', up);
  root.addEventListener('pointercancel', up);
  root.addEventListener('wheel', e => {
    e.preventDefault();
    const r = root.getBoundingClientRect();
    B.zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.12 : 0.89);
    if (B.follow && B.onManual) { B.follow = false; B.onManual(); }
  }, { passive: false });

  view.z = 0.9;
  B.centerOn(SX0, SY0 + 160, false);
  return B;
}

/* the graded-answer block shown inside a task card */
function renderVerdict(el, item) {
  const c = item.check;
  if (!c) return;
  const d = document.createElement('div');
  d.className = 'task-res ' + (c.verdict === 'correct' ? 'ok' : c.verdict === 'partial' ? 'mid' : 'bad');
  d.innerHTML = '<b>' + esc(c.answer) + '</b><span>' + esc(c.feedback) + '</span>';
  el.appendChild(d);
}

/* interactive answer box on a live task card — checked by Claude */
function attachTaskUI(el, item) {
  if (!el || item.check) return;
  const ui = document.createElement('div');
  ui.className = 'task-ui';
  ui.innerHTML = '<textarea rows="2" placeholder="Write your answer here…"></textarea><button class="cbtn primary">Check</button>';
  ['pointerdown', 'pointermove', 'pointerup', 'wheel'].forEach(ev => ui.addEventListener(ev, e => e.stopPropagation()));
  el.appendChild(ui);
  item.h = el.offsetHeight || item.h;
  if (board && board.bump) board.bump(item);   // the card grew — push the flow down so nothing overlaps
  const ta = ui.querySelector('textarea'), btn = ui.querySelector('button');
  btn.onclick = async () => {
    const ans = ta.value.trim();
    if (!ans) { ta.focus(); return; }
    btn.disabled = true; btn.textContent = 'Checking…'; ta.disabled = true;
    session.transcript.push({ role: 'user', text: '[board task answer] ' + ans, t: Date.now() - session.t0 });
    const res = await claudeCheck(item.content, ans);
    const v = (res && res.verdict) || 'partial';
    const fb = (res && res.feedback) || 'Could not check automatically — the tutor will review it.';
    item.check = { answer: ans, verdict: v, feedback: fb };
    if (v !== 'correct') saveReviewItem(item.content, ans, fb);   // → spaced-repetition list
    ui.remove();
    renderVerdict(el, item);
    item.h = el.offsetHeight || item.h;
    if (board && board.bump) board.bump(item);
    resetRevealBudget();   // answering a task IS the student's reply — the next cards may appear
    sendText('(System: the student answered the board task "' + String(item.content).slice(0, 140) + '" with: "' + ans.slice(0, 200) + '". Grader verdict: ' + v + '. Feedback: ' + fb.slice(0, 200) + '. React aloud briefly — praise or gently correct — then continue the lesson.)', true);
  };
}

/* the live board — cards are queued and typed out one after another.
   Cards from board_teach are DEFERRED: each one appears only when the tutor
   calls board_highlight on it — so the board moves at the speed of the voice. */
let board = null;
let writeQ = Promise.resolve();
let pendingReveal = [];
let pendingTimer = null;
let penOn = false;   // student pen mode (draw on the board instead of panning)

function afterCard(item, el) {
  if (!el) return;
  if (item.kind === 'task' && lessonOn) attachTaskUI(el, item);
  else addExplainBtn(el, item);
}
function enqueueCard(args, deferred) {
  const item = {
    n: ++cardSeq,
    kind: (args && args.kind) || 'text',
    content: (args && args.content) || '',
    color: (args && args.color) || undefined,
    attach: !!(args && args.attach),
    attachTo: (args && (args.attach_to || args.attachTo)) || undefined,
    shape: (args && args.shape) || undefined,
    labels: (args && args.labels) || undefined,
    say: (args && (args.say || args.note)) || undefined,   // hidden teacher script — never rendered, only fed back to the tutor on board_highlight
    t: Date.now() - session.t0
  };
  session.board.push(item);
  const hint = $('boardHint'); if (hint) hint.style.display = 'none';
  if (deferred) {
    pendingReveal.push(item);
  } else {
    writeQ = writeQ.then(async () => {
      const el = await board.typeItem(item);
      afterCard(item, el);
    }).catch(() => {});
  }
  return item;
}
function revealUpTo(n) {
  while (pendingReveal.length && pendingReveal[0].n <= n) {
    const it = pendingReveal.shift();
    writeQ = writeQ.then(async () => {
      const el = await board.typeItem(it);
      afterCard(it, el);
    }).catch(() => {});
  }
}
/* HARD PACING CAP: at most this many NEW cards may appear before the student
   responds again. Keeps the tutor from flooding the board — it must explain the
   1-2 shown cards and wait for the student before any more appear. */
const REVEAL_CAP = 2;
let revealBudget = REVEAL_CAP;
function resetRevealBudget() { revealBudget = REVEAL_CAP; }

/* reveal EXACTLY ONE queued card (the one the tutor is pointing at) — never a whole
   range, and never more than REVEAL_CAP before the student replies. Returns true if
   the card was actually revealed, false if it was held back by the cap. */
function revealCard(n) {
  const idx = pendingReveal.findIndex(p => p.n === Number(n));
  if (idx < 0) return false;          // already on the board (or unknown) → nothing to reveal
  if (revealBudget <= 0) return false; // cap reached — hold it hidden until the student responds
  revealBudget--;
  const it = pendingReveal.splice(idx, 1)[0];
  writeQ = writeQ.then(async () => {
    const el = await board.typeItem(it);
    afterCard(it, el);
  }).catch(() => {});
  return true;
}
function flushPending() { revealUpTo(Infinity); clearTimeout(pendingTimer); }
/* drop any queued-but-never-revealed cards WITHOUT dumping them on the board —
   used when a new teaching batch starts (incl. after a 9-min session rotation) so
   the hidden leftovers never suddenly spill out all at once. */
function dropPending() {
  /* also remove them from session.board — otherwise the never-shown cards get SAVED
     with the lesson and suddenly appear on the board when the lesson is resumed/viewed */
  for (const it of pendingReveal) {
    const i = session.board.indexOf(it);
    if (i >= 0) session.board.splice(i, 1);
  }
  pendingReveal = [];
  clearTimeout(pendingTimer);
}
function boardClear() {
  dropPending();   // discard un-revealed leftovers rather than dumping them all at once
  session.board.push({ kind: 'divider', content: '', t: Date.now() - session.t0 });
  writeQ = writeQ.then(() => {
    board.newSection();
    board.follow = true; updateFollowBtn();
    board.centerOn(board.secX, SY0 + 160, true);
  }).catch(() => {});
}

/* focus: the CURRENT GROUP (up to 4 cards) stays sharp until the lesson moves on;
   everything else dims. Double-click the board to clear the focus yourself. */
let litEls = [];
function focusCard(el) {
  if (!board) return;
  board.cnv.classList.add('focused');
  if (el && litEls.indexOf(el) < 0) {
    litEls.push(el);
    el.classList.add('lit');
    while (litEls.length > 2) litEls.shift().classList.remove('lit');
  }
}
function unfocusBoard() {
  if (!board) return;
  board.cnv.classList.remove('focused');
  board.cnv.querySelectorAll('.bitem.lit').forEach(x => x.classList.remove('lit'));
  litEls = [];
}

/* right-click a card → small menu: delete (eraser) / explain again */
let cardMenuEl = null;
function closeCardMenu() { if (cardMenuEl) { cardMenuEl.remove(); cardMenuEl = null; } }
function deleteCard(item, el) {
  try { el.remove(); } catch (e) {}
  board.elOf.delete(item);
  board.items = board.items.filter(i => i !== item);
  const bi = session.board.indexOf(item);
  if (bi >= 0) session.board.splice(bi, 1);
  try { board.wires.querySelectorAll('[data-a="' + item.n + '"],[data-b="' + item.n + '"]').forEach(w => w.remove()); } catch (e) {}
  litEls = litEls.filter(x => x !== el);
  toast('Card ' + item.n + ' erased');
}
function showCardMenu(e, item, el) {
  closeCardMenu();
  const m = document.createElement('div');
  m.className = 'cmenu';
  m.style.left = Math.min(e.clientX, window.innerWidth - 170) + 'px';
  m.style.top = Math.min(e.clientY, window.innerHeight - 90) + 'px';
  m.innerHTML = '<button class="danger" data-del>Erase this card</button>' +
    (item.kind !== 'marker' && item.kind !== 'task' ? '<button data-ex>Explain again</button>' : '');
  document.body.appendChild(m);
  cardMenuEl = m;
  m.addEventListener('pointerdown', ev => ev.stopPropagation());
  m.querySelector('[data-del]').onclick = () => { deleteCard(item, el); closeCardMenu(); };
  const ex = m.querySelector('[data-ex]');
  if (ex) ex.onclick = () => { closeCardMenu(); const b = el.querySelector('.btools .btl'); if (b) b.click(); };
}

/* CARD TOOLBAR — appears on hover on every card:
   explain again · read aloud · one more example · copy · save to Review (all SVG icons) */
function addExplainBtn(el, item) {
  if (!el || item.kind === 'task' || item.kind === 'marker' || el.querySelector('.btools')) return;
  const bar = document.createElement('div');
  bar.className = 'btools';
  ['pointerdown', 'pointerup', 'wheel'].forEach(ev => bar.addEventListener(ev, e => e.stopPropagation()));
  const mk = (svg, title, fn) => {
    const b = document.createElement('button');
    b.className = 'btl'; b.title = title;
    b.innerHTML = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + svg + '</svg>';
    b.onclick = e => { e.stopPropagation(); fn(); };
    bar.appendChild(b);
  };
  const I_HELP = '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>';
  const I_SOUND = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/>';
  const I_PLUS = '<path d="M12 5v14M5 12h14"/>';
  const I_COPY = '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>';
  const I_STAR = '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>';
  mk(I_HELP, 'Ask the teacher to explain this card again, more simply', () => {
    if (!connected) { toast('Not connected'); return; }
    highlightCard(item.n);
    sendText('(System: the student pressed "explain again" on card ' + item.n + ', which says: "' + String(item.content).slice(0, 180) + '". Re-explain THAT card aloud in simpler Uzbek with one tiny concrete example. If one more visual would help, add 1-2 short cards with board_write using attach_to=' + item.n + ' — they will connect to that card with a line.)', true);
    toast('Asking the teacher about card ' + item.n);
  });
  mk(I_SOUND, 'The teacher reads this card aloud', () => {
    if (connected) {
      highlightCard(item.n);
      sendText('(System: the student pressed "read aloud" on card ' + item.n + '. READ that card\'s full content aloud word for word right now — math spoken naturally, not as LaTeX — then continue the lesson.)', true);
      toast('The teacher will read card ' + item.n);
    } else {
      try { const u = new SpeechSynthesisUtterance(stripTex(String(item.content || ''))); u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {}
    }
  });
  mk(I_PLUS, 'Ask for one more example', () => {
    if (!connected) { toast('Not connected'); return; }
    highlightCard(item.n);
    sendText('(System: the student pressed "one more example" on card ' + item.n + ' ("' + String(item.content).slice(0, 140) + '"). Give ONE fresh concrete example of exactly this idea: add one short card with board_write(kind="example", attach_to=' + item.n + ') and walk through it aloud step by step.)', true);
    toast('Asking for one more example…');
  });
  mk(I_COPY, 'Copy the card text', async () => {
    try { await navigator.clipboard.writeText(stripTex(String(item.content || ''))); toast('Copied'); }
    catch (e) { toast('Copy failed'); }
  });
  mk(I_STAR, 'Save this card to Review', () => {
    saveReviewItem(item.content, '', 'Saved from the board for review');
    toast('Saved to Review');
  });
  el.appendChild(bar);
}
function updateFollowBtn() { $('zFollow').classList.toggle('on', !!(board && board.follow)); }

/* ---- card-level tools: highlight / update / arrow (queued after pending typing) ---- */
function cardByNum(n) { return board && board.items.find(i => i.n === Number(n)); }
function highlightCard(n) {
  const it = cardByNum(n); if (!it) return false;
  const el = board.elOf.get(it);
  if (el) { el.classList.remove('glow'); void el.offsetWidth; el.classList.add('glow'); }
  focusCard(el);   // this card sharp, everything else dims
  /* the camera ALWAYS takes the student to the card being explained — even if
     they panned away by hand, the lesson brings them back to the right card */
  board.follow = true; updateFollowBtn();
  board.centerOn(it.x + it.w / 2, it.y + it.h / 2, true);
  return true;
}
function updateCard(n, content) {
  const it = cardByNum(n); if (!it) return false;
  const el = board.elOf.get(it); if (!el) return false;
  it.content = String(content || '');
  if (it.kind === 'marker') { paintMarker(el, it.content); }
  else {
    el.innerHTML = mdLite(it.content);
    renderMath(el);
  }
  const bn = document.createElement('i');
  bn.className = 'bno'; bn.textContent = it.n; el.appendChild(bn);
  if (it.check) renderVerdict(el, it);
  else if (it.kind === 'task' && lessonOn) attachTaskUI(el, it);
  else addExplainBtn(el, it);
  it.h = el.offsetHeight || it.h;
  if (board && board.bump) board.bump(it);
  highlightCard(n);
  return true;
}
function arrowCards(f, t, color, style) {
  const a = cardByNum(f), b = cardByNum(t); if (!a || !b) return false;
  board.wireBetween(a, b, PALETTE[color] || accentOf(b), style === 'dashed');
  return true;
}

/* =====================================================================
   BOARD RENDERER — draws the board onto a real <canvas>. Used by
   (1) "export as image" and (2) the pen: the tutor receives a snapshot
   of the visible board WITH the student's handwriting on it.
   ===================================================================== */
function rrectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function wrapPlain(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = []; let cur = '';
  for (const w of words) {
    const t2 = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = t2;
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 16);
}
function drawCardPNG(ctx, it, dark) {
  const ac = accentOf(it);
  if (it.kind === 'marker') {
    ctx.font = '700 40px Caveat, cursive';
    ctx.fillStyle = ac; ctx.textAlign = 'center';
    ctx.fillText(stripTex(it.content || '').slice(0, 64), it.x + (it.w || 540) / 2, it.y + 46);
    ctx.textAlign = 'left';
    return;
  }
  if (it.kind === 'shape') return;   // rasterized separately from its live SVG
  const w = it.w || 400, h = it.h || 60;
  rrectPath(ctx, it.x, it.y, w, h, 14);
  ctx.fillStyle = dark ? '#17171b' : '#ffffff';
  ctx.fill();
  ctx.strokeStyle = ac; ctx.globalAlpha = .55; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.fillStyle = ac; ctx.fillRect(it.x, it.y + 12, 4, Math.max(10, h - 24));
  const title = it.kind === 'title' || it.kind === 'heading';
  ctx.fillStyle = dark ? '#e8e8ec' : '#1c1c22';
  ctx.font = title ? '700 22px Georgia, serif' : '15px Georgia, serif';
  const lines = wrapPlain(ctx, stripTex(it.content || ''), w - 40);
  const lh = title ? 28 : 22;
  for (let i = 0; i < lines.length; i++) {
    const y = it.y + (title ? 36 : 28) + i * lh;
    if (y > it.y + h - 6) break;
    ctx.fillText(lines[i], it.x + 20, y);
  }
  if (it.n) { ctx.font = '10px monospace'; ctx.fillStyle = dark ? '#9a9aa2' : '#8a8a92'; ctx.fillText('#' + it.n, it.x + 10, it.y - 5); }
}
function shapeImgFor(it) {
  return new Promise(res => {
    try {
      const el = board.elOf.get(it);
      const src = el && el.querySelector('svg.shp');
      if (!src) return res(null);
      const c = src.cloneNode(true);
      c.querySelectorAll('.hit, .dot, .anggrp').forEach(n => n.remove());
      c.querySelectorAll('.edge').forEach(n => {
        if (n.classList.contains('ann')) { n.setAttribute('stroke', n.style.getPropertyValue('--ann') || '#ffd54a'); n.setAttribute('stroke-width', '4.5'); }
        else n.remove();
      });
      c.querySelectorAll('text').forEach(n => { n.setAttribute('fill', isDark() ? '#e8e8ec' : '#1c1c22'); n.setAttribute('stroke', 'none'); n.setAttribute('font-family', 'Georgia, serif'); n.setAttribute('font-size', '14'); n.setAttribute('font-weight', '700'); });
      c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      c.setAttribute('width', '260'); c.setAttribute('height', '190');
      c.setAttribute('style', 'color:' + accentOf(it));
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => res(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
    } catch (e) { res(null); }
  });
}
async function renderBoardCanvas(x0, y0, x1, y1, maxW) {
  const pad = 46;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const w = Math.max(80, x1 - x0), h = Math.max(80, y1 - y0);
  const scale = Math.min(maxW / w, 1.6);
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * scale); cv.height = Math.round(h * scale);
  const ctx = cv.getContext('2d');
  const dark = isDark();
  ctx.fillStyle = dark ? '#101013' : '#ffffff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-x0, -y0);
  /* faint grid so it still looks like the board */
  ctx.strokeStyle = dark ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)';
  ctx.lineWidth = 1;
  for (let gx = Math.floor(x0 / 140) * 140; gx < x1; gx += 140) { ctx.beginPath(); ctx.moveTo(gx, y0); ctx.lineTo(gx, y1); ctx.stroke(); }
  for (let gy = Math.floor(y0 / 140) * 140; gy < y1; gy += 140) { ctx.beginPath(); ctx.moveTo(x0, gy); ctx.lineTo(x1, gy); ctx.stroke(); }
  /* wires (Path2D understands the SVG path data directly) */
  board.wires.querySelectorAll('g').forEach(g => {
    const p = g.querySelector('path'); if (!p) return;
    try {
      const path = new Path2D(p.getAttribute('d'));
      ctx.strokeStyle = p.getAttribute('stroke') || '#8a8a92';
      ctx.lineWidth = 2.5; ctx.globalAlpha = .8;
      if (p.getAttribute('stroke-dasharray')) ctx.setLineDash([8, 8]);
      ctx.stroke(path);
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    } catch (e) {}
  });
  for (const it of board.items) drawCardPNG(ctx, it, dark);
  for (const it of board.items) {
    if (it.kind !== 'shape') continue;
    const img = await shapeImgFor(it);
    if (img) ctx.drawImage(img, it.x, it.y, it.w || 300, (it.w || 300) * 190 / 260);
  }
  /* the student's pen strokes on top */
  for (const s of board.ink) {
    if (!s.pts || s.pts.length < 2) continue;
    ctx.strokeStyle = s.color || '#f43f5e';
    ctx.lineWidth = s.w || 3;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < s.pts.length; i++) i ? ctx.lineTo(s.pts[i][0], s.pts[i][1]) : ctx.moveTo(s.pts[i][0], s.pts[i][1]);
    ctx.stroke();
  }
  ctx.restore();
  return cv;
}
function boardBounds() {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const it of board.items) {
    x0 = Math.min(x0, it.x); y0 = Math.min(y0, it.y - 20);
    x1 = Math.max(x1, it.x + (it.w || 400)); y1 = Math.max(y1, it.y + (it.h || 60));
  }
  for (const s of board.ink) for (const p of s.pts) {
    x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]);
    x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]);
  }
  return x0 > x1 ? null : [x0, y0, x1, y1];
}
function flashBoard() {
  const f = document.createElement('div');
  f.className = 'shotflash';
  $('board').appendChild(f);
  setTimeout(() => f.remove(), 600);
}
async function exportBoardPNG() {
  const b = board && boardBounds();
  if (!b) { toast('The board is still empty'); return; }
  flashBoard();
  try {
    const cv = await renderBoardCanvas(b[0], b[1], b[2], b[3], 2800);
    cv.toBlob(blob => {
      if (!blob) { toast('Export error'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = ((session.topic || 'flamona-board').replace(/[^\wЀ-ӿ' -]+/g, '').trim().slice(0, 40) || 'board') + '.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      toast('Board downloaded as an image');
    }, 'image/png');
  } catch (e) { toast('Export error: ' + (e.message || e)); }
}

/* ---- pen → the tutor SEES what the student draws ----
   The snapshot is sent when the student FINISHES: either they turn the pen off,
   or they stop drawing for a while (long fallback). One stroke never triggers
   an instant AI reply mid-writing. */
let inkTimer = null, inkPending = false;
function onStudentInk(s) {
  if (lessonOn) session.board.push(s);   // saved + replayed like everything else
  const hint = $('boardHint'); if (hint) hint.style.display = 'none';
  inkPending = true;
  clearTimeout(inkTimer);
  inkTimer = setTimeout(sendInkToTutor, 8000);   // long fallback — let them write everything first
}
async function sendInkToTutor() {
  clearTimeout(inkTimer); inkTimer = null;
  if (!inkPending) return;
  inkPending = false;
  if (!connected || !live || !board || !board.ink.length) return;
  try {
    const v = board.view, r = $('board').getBoundingClientRect();
    const cv = await renderBoardCanvas((0 - v.tx) / v.z, (0 - v.ty) / v.z, (r.width - v.tx) / v.z, (r.height - v.ty) / v.z, 1024);
    const data = cv.toDataURL('image/jpeg', 0.7).split(',')[1];
    try { live.sendRealtimeInput({ video: { data, mimeType: 'image/jpeg' } }); }
    catch (e) { try { live.sendRealtimeInput({ media: { data, mimeType: 'image/jpeg' } }); } catch (e2) {} }
    /* no stopPlayback here — don't cut the tutor off mid-word because of a doodle */
    try { live.sendClientContent({ turns: [{ role: 'user', parts: [{ text: '(System: the student just DREW on the whiteboard with their red pen — the attached image is the current board snapshot including their handwriting. Read what they wrote/drew and react to it aloud.)' }] }], turnComplete: true }); } catch (e) {}
  } catch (e) {}
}

/* board_teach → the claude_board edge function writes the cards */
async function claudeCards(instruction) {
  try {
    /* Claude sees both the board AND the recent conversation, so the cards match what the tutor is saying */
    const boardTxt = session.board.slice(-8).map(b => b.content).filter(Boolean).join(' | ').slice(0, 550);
    const talk = session.transcript.slice(-6).map(m => (m.role === 'ai' ? 'Tutor' : 'Student') + ': ' + m.text).join('\n').slice(-350);
    const recent = (lessonPlan ? 'LESSON PLAN (the lesson must follow this order):\n' + lessonPlan + '\n' : '') + (boardTxt ? 'Board: ' + boardTxt : '') + (talk ? '\nConversation:\n' + talk : '');
    const r = await VW.sb.functions.invoke('claude_board', { body: { topic: session.topic, subject: session.subject, instruction: instruction, context: recent, model: curClaudeId() } });
    if (r.error || !r.data || !Array.isArray(r.data.cards) || !r.data.cards.length) {
      console.warn('[claude_board]', r.error || r.data);
      return null;
    }
    return r.data.cards;
  } catch (e) { console.warn('[claude_board]', e); return null; }
}
/* the two board-head selectors (how many cards / how much detail) are turned into a
   hard instruction the writing assistant must obey for every board_teach batch. */
function teachPref() {
  const count = cfg.cards === 'few'
    ? 'Make FEW cards this batch — about 3-4 larger cards, only the essential steps.'
    : 'Make MANY cards this batch — about 7-10 small cards, breaking every idea into its own tiny step.';
  const dens = cfg.density === 'rich'
    ? 'Make each card GENUINELY INFORMATION-RICH and thorough: 4-6 lines that state the rule, explain WHY it works, give a fully worked step-by-step example, AND warn about the most common mistake or trap. Do not be terse — pack in real teaching detail on every single card.'
    : cfg.density === 'brief'
      ? 'Keep each card VERY BRIEF: one short line, just the key point, no extra words.'
      : 'Put a MEDIUM amount on each card: 1-2 lines.';
  return '[LESSON STYLE — obey exactly: ' + count + ' ' + dens + ' STRUCTURE: begin the batch with ONE clear heading card (kind:"heading" or "title") that names the new topic / formula / type on its own, then put all the cards that explain it directly AFTER it so they read as that heading\'s sub-points. When you move on to a different formula/type, start a NEW heading card again. Add a geometry figure card (kind:"shape") whenever the idea is visual.' + (lessonPlan ? ' FOLLOW THE LESSON PLAN: keep strictly to the prepared plan\'s order — this batch must cover only the current plan step.' : '') + '] ';
}
/* if the student changes the top selectors DURING a lesson, tell the live tutor so it
   obeys the new style right away (the writing assistant already reads it live). */
function announceStyle() {
  if (!lessonOn || !connected) return;
  const c = cfg.cards === 'few' ? 'use FEWER, larger cards (about 3-4 per board_teach)' : 'use MANY small cards (about 7-10 per board_teach)';
  const d = cfg.density === 'rich' ? 'with LOTS of detail on each card (4-6 lines: rule, why, a worked example, and the common trap)' : (cfg.density === 'brief' ? 'keeping each card VERY BRIEF (one line)' : 'with a MEDIUM amount on each card');
  sendText('(System: the student just changed the lesson style. From now on ' + c + ', ' + d + '. Apply this to your NEXT board_teach and onward.)', true);
}
async function claudeCheck(question, answer) {
  try {
    const r = await VW.sb.functions.invoke('claude_board', { body: { mode: 'check', topic: session.topic, question: question, answer: answer, model: curClaudeId() } });
    if (r.error || !r.data || !r.data.verdict) return null;
    return r.data;
  } catch (e) { return null; }
}

/* =====================================================================
   PREP PHASE — when a NEW lesson starts, the teacher "prepares the
   material" for 2 minutes: the microphone is auto-muted and the student
   waits. Meanwhile the ordered LESSON PLAN is generated (the tutor must
   follow it step by step). When the countdown ends, a default intro
   audio plays — it is generated ONCE with TTS and uploaded to Supabase
   storage, so it is never re-generated — and the Ready button appears.
   Pressing Ready posts the message to the chat and the lesson starts
   automatically.
   ===================================================================== */
const PREP_MS = 2 * 60 * 1000;
const INTRO_PATH = 'assets/classroom_intro_v1.wav';
const INTRO_TEXT = "Darsni boshlaymizmi? Iltimos, tinch va xotirjam joyda bo'ling. Dars davomida diqqatingizni doskaga qarating va darsdan faqat zarurat bo'lgandagina chiqing. Tayyor bo'lsangiz, Ready tugmasini bosing.";
let introBufCache = null;

function pcmToWav(pcm, rate) {
  const h = new ArrayBuffer(44), v = new DataView(h);
  const put = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  put(0, 'RIFF'); v.setUint32(4, 36 + pcm.length, true); put(8, 'WAVE'); put(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  put(36, 'data'); v.setUint32(40, pcm.length, true);
  return new Blob([h, pcm], { type: 'audio/wav' });
}
/* one-off TTS: a short throw-away live session says the intro text, the PCM is captured */
async function genIntroPCM() {
  try {
    const r = await VW.sb.functions.invoke('gemini_token', { body: { mode: 'classroom' } });
    const token = r && r.data && (r.data.token || r.data.name);
    if (!token) return null;
    const mod = await loadGenAI();
    const ai = new mod.GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: 'v1alpha' } });
    return await new Promise(resolve => {
      const chunks = [];
      let s = null, done = false;
      const finish = () => {
        if (done) return; done = true;
        try { s && s.close && s.close(); } catch (e) {}
        if (!chunks.length) return resolve(null);
        let len = 0; for (const c of chunks) len += c.length;
        const all = new Uint8Array(len); let off = 0;
        for (const c of chunks) { all.set(c, off); off += c.length; }
        resolve(all);
      };
      const to = setTimeout(finish, 30000);
      ai.live.connect({
        model: cfg.model,
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: gemVoice } } },
          systemInstruction: { parts: [{ text: 'You are a TTS engine. Say EXACTLY the text the user sends, warmly and naturally, in Uzbek. Nothing more, nothing less. Do not add any comment.' }] }
        },
        callbacks: {
          onmessage: m => {
            const sc = m && m.serverContent; if (!sc) return;
            if (sc.modelTurn && sc.modelTurn.parts) for (const p of sc.modelTurn.parts) { if (p.inlineData && p.inlineData.data) chunks.push(bytesFromB64(p.inlineData.data)); }
            if (sc.turnComplete) { clearTimeout(to); finish(); }
          },
          onerror: () => { clearTimeout(to); finish(); },
          onclose: () => { clearTimeout(to); finish(); }
        }
      }).then(sess => {
        s = sess;
        try { s.sendClientContent({ turns: [{ role: 'user', parts: [{ text: INTRO_TEXT }] }], turnComplete: true }); } catch (e) { clearTimeout(to); finish(); }
      }).catch(() => { clearTimeout(to); finish(); });
    });
  } catch (e) { return null; }
}
/* memory cache → Supabase storage → generate once + upload */
async function getIntroAudio() {
  if (introBufCache) return introBufCache;
  try {
    const dl = await VW.sb.storage.from('classroom').download(INTRO_PATH);
    if (dl && dl.data) { introBufCache = await dl.data.arrayBuffer(); return introBufCache; }
  } catch (e) {}
  const pcm = await genIntroPCM();
  if (!pcm) return null;
  const wav = pcmToWav(pcm, 24000);
  try { await VW.sb.storage.from('classroom').upload(INTRO_PATH, wav, { contentType: 'audio/wav', upsert: true }); } catch (e) {}
  introBufCache = await wav.arrayBuffer();
  return introBufCache;
}
async function playIntroBuffer(buf) {
  try {
    ensurePlay();
    if (playCtx.state === 'suspended') { try { await playCtx.resume(); } catch (e) {} }
    const ab = await playCtx.decodeAudioData(buf.slice(0));
    const src = playCtx.createBufferSource();
    src.buffer = ab; src.connect(playGain); src.start();
  } catch (e) { speakIntroFallback(); }
}
function speakIntroFallback() {
  try { const u = new SpeechSynthesisUtterance(INTRO_TEXT); u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {}
}
async function makeLessonPlan() {
  lessonPlan = '';
  try {
    const cards = await claudeCards('LESSON PLAN ONLY: produce 5-8 SHORT heading cards that form the ordered plan of this lesson — one step name per card, in exact teaching order (introduction → core concepts → examples → practice → summary). No explanations, just the step names.');
    if (cards && cards.length) {
      lessonPlan = cards.map((c, i) => (i + 1) + '. ' + stripTex(String(c.content || '')).replace(/\s+/g, ' ').slice(0, 90)).join('\n');
    }
  } catch (e) {}
}
/* the FIRST teaching batch is also written during the prep phase, so the tutor
   receives ready-made cards at kickoff and can start revealing them instantly */
async function makeFirstBatch() {
  preparedCards = null;
  try {
    const cards = await claudeCards(teachPref() + 'FIRST TEACHING BATCH: write the cards for the FIRST step of the lesson plan' + (lessonPlan ? ' ("' + lessonPlan.split('\n')[0] + '")' : '') + '. Begin with a title card that names the topic, then the cards that teach that first step.');
    if (cards && cards.length) preparedCards = cards;
  } catch (e) {}
}
/* the overlay itself — resolves true when Ready is pressed, false on cancel */
function prepPhase() {
  return new Promise(resolve => {
    const ov = $('prepBack'); if (!ov) return resolve(true);
    const cnt = $('prepCount'), rb = $('btnReady'), sub = $('prepSub'), big = $('prepBig'), spin = $('prepSpin');
    ov.hidden = false;
    rb.hidden = true;
    if (spin) spin.style.display = '';
    big.textContent = 'Your teacher is preparing the material…';
    sub.textContent = 'Your microphone is muted while you wait. Please find a quiet place.';
    const planP = makeLessonPlan().then(makeFirstBatch);   // plan first, then the first batch of cards
    const introP = getIntroAudio().catch(() => null);
    const t0 = Date.now();
    let finished = false;
    const iv = setInterval(async () => {
      const left = Math.max(0, PREP_MS - (Date.now() - t0));
      cnt.textContent = fmtT(left / 1000);
      if (!left && !finished) {
        finished = true;
        clearInterval(iv);
        await planP;
        const buf = await introP;
        if (buf) playIntroBuffer(buf); else speakIntroFallback();
        if (spin) spin.style.display = 'none';
        big.textContent = 'The lesson is ready!';
        sub.textContent = 'Please stay in a quiet place and only leave the lesson if you really have to. Press Ready to begin.';
        rb.hidden = false;
      }
    }, 250);
    rb.onclick = () => { ov.hidden = true; resolve(true); };
    const cx = $('prepCancel');
    if (cx) cx.onclick = () => { clearInterval(iv); ov.hidden = true; resolve(false); };
  });
}

/* The tutor should invoke board_* as silent function calls, but the live model
   occasionally SPEAKS the tool syntax instead (e.g. "board_highlight{card:6}",
   "Kind task, Green answer color.}"). cleanSpeech scrubs that leakage out of the
   chat transcript so the student only ever sees natural teaching words. */
function cleanSpeech(s) {
  let t = String(s || '');
  t = t.replace(/[a-z]{0,10}board_(?:teach|highlight|write|update|arrow|marker|shape|annotate|clear)\s*[\(\{][^)}]*[\)\}]?/gi, ' ');
  t = t.replace(/[a-z]{0,10}board_(?:teach|highlight|write|update|arrow|marker|shape|annotate|clear)\b/gi, ' ');
  t = t.replace(/\{?\s*(?:card|from|to|attach_to)\s*[:=]\s*\d+\s*\}?/gi, ' ');
  t = t.replace(/\b(?:kind|color|style|attach_to|instruction)\s*[:=]\s*["']?[\w-]+["']?/gi, ' ');
  /* board_shape argument leakage: "shape:right_triangle", "labels:A,C,B,…", "caption:…", "side=1" */
  t = t.replace(/\blabels\s*[:=]\s*[^.;!?]*/gi, ' ');
  t = t.replace(/\bcaption\s*[:=]\s*[^,.;!?]*/gi, ' ');
  t = t.replace(/\bshape\s*[:=]\s*[\w-]+/gi, ' ');
  t = t.replace(/\b(?:side|part|index)\s*[:=]\s*[\w-]+/gi, ' ');
  t = t.replace(/\b(?:right_triangle|line_segment|parallel_lines)\b/gi, ' ');
  t = t.replace(/\b(?:Kind|Green|Blue|Orange|Red|Purple|Teal|Yellow|Pink)\s+(?:task|answer|formula|step|trap|note|tip)?\s*color\b/gi, ' ');
  t = t.replace(/\bkind\s+task\b/gi, ' ');
  t = t.replace(/[{}]/g, ' ');
  t = t.replace(/[,;]{2,}/g, ',');           // leftover ",," after scrubbing leaked args
  t = t.replace(/(^|\s)[,;]\s*/g, '$1');     // stray comma at a sentence start
  t = t.replace(/[ \t]{2,}/g, ' ').replace(/\s+([.,!?])/g, '$1').trim();
  return t;
}
/* Safety net: if the tutor SPOKE a highlight instead of calling it, still reveal
   that card on the board so the lesson visuals never fall out of sync. */
function recoverHighlights(s) {
  const re = /board_highlight\b[^\d]{0,14}(\d{1,3})/gi;
  const seen = new Set();
  let m;
  while ((m = re.exec(String(s || '')))) {
    const n = Number(m[1]);
    if (!n || seen.has(n)) continue;
    seen.add(n);
    if (cardByNum(n) || pendingReveal.some(p => p.n === n)) {
      try { revealCard(n); writeQ = writeQ.then(() => { highlightCard(n); }).catch(() => {}); } catch (e) {}
    }
  }
}
/* Safety net for FIGURES: sometimes the tutor SPEAKS the board_shape arguments
   ("shape:right_triangle, labels:A,B,C, caption:…") instead of calling the tool —
   then it teaches pointing at a figure that was never drawn. Detect that leakage
   in the spoken text and actually DRAW the figure, so the student always sees it. */
function recoverShapes(s) {
  const txt = String(s || '');
  const m = /(?:shape\s*[:=]\s*)?\b(right_triangle|line_segment|parallel_lines|triangle|square|rectangle|circle|axes|angle|polygon)\b/i.exec(
    /shape\s*[:=]/i.test(txt) || /\b(?:right_triangle|line_segment|parallel_lines)\b/i.test(txt) ? txt : ''
  );
  if (!m) return;
  const shape = m[1].toLowerCase();
  /* don't duplicate: skip if one of the recent cards is already this figure */
  if (board && board.items.slice(-6).some(i => i.kind === 'shape' && String(i.shape).toLowerCase() === shape)) return;
  const lm = /labels\s*[:=]\s*([A-Za-z0-9√π',\s]{1,40}?)(?=\s*(?:caption|shape|side|[.;!?]|$))/i.exec(txt);
  const cm = /caption\s*[:=]\s*([^,.;!?]{1,80})/i.exec(txt);
  const labels = lm ? lm[1].split(',').map(x => x.trim()).filter(Boolean).slice(0, 5).join(',') : '';
  try {
    const it = enqueueCard({ kind: 'shape', shape, labels, content: cm ? cm[1].trim() : '', color: 'teal' });
    writeQ = writeQ.then(() => { highlightCard(it.n); }).catch(() => {});
    if (connected && live) sendText('(System: you SPOKE the figure syntax aloud instead of calling board_shape — the system has now drawn it for you as card ' + it.n + '. Do not repeat the syntax; from now on always CALL board_shape silently. Continue teaching pointing at card ' + it.n + '.)', true);
  } catch (e) {}
}

/* ---------------- CHAT LOG ---------------- */
function chatMsg(role, text, liveFlag) {
  const log = $('chatlog');
  const el = document.createElement('div');
  el.className = 'cmsg ' + role + (liveFlag ? ' live' : '');
  if (!liveFlag && role !== 'sys' && text) { el.innerHTML = mdLite(text); renderMath(el); }   // render $math$ in chat bubbles
  else el.textContent = text;
  log.appendChild(el); log.scrollTop = log.scrollHeight;
  return el;
}
function sysMsg(t) { chatMsg('sys', t); }
function finalizeUser() {
  if (liveUserText.trim()) {
    session.transcript.push({ role: 'user', text: liveUserText.trim(), t: Date.now() - session.t0 });
    if (liveUserEl) liveUserEl.classList.remove('live');
  } else if (liveUserEl) liveUserEl.remove();
  liveUserEl = null; liveUserText = '';
}
function finalizeAi() {
  recoverHighlights(liveAiText);            // spoken highlights still reveal their card
  try { recoverShapes(liveAiText); } catch (e) {}   // spoken figure syntax still draws the figure
  const clean = cleanSpeech(liveAiText);
  if (clean.trim()) {
    session.transcript.push({ role: 'ai', text: clean.trim(), t: Date.now() - session.t0 });
    if (liveAiEl) { liveAiEl.innerHTML = mdLite(clean); renderMath(liveAiEl); liveAiEl.classList.remove('live'); }
  } else if (liveAiEl) liveAiEl.remove();
  liveAiEl = null; liveAiText = '';
}

/* ---------------- AUDIO OUT (24 kHz PCM) ---------------- */
function ensurePlay() {
  if (playCtx) return;
  playCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
  playGain = playCtx.createGain();
  playGain.connect(playCtx.destination);
  mixDest = playCtx.createMediaStreamDestination();
  playGain.connect(mixDest);
}
function playAudio(b64) {
  hideWaitTeacher();   // the tutor is speaking — unlock the board and begin
  clearReplyWatch();   // voice arrived — the typed-message watchdog can stand down
  ensurePlay();
  if (playCtx.state === 'suspended') {
    try { playCtx.resume().then(() => $('soundUnlock').classList.remove('show')).catch(() => {}); } catch (e) {}
    if (playCtx.state === 'suspended') $('soundUnlock').classList.add('show');
  }
  const i16 = new Int16Array(bytesFromB64(b64).buffer);
  const f = new Float32Array(i16.length);
  for (let i = 0; i < i16.length; i++) f[i] = i16[i] / 32768;
  const buf = playCtx.createBuffer(1, f.length, 24000);
  buf.getChannelData(0).set(f);
  const src = playCtx.createBufferSource();
  src.buffer = buf; src.connect(playGain);
  const t = Math.max(playCtx.currentTime + 0.03, nextPlay);
  src.start(t); nextPlay = t + buf.duration;
  playingSrcs.push(src);
  src.onended = () => { playingSrcs = playingSrcs.filter(x => x !== src); if (!playingSrcs.length) eqIdle(true); };
  eqIdle(false);
}
function stopPlayback() { playingSrcs.forEach(s => { try { s.stop(); } catch (e) {} }); playingSrcs = []; nextPlay = 0; eqIdle(true); }

/* ---------------- MIC IN (16 kHz PCM) ---------------- */
async function startMic() {
  micStream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  micCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
  const src = micCtx.createMediaStreamSource(micStream);
  micNode = micCtx.createScriptProcessor(4096, 1, 1);
  micNode.onaudioprocess = e => {
    if (!connected || micMuted || !live) return;
    const f = e.inputBuffer.getChannelData(0);
    const i16 = new Int16Array(f.length);
    for (let i = 0; i < f.length; i++) { const s = Math.max(-1, Math.min(1, f[i])); i16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF; }
    try { live.sendRealtimeInput({ audio: { data: b64FromBytes(new Uint8Array(i16.buffer)), mimeType: 'audio/pcm;rate=16000' } }); } catch (e2) {}
  };
  src.connect(micNode); micNode.connect(micCtx.destination);
  try { if (micCtx.state === 'suspended') await micCtx.resume(); } catch (e) {}
}
function stopMic() {
  try { micNode && micNode.disconnect(); } catch (e) {}
  try { micCtx && micCtx.close(); } catch (e) {}
  try { micStream && micStream.getTracks().forEach(t => t.stop()); } catch (e) {}
  micNode = micCtx = micStream = null;
}

/* ---------------- SCREEN + CAMERA → frames to Gemini ---------------- */
async function toggleScreen() {
  if (screenStream) { stopScreen(); return; }
  screenStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: false });
  $('vScreen').srcObject = screenStream;
  $('pvScreen').classList.add('show');
  screenStream.getVideoTracks()[0].addEventListener('ended', stopScreen);
  updateToggleBtns();
  if (connected && live) { try { live.sendClientContent({ turns: [{ role: 'user', parts: [{ text: '(System: the student just shared their screen — you can now see it live. Acknowledge briefly and use it while teaching.)' }] }], turnComplete: true }); } catch (e) {} }
}
function stopScreen() {
  try { screenStream && screenStream.getTracks().forEach(t => t.stop()); } catch (e) {}
  screenStream = null; $('vScreen').srcObject = null; $('pvScreen').classList.remove('show'); updateToggleBtns();
}
async function toggleCam() {
  if (camStream) { stopCam(); return; }
  camStream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
  $('vCam').srcObject = camStream;
  $('pvCam').classList.add('show');
  updateToggleBtns();
}
function stopCam() {
  try { camStream && camStream.getTracks().forEach(t => t.stop()); } catch (e) {}
  camStream = null; $('vCam').srcObject = null; $('pvCam').classList.remove('show'); updateToggleBtns();
}
function sendFrame(videoEl, maxW) {
  if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth || !live) return;
  if (!frameCanvas) frameCanvas = document.createElement('canvas');
  const w = Math.min(maxW, videoEl.videoWidth);
  const h = Math.round(w * videoEl.videoHeight / videoEl.videoWidth);
  frameCanvas.width = w; frameCanvas.height = h;
  frameCanvas.getContext('2d').drawImage(videoEl, 0, 0, w, h);
  const data = frameCanvas.toDataURL('image/jpeg', 0.65).split(',')[1];
  try { live.sendRealtimeInput({ video: { data, mimeType: 'image/jpeg' } }); }
  catch (e) { try { live.sendRealtimeInput({ media: { data, mimeType: 'image/jpeg' } }); } catch (e2) {} }
}
function startFrames() {
  stopFrames();
  frameTimer = setInterval(() => {
    if (!connected) return;
    frameTick++;
    if (screenStream) sendFrame($('vScreen'), 1024);
    if (camStream && (!screenStream || frameTick % 3 === 0)) sendFrame($('vCam'), 512);
  }, 1000);
}
function stopFrames() { clearInterval(frameTimer); frameTimer = null; }

/* ---------------- lesson attachments (photo / PDF the tutor teaches from) ---------------- */
let uploadedMedia = [];   // [{ mimeType, data(base64 jpeg), thumb(dataURL), pdf(bool) }]
let pdfJsLoading = null;
function ensurePdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfJsLoading) return pdfJsLoading;
  pdfJsLoading = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    s.onload = () => { try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; } catch (e) {} res(window.pdfjsLib); };
    s.onerror = () => rej(new Error('Could not load the PDF reader'));
    document.head.appendChild(s);
  });
  return pdfJsLoading;
}
function scaleCanvas(srcW, srcH, maxW) {
  const w = Math.min(maxW, srcW) || maxW, h = Math.round(w * srcH / srcW) || w;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return c;
}
async function addImageFile(file) {
  if (uploadedMedia.length >= 8) { toast('Up to 8 attachments'); return; }
  const url = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); });
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const c = scaleCanvas(img.naturalWidth, img.naturalHeight, 1024);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const dataUrl = c.toDataURL('image/jpeg', 0.72);
  uploadedMedia.push({ mimeType: 'image/jpeg', data: dataUrl.split(',')[1], thumb: dataUrl, pdf: false });
}
async function addPdfFile(file) {
  const lib = await ensurePdfJs();
  const buf = await file.arrayBuffer();
  const pdf = await lib.getDocument({ data: buf }).promise;
  const pages = Math.min(pdf.numPages, 6);
  for (let p = 1; p <= pages; p++) {
    if (uploadedMedia.length >= 8) break;
    const page = await pdf.getPage(p);
    const base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: Math.min(1400 / base.width, 2) });
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    const c2 = scaleCanvas(c.width, c.height, 1024);
    c2.getContext('2d').drawImage(c, 0, 0, c2.width, c2.height);
    const dataUrl = c2.toDataURL('image/jpeg', 0.72);
    uploadedMedia.push({ mimeType: 'image/jpeg', data: dataUrl.split(',')[1], thumb: dataUrl, pdf: true });
  }
}
async function handleAttachFiles(files) {
  const list = Array.from(files || []);
  for (const f of list) {
    try {
      if (/^image\//.test(f.type)) await addImageFile(f);
      else if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) { renderAttachStrip(true); await addPdfFile(f); }
      else toast('Only images and PDFs are supported');
    } catch (e) { console.warn('[attach]', e); toast('Could not read ' + (f.name || 'that file')); }
    renderAttachStrip();
  }
}
function renderAttachStrip(loading) {
  const strip = $('attachStrip'); if (!strip) return;
  strip.innerHTML = uploadedMedia.map((m, i) =>
    '<div class="attach-thumb"><img src="' + m.thumb + '" alt=""/>' + (m.pdf ? '<span class="pdf-badge">PDF</span>' : '') + '<button class="rm" data-i="' + i + '" title="Remove">×</button></div>'
  ).join('') + (loading ? '<div class="attach-thumb loading">…</div>' : '');
  strip.querySelectorAll('.rm').forEach(b => { b.onclick = () => { uploadedMedia.splice(Number(b.dataset.i), 1); renderAttachStrip(); }; });
}

/* ---------------- GEMINI LIVE (ephemeral token) ---------------- */
async function connect(resumeText) {
  let tok = null;
  try {
    const r = await VW.sb.functions.invoke('gemini_token', { body: { mode: 'classroom' } });
    if (!r.error) tok = r.data;
  } catch (e) {}
  const token = tok && (tok.token || tok.name);
  if (!token) {
    const err = tok && tok.error;
    throw new Error(err === 'owner_only' ? 'This page is owner-only.' : 'Could not get a session token — make sure you are signed in, then try again.');
  }
  const mod = await loadGenAI();
  const GoogleGenAI = mod.GoogleGenAI, Modality = mod.Modality;
  const StartSens = mod.StartSensitivity || {}, EndSens = mod.EndSensitivity || {};
  gAI = new GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: 'v1alpha' } });
  return new Promise((resolve, reject) => {
    let settled = false;
    const gen = ++genCtr;               // stale sockets (pre-rotation) are ignored on close
    clearTimeout(connectTimer);
    connectTimer = setTimeout(() => {
      if (settled) return;
      settled = true;
      try { live && live.close && live.close(); } catch (e) {}
      reject(new Error('Could not reach the voice server in time — check your internet (or VPN) and try again.'));
    }, 18000);
    gAI.live.connect({
      model: cfg.model,
      config: {
        responseModalities: [Modality && Modality.AUDIO ? Modality.AUDIO : 'AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: gemVoice } } },
        systemInstruction: { parts: [{ text: systemPrompt(session.topic, resumeText, session.subject) }] },
        tools: [{ functionDeclarations: TOOL_DECLS }],
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        realtimeInputConfig: {
          automaticActivityDetection: {
            startOfSpeechSensitivity: StartSens.START_SENSITIVITY_HIGH || 'START_SENSITIVITY_HIGH',
            endOfSpeechSensitivity: EndSens.END_SENSITIVITY_LOW || 'END_SENSITIVITY_LOW',
            prefixPaddingMs: 300,
            silenceDurationMs: 700
          }
        }
      },
      callbacks: {
        /* IMPORTANT: the promise resolves in .then() below, AFTER `live` is assigned.
           Resolving here (onopen) raced ahead of that assignment — right after a
           9-minute rotation the kickoff message and tool responses could be sent
           while `live` was still null and silently vanish; the tutor then NARRATED
           cards it never actually created. */
        onopen: () => { setStatus('on', 'live'); },
        onmessage: m => { if (gen !== genCtr) return; handleServerMsg(m); },   // stale (pre-rotation) sockets are ignored
        onerror: e => {
          console.error('[classroom]', e);
          if (!settled) { settled = true; clearTimeout(connectTimer); reject(new Error(String(e && (e.message || e)).slice(0, 200))); }
          else sysMsg('Connection error: ' + String(e && (e.message || e)).slice(0, 160));
        },
        onclose: e => {
          if (gen !== genCtr) return;   // an old, already-replaced connection closed — ignore
          setStatus(lessonOn ? 'err' : 'off', 'offline');
          connected = false;
          if (!settled) { settled = true; clearTimeout(connectTimer); reject(new Error('Connection refused (' + (e && e.code) + ') ' + ((e && e.reason) || '— try another model in Settings'))); }
          else if (lessonOn) { sysMsg('Connection dropped (' + (e && e.code) + '). Saving the lesson…'); endLesson(true); }
        }
      }
    }).then(s => {
      live = s;   // assign FIRST, then resolve — everything after `await connect()` has a real socket
      if (!settled) { settled = true; clearTimeout(connectTimer); resolve(); }
    }).catch(err => {
      if (!settled) { settled = true; clearTimeout(connectTimer); reject(err); }
    });
  });
}

async function handleTools(tc) {
  const responses = [];
  for (const fc of tc.functionCalls) {
    let result = { result: 'ok' };
    try {
      if (fc.name === 'board_teach') {
        dropPending();    // discard unrevealed leftovers instead of dumping them all on the board
        unfocusBoard();   // the old group's focus window closes — a new group begins
        resetRevealBudget();   // a fresh batch may show up to 2 cards again
        const cards = await claudeCards(teachPref() + ((fc.args && fc.args.instruction) || ''));
        if (cards) {
          const items = cards.map(c => enqueueCard(c, true));
          result = {
            result: 'The cards are QUEUED with these numbers — each card APPEARS on the board only when you call board_highlight(its number). Teach like this: board_highlight(first) → the card types itself out → READ that card\'s FULL content aloud word for word (math spoken naturally), then explain it in your own warm words → board_highlight(next) → … Do not skip numbers, do not say content that is not on the cards, and do not wait for the student until the task card.',
            cards: items.map(it => ({ card: it.n, kind: it.kind, content: String(it.content || '').slice(0, 260) }))
          };
        } else {
          result = { result: 'The writing assistant is unavailable — write the cards yourself now with several board_write calls, one card per idea.' };
        }
      }
      else if (fc.name === 'board_write') {
        const args = fc.args || {};
        const at = Number(args.attach_to || args.attachTo) || 0;
        if (at) {
          const known = !!cardByNum(at) || pendingReveal.some(p => p.n === at);
          if (known) revealCard(at);                        // make sure the target card is on the board before pinning
          else { delete args.attach_to; delete args.attachTo; }  // unknown target → don't mis-pin, just place in the flow
        }
        const it = enqueueCard(args);
        result = { result: 'written as card ' + it.n + (at ? ' (attached to card ' + at + ')' : '') };
      }
      else if (fc.name === 'board_highlight') {
        const n = Number(fc.args && fc.args.card) || 0;
        const revealed = revealCard(n);                 // reveal ONLY this card, and only if within the 2-card cap
        const onBoard = revealed || !!cardByNum(n);
        if (onBoard) { writeQ = writeQ.then(() => { highlightCard(n); }).catch(() => {}); }
        if (onBoard) {
          /* hand the tutor the hidden teacher script prepared with this card, so the
             fast voice-model gets a ready pedagogy (how to explain it, an example,
             a check question) instead of improvising. NEVER read this label aloud. */
          const cd = (session.board || []).find(i => i && i.n === n);
          const say = cd && cd.say ? String(cd.say) : '';
          result = say
            ? { result: 'card ' + n + ' is now on the board and highlighted — READ its full content aloud word for word, then TEACH it using the private script below (do NOT read the script or the word "script" aloud — just say it warmly in your own voice, give the example, and ask the check question).', teach_script: say }
            : { result: 'card ' + n + ' is now on the board and highlighted — READ its full content aloud word for word, then explain it' };
        } else {
          result = { result: 'HOLD — you already have ' + REVEAL_CAP + ' cards showing in this group. Do NOT reveal more now. Finish explaining the cards already on the board, ask the student "Tushunarlimi? Davom etamizmi?", and WAIT. The next card will only appear AFTER the student replies.' };
        }
      }
      else if (fc.name === 'board_update') {
        const n = Number(fc.args && fc.args.card) || 0, ct = (fc.args && fc.args.content) || '';
        revealCard(n);
        writeQ = writeQ.then(() => { updateCard(n, ct); }).catch(() => {});
        result = { result: 'card ' + n + ' updated' };
      }
      else if (fc.name === 'board_arrow') {
        const f = Number(fc.args && fc.args.from) || 0, t = Number(fc.args && fc.args.to) || 0, col = fc.args && fc.args.color, st = fc.args && fc.args.style;
        revealCard(f); revealCard(t);   // reveal only the two endpoints, not the whole range
        writeQ = writeQ.then(() => { arrowCards(f, t, col, st); }).catch(() => {});
        result = { result: 'arrow drawn from card ' + f + ' to card ' + t };
      }
      else if (fc.name === 'board_marker') {
        const it = enqueueCard({ kind: 'marker', content: (fc.args && fc.args.content) || '', color: (fc.args && fc.args.color) || 'yellow' });
        result = { result: 'hand-written above the cards (marker ' + it.n + ')' };
      }
      else if (fc.name === 'board_shape') {
        const a = fc.args || {};
        const it = enqueueCard({ kind: 'shape', shape: a.shape || 'triangle', labels: a.labels || '', content: a.caption || '', color: a.color || 'teal' });
        result = { result: 'figure (' + it.shape + ') drawn as card ' + it.n + ' — now explain it aloud' };
      }
      else if (fc.name === 'board_annotate') {
        const a = fc.args || {};
        const n = Number(a.card) || 0, part = a.part === 'side' ? 'side' : 'corner', idx = Number(a.index) || 0;
        revealCard(n);
        writeQ = writeQ.then(() => { annotateShape(n, part, idx, a.color); }).catch(() => {});
        result = { result: 'marked ' + part + ' #' + idx + ' of figure card ' + n + ' — the student sees it glowing now' };
      }
      else if (fc.name === 'board_clear') boardClear();
      else result = { result: 'unknown tool' };
    } catch (e) { result = { result: 'error: ' + e.message }; }
    responses.push({ id: fc.id, name: fc.name, response: result });
  }
  try { live && live.sendToolResponse({ functionResponses: responses }); } catch (e) {}
}

function handleServerMsg(m) {
  if (m && m.toolCall && m.toolCall.functionCalls) { handleTools(m.toolCall); return; }
  const sc = m && m.serverContent;
  if (!sc) return;
  if (sc.interrupted) {
    if (lessonOn && session.t0 && Date.now() - session.t0 < 3500) return;   // let the opening greeting finish — ignore spurious early interrupts
    stopPlayback(); finalizeAi(); return;
  }
  if (sc.inputTranscription && sc.inputTranscription.text) {
    resetRevealBudget();   // the student is responding → the next up-to-2 cards may appear
    liveUserText += sc.inputTranscription.text;
    if (!liveUserEl) liveUserEl = chatMsg('me', '', true);
    liveUserEl.textContent = liveUserText;
    $('chatlog').scrollTop = $('chatlog').scrollHeight;
  }
  if (sc.outputTranscription && sc.outputTranscription.text) {
    hideWaitTeacher();   // the tutor started talking — unlock the board
    clearReplyWatch();
    if (liveUserText) finalizeUser();
    liveAiText += sc.outputTranscription.text;
    if (!liveAiEl) liveAiEl = chatMsg('ai', '', true);
    liveAiEl.textContent = cleanSpeech(liveAiText);
    $('chatlog').scrollTop = $('chatlog').scrollHeight;
  }
  if (sc.modelTurn && sc.modelTurn.parts) {
    for (const p of sc.modelTurn.parts) {
      if (p.inlineData && p.inlineData.data) playAudio(p.inlineData.data);
    }
  }
  if (sc.turnComplete) { finalizeUser(); finalizeAi(); }   // focus stays on the current group
}

/* WATCHDOG for typed chat messages: the live model sometimes answers a text turn
   with silence (no audio). If no voice arrives within 8s of a typed message, poke
   it once with a system nudge so the student always HEARS a reply. */
let replyWatch = null;
function clearReplyWatch() { clearTimeout(replyWatch); replyWatch = null; }
function armReplyWatch(txt) {
  clearReplyWatch();
  replyWatch = setTimeout(() => {
    replyWatch = null;
    if (!connected || !lessonOn || !live) return;
    try {
      live.sendClientContent({ turns: [{ role: 'user', parts: [{ text: '(System: the student WROTE this in the chat and you have stayed silent: "' + String(txt).slice(0, 160) + '". You are on a VOICE call — RESPOND ALOUD RIGHT NOW, warmly and briefly, then continue the lesson.)' }] }], turnComplete: true });
    } catch (e) {}
  }, 8000);
}

function sendText(text, hidden) {
  if (!connected || !live) return;
  if (!hidden) { chatMsg('me', text); session.transcript.push({ role: 'user', text, t: Date.now() - session.t0 }); resetRevealBudget(); armReplyWatch(text); }
  stopPlayback();
  try { live.sendClientContent({ turns: [{ role: 'user', parts: [{ text }] }], turnComplete: true }); } catch (e) {}
}

/* =====================================================================
   SESSION ROTATION — Gemini Live connections have a ~10 minute limit,
   so every 9 minutes the call is silently re-minted and re-connected
   in the background with full context. The lesson never drops.
   ===================================================================== */
function resumeTail() {
  const tr = session.transcript.slice(-40);
  const talk = tr.map(m => (m.role === 'ai' ? 'Tutor: ' : 'Student: ') + m.text).join('\n').slice(-2200);
  /* list the cards ALREADY on the board WITH their numbers, so on resume the tutor
     points at the existing cards (board_highlight) instead of re-teaching or guessing
     wrong numbers — this is what kept confusing it after a refresh / re-entry. */
  const cardList = session.board
    .filter(b => b && b.kind !== 'divider' && b.content)
    .slice(-18)
    .map(b => '#' + (b.n || '?') + ' — ' + stripTex(String(b.content)).replace(/\s+/g, ' ').slice(0, 70))
    .join('\n');
  if (!talk && !cardList && !session.hadMedia) return '';
  const lastN = session.board.reduce((m, b) => Math.max(m, b.n || 0), 0);
  return '\n\nRESUMED LESSON — CONTINUE, DO NOT RESTART:' +
    (session.hadMedia ? ' (At the start the student uploaded a photo/PDF that you have been teaching from — keep teaching from that same material.)' : '') + ' You are continuing an ongoing lesson (the connection was refreshed, or the student re-entered a saved lesson). Do NOT greet again, do NOT re-introduce or re-teach the topic, and do NOT recreate cards that already exist. Pick up exactly where you left off and move to the NEXT idea.' +
    (cardList ? '\nThese cards are ALREADY on the board (highest card number is ' + lastN + '). To refer to any of them, call board_highlight with its number — never rewrite them:\n' + cardList : '') +
    (talk ? '\nRecent conversation:\n' + talk : '');
}
function scheduleRotate() {
  clearTimeout(rotateTimer);
  rotateTimer = setTimeout(rotateSession, 9 * 60 * 1000);
}
async function rotateSession() {
  if (!lessonOn) return;
  setStatus('on', 'refreshing…');
  const old = live;
  live = null; connected = false;              // mic/frames pause for a moment
  try {
    await connect(resumeTail());
    connected = true;
    try { old && old.close && old.close(); } catch (e) {}
    try { live.sendClientContent({ turns: [{ role: 'user', parts: [{ text: '(System: the audio connection was silently refreshed mid-lesson. Do NOT greet or restart — continue exactly where you left off, mid-thought if needed.)' }] }], turnComplete: true }); } catch (e) {}
    scheduleRotate();
  } catch (e) {
    if (old) {                                  // keep the old connection alive, retry soon
      live = old; connected = true; setStatus('on', 'live');
      rotateTimer = setTimeout(rotateSession, 30 * 1000);
    } else {
      sysMsg('Reconnect failed: ' + (e.message || e));
      endLesson(true);
    }
  }
}

/* =====================================================================
   AUTO-SAVE — the lesson is snapshotted to Supabase every 45s, and a
   keepalive beacon fires when the tab closes, so nothing is ever lost.
   ===================================================================== */
let saveIv = null, authToken = null;
async function autoSaveLesson() {
  if (!lessonOn || !session.id) return;
  try {
    const dur = oldDurSec + Math.round((Date.now() - session.t0) / 1000);
    await VW.sb.from('classroom_sessions').update({ duration_sec: dur, transcript: session.transcript, board: session.board }).eq('id', session.id);
  } catch (e) {}
}
function flushSaveBeacon() {
  /* the page is closing — a keepalive fetch survives the unload (max ~64KB body) */
  if (!session.id || !authToken || !window.VW_CONFIG) return;
  try {
    const dur = oldDurSec + Math.round((Date.now() - session.t0) / 1000);
    const payload = tr => JSON.stringify({ ended_at: new Date().toISOString(), duration_sec: dur, transcript: tr, board: session.board });
    let body = payload(session.transcript);
    if (body.length > 58000) body = payload(session.transcript.slice(-100));
    if (body.length > 58000) body = JSON.stringify({ ended_at: new Date().toISOString(), duration_sec: dur });
    fetch(VW_CONFIG.url + '/rest/v1/classroom_sessions?id=eq.' + session.id, {
      method: 'PATCH', keepalive: true,
      headers: { apikey: VW_CONFIG.key, Authorization: 'Bearer ' + authToken, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body
    });
  } catch (e) {}
}

/* =====================================================================
   KONSPEKT — after the lesson, Claude turns the transcript + board into
   structured study notes, saved on the lesson row (History → View).
   ===================================================================== */
async function makeSummary(id, topic, transcript, boardItems) {
  try {
    const talk = (transcript || []).map(m => (m.role === 'ai' ? 'Flamona: ' : 'Student: ') + m.text).join('\n').slice(-11000);
    const cards = (boardItems || []).filter(b => b && b.kind !== 'divider' && b.content).map(b => '[' + (b.kind || 'text') + '] ' + b.content).join('\n').slice(0, 7500);
    if (!talk && !cards) return null;
    const r = await VW.sb.functions.invoke('claude_board', { body: { mode: 'summary', topic: topic, talk, cards, model: curClaudeId() } });
    if (r.error || !r.data || !r.data.summary) return null;
    await VW.sb.from('classroom_sessions').update({ summary: r.data.summary }).eq('id', id);
    return r.data.summary;
  } catch (e) { return null; }
}
/* konspekt markdown → clean HTML (headings kept, unlike card mdLite) */
function mdNotes(s) {
  const lines = String(s || '').split('\n');
  let out = '';
  for (const ln of lines) {
    const l = ln.trim();
    if (!l) { out += '<div class="nsp"></div>'; continue; }
    let h = esc(l).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
    if (/^##\s+/.test(l)) out += '<h4>' + h.replace(/^##\s+/, '') + '</h4>';
    else if (/^#\s+/.test(l)) out += '<h3>' + h.replace(/^#\s+/, '') + '</h3>';
    else if (/^[-•*]\s+/.test(l)) out += '<div class="nb">' + h.replace(/^[-•*]\s+/, '• ') + '</div>';
    else out += '<div class="np">' + h + '</div>';
  }
  return out;
}

/* =====================================================================
   TAKRORLASH (spaced repetition) — wrongly answered board tasks land
   here and come back for review at growing intervals (1 → 2.5× days).
   ===================================================================== */
async function updateRevBadge() {
  try {
    const r = await VW.sb.from('classroom_review').select('id', { count: 'exact', head: true }).lte('due_at', new Date().toISOString());
    const n = (r && r.count) || 0;
    ['revCnt', 'revCnt2'].forEach(id => { const el = $(id); if (el) { el.textContent = n; el.hidden = !n; } });
  } catch (e) {}
}
function saveReviewItem(question, answer, feedback) {
  getUid().then(uid => {
    if (!uid) return;
    VW.sb.from('classroom_review').insert({
      user_id: uid, topic: session.topic,
      question: String(question || '').slice(0, 600),
      answer: String(answer || '').slice(0, 300),
      feedback: String(feedback || '').slice(0, 400)
    }).then(() => updateRevBadge());
  }).catch(() => {});
}
async function openReview() {
  $('revBack').hidden = false;
  const list = $('revList');
  list.innerHTML = '<div class="hist-empty">Loading…</div>';
  const r = await VW.sb.from('classroom_review').select('*').order('due_at', { ascending: true }).limit(200);
  if (r.error) { list.innerHTML = '<div class="hist-empty">Error: ' + esc(r.error.message) + '</div>'; return; }
  if (!r.data || !r.data.length) { list.innerHTML = '<div class="hist-empty">Empty for now — board tasks you answered incorrectly land here and come back for review at growing intervals.</div>'; return; }
  list.innerHTML = '';
  const now = Date.now();
  const grade = async (it, row, ok) => {
    const ni = ok ? Math.max(2, Math.round((it.interval_days || 1) * 2.5)) : 1;
    try { await VW.sb.from('classroom_review').update({ interval_days: ni, due_at: new Date(Date.now() + ni * 864e5).toISOString() }).eq('id', it.id); } catch (e) {}
    row.classList.add('gone');
    setTimeout(() => { row.remove(); updateRevBadge(); }, 320);
  };
  r.data.forEach((it, i) => {
    const due = new Date(it.due_at).getTime() <= now;
    const row = document.createElement('div');
    row.className = 'rrow' + (due ? ' due' : '');
    row.style.animationDelay = Math.min(i * 45, 500) + 'ms';
    row.innerHTML = '<div class="rq">' + mdLite(it.question || '') + '</div>' +
      '<div class="rmeta">' + (due ? '<span class="rbadge">TIME TO REVIEW</span>' : '<span>next: ' + new Date(it.due_at).toLocaleDateString() + '</span>') +
      (it.topic ? ' · ' + esc(it.topic) : '') + '</div>' +
      (it.answer ? '<div class="ra">Your answer: <b>' + esc(it.answer) + '</b></div>' : '') +
      (it.feedback ? '<div class="rf">' + esc(it.feedback) + '</div>' : '') +
      '<div class="racts"><button class="mini ok" data-ok>Remembered ✓</button><button class="mini" data-no>Struggled</button><button class="mini danger" data-del>Delete</button></div>';
    try { renderMath(row.querySelector('.rq')); } catch (e) {}
    row.querySelector('[data-ok]').onclick = () => grade(it, row, true);
    row.querySelector('[data-no]').onclick = () => grade(it, row, false);
    row.querySelector('[data-del]').onclick = async () => {
      try { await VW.sb.from('classroom_review').delete().eq('id', it.id); } catch (e) {}
      row.classList.add('gone');
      setTimeout(() => { row.remove(); updateRevBadge(); }, 320);
    };
    list.appendChild(row);
  });
}

/* ---------------- LESSON LIFECYCLE ---------------- */
function startTimer() {
  $('timer').hidden = false;
  timerIv = setInterval(() => { $('timerTxt').textContent = fmtT((Date.now() - session.t0) / 1000); }, 500);
}
function stopTimer() { clearInterval(timerIv); timerIv = null; }

const ICO_MIC = '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1"/><path d="M12 18v4"/>';
const ICO_MIC_OFF = '<path d="M2 2l20 20"/><path d="M9 9v5a3 3 0 0 0 5.1 2.1"/><path d="M15 9.3V5a3 3 0 0 0-5.9-.8"/><path d="M5 10v1a7 7 0 0 0 11.4 5.4"/><path d="M19 10v1a7 7 0 0 1-.4 2.3"/><path d="M12 18v4"/>';
const ICO_SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
const ICO_MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';

function setLessonUI(on) {
  ['btnMic', 'btnScreen', 'btnCam', 'btnEnd'].forEach(id => { $(id).hidden = !on; });
  $('msgIn').disabled = !on; $('btnSend').disabled = !on;
  $('aiLive').classList.toggle('show', on);
  if (!on) $('timer').hidden = true;
  updateToggleBtns();
}
function updateToggleBtns() {
  $('btnMic').classList.toggle('off-warn', micMuted);
  $('micIco').innerHTML = micMuted ? ICO_MIC_OFF : ICO_MIC;
  $('btnScreen').classList.toggle('on', !!screenStream);
  $('btnCam').classList.toggle('on', !!camStream);
}
function hasGesture() {
  try { return !navigator.userActivation || navigator.userActivation.isActive; } catch (e) { return true; }
}

let starting = false;
async function startLesson(auto, resume) {
  if (starting || lessonOn) return;
  starting = true;
  /* unlock audio IMMEDIATELY, while the click's user-activation is still fresh —
     doing it after getUserMedia/network awaits leaves the context suspended (no sound) */
  ensurePlay();
  try { playCtx.resume(); } catch (e) {}
  const btn = $('btnStart');
  btn.disabled = true; $('btnStartTxt').textContent = 'Connecting…';
  setStatus('off', 'connecting…');
  session.subject = resume ? (subjOfSession(resume.id) || 'sat') : (cfg.subject === 'english' ? 'english' : 'sat');
  const defLesson = session.subject === 'english' ? 'English Lesson' : 'SAT Lesson';
  session.topic = resume ? (resume.topic || resume.title || defLesson) : ($('topicIn').value.trim() || (uploadedMedia.length ? 'The material the student uploaded' : defLesson));
  session.hadMedia = !resume && uploadedMedia.length > 0;
  if (!auto && !resume) {
    cfg.optScreen = $('optScreen').classList.contains('on');
    cfg.optCam = $('optCam').classList.contains('on');
    cfg.optFS = $('optFS').classList.contains('on');
    saveCfg();
  }
  try {
    await startMic();
    try { if (playCtx.state === 'suspended') await playCtx.resume(); } catch (e) {}
    if (cfg.optScreen && !screenStream && hasGesture()) { try { await toggleScreen(); } catch (e) { toast('Screen share was not started'); } }
    if (cfg.optCam && !camStream) { try { await toggleCam(); } catch (e) { toast('Camera was not started'); } }

    const uid = await getUid();
    if (!uid) throw new Error('Please sign in first');
    /* cache the access token for the tab-close save beacon (no awaits possible then) */
    try { const s2 = await VW.sb.auth.getSession(); authToken = (s2.data && s2.data.session && s2.data.session.access_token) || null; } catch (e) {}
    if (resume) {
      /* RE-ENTER a saved lesson — same row, full history restored */
      session.id = resume.id;
      session.transcript = Array.isArray(resume.transcript) ? resume.transcript : [];
      session.board = Array.isArray(resume.board) ? resume.board : [];
      oldDurSec = resume.duration_sec || 0;
      cardSeq = session.board.reduce((m, b) => Math.max(m, b.n || 0), 0);
    } else {
      const ins = await VW.sb.from('classroom_sessions').insert({ user_id: uid, title: session.topic, topic: session.topic }).select('id').single();
      try { if (ins && ins.data && ins.data.id) rememberSubj(ins.data.id, session.subject); } catch (e) {}
      if (ins.error) throw new Error('Supabase: ' + ins.error.message);
      session.id = ins.data.id;
      session.transcript = []; session.board = [];
      oldDurSec = 0; cardSeq = 0;
    }
    if (!resume) {
      /* PREP PHASE — the teacher prepares the material for 2 minutes: the mic is
         auto-muted, the student waits; then the intro audio plays and the Ready
         button starts the lesson automatically. */
      micMuted = true; updateToggleBtns();
      $('lobby').hidden = true;
      const go = await prepPhase();
      if (!go) {   // cancelled — back to the lobby
        cleanupMedia();
        setStatus('off', 'offline');
        $('lobby').hidden = false;
        return;
      }
      micMuted = false; updateToggleBtns();   // the lesson begins — mic back on
    } else lessonPlan = '';

    session.t0 = Date.now();
    pendingReveal = []; clearTimeout(pendingTimer); resetRevealBudget();

    await connect(resume ? resumeTail() : '');
    connected = true; lessonOn = true;
    scheduleRotate();
    clearInterval(saveIv);
    saveIv = setInterval(autoSaveLesson, 45000);   // periodic snapshot — a crash loses at most 45s

    if (cfg.optFS) {
      if (hasGesture()) { try { document.documentElement.requestFullscreen(); } catch (e) {} }
      else pendingFS = true;
    }
    startFrames();
    startTimer();
    board.clearAll();
    $('chatlog').innerHTML = '';
    if (resume && session.board.length) {
      /* replay the saved board and conversation, then continue on top of them */
      const hint = $('boardHint'); if (hint) hint.style.display = 'none';
      for (const it of session.board) {
        const el = board.addItem(it, false);
        if (it.kind === 'task' && !it.check && el) attachTaskUI(el, it);
        else if (el) addExplainBtn(el, it);
      }
      /* the restored board must be FULLY BRIGHT — no dim focus, no faded cards */
      unfocusBoard();
      board.cnv.querySelectorAll('.bitem.faded').forEach(el => el.classList.remove('faded'));
      board.fitAll();
      for (const m of session.transcript) chatMsg(m.role === 'ai' ? 'ai' : 'me', m.text);
    } else {
      $('boardHint').style.display = '';
    }
    if (!resume) {
      /* the Ready press goes to the chat as the student's first message */
      const readyMsg = "I'm ready — let's start the lesson!";
      chatMsg('me', readyMsg);
      session.transcript.push({ role: 'user', text: readyMsg, t: 0 });
    }
    /* the FIRST batch was pre-written during the prep phase — queue it hidden NOW,
       so the tutor already owns ready cards at kickoff and just reveals them */
    let preparedList = '';
    if (!resume && preparedCards && preparedCards.length) {
      const items = preparedCards.map(c => enqueueCard(c, true));
      preparedList = items.map(it => '#' + it.n + ' [' + (it.kind || 'text') + '] ' + String(it.content || '').replace(/\s+/g, ' ').slice(0, 140)).join('\n');
      preparedCards = null;
    }
    $('lobby').hidden = true;
    $('topicLbl').textContent = session.topic;
    setLessonUI(true);
    showWaitTeacher();   // lock the board until the tutor speaks
    sysMsg(resume ? 'Lesson resumed — ' + session.topic : 'Lesson started — ' + session.topic);
    try { if (playCtx && playCtx.state === 'suspended') await playCtx.resume(); } catch (e) {}
    if (playCtx.state === 'suspended') $('soundUnlock').classList.add('show');
    const kickoff = resume
      ? '(System: the student has just RE-ENTERED this saved lesson to continue it. SPEAK RIGHT NOW without waiting for the student: welcome them back in ONE short line, remind them in a few words where you stopped, then immediately continue the lesson with board_teach. Do not wait in silence.)'
      : '(System: the student just pressed the READY button — they are set, in a quiet place, and their microphone is on. Topic: "' + session.topic + '". SPEAK ALOUD RIGHT NOW: greet them warmly in ONE short Uzbek line (do NOT ask "Tayyormisiz" — they already confirmed), tell them today\'s plan in a few words, then start teaching immediately.'
        + (preparedList
          ? ' Your FIRST batch of cards is ALREADY WRITTEN and queued with the numbers below — do NOT call board_teach for the first step. Reveal them ONE AT A TIME with board_highlight, and after each card appears READ ITS FULL CONTENT ALOUD word for word (math spoken naturally) before adding your explanation, following the PACING RULE. The queued cards:\n' + preparedList + '\n'
          : ' IMMEDIATELY call board_teach for the FIRST step of the plan and reveal the first card with board_highlight, following the PACING RULE.')
        + ' Follow the lesson plan in strict order. Never sit in silence at the start — your voice must be heard first.'
        + (uploadedMedia.length ? ' The student has ATTACHED ' + uploadedMedia.length + ' image(s)/PDF page(s) below — this is the material to teach from. Look at them, and once the student is ready, build the lesson AROUND what they show (read the problem/text in the image and teach it step by step).' : '') + ')';
    const kickParts = [{ text: kickoff }];
    if (!resume) { for (const m of uploadedMedia) kickParts.push({ inlineData: { mimeType: m.mimeType, data: m.data } }); }
    try { live.sendClientContent({ turns: [{ role: 'user', parts: kickParts }], turnComplete: true }); } catch (e) {}
    /* the "teacher hasn't arrived" screen (showWaitTeacher) now handles silence:
       it nudges the tutor at 6s and 12s and unlocks at 17s so a resume never gets stuck. */
    if (cfg.optScreen && !screenStream && !hasGesture()) sysMsg('Press the Screen button to share your screen with the tutor.');
  } catch (e) {
    toast('Error: ' + (e.message || e));
    cleanupMedia();
    hideWaitTeacher();
    try { live && live.close && live.close(); } catch (_) {}
    live = null; connected = false; lessonOn = false;
    setStatus('off', 'offline');
    $('lobby').hidden = false;
  } finally {
    starting = false;
    btn.disabled = false; $('btnStartTxt').textContent = 'Start lesson';
  }
}

function cleanupMedia() { stopFrames(); stopMic(); stopScreen(); stopCam(); micMixed = false; }

let ending = false;
async function endLesson(auto) {
  if (!lessonOn || ending) return;
  if (!auto && !confirm('End and save this lesson?')) return;
  ending = true;
  hideWaitTeacher();
  clearReplyWatch();
  dropPending(); unfocusBoard();   // ending — don't flash the remaining hidden cards onto the board
  lessonOn = false; connected = false;
  clearTimeout(rotateTimer); rotateTimer = null;
  clearInterval(saveIv); saveIv = null;
  clearTimeout(inkTimer);
  stopFrames(); stopTimer();
  try { live && live.close && live.close(); } catch (e) {}
  live = null;
  stopPlayback();
  finalizeUser(); finalizeAi();
  setStatus('off', 'offline');
  setLessonUI(false);
  uploadedMedia = []; renderAttachStrip();   // clear attachments so the next lobby starts clean
  $('soundUnlock').classList.remove('show');
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}

  cleanupMedia();

  try {
    const dur = oldDurSec + Math.round((Date.now() - session.t0) / 1000);
    const upd = await VW.sb.from('classroom_sessions').update({
      ended_at: new Date().toISOString(), duration_sec: dur,
      transcript: session.transcript, board: session.board
    }).eq('id', session.id);
    if (upd.error) throw upd.error;
    sysMsg('Lesson saved to history (' + fmtT(dur) + ') — you can re-enter it any time.');
    toast('Lesson saved');
    /* konspekt in the background — the notes appear on the lesson row when ready */
    const sid = session.id, stp = session.topic, str = session.transcript.slice(), sbd = session.board.slice();
    sysMsg('Preparing the lesson notes…');
    makeSummary(sid, stp, str, sbd).then(sum => { if (sum) toast('Notes ready — History → View → Notes'); });
  } catch (e) { toast('Save error: ' + (e.message || e)); }
  ending = false;
  $('lobby').hidden = false;
}

/* ---------------- SETTINGS / THEME ---------------- */
function openSettings() {
  $('setModel').value = cfg.model; $('setVoice').value = gemVoice;
  $('setBack').hidden = false;
}
function saveSettings() {
  cfg.model = $('setModel').value.trim() || 'gemini-3.1-flash-live-preview';
  gemVoice = GEM_VOICES.indexOf($('setVoice').value) >= 0 ? $('setVoice').value : 'Kore';
  try { localStorage.setItem('vw_gem_voice', gemVoice); } catch (e) {}
  saveCfg(); $('setBack').hidden = true; toast('Saved');
}
function applyThemeIcon() { $('themeIco').innerHTML = isDark() ? ICO_SUN : ICO_MOON; }
function toggleTheme() {
  document.documentElement.classList.toggle('dark');
  try { localStorage.setItem('vw_theme', isDark() ? 'dark' : 'light'); } catch (e) {}
  applyThemeIcon();
}

/* ---------------- HISTORY ---------------- */
async function openHistory() {
  $('histBack').hidden = false;
  const list = $('histList');
  list.innerHTML = '<div class="hist-empty">Loading…</div>';
  const r = await VW.sb.from('classroom_sessions')
    .select('id,title,topic,started_at,duration_sec,video_path')
    .order('started_at', { ascending: false }).limit(100);
  if (r.error) { list.innerHTML = '<div class="hist-empty">Error: ' + esc(r.error.message) + '</div>'; return; }
  if (!r.data || !r.data.length) { list.innerHTML = '<div class="hist-empty">No lessons yet — start your first one!</div>'; return; }
  list.innerHTML = '';
  for (const s of r.data) {
    const d = new Date(s.started_at);
    const row = document.createElement('div');
    row.className = 'hrow';
    row.innerHTML = '<div class="hm"><b>' + esc(s.title || 'Lesson') + '</b><small>' +
      d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
      (s.duration_sec ? ' · ' + fmtT(s.duration_sec) : '') + (s.video_path ? ' · video' : '') +
      '</small></div>' +
      '<button class="mini" data-cont style="font-weight:700">Continue</button>' +
      '<button class="mini" data-view>View</button><button class="mini danger" data-del>Delete</button>';
    row.querySelector('[data-cont]').onclick = async () => {
      if (lessonOn) { toast('End the current lesson first'); return; }
      const full = await VW.sb.from('classroom_sessions').select('*').eq('id', s.id).single();
      if (full.error) { toast('Error: ' + full.error.message); return; }
      $('histBack').hidden = true;
      startLesson(false, full.data);
    };
    row.querySelector('[data-view]').onclick = () => viewSession(s.id);
    row.querySelector('[data-del]').onclick = async () => {
      if (!confirm('Delete this lesson permanently?')) return;
      if (s.video_path) { try { await VW.sb.storage.from('classroom').remove([s.video_path]); } catch (e) {} }
      await VW.sb.from('classroom_sessions').delete().eq('id', s.id);
      openHistory();
    };
    list.appendChild(row);
  }
}

let viewData = null;
async function viewSession(id) {
  const r = await VW.sb.from('classroom_sessions').select('*').eq('id', id).single();
  if (r.error) { toast('Error: ' + r.error.message); return; }
  viewData = r.data;
  $('viewTitle').firstChild.textContent = (viewData.title || 'Lesson') + ' ';
  const vid = $('viewVideo');
  vid.hidden = true; vid.removeAttribute('src');
  if (viewData.video_path) {
    const su = await VW.sb.storage.from('classroom').createSignedUrl(viewData.video_path, 3600);
    if (su.data && su.data.signedUrl) { vid.src = su.data.signedUrl; vid.hidden = false; }
  }
  $('viewBack').hidden = false;
  showViewTab('board');
}
function showViewTab(tab) {
  document.querySelectorAll('.viewer .vtabs button').forEach(b => b.classList.toggle('act', b.dataset.vtab === tab));
  const pane = $('viewPane');
  pane.innerHTML = '';
  pane.classList.remove('chatp');
  if (!viewData) return;
  if (tab === 'board') {
    const items = (viewData.board || []).map(it => Object.assign({}, it));
    if (!items.length) { pane.innerHTML = '<div class="hist-empty">The board was empty</div>'; return; }
    const vb = document.createElement('div');
    vb.className = 'vboard';
    pane.appendChild(vb);
    const vBoard = createBoard(vb, {});
    for (const it of items) vBoard.addItem(it, false);
    vBoard.fitAll();
  } else if (tab === 'notes') {
    /* KONSPEKT — auto study notes; can be (re)generated on demand */
    const s = viewData.summary;
    if (!s) {
      pane.innerHTML = '<div class="hist-empty">The notes are not ready yet.<br><br><button class="cbtn primary" id="mkSum">Generate notes</button></div>';
      const b = pane.querySelector('#mkSum');
      b.onclick = async () => {
        b.disabled = true; b.textContent = 'Preparing…';
        const sum = await makeSummary(viewData.id, viewData.topic || viewData.title || '', viewData.transcript || [], viewData.board || []);
        if (sum) { viewData.summary = sum; showViewTab('notes'); }
        else { b.disabled = false; b.textContent = 'Try again'; toast('Could not generate the notes'); }
      };
      return;
    }
    const bar = document.createElement('div');
    bar.className = 'notes-bar';
    bar.innerHTML = '<button class="cbtn" data-dl>Download (.md)</button><button class="cbtn" data-pr>PDF / print</button>';
    const div = document.createElement('div');
    div.className = 'notes';
    div.innerHTML = mdNotes(s);
    renderMath(div);
    pane.appendChild(bar); pane.appendChild(div);
    bar.querySelector('[data-dl]').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([s], { type: 'text/markdown' }));
      a.download = ((viewData.title || 'notes').replace(/[^\wЀ-ӿ' -]+/g, '').trim().slice(0, 40) || 'notes') + '.md';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
    bar.querySelector('[data-pr]').onclick = () => {
      const w = window.open('', '_blank');
      if (!w) { toast('Pop-up blocked'); return; }
      w.document.write('<html><head><meta charset="utf-8"><title>' + esc(viewData.title || 'Konspekt') + '</title>' +
        '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">' +
        '<style>body{font-family:Georgia,serif;max-width:760px;margin:40px auto;line-height:1.7;padding:0 20px;color:#111}h3{font-size:26px;border-bottom:2px solid #111;padding-bottom:8px}h4{font-size:17px;margin:24px 0 8px;border-bottom:1px solid #ccc;padding-bottom:4px}.nb{margin:4px 0 4px 10px}.np{margin:5px 0}.nsp{height:8px}code{background:#f4f4f4;border-radius:5px;padding:1px 6px}</style>' +
        '</head><body>' + div.innerHTML + '</body></html>');
      w.document.close();
      setTimeout(() => { try { w.print(); } catch (e) {} }, 700);
    };
  } else {
    pane.classList.add('chatp');
    const tr = viewData.transcript || [];
    if (!tr.length) { pane.innerHTML = '<div class="hist-empty">No conversation transcript</div>'; return; }
    for (const msg of tr) {
      const el = document.createElement('div');
      el.className = 'cmsg ' + (msg.role === 'ai' ? 'ai' : 'me');
      el.innerHTML = mdLite(msg.text || ''); renderMath(el);
      pane.appendChild(el);
    }
  }
}

/* ---------------- WIRING ---------------- */
function wire() {
  board = createBoard($('board'), {
    live: true,
    zoomLabel: t => { $('zLvl').textContent = t; },
    onManual: updateFollowBtn,
    onInk: onStudentInk
  });
  /* close the right-click menu only when clicking OUTSIDE it — otherwise this
     capture-phase handler removed the menu before the Delete button's click could
     fire, so Erase / Explain never worked. */
  document.addEventListener('pointerdown', e => {
    if (cardMenuEl && !cardMenuEl.contains(e.target)) closeCardMenu();
  }, true);
  $('zIn').onclick = () => board.zoomAt(board.root.clientWidth / 2, board.root.clientHeight / 2, 1.25);
  $('zOut').onclick = () => board.zoomAt(board.root.clientWidth / 2, board.root.clientHeight / 2, 0.8);
  $('zFollow').onclick = () => {
    board.follow = !board.follow;
    updateFollowBtn();
    if (board.follow) {
      const last = board.items[board.items.length - 1];
      if (last) board.centerOn(last.x + last.w / 2, last.y + last.h / 2, true);
      else board.fitAll();
    }
  };

  /* pen / undo / export buttons on the board */
  $('btnPen').onclick = () => {
    penOn = !penOn;
    $('btnPen').classList.toggle('on', penOn);
    $('board').classList.toggle('pen', penOn);
    $('zUndo').hidden = !penOn;
    if (!penOn && inkPending) sendInkToTutor();   // finished writing — NOW show the tutor
    toast(penOn ? 'Pen on — write freely. Turn the pen off when you finish, and Flamona will see it' : 'Pen off');
  };
  $('zUndo').onclick = () => {
    const s = board.undoInk();
    if (!s) return;
    const i = session.board.indexOf(s);
    if (i >= 0) session.board.splice(i, 1);
  };
  $('btnShot').onclick = () => exportBoardPNG();
  $('btnRev').onclick = openReview;
  if ($('btnRev2')) $('btnRev2').onclick = openReview;

  $('btnStart').onclick = () => startLesson(false);
  if ($('btnAttach')) $('btnAttach').onclick = () => $('topicFile').click();
  if ($('topicFile')) $('topicFile').onchange = e => { handleAttachFiles(e.target.files); e.target.value = ''; };
  $('btnEnd').onclick = () => endLesson(false);
  $('btnMic').onclick = () => {
    micMuted = !micMuted;
    try { if (micStream) micStream.getAudioTracks().forEach(t => { t.enabled = !micMuted; }); } catch (e) {}
    updateToggleBtns(); toast(micMuted ? 'Microphone muted' : 'Microphone on');
  };
  $('btnScreen').onclick = () => toggleScreen().catch(() => toast('Screen share failed'));
  $('btnCam').onclick = () => toggleCam().catch(() => toast('Camera failed'));
  $('btnFS').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };
  document.addEventListener('fullscreenchange', () => $('app').classList.toggle('fs', !!document.fullscreenElement));
  /* double-click (two touches) clears the focus dim AND re-activates every faded/parked card */
  $('board').addEventListener('dblclick', () => {
    unfocusBoard();
    if (board && board.cnv) board.cnv.querySelectorAll('.bitem.faded').forEach(el => el.classList.remove('faded'));
  });
  /* collapsible right panel */
  const applyPanel = () => {
    $('app').classList.toggle('nopanel', !!cfg.panelHidden);
    $('panelIco').innerHTML = cfg.panelHidden ? '<polyline points="15 18 9 12 15 6"/>' : '<polyline points="9 18 15 12 9 6"/>';
  };
  $('btnPanel').onclick = () => { cfg.panelHidden = !cfg.panelHidden; saveCfg(); applyPanel(); };
  applyPanel();
  /* 4 board styles — the student picks one; applies live and is remembered */
  const bsel = $('boardStyleSel');
  const applyBoardStyle = (s) => {
    cfg.boardStyle = ['grid', 'dots', 'lines', 'plain'].indexOf(s) >= 0 ? s : 'grid';
    bsel.value = cfg.boardStyle;
    saveCfg();
    document.querySelectorAll('.cnv').forEach(c => {
      c.classList.remove('bs-grid', 'bs-dots', 'bs-lines', 'bs-plain');
      c.classList.add('bs-' + cfg.boardStyle);
    });
  };
  bsel.value = ['grid', 'dots', 'lines', 'plain'].indexOf(cfg.boardStyle) >= 0 ? cfg.boardStyle : 'grid';
  bsel.onchange = () => applyBoardStyle(bsel.value);
  /* teaching style: how MANY cards, and how MUCH detail per card */
  const dsel = $('detailSel');
  if (dsel) {
    dsel.value = cfg.cards === 'few' ? 'few' : 'many';
    dsel.onchange = () => { cfg.cards = dsel.value === 'few' ? 'few' : 'many'; saveCfg(); toast(cfg.cards === 'few' ? 'Few cards — bigger, fewer steps' : 'Many cards — lots of small steps'); announceStyle(); };
  }
  const nsel = $('densitySel');
  if (nsel) {
    nsel.value = ['rich', 'medium', 'brief'].indexOf(cfg.density) >= 0 ? cfg.density : 'medium';
    nsel.onchange = () => { cfg.density = ['rich', 'medium', 'brief'].indexOf(nsel.value) >= 0 ? nsel.value : 'medium'; saveCfg(); toast('Info per card: ' + nsel.value); announceStyle(); };
  }
  $('btnTheme').onclick = toggleTheme;
  applyThemeIcon();
  $('btnSet').onclick = openSettings; $('btnSet2').onclick = openSettings;
  $('setSave').onclick = saveSettings;
  $('btnHist').onclick = openHistory; $('btnHist2').onclick = openHistory;
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => { $(b.dataset.close).hidden = true; if (b.dataset.close === 'viewBack') { try { $('viewVideo').pause(); } catch (e) {} } }; });
  document.querySelectorAll('.modal-back').forEach(mb => { mb.addEventListener('click', e => { if (e.target === mb) mb.hidden = true; }); });
  document.querySelectorAll('.viewer .vtabs button').forEach(b => { b.onclick = () => showViewTab(b.dataset.vtab); });
  ['optScreen', 'optCam', 'optFS'].forEach(id => { $(id).onclick = () => $(id).classList.toggle('on'); });
  $('optScreen').classList.toggle('on', !!cfg.optScreen);
  /* teacher (subject) selector */
  (function () {
    const bs = $('subjSat'), be = $('subjEng'); if (!bs || !be) return;
    function paint() { bs.classList.toggle('on', cfg.subject !== 'english'); be.classList.toggle('on', cfg.subject === 'english'); }
    bs.onclick = () => { cfg.subject = 'sat'; saveCfg(); paint(); };
    be.onclick = () => { cfg.subject = 'english'; saveCfg(); paint(); };
    paint();
  })();
  /* Claude version (Flamona brain) selector — chosen before the lesson starts */
  (function () {
    const wrap = $('claudeOpts'); if (!wrap) return;
    const btns = wrap.querySelectorAll('[data-cmodel]');
    function paint() { btns.forEach(b => b.classList.toggle('on', b.dataset.cmodel === curClaudeId())); }
    btns.forEach(b => { b.onclick = () => { cfg.claudeModel = b.dataset.cmodel; saveCfg(); paint(); }; });
    paint();
  })();
  $('optCam').classList.toggle('on', !!cfg.optCam);
  $('optFS').classList.toggle('on', cfg.optFS !== false);
  const doSend = () => { const v = $('msgIn').value.trim(); if (!v) return; $('msgIn').value = ''; sendText(v, false); };
  $('btnSend').onclick = doSend;
  $('msgIn').addEventListener('keydown', e => { if (e.key === 'Enter') doSend(); });
  /* first user gesture: unlock audio + apply the pending fullscreen (autostart arrives with no gesture) */
  document.addEventListener('pointerdown', () => {
    if (playCtx && playCtx.state === 'suspended') { playCtx.resume().catch(() => {}); }
    $('soundUnlock').classList.remove('show');
    if (pendingFS) { pendingFS = false; try { document.documentElement.requestFullscreen(); } catch (e) {} }
  }, true);
  window.addEventListener('beforeunload', e => { if (lessonOn) { e.preventDefault(); e.returnValue = ''; } });
  /* if the tab really does close mid-lesson, the beacon saves everything anyway */
  window.addEventListener('pagehide', () => { if (lessonOn) flushSaveBeacon(); });
}

/* ---------------- OWNER GUARD + BOOT ----------------- */
(async function boot() {
  try { if (window.VW && VW.ready) await VW.ready; } catch (e) {}
  if (!(window.VW && VW.sb)) { document.body.innerHTML = '<div style="height:100vh;display:grid;place-items:center;font-family:system-ui">Load error — vw.js not found</div>'; return; }
  if (!VW.isOwner || !VW.isOwner()) {
    document.body.innerHTML = '<div style="height:100vh;display:grid;place-items:center;font-family:system-ui;text-align:center"><div><h2 style="font-family:Georgia,serif">Owner only</h2><p style="color:#888">The AI Classroom is in private preview.</p><a href="index.html" style="color:inherit">Back to home</a></div></div>';
    return;
  }
  wire();
  updateRevBadge();
  /* arriving from Speaking (?topic=...&autostart=1): NO lobby — the lesson starts by itself.
     Audio/fullscreen need one gesture; a floating "tap to enable sound" pill handles that. */
  try {
    const qs = new URLSearchParams(location.search);
    const t = qs.get('topic');
    if (t) $('topicIn').value = t;
    if (qs.get('autostart') === '1') {
      $('lobby').hidden = true;
      startLesson(true);
    }
  } catch (e) {}
})();
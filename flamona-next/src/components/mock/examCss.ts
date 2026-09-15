"use client";
/* The exam room, in CSS.

   Reading and Listening are different papers but the same room: the same
   full-screen shell, the same question cards, the same number palette along
   the bottom, the same marked-paper layout afterwards. Keeping one copy is
   what stops the two drifting apart a fortnight from now. */
export const EXAM_CSS = `
  /* An exam room, not a page. While a paper is being sat the player is laid
     over the whole window — the app's sidebar, the module column and every
     menu go with it, because an exam room with a navigation menu in it is
     not an exam room. Once the paper is marked it becomes an ordinary page
     again and the menus come back. */
  .rd { --rd: var(--ink); --rd-soft: color-mix(in srgb, var(--ink) 8%, transparent); --good: var(--ink); --bad: var(--ink-3); position: fixed; inset: 0; z-index: 120; display: flex; flex-direction: column;
    background: var(--paper); }
  .rd.done { position: static; z-index: auto; height: auto; min-height: 0;
    max-width: 1120px; margin: 0 auto; padding: 0 0 90px; display: block; }
  .rd-bar { flex: none; display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
    padding: 11px 22px; background: var(--paper); border-bottom: 1px solid var(--line); }
  .rd-quit { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line-strong); background: var(--paper);
    color: var(--ink-3); border-radius: 100px; padding: 7px 13px; font-family: var(--font-sans); font-size: 12.5px;
    font-weight: 600; flex: none; }
  .rd-quit:hover { border-color: var(--ink); color: var(--ink); }
  .rd-font { display: flex; gap: 3px; }
  .rd-font button { border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2);
    border-radius: 8px; padding: 5px 9px; font-family: var(--font-mono); font-size: 11px; cursor: pointer; }
  .rd-font button:hover:not([disabled]) { border-color: var(--ink); color: var(--ink); }
  .rd-font button[disabled] { opacity: .35; cursor: default; }

  /* highlighting and notes, the two tools the real screen gives you */
  .rd-pane.passage { user-select: text; position: relative; }
  .rd-pane .hl { background: color-mix(in srgb, var(--rd, var(--ink)) 30%, transparent); color: inherit; border-radius: 2px; }
  .rd-pane .hl.noted { border-bottom: 2px solid var(--rd, var(--ink)); cursor: pointer; }
  .rd-pane .hl sup { font-family: var(--font-mono); font-size: 7.5px; letter-spacing: .08em;
    text-transform: uppercase; margin-left: 3px; opacity: .7; vertical-align: super; }
  .rd-menu { position: absolute; z-index: 20; display: flex; gap: 2px; padding: 3px;
    border: 1px solid var(--ink); border-radius: 10px; background: var(--paper); box-shadow: var(--shadow-md);
    transform: translate(-50%, 8px); }
  .rd-menu button { border: none; background: none; color: var(--ink-2); border-radius: 7px;
    padding: 6px 11px; font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; cursor: pointer; }
  .rd-menu button:hover { background: var(--paper-2); color: var(--ink); }
  .rd-note-pop { position: absolute; right: 18px; bottom: 18px; z-index: 25; width: min(280px, 80%);
    border: 1.5px solid var(--ink); border-radius: 13px; background: var(--paper); padding: 12px;
    box-shadow: var(--shadow-lg); }
  .rd-note-pop textarea { width: 100%; min-height: 74px; border: 1px solid var(--line-strong); border-radius: 9px;
    padding: 9px; background: var(--paper-2); color: var(--ink); font-family: var(--font-sans); font-size: 13.5px;
    resize: vertical; outline: none; }
  .rd-note-pop .row { display: flex; gap: 6px; margin-top: 9px; }
  .rd-note-pop button { flex: 1; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2);
    border-radius: 8px; padding: 7px; font-size: 12.5px; font-weight: 600; cursor: pointer; }
  .rd-note-pop button.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }

  /* a figure the passage refers to, and the glossary the real paper prints */
  .rd-fig { margin: 24px 0 0; border: 1px solid var(--line-strong); border-radius: 13px; padding: 16px; background: var(--paper); }
  .rd-fig-svg svg { display: block; width: 100%; height: auto; color: var(--ink); }
  .rd-fig figcaption { margin-top: 10px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .07em;
    text-transform: uppercase; color: var(--ink-3); text-align: center; }
  .rd-gloss { margin-top: 22px; border-top: 1px solid var(--line); padding-top: 15px; }
  .rd-gloss > b { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .13em; text-transform: uppercase;
    color: var(--ink-3); display: block; margin-bottom: 9px; }
  .rd-gloss dl { display: flex; flex-direction: column; gap: 5px; }
  .rd-gloss dt { display: inline; font-weight: 700; font-size: .85em; }
  .rd-gloss dd { display: inline; margin: 0 0 0 7px; font-size: .85em; color: var(--ink-2); font-weight: 300; }
  .rd-gloss dt::after { content: ' —'; color: var(--ink-4); }

  /* mark for review */
  .rq-flag { margin-left: auto; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-4);
    border-radius: 7px; padding: 3px 8px; font-size: 11px; cursor: pointer; line-height: 1; flex: none; }
  .rq-flag:hover { border-color: var(--ink); color: var(--ink); }
  .rq-flag.on { background: var(--rd, var(--ink)); border-color: var(--rd, var(--ink)); color: var(--paper); }
  .rq.flag { border-color: var(--rd, var(--ink)); }
  .rq-opts.letters .rq-o { min-width: 46px; justify-content: center; }
  .rq-p em { font-style: normal; font-family: var(--font-mono); font-size: 12.5px; letter-spacing: .06em; }
  .rd-title { font-family: var(--font-display); font-size: 17px; font-weight: 700; letter-spacing: -.02em; }
  .rd-tabs { display: flex; gap: 4px; background: var(--paper-2); border: 1px solid var(--line); border-radius: 100px; padding: 4px; }
  .rd-tabs button { border: none; background: none; cursor: pointer; border-radius: 100px; padding: 6px 13px;
    font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; color: var(--ink-3); transition: all .15s; white-space: nowrap; }
  .rd-tabs button:hover { color: var(--ink); }
  .rd-tabs button.on { background: var(--ink); color: var(--inv); }
  .rd-clock { margin-left: auto; display: flex; align-items: center; gap: 10px; }
  .rd-time { font-family: var(--font-mono); font-size: 17px; font-weight: 600; letter-spacing: .04em;
    border: 1.5px solid var(--ink); border-radius: 10px; padding: 5px 12px; }
  .rd-time.low { border-color: var(--bad); color: var(--bad); }
  .rd-left { font-family: var(--font-mono); font-size: 10px; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-3); }
  .rd-hand { border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 100px;
    padding: 9px 18px; font-family: var(--font-sans); font-size: 13.5px; font-weight: 600; cursor: pointer; white-space: nowrap; }
  .rd-hand:disabled { opacity: .5; cursor: default; }

  .rd-split { flex: 1; min-height: 0; display: grid; grid-template-columns: 50% 6px 1fr; }
  .rd-grip { cursor: col-resize; background: var(--line); position: relative; }
  .rd-grip::after { content: ''; position: absolute; inset: 0 -4px; }
  .rd-grip:hover { background: var(--ink-3); }
  .rd-pane { min-height: 0; overflow-y: auto; background: var(--paper); padding: 26px 30px 40px; }
  .rd-pane.passage { border-right: 1px solid var(--line); background: var(--paper-2); }
  /* the marked paper scrolls with the page instead of inside two boxes */
  .rd.done .rd-split { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr) !important; gap: 22px;
    align-items: start; padding: 0 30px; }
  .rd.done .rd-grip { display: none; }
  .rd.done .rd-pane { border: 1px solid var(--line); border-radius: 16px; padding: 24px 26px;
    max-height: calc(100vh - 120px); background: var(--paper); }
  .rd-pane::-webkit-scrollbar { width: 9px; }
  .rd-pane::-webkit-scrollbar-thumb { background: var(--line-strong); border-radius: 100px; }

  .rd-ph { font-family: var(--font-mono); font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
  .rd-pane h2 { font-family: var(--font-display); font-size: 1.62em; font-weight: 700; letter-spacing: -.025em; margin-top: 9px; line-height: 1.12; }
  .rd-sub { margin-top: 8px; font-size: .88em; color: var(--ink-2); font-weight: 300; font-style: italic; }
  .rd-para { display: flex; gap: 15px; margin-top: 18px; }
  .rd-para i { font-family: var(--font-display); font-size: .95em; font-weight: 700; font-style: normal; color: var(--ink-3);
    width: 17px; flex: none; padding-top: 3px; }
  .rd-para p { font-size: .97em; line-height: 1.72; color: var(--ink); font-weight: 300; }

  .rd-grp { margin-bottom: 30px; }
  .rd-grp > h3 { font-family: var(--font-display); font-size: 18px; font-weight: 700; letter-spacing: -.015em; }
  .rd-grp > .kind { font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase;
    color: var(--ink-4); margin-top: 4px; }
  .rd-grp > .inst { margin-top: 9px; font-size: .85em; line-height: 1.6; color: var(--ink-2); border-left: 2px solid var(--line-strong);
    padding-left: 13px; }
  .rd-opts-box { margin-top: 13px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--paper-2); padding: 14px 16px; }
  .rd-opts-box div { font-size: .85em; line-height: 1.65; color: var(--ink-2); }
  .rd-opts-box div b { color: var(--ink); font-family: var(--font-mono); font-size: 12px; margin-right: 7px; }

  /* ---- matching headings, the way the real screen does it ----
     The list on the right is what you drag from; the numbered boxes sit above
     the paragraphs in the passage itself. */
  .rd-heads { margin-top: 13px; display: flex; flex-direction: column; gap: 6px; }
  .rd-head { display: flex; gap: 10px; align-items: flex-start; padding: 9px 12px; cursor: grab;
    border: 1px solid var(--line-strong); border-radius: 11px; background: var(--paper);
    font-size: .85em; line-height: 1.5; color: var(--ink-2); transition: border-color .12s, background .12s, opacity .12s; }
  .rd-head:hover { border-color: var(--ink); }
  .rd-head b { flex: none; font-family: var(--font-mono); font-size: 11.5px; color: var(--ink);
    min-width: 26px; padding-top: 1px; }
  .rd-head.used { opacity: .34; cursor: default; border-style: dashed; }
  .rd-head.used:hover { border-color: var(--line-strong); }
  .rd-head.picked { border-color: var(--rd); background: var(--rd-soft); box-shadow: 0 0 0 2px var(--rd-soft); }
  .rd-heads-tip { margin-top: 4px; font-size: 11.5px; line-height: 1.55; color: var(--ink-4); }

  .rd-slot { display: flex; align-items: center; gap: 10px; margin: 16px 0 8px; padding: 9px 12px;
    min-height: 42px; border: 1.5px dashed var(--line-strong); border-radius: 11px;
    background: var(--paper-2); cursor: pointer; transition: border-color .12s, background .12s; }
  .rd-slot .n { flex: none; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3);
    border: 1px solid var(--line-strong); border-radius: 7px; padding: 2px 7px; background: var(--paper); }
  .rd-slot .ph { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .06em;
    text-transform: uppercase; color: var(--ink-4); }
  .rd-slot .txt { font-size: .85em; line-height: 1.45; color: var(--ink); }
  .rd-slot .txt b { font-family: var(--font-mono); font-size: 11.5px; margin-right: 7px; color: var(--rd); }
  .rd-slot .x { margin-left: auto; font-size: 12px; color: var(--ink-4); }
  .rd-slot .key { margin-left: auto; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); }
  .rd-slot.ready { border-color: var(--rd); background: var(--rd-soft); }
  .rd-slot.over { border-style: solid; border-color: var(--rd); background: var(--rd-soft); }
  .rd-slot.full { border-style: solid; border-color: var(--ink); background: var(--paper); }
  .rd-slot.right { border-color: var(--good); background: transparent; }
  .rd-slot.wrong { border-color: var(--bad); background: transparent; }

  .rq { margin-top: 15px; padding: 13px 15px; border: 1px solid var(--line); border-radius: 13px; background: var(--paper); }
  .rq.right { border-color: var(--ink); }
  .rq.wrong { border-color: var(--bad); }
  .rq-h { display: flex; align-items: baseline; gap: 10px; }
  .rq-n { font-family: var(--font-mono); font-size: 11px; font-weight: 600; color: var(--inv); background: var(--ink);
    border-radius: 6px; padding: 2px 7px; flex: none; }
  .rq-p { font-size: .91em; line-height: 1.55; color: var(--ink); }
  .rq-v { margin-left: auto; font-size: 14px; font-weight: 700; }
  .rq.right .rq-v { color: var(--ink); }
  .rq.wrong .rq-v { color: var(--bad); }
  .rq-opts { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 11px; }
  .rq-opts.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(210px,100%),1fr)); }
  .rq-o { display: flex; align-items: baseline; gap: 8px; text-align: left; border: 1px solid var(--line-strong); background: var(--paper);
    color: var(--ink-2); border-radius: 10px; padding: 8px 12px; font-family: var(--font-sans); font-size: 13.5px; cursor: pointer;
    transition: all .14s; }
  .rq-o:hover:not(:disabled) { border-color: var(--ink); color: var(--ink); }
  .rq-o:disabled { cursor: default; }
  .rq-o b { font-family: var(--font-mono); font-size: 11.5px; font-weight: 600; flex: none; }
  .rq-o span { font-weight: 300; line-height: 1.4; }
  .rq-o.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .rq-o.key { border-color: var(--ink); border-width: 2px; }
  .rq-o.bad { background: transparent; color: var(--bad); border-color: var(--bad); }
  .rq-in { position: relative; margin-top: 11px; }
  .rq-in input { width: 100%; border: 1px solid var(--line-strong); border-radius: 10px; padding: 10px 62px 10px 13px;
    background: var(--paper-2); color: var(--ink); font-family: var(--font-sans); font-size: 14.5px; outline: none; }
  .rq-in input:focus { border-color: var(--ink); }
  .rq-lim { position: absolute; right: 11px; top: 50%; transform: translateY(-50%); font-family: var(--font-mono);
    font-size: 9px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-4); pointer-events: none; }
  .rq-ans { margin-top: 11px; padding-top: 10px; border-top: 1px dashed var(--line-strong); }
  .rq-line { display: flex; gap: 10px; align-items: baseline; font-size: 13.5px; margin-bottom: 4px; }
  .rq-line i { font-family: var(--font-mono); font-size: 9px; letter-spacing: .09em; text-transform: uppercase; color: var(--ink-4);
    font-style: normal; width: 56px; flex: none; }
  .rq-line b { font-weight: 600; }
  .rq-line em { color: var(--ink-4); font-style: italic; }
  .rq-why { margin-top: 7px; font-size: 12.5px; line-height: 1.55; color: var(--ink-3); font-weight: 300; }

  /* palette */
  .rd-pal { flex: none; display: flex; align-items: center; gap: 12px;
    padding: 9px 20px; background: var(--paper); border-top: 1px solid var(--line); overflow-x: auto; }
  .rd-pal .lbl { font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase;
    color: var(--ink-4); flex: none; }
  .rd-pal .nums { display: flex; gap: 3px; }
  .rd-pal button { width: 25px; height: 25px; flex: none; border: 1px solid var(--line-strong); background: var(--paper);
    color: var(--ink-3); border-radius: 6px; font-family: var(--font-mono); font-size: 10.5px; cursor: pointer; transition: all .13s; }
  .rd-pal button:hover { border-color: var(--ink); color: var(--ink); }
  .rd-pal button.done { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .rd-pal button.flag { border-color: var(--rd, var(--ink)); border-width: 2px; }
  .rd-pal button.flag::after { content: '⚑'; position: absolute; }
  .rd-pal button { position: relative; }

  /* result */
  .rr-head { display: flex; align-items: center; gap: 14px; padding: 22px 30px 14px;
    border-bottom: 1px solid var(--line); background: var(--paper); margin-bottom: 26px; }
  .rr-head .bk { display: inline-flex; align-items: center; gap: 7px; font-family: var(--font-mono); font-size: 10.5px;
    letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
  .rr-head .bk:hover { color: var(--ink); }
  .rr-head .ttl { font-family: var(--font-display); font-size: 16px; font-weight: 700; letter-spacing: -.02em; margin-left: auto; }
  .rr-wrap { padding: 0 30px; }
  .rr-top { border: 1.5px solid var(--ink); border-radius: 22px; background: var(--surface); box-shadow: 0 6px 0 var(--ink);
    padding: 30px 32px; display: flex; align-items: center; gap: 30px; flex-wrap: wrap; margin-top: 26px; }
  .rr-band { text-align: center; flex: none; padding: 14px 20px 13px; border-radius: 18px;
    background: var(--bd-soft); color: var(--bd); }
  .rr-band b { display: block; font-family: var(--font-display); font-size: 62px; font-weight: 700; line-height: .92; letter-spacing: -.04em; }
  .rr-band span { display: block; margin-top: 6px; font-family: var(--font-mono); font-size: 9px; letter-spacing: .14em;
    text-transform: uppercase; opacity: .85; }
  .rr-r { flex: 1 1 260px; min-width: 0; }
  .rr-r h2 { font-family: var(--font-display); font-size: 25px; font-weight: 700; letter-spacing: -.024em; }
  .rr-r p { margin-top: 8px; font-size: 14.5px; line-height: 1.6; color: var(--ink-2); font-weight: 300; }
  .rr-bars { display: flex; flex-direction: column; gap: 9px; margin-top: 22px; }
  .rr-bar { display: flex; align-items: center; gap: 13px; }
  .rr-bar .nm { font-size: 13.5px; color: var(--ink-2); width: 168px; flex: none; }
  .rr-bar .tr { flex: 1; height: 7px; border-radius: 100px; background: color-mix(in srgb, var(--ink) 12%, transparent); overflow: hidden; }
  .rr-bar .tr i { display: block; height: 100%; background: var(--ink); border-radius: 100px; }
  .rr-bar .vl { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); width: 46px; text-align: right; flex: none; }
  .rr-sec { margin: 40px 0 12px; display: flex; align-items: baseline; justify-content: space-between; gap: 14px; }
  .rr-sec h3 { font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -.02em; }
  .rr-acts { display: flex; gap: 9px; flex-wrap: wrap; margin-top: 22px; }
  .rr-btn { border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 100px; padding: 11px 20px;
    font-family: var(--font-sans); font-size: 14px; font-weight: 600; text-decoration: none; cursor: pointer; }
  .rr-btn.ghost { background: transparent; color: var(--ink); border-color: var(--line-strong); }

  .rd-note { border: 1px dashed var(--line-strong); border-radius: 15px; padding: 22px; color: var(--ink-3); font-size: 14px; margin-top: 26px; }

  @media (max-width: 1080px) {
    .rd-split { grid-template-columns: 1fr !important; grid-template-rows: minmax(0, 42%) 1px minmax(0, 58%); }
    .rd-grip { cursor: default; }
    .rd-pane.passage { border-right: none; border-bottom: 1px solid var(--line); }
    .rd.done .rd-split { grid-template-columns: 1fr; grid-template-rows: none; }
    .rd.done .rd-pane { max-height: none; }
  }
  @media (max-width: 640px) {
    .rd-bar { gap: 8px; padding: 9px 14px; }
    .rd-title { display: none; }
    .rd-pane { padding: 20px 16px 30px; }
    .rd-pal { padding: 8px 12px; }
    .rr-head { padding: 18px 16px 12px; }
    .rr-wrap { padding: 0 16px; }
    .rd.done .rd-split { padding: 0 16px; }
    .rr-top { padding: 22px; border-radius: 17px; box-shadow: 0 4px 0 var(--ink); }
    .rr-bar .nm { width: 118px; font-size: 12.5px; }
  }
`;

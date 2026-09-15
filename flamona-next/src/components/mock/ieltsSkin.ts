"use client";
/* IELTS mode — the exam room's skin.

   The layout is the one candidates see on the computer-delivered test as
   practice platforms draw it today: a white bar with the paper's name, a
   pill clock and a Finish button; a Part banner; the passage on the left and
   the questions on the right, each scrolling on its own; every question
   number as a round chip along the bottom, the current part expanded and the
   other parts summarised as "0 of 13"; two round arrows floating bottom-right.

   What is ours is only the colour. Everything the reference draws in purple
   or red is drawn in ink here, and the room follows the app's light or dark
   theme through the same tokens as every other page. */
export const IELTS_SKIN = `
  .ix { position: fixed; inset: 0; z-index: 130; display: flex; flex-direction: column;
    background: var(--paper); color: var(--ink);
    font-family: var(--font-sans), "Segoe UI", system-ui, sans-serif; font-size: 17px; line-height: 1.55; }
  .ix *, .ix *::before, .ix *::after { box-sizing: border-box; }
  .ix button, .ix h1, .ix h2, .ix h3, .ix h4 { font-family: inherit; }
  .ix ::selection { background: var(--ink); color: var(--inv); }

  /* ---------- top bar ---------- */
  .ix-bar { flex: none; height: 68px; display: flex; align-items: center; gap: 14px; padding: 0 22px;
    background: var(--paper); border-bottom: 1px solid var(--line); box-shadow: 0 1px 0 var(--line); }
  .ix-title { font-weight: 700; font-size: 21px; letter-spacing: .02em; text-transform: uppercase; flex: 1; min-width: 0;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .ix-timer { flex: none; background: var(--paper-2); border: 1px solid var(--line); border-radius: 12px;
    padding: 9px 18px; font-size: 19px; font-weight: 700; font-variant-numeric: tabular-nums; cursor: pointer; }
  .ix-timer.late { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ix-timer.flash { animation: ixFlash .25s steps(1) 12; }
  @keyframes ixFlash { 0%, 49% { background: var(--ink); color: var(--inv); } 50%, 100% { background: var(--paper-2); color: var(--ink); } }
  .ix-ic { flex: none; width: 40px; height: 40px; display: grid; place-items: center; border: none; background: none;
    color: var(--ink); border-radius: 10px; cursor: pointer; }
  .ix-ic:hover { background: var(--paper-2); }
  .ix-ic svg { width: 22px; height: 22px; }
  .ix-finish { flex: none; border: 1px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 12px;
    padding: 11px 22px; font-size: 16px; font-weight: 600; cursor: pointer; }
  .ix-finish:hover { filter: brightness(1.15); }
  .ix-finish:disabled { opacity: .55; cursor: default; }
  .ix-vol { flex: none; display: flex; align-items: center; gap: 8px; color: var(--ink-2); }
  .ix-vol svg { width: 20px; height: 20px; }
  .ix-vol input { width: 110px; accent-color: var(--ink); }
  @media (max-width: 760px) { .ix-bar { padding: 0 12px; gap: 8px; } .ix-title { font-size: 16px; }
    .ix-timer { font-size: 15px; padding: 7px 12px; } .ix-vol input { width: 70px; } .ix-finish { padding: 9px 14px; font-size: 14px; } }

  /* ---------- the part banner ---------- */
  .ix-part { flex: none; margin: 18px 22px 0; background: var(--paper-2); border: 1px solid var(--line); border-radius: 12px;
    padding: 18px 22px; }
  .ix-part b { display: block; font-size: 19px; font-weight: 700; font-family: inherit; }
  .ix-part span { display: block; margin-top: 2px; color: var(--ink-2); }

  /* ---------- the body ---------- */
  .ix-body { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .ix-split { flex: 1; min-height: 0; display: grid; grid-template-columns: var(--split, 50%) 10px 1fr; margin-top: 14px; }
  .ix-pane { min-height: 0; overflow-y: auto; padding: 8px 22px 110px; }
  .ix-handle { position: relative; cursor: col-resize; background: transparent; }
  .ix-handle::before { content: ""; position: absolute; top: 0; bottom: 0; left: 4px; width: 2px; background: var(--line); }
  .ix-handle::after { content: "⠿"; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
    width: 22px; height: 30px; display: grid; place-items: center; border-radius: 6px; background: var(--paper);
    border: 1px solid var(--line-strong); color: var(--ink-3); font-size: 12px; }
  .ix-one { flex: 1; min-height: 0; overflow-y: auto; padding: 14px 22px 120px; }
  .ix-one .ix-wrap { max-width: 1400px; margin: 0 auto; }
  @media (max-width: 1000px) {
    .ix-split { grid-template-columns: 1fr; grid-template-rows: minmax(0, 46%) 10px minmax(0, 1fr); }
    .ix-handle { cursor: row-resize; }
    .ix-handle::before { left: 0; right: 0; top: 4px; bottom: auto; height: 2px; width: auto; }
  }

  /* ---------- the passage ---------- */
  .ix-pt { font-size: 22px; font-weight: 800; text-transform: uppercase; letter-spacing: .01em; margin: 14px 0 12px; }
  .ix-pi { font-style: italic; color: var(--ink-2); margin-bottom: 14px; }
  .ix-pi b { font-style: normal; }
  .ix-ptitle { text-align: center; font-size: 25px; font-weight: 700; margin: 14px 0 12px; }
  .ix-psub { text-align: center; font-style: italic; color: var(--ink-2); margin-bottom: 12px; }
  .ix-para { margin: 0 0 16px; text-align: left; }
  .ix-para i { font-style: normal; font-weight: 700; margin-right: 8px; }
  .ix-fig { margin: 18px 0; border: 1px solid var(--line); border-radius: 12px; padding: 14px; background: var(--paper); }
  .ix-fig svg { display: block; width: 100%; height: auto; color: var(--ink); }
  .ix-fig figcaption { margin-top: 8px; font-size: 14px; color: var(--ink-3); text-align: center; }
  .ix-gloss { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--line); font-size: 15px; color: var(--ink-2); }
  .ix-gloss b { color: var(--ink); }
  .ix-hl { background: color-mix(in srgb, var(--ink) 30%, transparent); color: inherit; border-radius: 2px;
    box-shadow: 0 -2px 0 color-mix(in srgb, var(--ink) 45%, transparent) inset; }
  .ix-hl.noted { cursor: pointer; box-shadow: 0 -3px 0 var(--ink) inset; }
  .ix-hl.noted::after { content: "•"; vertical-align: super; font-size: 12px; line-height: 0; }
  .ix-tools { position: fixed; z-index: 160; display: flex; gap: 2px; padding: 4px; background: var(--ink); color: var(--inv);
    border-radius: 12px; box-shadow: var(--shadow-md); }
  .ix-tools button { background: none; border: none; color: inherit; font: inherit; font-size: 14px; font-weight: 600;
    padding: 7px 12px; border-radius: 8px; cursor: pointer; }
  .ix-tools button:hover:not(:disabled) { background: color-mix(in srgb, var(--inv) 18%, transparent); }
  .ix-tools button:disabled { opacity: .4; cursor: default; }
  .ix-notebox { position: fixed; z-index: 161; width: 300px; background: var(--paper); border: 1.5px solid var(--ink);
    border-radius: 12px; box-shadow: var(--shadow-md); overflow: hidden; }
  .ix-notebox .hd { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; font-size: 13px; font-weight: 700;
    border-bottom: 1px solid var(--line); }
  .ix-notebox .hd button { border: none; background: var(--ink); color: var(--inv); border-radius: 100px; padding: 4px 12px; font: inherit; font-size: 12px; cursor: pointer; }
  .ix-notebox textarea { width: 100%; height: 96px; border: none; background: none; resize: none; padding: 10px 12px; font: inherit; font-size: 15px; outline: none; color: var(--ink); }
  .ix-rev { flex: none; display: inline-flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; cursor: pointer;
    border: 1px solid var(--line-strong); border-radius: 10px; padding: 8px 12px; margin-right: 6px; white-space: nowrap; }
  .ix-rev input { width: 18px; height: 18px; accent-color: var(--ink); }
  .ix-rev.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }

  /* ---------- a question group ---------- */
  .ix-grp { margin: 10px 0 34px; }
  .ix-gh { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
  .ix-gh h2 { font-family: inherit; font-size: 22px; font-weight: 700; margin: 0; flex: 1; letter-spacing: 0; }
  .ix-help { display: inline-flex; align-items: center; gap: 5px; background: none; border: none; color: var(--ink);
    font-size: 17px; cursor: pointer; padding: 4px 6px; border-radius: 8px; }
  .ix-help:hover { background: var(--paper-2); }
  .ix-help svg { width: 20px; height: 20px; }
  .ix-ins { margin-bottom: 14px; color: var(--ink); }
  .ix-ins b { font-weight: 700; }
  .ix-ins em { font-style: italic; }
  .ix-legend { margin: 12px 0 16px; font-style: italic; }
  .ix-legend div { display: flex; gap: 14px; }
  .ix-legend b { font-style: italic; font-weight: 800; min-width: 110px; }
  .ix-card { background: var(--paper-2); border: 1px solid var(--line); border-radius: 12px; padding: 18px 20px; }
  .ix-card + .ix-card { margin-top: 12px; }

  /* a statement with a dropdown at its end */
  .ix-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 7px 0; scroll-margin: 90px; }
  .ix-row.cur > .ix-stem { text-decoration: underline; text-decoration-color: var(--line-strong); text-underline-offset: 4px; }
  .ix-row .ix-stem { flex: 0 1 auto; }
  .ix-n { display: inline-block; min-width: 26px; font-weight: 700; margin-right: 4px; }
  .ix-sel { appearance: none; -webkit-appearance: none; border: 2px solid var(--line-strong); background: var(--paper);
    color: var(--ink-3); border-radius: 8px; padding: 5px 34px 5px 14px; font: inherit; font-size: 16px; cursor: pointer;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'><path d='M6 9l6 6 6-6'/></svg>");
    background-repeat: no-repeat; background-position: right 12px center; min-width: 118px; }
  .ix-sel.on { color: var(--ink); border-color: var(--ink); font-weight: 600; }
  .ix-sel:focus { outline: none; box-shadow: var(--ring); border-color: var(--ink); }
  .ix-sel.right { border-color: var(--ink); color: var(--ink); font-weight: 700; }
  .ix-sel.wrong { border-color: var(--line-strong); color: var(--ink-3); text-decoration: line-through; }

  /* the flag on a hard question */
  .ix-flag { display: inline-flex; align-items: center; gap: 5px; margin-left: 10px; border: 1px solid var(--line-strong);
    background: var(--paper); color: var(--ink-3); border-radius: 100px; padding: 3px 10px 3px 8px; font: inherit; font-size: 12.5px;
    font-weight: 600; cursor: pointer; vertical-align: middle; opacity: .75; }
  .ix-flag svg { width: 14px; height: 14px; }
  .ix-flag:hover { opacity: 1; border-color: var(--ink); color: var(--ink); }
  .ix-flag.on { opacity: 1; background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ix-row.flagged, .ix-mc.flagged, .ix-line.flagged { box-shadow: -4px 0 0 var(--ink); padding-left: 12px; margin-left: -12px; border-radius: 4px; }
  .ix-chip.rev::after { content: ""; position: absolute; right: -2px; top: -2px; width: 10px; height: 10px; border-radius: 50%; background: var(--ink); border: 2px solid var(--paper); }

  /* multiple choice */
  .ix-mc { padding: 10px 0 14px; scroll-margin: 90px; }
  .ix-mc .ix-stem { font-weight: 500; }
  .ix-mc.cur .ix-n { outline: 2px solid var(--ink); outline-offset: 3px; border-radius: 6px; }
  .ix-opts { list-style: none; margin: 8px 0 0 26px; padding: 0; }
  .ix-opts label { display: flex; align-items: flex-start; gap: 12px; padding: 6px 4px; cursor: pointer; border-radius: 8px; font-weight: 600; }
  .ix-opts label:hover { background: color-mix(in srgb, var(--ink) 5%, transparent); }
  .ix-opts input { flex: none; width: 20px; height: 20px; margin-top: 3px; accent-color: var(--ink); cursor: pointer; }
  .ix-opts li.key label { color: var(--ink); font-weight: 700; }
  .ix-opts li.bad label { color: var(--ink-3); text-decoration: line-through; }

  /* a gap inside a sentence */
  .ix-gap { display: inline-block; vertical-align: middle; margin: 0 4px; }
  .ix-gap input { width: 140px; height: 32px; border: 1px solid var(--line); border-radius: 6px; background: var(--paper);
    color: var(--ink); font: inherit; font-size: 16px; text-align: center; padding: 0 10px; outline: none; }
  .ix-gap input::placeholder { color: var(--ink-4); }
  .ix-gap input:focus { border-color: var(--ink); box-shadow: var(--ring); }
  .ix-gap.cur input { border-color: var(--ink); }
  .ix-gap.right input { border-color: var(--ink); color: var(--ink); font-weight: 700; }
  .ix-gap.wrong input { border-color: var(--line-strong); color: var(--ink-3); text-decoration: line-through; }
  .ix-line { padding: 6px 0; scroll-margin: 90px; }
  .ix-note-title { text-align: center; font-size: 22px; font-weight: 700; margin: 4px 0 18px; }
  .ix-note-h { font-weight: 700; margin: 14px 0 6px; }
  .ix-note-h:first-child { margin-top: 0; }

  /* drag and drop */
  /* the options box may not swallow the width: the question column keeps
     at least 300px and the pool wraps its pills */
  .ix-dnd { display: grid; grid-template-columns: minmax(300px, 1fr) minmax(320px, 1.4fr); gap: 24px; align-items: start; }
  .ix-dnd > div:first-child { min-width: 0; }
  .ix-dnd .ix-line { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
  @media (max-width: 960px) { .ix-dnd { grid-template-columns: 1fr; } }
  .ix-dnd-title { text-align: center; font-size: 22px; font-weight: 700; margin: 4px 0 18px; }
  .ix-slot { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 128px; min-height: 34px;
    border: 2px dashed var(--line-strong); border-radius: 8px; padding: 2px 10px; vertical-align: middle; margin: 0 6px;
    color: var(--ink-4); font-size: 15px; cursor: pointer; background: var(--paper); }
  .ix-slot.live { border-style: solid; border-color: var(--ink); box-shadow: var(--ring); }
  .ix-slot.full { border-style: solid; border-color: var(--ink); color: var(--ink); font-weight: 600; }
  .ix-slot.full i { font-style: normal; color: var(--ink-4); font-weight: 400; }
  .ix-slot.cur { border-color: var(--ink); }
  .ix-slot.right { border-color: var(--ink); color: var(--ink); font-weight: 700; }
  .ix-slot.wrong { border-color: var(--line-strong); color: var(--ink-3); text-decoration: line-through; }
  .ix-pool { border: 1px solid var(--line); border-radius: 12px; padding: 12px; background: var(--paper); min-width: 0; max-width: 100%; }
  .ix-pool h4 { margin: 0 0 8px; font-size: 18px; font-weight: 600; }
  .ix-pill { display: inline-block; margin: 5px 4px; border: 1px solid var(--line); background: var(--paper); border-radius: 8px;
    padding: 6px 14px; cursor: grab; user-select: none; font-size: 16px; }
  .ix-pill:hover { border-color: var(--ink); }
  .ix-pill.up { border-color: var(--ink); background: var(--ink); color: var(--inv); }
  .ix-pill.used { opacity: .35; cursor: default; }
  .ix-pill:active { cursor: grabbing; }

  /* a reference list (people, headings, options) */
  .ix-ref { margin-top: 16px; border: 1px solid var(--line); border-radius: 8px; padding: 14px 18px; background: var(--paper); }
  .ix-ref h4 { margin: 0 0 8px; text-align: center; font-size: 18px; font-weight: 700; }
  .ix-ref div { padding: 2px 0; }
  .ix-ref b { display: inline-block; min-width: 26px; font-weight: 700; }

  /* the marked paper: the answer under each question */
  .ix-ans { margin: 4px 0 8px 26px; font-size: 15px; color: var(--ink-2); }
  .ix-ans b { color: var(--ink); }
  .ix-ans.ok b { color: var(--ink); }
  .ix-ans.no b { color: var(--ink-3); text-decoration: line-through; }

  /* ---------- bottom bar ---------- */
  .ix-foot { flex: none; min-height: 70px; display: flex; align-items: center; gap: 24px; padding: 8px 20px;
    background: var(--paper); border-top: 1px solid var(--line); box-shadow: 0 -4px 14px rgba(0,0,0,.05); overflow-x: auto; }
  .ix-fp { display: flex; align-items: center; gap: 8px; flex: none; }
  .ix-fp .lbl { font-weight: 700; font-size: 18px; margin-right: 6px; white-space: nowrap; }
  .ix-fp .sum { color: var(--ink-3); font-size: 17px; white-space: nowrap; }
  .ix-fp.on .lbl { font-weight: 800; }
  .ix-fp:not(.on) { cursor: pointer; padding: 6px 10px; border-radius: 10px; }
  .ix-fp:not(.on):hover { background: var(--paper-2); }
  .ix-chip { position: relative; width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--line);
    background: var(--paper-2); color: var(--ink); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; flex: none; }
  .ix-chip::before { content: ""; position: absolute; left: 10px; right: 10px; top: -7px; height: 3px; border-radius: 2px;
    background: var(--line); }
  .ix-chip.done { border-color: var(--ink); background: var(--paper); }
  .ix-chip.done::before { background: var(--ink); }
  .ix-chip.cur { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ix-chip.rev { border-style: dashed; border-color: var(--ink); }
  .ix-arrows { position: absolute; right: 18px; bottom: 82px; display: flex; gap: 10px; z-index: 2; }
  .ix-arrows button { width: 52px; height: 48px; border-radius: 14px; border: none; background: var(--ink); color: var(--inv);
    cursor: pointer; display: grid; place-items: center; box-shadow: var(--shadow-md); }
  .ix-arrows button:disabled { opacity: .35; cursor: default; }
  .ix-arrows svg { width: 22px; height: 22px; }

  /* ---------- dialogs ---------- */
  .ix-modal { position: fixed; inset: 0; z-index: 150; background: rgba(0,0,0,.45); display: grid; place-items: center; padding: 20px; }
  .ix-modal-in { background: var(--paper); border: 1px solid var(--line-strong); border-radius: 16px; padding: 24px 26px;
    max-width: 560px; width: 100%; color: var(--ink); box-shadow: var(--shadow-lg); font-size: 16px; }
  .ix-modal-in h3 { font-size: 21px; font-weight: 700; margin: 0 0 12px; }
  .ix-modal-in p { margin: 0 0 10px; color: var(--ink-2); }
  .ix-modal-in p b { color: var(--ink); }
  .ix-modal-acts { display: flex; gap: 10px; justify-content: flex-end; margin-top: 18px; flex-wrap: wrap; }
  .ix-modal-acts button { border: 1px solid var(--line-strong); border-radius: 12px; padding: 10px 20px; background: var(--paper);
    color: var(--ink); font: inherit; font-weight: 600; cursor: pointer; }
  .ix-modal-acts button.pri { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .ix-modal-acts button:disabled { opacity: .5; cursor: default; }

  /* ---------- writing ---------- */
  .ix-wtask { margin-bottom: 18px; }
  .ix-wtask h3 { font-size: 22px; font-weight: 800; margin: 14px 0 10px; }
  .ix-wtask p { margin: 0 0 12px; white-space: pre-line; }
  .ix-wtabs { display: flex; gap: 8px; margin: 0 22px; padding-top: 14px; }
  .ix-wtab { border: 1px solid var(--line); background: var(--paper-2); color: var(--ink-2); border-radius: 10px 10px 0 0;
    padding: 10px 20px; font: inherit; font-weight: 600; cursor: pointer; }
  .ix-wtab.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ix-wtab .wc { margin-left: 8px; font-weight: 400; opacity: .8; font-size: 14px; }
  .ix-split.is-writing .ix-pane { padding-bottom: 26px; }
  .ix-write { display: flex; flex-direction: column; height: 100%; min-height: 0; }
  .ix-write textarea { flex: 1; min-height: 320px; width: 100%; resize: none; border: 1px solid var(--line-strong); border-radius: 12px;
    padding: 18px 20px; background: var(--paper); color: var(--ink); font: inherit; font-size: 17px; line-height: 1.65; outline: none; }
  .ix-write textarea:focus { border-color: var(--ink); box-shadow: var(--ring); }
  .ix-wbar { display: flex; align-items: center; gap: 14px; padding: 10px 2px 0; color: var(--ink-3); font-size: 15px; }
  .ix-wbar b { color: var(--ink); font-size: 17px; }
  .ix-wbar .short { color: var(--ink-3); }
  .ix-wbar .ok { color: var(--ink); }
`;

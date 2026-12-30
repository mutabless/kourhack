// ==UserScript==
// @name         Starline Unity
// @namespace    local.unity.starline
// @version      1.16.0
// @description  Unified menu: Legit, Rage, Visuals, Camera, Misc and Players. Local Photon pose, configurable bindings and profiles.
// @match        *://*/*
// @run-at       document-start
// @grant        none
// @sandbox      raw
// ==/UserScript==

(() => {
'use strict';
const STARLINE_MENU_CSS = "#starline-menu {\n  all: initial;\n  position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none;\n  margin: 0; padding: 0; border: 0; background: transparent; overflow: visible;\n  z-index: 2147483647; pointer-events: none; isolation: isolate;\n  font-size: 16px; font-weight: 400; line-height: normal; text-align: left;\n  letter-spacing: normal; text-transform: none; color-scheme: dark;\n}\n#starline-menu[hidden], #starline-menu [hidden] { display: none !important; }\n#starline-menu::backdrop { background: transparent; pointer-events: none; }\n#starline-menu :where(div, span, i, b, button, input, select, form, label, ul, li, p, h2) { all: unset; box-sizing: border-box; }\n#starline-menu :where(div, form, ul, li, p, h2) { display: block; }\n#starline-menu :where(button, input, select) { font: inherit; color: inherit; }\n/* Consolas metric-compatible fallback for macOS / Linux:\n   Consolas advance = 0.55em, most other monos = 0.60em -> shrink to match widths 1:1 */\n@font-face {\n  font-family: \"Starline Consolas Fallback\";\n  src: local(\"Menlo\"), local(\"Monaco\"), local(\"DejaVu Sans Mono\"), local(\"Liberation Mono\"),\n       local(\"Cascadia Mono\"), local(\"Courier New\");\n  size-adjust: 91.6%;\n}\n@font-face {\n  font-family: \"Starline Consolas Fallback\";\n  font-weight: 700;\n  src: local(\"Menlo Bold\"), local(\"DejaVu Sans Mono Bold\"), local(\"Liberation Mono Bold\"), local(\"Courier New Bold\");\n  size-adjust: 91.6%;\n}\n\n/* Geometry uses the original menu's logical pixels. */\n#starline-menu {\n  --accent: rgb(144,154,206);\n  --win: #111214;\n  --grp: #0f1012;\n  --brd: #21232c;\n  --text: #d2d4db;\n\n  --text76: #a0a1a6; --text80: #a8a9af; --text90: #bdbfc5; --text92: #c1c3c9;\n  --acc82: #767ea9; --acc86: #7c84b1; --acc90: #828bb9; --acc104: #969fd6;\n  --acc106: #99a3da; --acc108: #9ba6de; --acc112: #a1ace6; --brd118: #272934;\n\n  --dim: color-mix(in srgb, var(--win), var(--text) 52%);\n  --band: color-mix(in srgb, var(--win), #fff 1.5%);\n  --mono: Consolas, \"Starline Consolas Fallback\", monospace;\n  --shadow: 0 1px 3px rgba(0,0,0,.30), 0 8px 12px -2px rgba(0,0,0,.42);\n  --tr: .12s ease-out;\n}\n\n#starline-menu * { box-sizing: border-box; margin: 0; padding: 0; }\n#starline-menu {\n  font-family: var(--mono);\n  -webkit-font-smoothing: antialiased;\n  -moz-osx-font-smoothing: grayscale;\n  user-select: none; -webkit-user-select: none;\n  cursor: default;\n  color: var(--text);\n}\n#starline-menu #stage { position: absolute; left: 0; top: 0; transform-origin: 0 0; }\n\n/* fonts (Renderer::initFactories) */\n#starline-menu .m10 { font-size: 10.5px; }\n#starline-menu .m11 { font-size: 11.5px; }\n#starline-menu .m12 { font-size: 12.5px; }\n#starline-menu .m12b { font-size: 12.5px; font-weight: 700; }\n#starline-menu .m13 { font-size: 14px; font-weight: 600; }\n\n#starline-menu .t { position: absolute; white-space: pre; overflow: hidden; pointer-events: none; }\n#starline-menu *::before, #starline-menu *::after { pointer-events: none; }\n#starline-menu .ell { text-overflow: ellipsis; }\n#starline-menu .ico { position: absolute; overflow: visible; pointer-events: none; }\n\n/* ------------------------------------------------------------------ window */\n#starline-menu .win {\n  position: absolute; width: 660px; height: 462px;\n  border-radius: 5px; background: var(--win);\n  box-shadow: inset 0 0 0 1px var(--brd), var(--shadow);\n  transition: opacity .2s ease-out;\n  isolation: isolate;\n}\n#starline-menu .win.hidden { opacity: 0; pointer-events: none; }\n#starline-menu .band { position: absolute; left: 1px; width: 658px; background: var(--band); }\n#starline-menu .band.head { top: 1px; height: 53px; border-radius: 4px 4px 0 0; }\n#starline-menu .band.foot { top: 428px; height: 33px; border-radius: 0 0 4px 4px; }\n#starline-menu .hl { position: absolute; left: 1px; width: 658px; height: 1px; background: color-mix(in srgb, var(--win), var(--brd) 85%); }\n#starline-menu .vl { position: absolute; left: 102px; top: 1px; width: 1px; height: 53px; background: color-mix(in srgb, var(--win), var(--brd) 85%); }\n\n/* main tabs */\n#starline-menu .tab { position: absolute; top: 4px; width: 63px; height: 48px; color: var(--dim); transition: color var(--tr); }\n#starline-menu .tab.active { color: var(--accent); }\n#starline-menu .live .tab:not(.active):hover {\n  color: color-mix(in srgb, color-mix(in srgb, var(--dim), var(--accent) 35.75%), #fff 45%);\n}\n\n/* glow underline (Renderer::drawGlowLineH) */\n#starline-menu .glow { position: absolute; width: 0; height: 0; pointer-events: none; }\n#starline-menu .glow.anim { transition: left .24s cubic-bezier(.22,.8,.3,1); }\n#starline-menu .glow::before, #starline-menu .glow::after { content: ''; position: absolute; }\n#starline-menu .glow::before {\n  left: calc(var(--hw) * -1); width: calc(var(--hw) * 2); top: -.6px; height: 1.2px;\n  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--accent) 95%, transparent), transparent);\n}\n#starline-menu .glow::after {\n  left: calc(var(--hw) * -.85); width: calc(var(--hw) * 1.7); top: -2px; height: 4px;\n  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--accent) 18%, transparent), transparent);\n}\n\n/* top-right utility icons */\n#starline-menu .ub { position: absolute; width: 22px; height: 24px; color: var(--dim); }\n#starline-menu .live .ub:hover, #starline-menu .ub.on { color: var(--accent); }\n#starline-menu .help { position: absolute; width: 26px; height: 26px; }\n#starline-menu .help i {\n  position: absolute; left: .5px; top: .5px; width: 25px; height: 25px; border-radius: 50%;\n  background: color-mix(in srgb, var(--accent), #4e5a7a 45%);\n}\n#starline-menu .live .help:hover i { background: var(--accent); }\n#starline-menu .help .t { color: #13151b; }\n\n/* sub tabs */\n#starline-menu .sub { position: absolute; top: 428px; width: 165px; height: 34px; line-height: 34px; text-align: center;\n       color: color-mix(in srgb, var(--win), var(--text) 45%); white-space: pre; overflow: hidden; }\n#starline-menu .live .sub:hover { color: var(--text); }\n#starline-menu .sub.on, #starline-menu .live .sub.on:hover { color: var(--accent); }\n\n#starline-menu .body { position: absolute; left: 10px; top: 64px; width: 640px; height: 354px; overflow: hidden; }\n\n/* ------------------------------------------------------------------ groupbox */\n#starline-menu .gb { position: absolute; border-radius: 3px; background: var(--grp);\n      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--grp), var(--brd) 78%); }\n#starline-menu .gb-t { color: color-mix(in srgb, var(--grp), var(--text) 44%); }\n#starline-menu .gb-s { position: absolute; left: 1px; right: 1px; top: 25px; height: 1px; background: color-mix(in srgb, var(--grp), var(--brd) 62%); }\n\n#starline-menu .row { position: absolute; }\n\n/* checkbox row */\n#starline-menu .cb-lbl { position: absolute; left: 0; top: 0; height: 20.5px; display: flex; align-items: center;\n          white-space: pre; overflow: hidden; font-size: 12.5px; color: var(--text76); transition: color var(--tr); }\n#starline-menu .cbr.on .cb-lbl { color: var(--text); }\n#starline-menu .live .cbr:hover .cb-lbl { color: color-mix(in srgb, var(--text76), #f6f7fb 72%); }\n#starline-menu .live .cbr.on:hover .cb-lbl { color: color-mix(in srgb, var(--text), #f6f7fb 72%); }\n#starline-menu .chev { position: relative; flex: none; width: 16px; height: 20.5px; margin-left: 3px; color: color-mix(in srgb, var(--grp), var(--text) 42%); }\n#starline-menu .live .chev:hover { color: var(--accent); }\n\n#starline-menu .cbx { position: absolute; right: 0; top: 3px; width: 13px; height: 13px; border-radius: 2.5px;\n       background: color-mix(in srgb, var(--grp), var(--brd) 45%); transition: background-color var(--tr); }\n#starline-menu .live .cbr:hover .cbx { background: color-mix(in srgb, var(--grp), var(--brd) 90%); }\n#starline-menu .cbx > i { position: absolute; inset: 0; border-radius: inherit; opacity: 0; transition: opacity var(--tr);\n           background: linear-gradient(var(--acc106), var(--acc90)); }\n#starline-menu .cbx > b { position: absolute; inset: 0; border-radius: inherit; border: 1px solid var(--brd); transition: border-color var(--tr); }\n#starline-menu .cbx .ico { color: #111217; opacity: 0; transition: opacity var(--tr); z-index: 1; }\n#starline-menu .cbr.on .cbx > i, #starline-menu .cbr.on .cbx .ico { opacity: 1; }\n#starline-menu .cbr.on .cbx > b { border-color: var(--acc112); }\n\n#starline-menu .sw { position: absolute; right: 18px; top: 3px; width: 13px; height: 13px; border-radius: 2px; }\n#starline-menu .sw::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 1px solid var(--brd); }\n#starline-menu .live .sw:hover::after { border-color: rgba(255,255,255,.8); }\n\n#starline-menu .bind { position: absolute; top: 2px; height: 16.5px; line-height: 16.5px; min-width: 22px; padding: 0 3px;\n        text-align: center; white-space: pre; border-radius: 2px; opacity: 0;\n        color: color-mix(in srgb, var(--grp), var(--text) 48%); transition: opacity var(--tr); }\n#starline-menu .live .cbr:hover .bind { opacity: .85; }\n#starline-menu .bind.bound, #starline-menu .live .cbr:hover .bind.bound { opacity: 1; }\n#starline-menu .bind:focus-visible { opacity: 1; }\n#starline-menu .bind { max-width: 90px; overflow: hidden; text-overflow: ellipsis; }\n#starline-menu .bind.act { color: var(--accent); }\n#starline-menu .live .bind:hover { background: color-mix(in srgb, var(--accent) 20%, transparent); }\n#starline-menu .live .bind:not(.act):hover { color: #fff; }\n\n/* multi-select row */\n#starline-menu .msr { display: flex; height: 20.5px; line-height: 20.5px; white-space: pre; }\n#starline-menu .msr .l { flex: none; font-size: 12.5px; color: var(--text); transition: color var(--tr); }\n#starline-menu .msr .v { flex: 1; min-width: 0; margin-left: 10px; overflow: hidden; font-size: 11.5px;\n          color: color-mix(in srgb, var(--grp), var(--text) 50%); transition: color var(--tr); }\n#starline-menu .msr::after { content: ''; position: absolute; right: -2px; top: 0; width: 24px; height: 100%;\n              background: linear-gradient(90deg, color-mix(in srgb, var(--grp) 0%, transparent), var(--grp)); }\n#starline-menu .live .msr:hover .l { color: color-mix(in srgb, var(--text), #fff 75%); }\n#starline-menu .live .msr:hover .v { color: var(--text); }\n\n/* dropdown row */\n#starline-menu .ddr .l { position: absolute; left: 0; top: 0; height: 23px; line-height: 23px; white-space: pre; overflow: hidden;\n          font-size: 12.5px; color: var(--text92); transition: color var(--tr); }\n#starline-menu .live .ddr:hover .l { color: color-mix(in srgb, var(--text92), #fff 70%); }\n#starline-menu .ddr .bx { position: absolute; top: 2px; height: 19px; border-radius: 2.5px;\n           background: color-mix(in srgb, var(--grp), var(--brd) 35%); transition: background-color var(--tr); }\n#starline-menu .ddr .bx::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 1px solid var(--brd); }\n#starline-menu .live .ddr:hover .bx { background: color-mix(in srgb, var(--grp), var(--brd) 75%); }\n#starline-menu .ddr .bx .v { left: 6px; top: 0; height: 19px; line-height: 19px; font-size: 11.5px; color: var(--text); }\n#starline-menu .ddr .bx .ico { color: color-mix(in srgb, var(--grp), var(--text) 50%); }\n\n/* slider row */\n#starline-menu .slr .l { position: absolute; left: 0; top: 0; height: 15px; line-height: 15px; white-space: pre; overflow: hidden;\n          font-size: 11.5px; color: var(--text92); transition: color var(--tr); }\n#starline-menu .slr .vv { position: absolute; top: 0; height: 15px; line-height: 15px; white-space: pre; overflow: hidden; text-align: right;\n           font-size: 11.5px; color: color-mix(in srgb, var(--grp), var(--text) 60%); transition: color var(--tr); }\n#starline-menu .slr .trk { position: absolute; left: 0; top: 18px; height: 4px; border-radius: 2px;\n            background: color-mix(in srgb, var(--grp), var(--brd) 55%); }\n#starline-menu .slr .fil { position: absolute; left: 0; top: 0; height: 4px; border-radius: 2px;\n            background: linear-gradient(90deg, var(--acc86), var(--acc108)); }\n#starline-menu .slr .knob { position: absolute; top: 20px; width: 8px; height: 8px; border-radius: 50%;\n             background: #e8ebf4; border: 1px solid var(--accent);\n             transform: translate(-50%, -50%); transition: transform var(--tr); }\n#starline-menu .slr .hit { position: absolute; left: -2px; top: 11px; height: 16px; }\n#starline-menu .live .slr.hov .l, #starline-menu .slr.act .l { color: color-mix(in srgb, var(--text92), #fff 70%); }\n#starline-menu .live .slr.hov .vv, #starline-menu .slr.act .vv { color: color-mix(in srgb, color-mix(in srgb, var(--grp), var(--text) 60%), var(--accent) 85%); }\n#starline-menu .live .slr.hov .knob, #starline-menu .slr.act .knob { transform: translate(-50%, -50%) scale(1.3); }\n\n/* action button */\n#starline-menu .btn { position: absolute; border-radius: 3px; text-align: center; white-space: pre; overflow: hidden;\n       background: color-mix(in srgb, var(--win), var(--brd) 42%); color: var(--text);\n       transition: background-color .1s ease-out, color .1s ease-out; }\n#starline-menu .btn::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 1px solid var(--brd);\n              transition: border-color .1s ease-out; }\n#starline-menu .live .btn:hover { background: color-mix(in srgb, var(--win), var(--brd) 85%); color: color-mix(in srgb, var(--text), #fff 70%); }\n#starline-menu .live .btn:hover::after { border-color: color-mix(in srgb, var(--brd), var(--accent) 65%); }\n#starline-menu .btn.acc, #starline-menu .live .btn.acc:hover { color: #101116; }\n#starline-menu .btn.acc { background: var(--acc82); }\n#starline-menu .live .btn.acc:hover { background: var(--acc104); }\n#starline-menu .btn.acc::after, #starline-menu .live .btn.acc:hover::after { border-color: var(--acc112); }\n\n/* mini checkbox (popups) */\n#starline-menu .mcb .l { color: var(--text90); transition: color var(--tr); }\n#starline-menu .mcb.on .l { color: color-mix(in srgb, var(--text90), #fff 15%); }\n#starline-menu .live .mcb:hover .l { color: color-mix(in srgb, var(--text90), #fff 75%); }\n#starline-menu .live .mcb.on:hover .l { color: color-mix(in srgb, var(--text90), #fff 90%); }\n#starline-menu .mcbx { position: absolute; right: 0; width: 13px; height: 13px; border-radius: 2.5px;\n        background: color-mix(in srgb, var(--win), var(--brd) 45%); transition: background-color var(--tr); }\n#starline-menu .mcbx > b { position: absolute; inset: 0; border-radius: inherit; border: 1px solid var(--brd); transition: border-color var(--tr); }\n#starline-menu .mcbx .ico { color: #121318; opacity: 0; transition: opacity var(--tr); }\n#starline-menu .live .mcb:hover .mcbx { background: color-mix(in srgb, var(--win), var(--brd) 85%); }\n#starline-menu .mcb.on .mcbx, #starline-menu .live .mcb.on:hover .mcbx { background: var(--accent); }\n#starline-menu .mcb.on .mcbx > b { border-color: var(--acc112); }\n#starline-menu .mcb.on .mcbx .ico { opacity: 1; }\n\n/* list rows (player list / inventory / scripts ...) */\n#starline-menu .box { position: absolute; border-radius: 2.5px; }\n#starline-menu .box.stroke::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 1px solid var(--bc, var(--brd)); }\n\n/* ------------------------------------------------------------------ popups */\n#starline-menu .pop {\n  position: absolute; border-radius: 4px; z-index: 10; isolation: isolate;\n  background: color-mix(in srgb, var(--win), #181a22 15%);\n  box-shadow: inset 0 0 0 1px var(--brd118), var(--shadow);\n}\n#starline-menu .pop.anim { animation: starline-popin .085s linear; }\n@keyframes starline-popin { from { opacity: 0; } to { opacity: 1; } }\n#starline-menu .pl { position: absolute; height: 1px; background: var(--brd); }\n#starline-menu .acc-t { color: var(--accent); }\n\n#starline-menu .sv, #starline-menu .hue, #starline-menu .alp { position: absolute; }\n#starline-menu .sv { background-image: linear-gradient(to bottom, rgba(0,0,0,0), #000), linear-gradient(to right, #fff, rgba(255,255,255,0)); }\n#starline-menu .hue { background: linear-gradient(to bottom, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }\n#starline-menu .alp { background-color: #22242a;\n       background-image: conic-gradient(transparent 0 25%, #363942 0 50%, transparent 0 75%, #363942 0);\n       background-size: 12px 12px; }\n#starline-menu .alp > i { position: absolute; inset: 0; }\n#starline-menu .sv::after, #starline-menu .hue::after, #starline-menu .alp::after { content: ''; position: absolute; inset: 0; border: 1px solid var(--brd); }\n#starline-menu .mk { position: absolute; left: -1px; right: -1px; height: 4px; border: 1.2px solid #fff; z-index: 1; }\n\n#starline-menu .preset { position: absolute; border-radius: 3px; }\n#starline-menu .preset::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 1px solid var(--pb); }\n#starline-menu .live .preset:hover::after { border: 1.3px solid var(--pa); }\n#starline-menu .preset > i { position: absolute; left: 3px; right: 3px; top: 3px; height: 8px; border-radius: 2px; }\n\n#starline-menu .hovrow { position: absolute; border-radius: 2.5px; }\n#starline-menu .live .hovrow:hover { background: color-mix(in srgb, var(--accent) 12%, transparent); }\n#starline-menu .live .hovrow.s16:hover { background: color-mix(in srgb, var(--accent) 16%, transparent); }\n#starline-menu .hovrow .nm { color: var(--text); }\n#starline-menu .live .hovrow:hover .nm { color: #fff; }\n#starline-menu .hovrow .psw { position: absolute; border-radius: 2.5px; }\n#starline-menu .hovrow .psw::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 1px solid var(--brd); }\n#starline-menu .live .hovrow:hover .psw::after { border-color: #fff; }\n\n#starline-menu .ddi { position: absolute; border-radius: 2.5px; }\n#starline-menu .ddi .nm { color: var(--text); }\n#starline-menu .live .ddi:hover { background: color-mix(in srgb, var(--win), var(--brd) 65%); }\n#starline-menu .live .ddi:hover .nm { color: #fff; }\n#starline-menu .ddi.sel, #starline-menu .live .ddi.sel:hover { background: color-mix(in srgb, var(--accent) 18%, transparent); }\n#starline-menu .ddi.sel .nm, #starline-menu .live .ddi.sel:hover .nm { color: var(--accent); }\n\n/* player list / inventory hover fills */\n#starline-menu .plr { position: absolute; border-radius: 2.5px; }\n#starline-menu .live .plr:hover { background: color-mix(in srgb, var(--grp), var(--brd) 45%); }\n\n#starline-menu .inv { position: absolute; border-radius: 2.5px; background: color-mix(in srgb, var(--grp), var(--win) 50%); }\n#starline-menu .live .inv:hover { background: color-mix(in srgb, var(--grp), var(--brd) 55%); }\n#starline-menu .inv.sel, #starline-menu .live .inv.sel:hover { background: color-mix(in srgb, var(--accent) 16%, transparent); }\n#starline-menu .inv.sel::after { content: ''; position: absolute; inset: 0; border-radius: inherit; border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent); }\n#starline-menu .inv .nm { color: var(--text); }\n#starline-menu .inv.sel .nm { color: #fff; }\n\n\n/* ------------------------------------------------------------------ toast / hint */\n#starline-menu .toast {\n  position: absolute; height: 28px; line-height: 28px; padding: 0 16px 0 12px; white-space: pre;\n  border-radius: 3px; background: var(--win); color: var(--text);\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 65%, transparent), var(--shadow);\n  pointer-events: none; z-index: 11;\n}\n#starline-menu .toast::before { content: ''; position: absolute; left: 1px; top: 4px; width: 2px; height: 20px; background: var(--accent); }\n#starline-menu .hint { position: absolute; left: 14px; height: 18px; line-height: 18px; white-space: pre;\n        color: rgba(110,116,136,.55); opacity: 0; transition: opacity .1s; pointer-events: none; }\n#starline-menu .hint.show { opacity: 1; transition-delay: .2s; }\n\n#starline-menu .win, #starline-menu .pop { pointer-events: auto; }\n#starline-menu :focus-visible { outline: 1px solid var(--accent); outline-offset: 2px; }\n#starline-menu :disabled, #starline-menu [aria-disabled=\"true\"] { opacity: .4; cursor: not-allowed; }\n#starline-menu .sl-status, #starline-menu .sl-note { color: var(--dim); font-size: 10.5px; line-height: 16px; white-space: normal; overflow-wrap: anywhere; }\n#starline-menu .sl-alert, #starline-menu .sl-error { color: #e7aaa8; font-size: 10.5px; line-height: 16px; white-space: normal; overflow-wrap: anywhere; }\n#starline-menu .sl-readiness { color: var(--accent); }\n#starline-menu button.tab, #starline-menu button.help { background: none; border: 0; font: inherit; padding: 0; }\n#starline-menu .sl-panel { position: absolute; inset: 0; }\n#starline-menu .sl-preference-list { position: absolute; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--brd) var(--grp); }\n#starline-menu .sl-bind-row { position: relative; width: 304px; height: 24px; margin-bottom: 3px; background: color-mix(in srgb, var(--win), var(--brd) 25%); }\n#starline-menu .sl-preference-status { position: absolute; line-height: 15px; color: var(--dim); white-space: normal; overflow-wrap: anywhere; max-height: 72px; overflow-y: auto; }\n#starline-menu .sl-status { position: absolute; bottom: 7px; }\n#starline-menu .sl-note { line-height: 15px; }\n#starline-menu .sl-alert { position: absolute; top: 470px; }\n#starline-menu input[type=\"text\"], #starline-menu input[type=\"number\"] {\n  box-sizing: border-box; min-width: 0; height: 23px; padding: 2px 6px;\n  border: 1px solid var(--brd); border-radius: 2.5px;\n  background: color-mix(in srgb, var(--grp), var(--brd) 35%);\n  font: 11.5px var(--mono); color: var(--text); user-select: text; -webkit-user-select: text;\n}\n#starline-menu .sl-exact input, #starline-menu input.sl-exact {\n  width: 100%; height: 15px; padding: 0; border: 0; background: transparent;\n  text-align: right; font: inherit; color: inherit; pointer-events: auto;\n  appearance: textfield; -moz-appearance: textfield;\n}\n#starline-menu .sl-exact input::-webkit-inner-spin-button,\n#starline-menu .sl-exact input::-webkit-outer-spin-button,\n#starline-menu input.sl-exact::-webkit-inner-spin-button,\n#starline-menu input.sl-exact::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }\n#starline-menu .sl-pair { display: flex; gap: 6px; align-items: center; min-width: 0; }\n#starline-menu .sl-friend-form { position: absolute; left: 11px; top: 31px; right: 11px; }\n#starline-menu .sl-friend-form > label { display: block; font-size: 11.5px; margin-bottom: 6px; }\n#starline-menu .sl-friend-form input { flex: 1; width: 100%; }\n#starline-menu .sl-list { list-style: none; padding: 0; margin-top: 8px; max-height: 210px; overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: var(--brd) var(--grp); }\n#starline-menu .sl-friend-row { display: flex; align-items: center; gap: 8px; padding: 5px 2px; min-height: 30px; border-bottom: 1px solid var(--brd); font-size: 11.5px; }\n#starline-menu .sl-friend-row:hover { background: color-mix(in srgb, var(--grp), var(--brd) 45%); }\n#starline-menu .sl-friend-row[data-friend=\"true\"] .sl-name,\n#starline-menu button[data-player-action=\"friend\"][aria-pressed=\"true\"] { color: #4da3ff; }\n#starline-menu .sl-friend-row[data-priority=\"true\"] .sl-name,\n#starline-menu button[data-player-action=\"priority\"][aria-pressed=\"true\"] { color: #ff5269; }\n#starline-menu .sl-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n#starline-menu .sl-friend-form button, #starline-menu .sl-friend-row button {\n  position: relative; flex: none; padding: 2px 6px; height: 23px; border: 1px solid var(--brd); border-radius: 3px;\n  background: color-mix(in srgb, var(--win), var(--brd) 42%); font-size: 11.5px; color: var(--text); text-align: center;\n}\n#starline-menu .sl-friend-form button:hover, #starline-menu .sl-friend-row button:hover { background: color-mix(in srgb, var(--win), var(--brd) 85%); border-color: color-mix(in srgb, var(--brd), var(--accent) 65%); }\n";

const BUILD = 'ce6ab76ecd2b060b44d20e72d4318b9e.wasm.br';
const LEGIT_DEFAULTS = Object.freeze({ aim: false, silent: false, trigger: false, autoScope: false, autoStop: false,
    showFov: true, hitbox: 'head', fov: 8, smooth: 120, triggerDelay: 120 });
const AIM_FOV = Object.freeze({ min: 0.5, max: 180, step: 0.5 });
const SPEED_DEFAULTS = Object.freeze({ groundOverride: false, airOverride: false, groundSpeed: 10, airSpeed: 10,
    fly: false, flySpeed: 10 });
const STRAFE_DEFAULTS = Object.freeze({ targetSpeed: 100, control: 0.7, autoHop: false, ...SPEED_DEFAULTS });
const validSpeed = speed => Number.isFinite(speed) && Math.fround(speed) > 0 && Number.isFinite(Math.fround(speed));
const ESP_COLORS = Object.freeze({ enemyColor: '#00ff88', teammateColor: '#55caff', friendColor: '#4da3ff', priorityColor: '#ff5269' });
const validColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

function spreadAmplitude(instability, aiming, mode) {
    return mode === 10 ? 0 : Math.fround(Math.fround(instability * (aiming ? 0.5 : 1)) * Math.fround(0.0005));
}

// Source: starline/core.js
function createStarlineCore() {
    const definitions = new Map();
    const apis = new Map();
    const statuses = new Map();
    const subscribers = new Set();
    const pending = new WeakSet();
    const wrapped = new WeakMap();
    const originals = new WeakMap();
    const quitCallbacks = new WeakMap();
    const listeners = new AbortController();
    let currentModule = null;
    let latestModule = null;
    let opened = false;
    let stopped = false;
    let menu = null;
    let factory;
    let ownedGetter = null;
    let originalDescriptor;

    function changed(id) {
        if (stopped) return;
        for (const subscriber of subscribers) {
            try { subscriber(id); }
            catch (error) { console.error('[Starline] UI notification failed.', error); }
        }
    }

    function fail(id, error) {
        statuses.set(id, { state: 'error', message: error instanceof Error ? error.message : String(error) });
        changed(id);
        console.error(`[Starline] ${id}:`, error);
    }

    function matches(module) {
        if (typeof module?.codeUrl !== 'string') return false;
        try { return new URL(module.codeUrl, document.baseURI).pathname.split('/').pop() === BUILD; }
        catch { return false; }
    }

    function cleanupModule(module, quitting = false) {
        const record = quitCallbacks.get(module);
        if (!record) return;
        quitCallbacks.delete(module);
        const { callbacks, quit, hooks } = record;
        if (!quitting) {
            const index = module.deinitializers.indexOf(quit);
            if (index !== -1) module.deinitializers.splice(index, 1);
        }
        for (let index = callbacks.length - 1; index >= 0; index--) {
            try { callbacks[index](); }
            catch (error) { console.error('[Starline] Module cleanup failed.', error); }
        }
        // A module can stop itself while another module still owns the outer hook.
        // Unwind only callbacks we installed; never replace a newer external owner.
        for (const [name, links] of Object.entries(hooks)) {
            while (links.has(module[name])) module[name] = links.get(module[name]);
        }
        if (currentModule !== module) return;
        currentModule = null;
        for (const id of definitions.keys()) {
            apis.delete(id);
            statuses.set(id, { state: 'stopped', message: 'Unity has stopped.' });
            changed(id);
        }
        changed('runtime');
    }

    function attach(module) {
        if (stopped || latestModule !== module) return;
        if (currentModule) cleanupModule(currentModule);
        currentModule = module;
        const quit = () => cleanupModule(module, true);
        const hooks = { preMainLoop: new Map(), postMainLoop: new Map() };
        quitCallbacks.set(module, { callbacks: [], quit, hooks });
        // One owner unwinds all module hooks in reverse attachment order.
        module.deinitializers.push(quit);
        changed('runtime');
        for (const [id, initialize] of definitions) {
            const previousPre = module.preMainLoop;
            const previousPost = module.postMainLoop;
            try {
                initialize(module);
                if (!apis.has(id) && statuses.get(id)?.state !== 'stopped') {
                    throw new Error('Module did not publish its API after initialization.');
                }
            } catch (error) { fail(id, error); }
            finally {
                if (module.preMainLoop !== previousPre) hooks.preMainLoop.set(module.preMainLoop, previousPre);
                if (module.postMainLoop !== previousPost) hooks.postMainLoop.set(module.postMainLoop, previousPost);
            }
        }
    }

    function ready(module, result) {
        if (stopped || !matches(module) || pending.has(module)) return;
        pending.add(module);
        latestModule = module;
        Promise.resolve(result)
            .then(() => module.WebPlayer.WaitForInitialization())
            .then(() => attach(module))
            .catch(error => {
                if (stopped || latestModule !== module) return;
                for (const id of definitions.keys()) fail(id, error);
            });
    }

    function wrap(value) {
        if (typeof value !== 'function') return value;
        if (wrapped.has(value)) return wrapped.get(value);
        function wrapper(module) {
            let result;
            try { result = Reflect.apply(value, this, arguments); }
            catch (error) {
                if (matches(module)) for (const id of definitions.keys()) fail(id, error);
                throw error;
            }
            ready(module, result);
            return result;
        }
        wrapped.set(value, wrapper);
        wrapped.set(wrapper, wrapper);
        originals.set(wrapper, value);
        return wrapper;
    }

    function hookCurrentFactory() {
        if (stopped || ownedGetter) return;
        const current = window.unityFramework;
        const next = wrap(current);
        if (next === current) return;
        try {
            if (!Reflect.set(window, 'unityFramework', next)) {
                throw new Error('Cannot attach to unityFramework; reload without legacy userscripts.');
            }
        } catch (error) {
            for (const id of definitions.keys()) fail(id, error);
        }
    }

    function install(nextMenu) {
        menu = nextMenu;
        originalDescriptor = Object.getOwnPropertyDescriptor(window, 'unityFramework');
        if (!originalDescriptor || (originalDescriptor.configurable && !originalDescriptor.get && !originalDescriptor.set)) {
            factory = wrap(window.unityFramework);
            ownedGetter = () => factory;
            Object.defineProperty(window, 'unityFramework', {
                configurable: true,
                enumerable: originalDescriptor?.enumerable ?? true,
                get: ownedGetter,
                set(value) { factory = wrap(value); },
            });
        } else {
            // Preserve another loader's accessor; capture script load before its onload.
            hookCurrentFactory();
        }
        document.addEventListener('load', event => {
            if (event.target instanceof HTMLScriptElement) hookCurrentFactory();
        }, { capture: true, signal: listeners.signal });
        ready(window.unityInstance?.Module);
    }

    function restoreFactory() {
        const descriptor = Object.getOwnPropertyDescriptor(window, 'unityFramework');
        if (ownedGetter) {
            if (descriptor?.get !== ownedGetter) return;
            const value = originals.get(factory) || factory;
            Object.defineProperty(window, 'unityFramework', {
                configurable: originalDescriptor?.configurable ?? true,
                enumerable: originalDescriptor?.enumerable ?? true,
                writable: originalDescriptor?.writable ?? true,
                value,
            });
        } else {
            const current = window.unityFramework;
            if (originals.has(current)) Reflect.set(window, 'unityFramework', originals.get(current));
        }
    }

    function stop() {
        if (stopped) return;
        apis.get('preferences')?.destroy();
        menu?.destroy();
        stopped = true;
        listeners.abort();
        if (currentModule) cleanupModule(currentModule);
        try {
            apis.get('rage')?.destroy();
            apis.get('friends')?.destroy();
        }
        finally {
            apis.clear();
            subscribers.clear();
            restoreFactory();
        }
    }

    const core = Object.freeze({
        define(id, initialize) {
            if (definitions.has(id)) throw new Error(`Duplicate Starline module: ${id}`);
            definitions.set(id, initialize);
            statuses.set(id, { state: 'waiting', message: 'Waiting for Unity.' });
        },
        publish(id, api) {
            apis.set(id, api);
            statuses.set(id, { state: 'ready', message: '' });
            changed(id);
        },
        get: id => apis.get(id),
        remove(id, api) {
            if (apis.get(id) !== api) return;
            apis.delete(id);
            statuses.set(id, { state: 'stopped', message: 'Module has stopped.' });
            changed(id);
        },
        status(id) {
            const status = statuses.get(id);
            if (status?.state === 'ready' && apis.get(id)?.stopped) {
                return { state: 'stopped', message: 'Module has stopped; reload the game.' };
            }
            return status || { state: 'waiting', message: 'Waiting for Unity.' };
        },
        onQuit(module, callback) {
            const record = quitCallbacks.get(module);
            if (!record) throw new Error('Starline module cleanup registered outside attachment.');
            record.callbacks.push(callback);
        },
        changed,
        subscribe(subscriber) {
            subscribers.add(subscriber);
            return () => subscribers.delete(subscriber);
        },
        setMenuOpen(value) {
            if (opened === value) return;
            opened = value;
            changed('menu');
        },
        get menuOpen() { return opened; },
        get canvas() { return currentModule?.canvas || null; },
        get wasm() { return currentModule?.asm || null; },
        install,
        stop,
    });
    return core;
}

// Source: starline/modules/rage.js
const poseDefaults = Object.freeze({
    enabled: false, pitch: 'Down', customPitch: 45, yaw: 'Backwards', customYaw: 90, spin: 0,
});
const pitchModes = ['None', 'Down', 'Up', 'Zero', 'Custom'];
const yawModes = ['Backwards', 'Custom'];
const poseRanges = {
    customPitch: { min: -90, max: 90, step: 1, exact: true },
    customYaw: { min: -360, max: 360, step: 1, exact: true },
    spin: { min: -1440, max: 1440, step: 1, exact: true },
};

function validatePose(settings) {
    if (typeof settings.enabled !== 'boolean' || !pitchModes.includes(settings.pitch) || !yawModes.includes(settings.yaw)) {
        throw new TypeError('Invalid anti aim mode.');
    }
    for (const [key, { min, max }] of Object.entries(poseRanges)) {
        const value = settings[key];
        if (!Number.isInteger(value) || value < min || value > max) {
            throw new RangeError(`${key} must be an integer from ${min} to ${max}.`);
        }
    }
    return settings;
}

const ADS_DEFAULTS = Object.freeze({ enabled: true });
const RESPAWN_DEFAULTS = Object.freeze({ instant: false, auto: false });
const FIRING_DEFAULTS = Object.freeze({
    rapidFire: false, fireMultiplier: 2, noSpread: false,
    noRecoil: false, instantReload: false, noWeaponSway: false, noLandingShake: false,
});
const FIRE_MULTIPLIER = Object.freeze({ min: 2, max: 10, step: 1 });
const aspectRatios = Object.freeze({
    Native: 0, '5:4': 5 / 4, '4:3': 4 / 3, '3:2': 3 / 2,
    '16:10': 16 / 10, '16:9': 16 / 9, '21:9': 21 / 9, '32:9': 32 / 9,
});
const aspectPresets = Object.keys(aspectRatios);

function patchStarlineWasm(source) {
    function uleb(n) {
        const bytes = [];
        while (n >= 128) {
            bytes.push((n & 127) | 128);
            n >>>= 7;
        }
        return [...bytes, n];
    }

    // Only the verified build uses these offsets. Keep every function/table index intact.
    const edits = [];
    let growth = 0;
    function body(start, size, changes) {
        let delta = 0;
        for (const [offset, removed, bytes] of changes) {
            edits.push([start + offset, removed, bytes]);
            delta += bytes.length - removed;
        }
        const width = uleb(size).length;
        const updated = uleb(size + delta);
        edits.push([start - width, width, updated]);
        growth += delta + updated.length - width;
    }

    // Globals 2/3 hold the Shooter flag and boxed quaternion for this PhotonView.
    // Globals 4–6 are live controls: 91 = original pitch, half-angle and radians/ms.
    const zeroI32 = [0x7f, 1, 0x41, 0, 0x0b];
    const zeroF64 = [0x44, 0, 0, 0, 0, 0, 0, 0, 0];
    // Globals 7–10 hold the local Shooter and its unit shot direction for one frame.
    const zeroF32 = [0x7d, 1, 0x43, 0, 0, 0, 0, 0x0b];
    const globals = [
        ...zeroI32, ...zeroI32, 0x7f, 1, 0x41, 0xdb, 0, 0x0b,
        0x7c, 1, ...zeroF64, 0x0b, 0x7c, 1, ...zeroF64, 0x0b,
        ...zeroI32, ...zeroF32, ...zeroF32, ...zeroF32,
        ...zeroI32, ...zeroI32, // 11/12: one-frame requests for a specific weapon/controller.
        ...zeroI32, ...zeroF32, ...zeroF32, // 13–15: movement owner and ground/air speeds.
    ];
    const names = ['slPitch', 'slYaw', 'slSpin', 'slShooter', 'slShotX', 'slShotY', 'slShotZ', 'slAimWeapon', 'slStopController',
        'slSpeedController', 'slGroundSpeed', 'slAirSpeed'];
    globals.push(...zeroI32, ...zeroF32, ...zeroF32, ...zeroF32);
    names.push('slFly', 'slFlyX', 'slFlyY', 'slFlyZ');
    const hideAds = 4 + names.length, refreshBanners = hideAds + 1;
    // Apply the default before Unity requests its first banner.
    globals.push(0x7f, 1, 0x41, Number(ADS_DEFAULTS.enabled), 0x0b, ...zeroI32);
    names.push('slHideAds', 'slRefreshBanners');
    const instantRespawn = 4 + names.length, autoRespawn = instantRespawn + 1;
    globals.push(...zeroI32, ...zeroI32);
    names.push('slInstantRespawn', 'slAutoRespawn');
    const fireMultiplier = 4 + names.length, noSpread = fireMultiplier + 1;
    globals.push(0x7f, 1, 0x41, 1, 0x0b, ...zeroI32);
    names.push('slFireMultiplier', 'slNoSpread');
    const noRecoil = 4 + names.length, instantReload = noRecoil + 1;
    const noWeaponSway = noRecoil + 2, noLandingShake = noRecoil + 3;
    globals.push(...zeroI32, ...zeroI32, ...zeroI32, ...zeroI32);
    names.push('slNoRecoil', 'slInstantReload', 'slNoWeaponSway', 'slNoLandingShake');
    
    const exports = names.flatMap((name, index) => [
        name.length, ...new TextEncoder().encode(name), 3, 4 + index,
    ]);
    edits.push([162597, 2, [...uleb(14 + globals.length), 4 + names.length]], [162612, 0, globals],
        [162613, 4, [...uleb(12070 + exports.length), ...uleb(580 + names.length)]],
        [174685, 0, exports]);

    // Keep the button countdown, click guard and FastRespawn guard in sync.
    // Select between the original f32 delay already on the stack and zero.
    const respawnDelay = [0x43, 0, 0, 0, 0, 0x23, instantRespawn, 0x45, 0x1b];
    body(24177863, 612, [[129, 0, respawnDelay]]); // BackInCanvas.Update
    body(24178477, 160, [[67, 0, respawnDelay]]);  // BackInCanvas.RespawnButtonPressed
    body(24342402, 186, [[66, 0, respawnDelay]]);  // DeadCamera.FastRespawn

    // DeadCamera.Update: use the same two entry points as the button and Space.
    // Leave canLock, the one-shot flag, coroutine cleanup and transition to Unity.
    body(24342590, 1568, [[79, 0, [
        0x23, autoRespawn, 0x04, 0x40,
        0x20, 0, 0x2d, 0, 52, 0x0d, 1, // already respawned
        0x20, 0, 0x28, 2, 40, 0x45, 0x0d, 1, // no currentBackInCanvas
        0x41, 0, 0x10, ...uleb(76414), 0x04, 0x40, // RESPAWN_BUTTON_ONLY
        0x20, 0, 0x28, 2, 40, 0x41, 0, 0x10, ...uleb(75945),
        0x05,
        0x20, 0, 0x41, 0, 0x10, ...uleb(76417),
        0x0b, 0x0c, 1, 0x0b, // skip only the manual input block
    ]]]);

    // SdkManager: choose the normal no-ad path BEFORE ShowAd pauses gameplay.
    // Do not touch user-initiated rewarded ads or their completion callbacks.
    body(23678347, 386, [[5, 0, [ // get_PrerollShowChance
        0x23, hideAds, 0x04, 0x40, 0x43, 0, 0, 0, 0, 0x0f, 0x0b,
    ]]]);
    body(23678734, 80, [[1, 0, [ // get_ShowAdWhenGameEnds
        0x23, hideAds, 0x04, 0x40, 0x41, 0, 0x0f, 0x0b,
    ]]]);
    // SetBanners (74464) stores the requested layout before calling SetAds.
    // A redraw reads the current layout without shifting the previous one.
    // Only the three outgoing arguments are replaced with BannerState.Hidden.
    body(23679996, 538, [
        [178, 0, [
            0x23, refreshBanners, 0x04, 0x40,
            0x20, 3, 0x28, 2, 32, 0x21, 6,
            0x20, 3, 0x28, 2, 36, 0x21, 1,
            0x20, 3, 0x28, 2, 40, 0x21, 2,
            0x05,
        ]],
        [223, 0, [
            0x0b,
            0x23, hideAds, 0x04, 0x40,
            0x41, 0, 0x21, 6, 0x41, 0, 0x21, 1, 0x41, 0, 0x21, 2,
            0x0b,
        ]],
    ]);

    // Capture only the box sent to PhotonStream.SendNext, not the source transform.
    const remember = [0x24, 3, 0x23, 3];
    body(9264906, 1640, [[208, 0, remember]]); // Rigidbody
    body(9268365, 1979, [[625, 0, remember], [687, 0, remember]]); // local/world
    body(9276943, 219, [[104, 0, remember]]); // Classic

    // Shooter.Update (74311): add to the native aim request just before the
    // reload/eligibility checks. Leave physical input and toggle state alone.
    body(23598375, 6604, [[5191, 0, [
        0x23, 11, 0x04, 0x40,
        0x20, 0, 0x28, 2, ...uleb(224), 0x23, 11, 0x46, 0x20, 3, 0x72, 0x21, 3,
        0x0b,
    ]]]);
    // PlayerController.FixedUpdate: immediately before copying vel to Rigidbody.
    // Local 9 points at vel; locals 2–5 (f32) and 10 (i32) are free here.
    // Both speed overrides follow manual input, preserving jump/fall velocity.
    const speedAxis = (offset, axis) => [
        0x20, 9, 0x20, axis, 0x20, 5, 0x95, 0x20, 2, 0x94, 0x38, 2, offset,
    ];
    // Flight supplies a complete velocity, including zero for hover. Leave
    // integration and collision response to the same Rigidbody as walking.
    const flight = true ? [
        0x23, 16, 0x04, 0x40, // if slFly
        0x20, 9, 0x23, 18, 0x38, 2, 4, // Y
        0x20, 0, 0x23, 12, 0x46, 0x0d, 1, // keep native horizontal braking
        0x20, 9, 0x23, 17, 0x38, 2, 0, // X
        0x20, 9, 0x23, 19, 0x38, 2, 8, // Z
        0x0c, 1, 0x0b, // skip the ground/air overrides
    ] : [];
    body(24079931, 2658, [[2492, 0, [
        0x20, 0, 0x23, 13, 0x46, 0x04, 0x40, // this == slSpeedController
        ...flight,
        0x20, 0, 0x23, 12, 0x46, 0x0d, 0,   // Auto-stop owns braking
        0x23, 14, 0x23, 15, 0x20, 0, 0x2d, 0, ...uleb(228), 0x1b, 0x21, 2, // onGround ? ground : air
        0x20, 0, 0x41, ...uleb(192), 0x6a, 0x21, 10,
        0x20, 2, 0x43, 0, 0, 0, 0, 0x5b, 0x0d, 0, // zero = native speed
        0x20, 10, 0x2a, 2, 0, 0x22, 3, 0x20, 3, 0x94,
        0x20, 10, 0x2a, 2, 8, 0x22, 4, 0x20, 4, 0x94,
        0x92, 0x91, 0x22, 5, 0x43, 0, 0, 0, 0, 0x5e, 0x04, 0x40, // length > 0
        ...speedAxis(0, 3), ...speedAxis(8, 4),
        0x0b, 0x0b,
    ]]]);
    // GroundAccelerate (75555): skip thrust only. FixedUpdate still applies
    // ground friction, gravity and collisions; no key or velocity is overwritten.
    body(24083378, 526, [[5, 0, [0x20, 0, 0x23, 12, 0x46, 0x0d, 0]]]);

    // RecoilFire: omit the shot impulse, not the per-frame return to neutral.
    body(24052887, 548, [[5, 0, [0x23, noRecoil, 0x04, 0x40, 0x0f, 0x0b]]]);
    // IenuReload.MoveNext: take the native completion branch after the ammo
    // checks and per-shell time additions, including a reload already in progress.
    body(23639569, 1423, [[711, 0, [0x23, instantReload, 0x45, 0x71]]]);
    // WeaponSway.Update: neutralize look amplitude before both rotation and
    // translation use it. Keep interpolation toward the original transform.
    body(24590396, 1053, [[371, 0, [0x43, 0, 0, 0, 0, 0x23, noWeaponSway, 0x45, 0x1b]]]);
    // Recoil.Update: skip the landing coroutine but still track grounded edges.
    body(24051865, 884, [[731, 0, [0x23, noLandingShake, 0x72]]]);

    // Shooter.Shoot (74313): restrict both controls to local rifles and pistols.
    const weapon = [0x20, 0, 0x28, 2, ...uleb(224)];
    const localGun = [
        ...weapon, 0x2d, 0, 108, // currentLocalWeapon.isLocal
        ...weapon, 0x28, 2, 84, 0x41, 1, 0x4d, 0x71, // && weaponType <= Pistol
    ];
    // Divide only the computed interval, not the timestamp or weapon data.
    const shotInterval = [0x23, fireMultiplier, 0x41, 1, ...localGun, 0x1b, 0xb3, 0x95];
    body(23605332, 9957, [
        [2115, 0, shotInterval], // next shot = now + (1 / fireRate) / multiplier
        [2681, 0, [ // temporary forward vector before spread and pellet copies
            0x20, 0, 0x23, 7, 0x46, 0x04, 0x40, // if (this == slShooter)
            0x20, 2, 0x23, 8, 0x38, 2, ...uleb(784),
            0x20, 2, 0x23, 9, 0x38, 2, ...uleb(788),
            0x20, 2, 0x23, 10, 0x38, 2, ...uleb(792),
            0x0b,
        ]],
        // Use the native zero-instability branch for the first shot and every pellet.
        [2774, 0, [0x23, noSpread, ...localGun, 0x71, 0x45, 0x71]],
        [9878, 0, shotInterval], // wait between shots in a burst
    ]);

    // Shooter.OnPhotonSerializeView, writing branch: select override or original int.
    body(23636116, 136, [
        [25, 0, [0x41, 1, 0x24, 2, 0x23, 4]],
        [31, 0, [0x23, 4, 0x41, 0xdb, 0, 0x47, 0x1b]],
    ]);

    // Y(angle) * q rotates (x,z) and (y,w). Read both before storing either.
    function rotatePair(a, b) {
        const product = (offset, local) => [0x20, 0, 0x2a, 2, offset, 0x20, local, 0x94];
        return [
            0x20, 0, ...product(b, 9), ...product(a, 8), 0x93,
            0x20, 0, ...product(a, 9), ...product(b, 8), 0x92,
            0x38, 2, a, 0x38, 2, b,
        ];
    }
    // Save the outer view on the operand stack; finish after both components,
    // regardless of their order. Local 7 = half-angle, 8/9 = sine/cosine.
    body(9369520, 219, [
        [0, 3, [3, 3, 0x7f, 1, 0x7c, 2, 0x7d,
            0x23, 2, 0x23, 3, 0x41, 0, 0x24, 2, 0x41, 0, 0x24, 3]],
        [218, 0, [
            0x23, 2, 0x04, 0x40, 0x23, 3, 0x22, 0, 0x04, 0x40,
            0x23, 5, 0x23, 6, 0x10, 2, 0xa2, 0xa0, 0x22, 7, // yaw + spin * performance.now()
            ...zeroF64, 0x62, 0x04, 0x40,
            0x20, 7, 0x10, ...uleb(12617), 0xb6, 0x21, 8,
            0x20, 7, 0x10, ...uleb(12616), 0xb6, 0x21, 9,
            ...rotatePair(8, 16), ...rotatePair(12, 20),
            0x0b, 0x0b, 0x0b, 0x24, 3, 0x24, 2,
        ]],
    ]);
    edits.push([820409, 4, uleb(46768204 + growth)]);
    const parts = [];
    let cursor = 0;
    for (const [at, removed, bytes] of edits.sort((a, b) => a[0] - b[0])) {
        parts.push(source.subarray(cursor, at), Uint8Array.from(bytes));
        cursor = at + removed;
    }
    parts.push(source.subarray(cursor));
    return new Blob(parts, { type: 'application/wasm' });
}

function registerRage(core) {
    const local = true;
    const fingerprint = 'bbb9c6d7cfbd3a15194a879bcc0b4b0575251de79c8934bbe190a6ca94355198';
    const original = window.fetch;
    let settings = poseDefaults;
    let wasm = null;
    let started = 0;
    let stopped = false;

    async function fetchBuild(input, init) {
        const response = await original.call(this, input, init);
        if (stopped || response.status !== 200 || !response.url.includes(BUILD)) return response;
        const url = new URL(response.url);
        if (url.origin !== location.origin || !url.pathname.endsWith('/' + BUILD)) return response;
        const bytes = new Uint8Array(await response.arrayBuffer());
        const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
        if (Array.from(digest, b => b.toString(16).padStart(2, '0')).join('') !== fingerprint) {
            return new Response(bytes, { headers: { 'Content-Type': 'application/wasm' } });
        }
        return new Response(patchStarlineWasm(bytes));
    }

    function apply(active) {
        if (!wasm) return;
        const { pitch, customPitch, yaw, customYaw, spin } = settings;
        const angle = yaw === 'Backwards' ? 180 : customYaw;
        const rate = active ? spin * (Math.PI / 360000) : 0;
        wasm.slPitch.value = active ? { None: 91, Down: 90, Up: -90, Zero: 0, Custom: customPitch }[pitch] : 91;
        wasm.slYaw.value = active ? (angle % 360) * Math.PI / 360 - started * rate : 0;
        wasm.slSpin.value = rate;
    }
    function configure(patch) {
        if (stopped) throw new Error('anti aim has stopped.');
        for (const key of Object.keys(patch)) {
            if (!Object.hasOwn(poseDefaults, key)) throw new TypeError(`Unknown pose setting: ${key}`);
        }
        const next = validatePose({ ...settings, ...patch });
        if (next.spin !== settings.spin || next.enabled !== settings.enabled) started = performance.now();
        settings = Object.freeze(next);
        apply(settings.enabled);
        core.changed('rage');
    }

    // Keep the controls editable before Unity starts, just like saved player labels.
    const unsubscribe = core.subscribe(id => {
        if (id !== 'runtime' || !local) return;
        apply(false);
        wasm = core.wasm?.slPitch ? core.wasm : null;
        started = performance.now();
        apply(settings.enabled);
        core.changed('rage');
    });
    if (local) window.fetch = fetchBuild;
    const api = Object.freeze({
        get settings() { return settings; },
        get enabled() { return settings.enabled; },
        get stopped() { return stopped; },
        get status() {
            // if (!local) return 'anti aim is available on localhost or 127.0.0.1 only.';
            // if (!core.wasm) return 'Waiting for Unity. You can edit settings now.';
            // if (!wasm) return 'Pose unavailable. Check the build and disable the standalone pose script before reloading.';
            // return settings.enabled ? 'Active · outgoing pose only. Camera unchanged.' : 'Off · sending the original pose.';
        },
        configure,
        setEnabled(enabled) { configure({ enabled }); },
        destroy() {
            stopped = true;
            unsubscribe();
            apply(false);
            wasm = null;
            if (window.fetch === fetchBuild) window.fetch = original;
            core.remove('rage', api);
        },
    });
    core.publish('rage', api);
}

// Source: starline/modules/ads.js
function registerAds(core) {
    core.define('ads', module => {
        const wasm = module.asm;
        const setBanners = wasm.__indirect_function_table.get(20407);
        if (!wasm.slHideAds || !wasm.slRefreshBanners || setBanners?.length !== 4) {
            throw new Error('Ad remover requires the matching Unity build. Reload with Starline enabled before startup.');
        }
        let stopped = false;
        function setEnabled(value) {
            if (typeof value !== 'boolean') throw new TypeError('Ad remover expects a boolean.');
            if (stopped || value === !!wasm.slHideAds.value) return;
            wasm.slHideAds.value = Number(value);
            // The standalone player may have no web SDK. Future SetBanners
            // calls already honor the flag; only repaint an existing web bridge.
            if (typeof window.SetAds === 'function') {
                wasm.slRefreshBanners.value = 1;
                try { setBanners(0, 0, 0, 0); }
                finally { wasm.slRefreshBanners.value = 0; }
            }
            core.changed('ads');
        }
        function stop() {
            if (stopped) return;
            try { setEnabled(false); }
            finally {
                stopped = true;
                core.remove('ads', api);
            }
        }
        const api = Object.freeze({ setEnabled, stop,
            get enabled() { return !!wasm.slHideAds.value; },
            get stopped() { return stopped; } });
        core.onQuit(module, stop);
        core.publish('ads', api);
    });
}

function validateFiring(settings) {
    const { fireMultiplier } = settings;
    for (const key of Object.keys(settings)) {
        if (!Object.hasOwn(FIRING_DEFAULTS, key) || typeof settings[key] !== typeof FIRING_DEFAULTS[key]) {
            throw new TypeError(`Invalid shooting setting: ${key}`);
        }
    }
    if (!Number.isInteger(fireMultiplier) || fireMultiplier < FIRE_MULTIPLIER.min || fireMultiplier > FIRE_MULTIPLIER.max) {
        throw new RangeError('Invalid shooting settings.');
    }
    return settings;
}

function registerFiring(core) {
    core.define('firing', module => {
        const wasm = module.asm;
        const flags = {
            noSpread: wasm.slNoSpread, noRecoil: wasm.slNoRecoil, instantReload: wasm.slInstantReload,
            noWeaponSway: wasm.slNoWeaponSway, noLandingShake: wasm.slNoLandingShake,
        };
        if (!wasm.slFireMultiplier || Object.values(flags).some(flag => !flag)) {
            throw new Error('Reload with Starline enabled before Unity starts.');
        }
        let settings = FIRING_DEFAULTS;
        let stopped = false;
        function apply(next) {
            wasm.slFireMultiplier.value = next.rapidFire ? next.fireMultiplier : 1;
            for (const key in flags) flags[key].value = Number(next[key]);
            settings = next;
        }
        function configure(patch) {
            if (stopped) return;
            apply(Object.freeze(validateFiring({ ...settings, ...patch })));
            core.changed('firing');
        }
        function stop() {
            if (stopped) return;
            stopped = true;
            apply(FIRING_DEFAULTS);
            core.remove('firing', api);
        }
        const api = Object.freeze({ configure, stop, get settings() { return settings; }, get stopped() { return stopped; } });
        core.onQuit(module, stop);
        core.publish('firing', api);
    });
}

function registerRespawn(core) {
    core.define('respawn', module => {
        const { slInstantRespawn, slAutoRespawn } = module.asm;
        if (!slInstantRespawn || !slAutoRespawn) throw new Error('Reload with Starline enabled before Unity starts.');
        let settings = RESPAWN_DEFAULTS;
        let stopped = false;
        function configure({ instant = settings.instant, auto = settings.auto }) {
            if (typeof instant !== 'boolean' || typeof auto !== 'boolean') throw new TypeError('Invalid respawn settings.');
            if (stopped || (instant === settings.instant && auto === settings.auto)) return;
            slInstantRespawn.value = Number(instant);
            slAutoRespawn.value = Number(auto);
            settings = Object.freeze({ instant, auto });
            core.changed('respawn');
        }
        function stop() {
            if (stopped) return;
            stopped = true;
            slInstantRespawn.value = slAutoRespawn.value = 0;
            core.remove('respawn', api);
        }
        const api = Object.freeze({ configure, stop, get settings() { return settings; }, get stopped() { return stopped; } });
        core.onQuit(module, stop);
        core.publish('respawn', api);
    });
}

function registerAspect(core) {
    core.define('aspect', module => {
        const { canvas } = module;
        let settings = Object.freeze({ ratio: 'Native' });
        let original = null;
        let stopped = false;
        const observer = new ResizeObserver(resize);

        function setBuffer(width, height) {
            if (canvas.width !== width) canvas.width = width;
            if (canvas.height !== height) canvas.height = height;
        }

        function resize() {
            if (!original) return;
            const rect = canvas.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const ratio = aspectRatios[settings.ratio];
            const density = module.devicePixelRatio || window.devicePixelRatio;
            const width = original.match === false ? original.width : rect.width * density;
            const height = original.match === false ? original.height : rect.height * density;
            const w = Math.max(1, Math.round(Math.min(width, height * ratio)));
            const h = Math.max(1, Math.round(Math.min(height, width / ratio)));
            if (canvas.width === w && canvas.height === h) return;
            // Only pin dimensions that depend on the canvas's intrinsic size.
            // Leave a responsive game's CSS in control of the display rectangle.
            const style = getComputedStyle(canvas);
            const cssWidth = style.width, cssHeight = style.height;
            setBuffer(w, h);
            if (style.width !== cssWidth) {
                original.style.width = canvas.style.width;
                canvas.style.width = cssWidth;
            }
            if (style.height !== cssHeight) {
                original.style.height = canvas.style.height;
                canvas.style.height = cssHeight;
            }
        }

        function reset() {
            if (!original) return;
            observer.disconnect();
            window.removeEventListener('resize', resize);
            if (original.match === undefined) delete module.matchWebGLToCanvasSize;
            else module.matchWebGLToCanvasSize = original.match;
            setBuffer(original.width, original.height);
            Object.assign(canvas.style, original.style);
            original = null;
        }

        function configure({ ratio }) {
            if (!aspectPresets.includes(ratio)) throw new RangeError('Invalid aspect ratio.');
            if (stopped || settings.ratio === ratio) return;
            settings = Object.freeze({ ratio });
            if (ratio === 'Native') reset();
            else {
                if (!original) {
                    original = { match: module.matchWebGLToCanvasSize, width: canvas.width, height: canvas.height,
                        style: { objectFit: canvas.style.objectFit } };
                    // Unity reads the buffer size and scales input per axis in manual mode.
                    module.matchWebGLToCanvasSize = false;
                    canvas.style.objectFit = 'fill';
                    observer.observe(canvas);
                    window.addEventListener('resize', resize);
                }
                resize();
            }
            core.changed('aspect');
        }

        function stop() {
            if (stopped) return;
            stopped = true;
            reset();
            core.remove('aspect', api);
        }
        const api = Object.freeze({ configure, stop, get settings() { return settings; }, get stopped() { return stopped; } });
        core.onQuit(module, stop);
        core.publish('aspect', api);
    });
}

// Source: starline/preferences.js
function createStarlinePreferences(core) {
    core.get('preferences')?.destroy();
    const defaults = Object.freeze({
        legit: LEGIT_DEFAULTS,
        rage: poseDefaults,
        entities: Object.freeze({ enabled: true, teammates: true, boxes: true, health: true, names: true, weaponName: true, weaponIcon: true, invulnerable: true, ...ESP_COLORS }),
        fov: Object.freeze({ enabled: true, fov: 90, removeZoom: true }),
        scope: Object.freeze({ enabled: true }),
        strafe: Object.freeze({ enabled: false, ...STRAFE_DEFAULTS }),
        thirdperson: Object.freeze({ enabled: false }),
        spread: Object.freeze({ enabled: false }),
        ads: ADS_DEFAULTS,
        aspect: Object.freeze({ ratio: 'Native' }),
        respawn: RESPAWN_DEFAULTS,
        firing: FIRING_DEFAULTS,
    });
    const moduleIds = Object.keys(defaults);
    const targets = Object.freeze([
        ['menu', 'Menu'], ['legit.aim', 'Aim assist'], ['legit.silent', 'Silent'], ['legit.trigger', 'Triggerbot'], ['legit.showFov', 'FOV circle'],
        ['legit.autoScope', 'Auto-scope'], ['legit.autoStop', 'Auto-stop'],
        ['rage.enabled', 'anti aim'],
        ['entities.enabled', 'Player visuals'], ['entities.boxes', 'Bounding boxes'], ['entities.health', 'Health bars'],
        ['entities.teammates', 'Show teammates'],
        ['entities.names', 'Player names'], ['entities.weaponName', 'Weapon names'], ['entities.weaponIcon', 'Weapon icons'],
        ['entities.invulnerable', 'Spawn protection'], ['fov.enabled', 'FOV override'], ['fov.removeZoom', 'Remove zoom'],
        ['scope.enabled', 'Scope overlay'], ['strafe.enabled', 'Auto strafe'], ['strafe.autoHop', 'Auto hop'],
        ['strafe.groundOverride', 'Ground speed'], ['strafe.airOverride', 'Air speed'],
        ...(true ? [['strafe.fly', 'Fly']] : []),
        ['thirdperson.enabled', 'Third person'], ['spread.enabled', 'Spread circle'],
        ['ads.enabled', 'Ad remover'],
        ['respawn.instant', 'Instant respawn'], ['respawn.auto', 'Auto respawn'],
        ['firing.rapidFire', 'Rapid fire'], ['firing.noSpread', 'No spread'],
        ['firing.noRecoil', 'No recoil'], ['firing.instantReload', 'Instant reload'],
        ['firing.noWeaponSway', 'No weapon sway'], ['firing.noLandingShake', 'No landing shake'],
    ].map(([id, label]) => Object.freeze({ id, label })));
    const targetIds = new Set(targets.map(target => target.id));
    const keyboardCodes = ('Space Tab CapsLock Insert Delete Home End PageUp PageDown Enter NumpadEnter Backspace '
        + 'ArrowUp ArrowDown ArrowLeft ArrowRight ShiftLeft ShiftRight ControlLeft ControlRight AltLeft AltRight MetaLeft MetaRight '
        + 'Backquote Minus Equal BracketLeft BracketRight Backslash Semicolon Quote Comma Period Slash IntlBackslash IntlRo IntlYen '
        + 'ContextMenu NumLock ScrollLock Pause PrintScreen NumpadAdd NumpadSubtract NumpadMultiply NumpadDivide NumpadDecimal '
        + 'NumpadEqual NumpadComma NumpadParenLeft NumpadParenRight').split(' ');
    const bindingKeys = ['', ...keyboardCodes, ...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', c => `Key${c}`)];
    for (const [prefix, count] of [['Digit', 10], ['Numpad', 10], ['F', 24], ['Mouse', 5]]) {
        for (let i = 0; i < count; i++) bindingKeys.push(prefix + (prefix === 'F' ? i + 1 : i));
    }
    const bindingModes = ['always', 'hold', 'toggle', 'off'];
    const defaultMenu = Object.freeze({ target: 'menu', key: 'Insert', mode: 'toggle' });
    const listeners = new AbortController();
    const pressed = new Set();
    const overrides = new Map();
    const pending = new Map();
    const issues = new Map();
    let bindings = [defaultMenu];
    let capturing = false;
    let stopped = false;
    let mutating = 0;
    let lockedCanvas = null;

    function notify() { if (!stopped) core.changed('preferences'); }
    function assertLive() { if (stopped) throw new Error('Preferences have been destroyed.'); }
    function record(value, label) {
        if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`${label} must be an object.`);
    }
    function exactKeys(value, keys, label) {
        record(value, label);
        if (Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
            throw new TypeError(`${label} has missing or unsupported settings.`);
        }
    }
    function validateBindings(value) {
        if (!Array.isArray(value) || value.length > targets.length) throw new TypeError('Invalid bindings list.');
        const seenTargets = new Set(), seenKeys = new Set();
        return value.map(binding => {
            exactKeys(binding, ['target', 'key', 'mode'], 'Binding');
            const { target, key, mode } = binding;
            if (!targetIds.has(target)) throw new TypeError(`Unknown binding target: ${target}`);
            if (!bindingModes.includes(mode)) throw new TypeError(`Unknown binding mode: ${mode}`);
            if (target === 'menu' && mode !== 'toggle') throw new TypeError('Menu binding must use toggle mode.');
            if (!bindingKeys.includes(key) || (key === '' && mode !== 'always')) {
                throw new TypeError('Use a physical keyboard code or Mouse0–Mouse4; Escape is reserved.');
            }
            if (seenTargets.has(target)) throw new TypeError(`Duplicate binding target: ${target}`);
            if (key && seenKeys.has(key)) throw new TypeError(`${key} is already assigned to another action.`);
            seenTargets.add(target);
            if (key) seenKeys.add(key);
            return Object.freeze({ target, key, mode });
        });
    }
    function validateSettings(value) {
        exactKeys(value, moduleIds, 'Profile');
        const result = {};
        for (const id of moduleIds) {
            const schema = defaults[id];
            const source = value[id];
            exactKeys(source, Object.keys(schema), id);
            if (id === 'rage') {
                result[id] = validatePose({ ...source });
                continue;
            }
            if (id === 'firing') {
                result[id] = validateFiring({ ...source });
                continue;
            }
            const settings = {};
            for (const key of Object.keys(schema)) {
                const entry = source[key];
                if (typeof entry !== typeof schema[key]) throw new TypeError(`${id}.${key} has the wrong type.`);
                if (typeof entry === 'number') {
                    let min = 0, max = Infinity;
                    if (id === 'legit') {
                        min = key === 'fov' ? AIM_FOV.min : 0;
                        max = key === 'fov' ? AIM_FOV.max : 500;
                    } else if (id === 'fov') { min = 40; max = 140; }
                    else if (key === 'control') max = 1;
                    if (!Number.isFinite(entry) || entry < min || entry > max
                        || (key === 'targetSpeed' && entry <= 0) || (id === 'fov' && !Number.isInteger(entry))
                        || ((key === 'groundSpeed' || key === 'airSpeed' || key === 'flySpeed') && !validSpeed(entry))) {
                        throw new RangeError(`Invalid ${id}.${key}.`);
                    }
                } else if (choices[key] && !choices[key].includes(entry)) {
                    throw new RangeError(`Invalid ${id}.${key}.`);
                }
                if (id === 'entities' && Object.hasOwn(ESP_COLORS, key) && !validColor(entry)) throw new TypeError(`Invalid ${key}.`);
                settings[key] = entry;
            }
            result[id] = settings;
        }
        return result;
    }
    function validateProfile(value) {
        exactKeys(value, ['settings', 'bindings'], 'Config');
        return { settings: validateSettings(value.settings), bindings: validateBindings(value.bindings) };
    }
    function liveModule(id) {
        const module = core.get(id);
        return module && !module.stopped ? module : null;
    }
    function readSettings(id, module) {
        const settings = { ...defaults[id] };
        if (!module) return settings;
        const actual = module.settings;
        for (const key of Object.keys(settings)) {
            if (key === 'enabled') settings[key] = module.enabled;
            else settings[key] = actual[key];
        }
        return settings;
    }
    function targetParts(target) {
        const dot = target.indexOf('.');
        return [target.slice(0, dot), target.slice(dot + 1)];
    }
    function readTarget(module, key) { return key === 'enabled' ? module.enabled : module.settings[key]; }
    function writeTarget(id, module, key, value) {
        if (readTarget(module, key) === value) return;
        mutating++;
        try {
            if (key === 'enabled') {
                if (module.setEnabled) module.setEnabled(value);
                else module.toggle();
            } else if (id === 'fov') module.setRemoveZoom(value);
            else module.configure({ [key]: value });
        } finally { mutating--; }
    }
    function setIssue(id, message) {
        if (issues.get(id) === message) return;
        issues.set(id, message);
        notify();
    }
    function restoreOverride(target, entry) {
        const [id, key] = targetParts(target);
        if (entry.module.stopped || core.get(id) !== entry.module) return;
        try {
            const actual = readTarget(entry.module, key);
            // An external API edit made since our last reconciliation is the new baseline.
            if (actual !== entry.actual) entry.baseline = actual;
            writeTarget(id, entry.module, key, entry.baseline);
            if (readTarget(entry.module, key) !== entry.baseline) {
                setIssue(target, `${target}: baseline restoration was refused.`);
            }
        } catch (error) { setIssue(target, `${target}: ${error.message}`); }
    }
    function releaseAll() {
        pressed.clear();
        for (const [target, entry] of overrides) {
            overrides.delete(target);
            restoreOverride(target, entry);
        }
    }
    function editable(node) {
        return !!node && node.nodeType === 1 && (node.isContentEditable
            || node.matches('input, textarea, select, [role="textbox"], [role="combobox"]'));
    }
    function activeElement() {
        let node = document.activeElement;
        while (node?.shadowRoot?.activeElement) node = node.shadowRoot.activeElement;
        return node;
    }
    function editing(event) {
        if (editable(activeElement())) return true;
        return event ? (event.composedPath ? event.composedPath().some(editable) : editable(event.target)) : false;
    }
    function focused() { return !document.hidden && document.hasFocus(); }
    function gameContext(event) {
        const canvas = core.canvas;
        return !capturing && !core.menuOpen && focused() && !editing(event)
            && !!canvas && canvas.isConnected && (document.pointerLockElement === canvas || activeElement() === canvas);
    }
    function menuContext(event) {
        if (capturing || !focused()) return false;
        if (editing(event)) return false;
        if (core.menuOpen) return true;
        return !!core.canvas?.isConnected || !!document.querySelector('[data-starline-preview]');
    }
    function reconcile(event) {
        if (stopped) return;
        if (!gameContext(event)) { releaseAll(); return; }
        for (const binding of bindings) {
            if (binding.target === 'menu' || binding.mode === 'toggle') continue;
            const [id, key] = targetParts(binding.target), module = liveModule(id);
            let entry = overrides.get(binding.target);
            if (entry && entry.module !== module) {
                overrides.delete(binding.target);
                restoreOverride(binding.target, entry);
                entry = null;
            }
            if (!module) {
                setIssue(binding.target, `${id}: module unavailable.`);
                continue;
            }
            const actual = readTarget(module, key);
            const externalEdit = !!entry && actual !== entry.actual;
            if (!entry) {
                entry = { module, baseline: actual, actual, desired: undefined };
                overrides.set(binding.target, entry);
            } else if (externalEdit) entry.baseline = actual;
            const down = pressed.has(binding.key);
            const desired = binding.mode === 'always' || (binding.mode === 'hold' ? down : !down);
            // A refusal is not retried by unrelated notifications; a new input or external edit is required.
            if (entry.desired !== desired || externalEdit) {
                entry.desired = desired;
                try {
                    writeTarget(id, module, key, desired);
                    if (readTarget(module, key) !== desired) setIssue(binding.target, `${binding.target}: requested state was refused.`);
                    else if (issues.delete(binding.target)) notify();
                } catch (error) { setIssue(binding.target, `${binding.target}: ${error.message}`); }
            }
            entry.actual = readTarget(module, key);
        }
    }
    function snapshot() {
        const settings = {};
        for (const id of moduleIds) {
            settings[id] = pending.get(id) ?? readSettings(id, liveModule(id));
        }
        for (const [target, entry] of overrides) {
            const [id, key] = targetParts(target);
            if (liveModule(id) !== entry.module) continue;
            const actual = readTarget(entry.module, key);
            settings[id][key] = actual !== entry.actual ? actual : entry.baseline;
        }
        return validateProfile({ settings, bindings });
    }
    function applyModule(id, settings) {
        const module = liveModule(id);
        if (!module) return false;
        pending.delete(id);
        mutating++;
        try {
            if (id === 'legit' || id === 'rage' || id === 'aspect' || id === 'respawn' || id === 'firing') module.configure(settings);
            else if (id === 'entities' || id === 'strafe') {
                const { enabled, ...patch } = settings;
                module.configure(patch);
                writeTarget(id, module, 'enabled', enabled);
            } else if (id === 'fov') {
                // Disable first when requested; avoid momentarily enabling a saved disabled profile.
                if (!settings.enabled) writeTarget(id, module, 'enabled', false);
                module.setFov(settings.fov);
                module.setRemoveZoom(settings.removeZoom);
                if (settings.enabled) writeTarget(id, module, 'enabled', true);
            } else writeTarget(id, module, 'enabled', settings.enabled);
            const actual = readSettings(id, module);
            if (module.stopped || Object.keys(settings).some(key => settings[key] !== actual[key])) {
                issues.set(id, `${id}: requested profile settings were refused; actual state retained.`);
            } else issues.delete(id);
        } catch (error) { issues.set(id, `${id}: ${error.message}`); }
        finally { mutating--; }
        return true;
    }
    function replaceBindings(next) {
        releaseAll();
        bindings = next;
        for (const target of targetIds) issues.delete(target);
        reconcile();
    }
    function setBinding(target, key, mode) {
        assertLive();
        const next = bindings.filter(binding => binding.target !== target);
        next.push({ target, key, mode });
        replaceBindings(validateBindings(next));
        notify();
    }
    function removeBinding(target) {
        assertLive();
        if (!targetIds.has(target)) throw new TypeError(`Unknown binding target: ${target}`);
        if (!bindings.some(binding => binding.target === target)) return;
        replaceBindings(bindings.filter(binding => binding.target !== target));
        notify();
    }

    // SL1: field order, defaults, enum order, targets and key indices are part of the format.
    // Only changed fields are sent. A zero tag starts an optional replacement binding list.
    const fields = moduleIds.flatMap(id => Object.keys(defaults[id]).map(key => [id, key]));
    const choices = { hitbox: ['head', 'body', 'nearest'], pitch: pitchModes, yaw: yawModes, ratio: aspectPresets };
    function checksum(bytes) {
        let crc = 0xffff;
        for (const byte of bytes) {
            crc ^= byte << 8;
            for (let i = 0; i < 8; i++) crc = ((crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0)) & 0xffff;
        }
        return crc;
    }
    function exportConfig() {
        assertLive();
        const profile = snapshot();
        const bytes = [];
        fields.forEach(([id, key], i) => {
            const value = profile.settings[id][key];
            if (value === defaults[id][key]) return;
            bytes.push(i + 1);
            if (typeof value === 'boolean') return;
            if (typeof value === 'number') {
                // Common slider values use one byte. Short decimals and signed
                // integers use their exact decimal digits; long values use float64.
                const digits = String(value);
                if (Number.isInteger(value) && value >= 0 && value < 248) bytes.push(value);
                else if (digits.length < 8) {
                    bytes.push(247 + digits.length);
                    for (let n = 0; n < digits.length; n++) bytes.push(digits.charCodeAt(n));
                } else {
                    const buffer = new ArrayBuffer(8);
                    new DataView(buffer).setFloat64(0, value);
                    bytes.push(255, ...new Uint8Array(buffer));
                }
            } else if (choices[key]) bytes.push(choices[key].indexOf(value));
            else {
                const rgb = parseInt(value.slice(1), 16);
                bytes.push(rgb >>> 16, (rgb >>> 8) & 255, rgb & 255);
            }
        });
        const list = profile.bindings;
        if (list.length !== 1 || list[0].target !== 'menu' || list[0].key !== defaultMenu.key) {
            bytes.push(0);
            for (const { target, key, mode } of list) {
                const index = targets.findIndex(entry => entry.id === target);
                bytes.push(index * 4 + bindingModes.indexOf(mode), bindingKeys.indexOf(key));
            }
        }
        const crc = checksum(bytes);
        bytes.push(crc >>> 8, crc & 255);
        return 'SL1.' + btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
    }
    function decodeConfig(code) {
        const invalid = () => new Error('Invalid or incomplete config code.');
        if (typeof code !== 'string' || code.length > 1024 || !/^SL1\.[A-Za-z0-9_-]{3,}$/.test(code)) throw invalid();
        const encoded = code.slice(4).replaceAll('-', '+').replaceAll('_', '/');
        if (encoded.length % 4 === 1) throw invalid();
        const raw = atob(encoded);
        if (!btoa(raw).startsWith(encoded)) throw invalid();
        const bytes = Uint8Array.from(raw, c => c.charCodeAt(0));
        const view = new DataView(bytes.buffer);
        const end = bytes.length - 2;
        if (checksum(bytes.subarray(0, end)) !== view.getUint16(end)) throw invalid();
        let pos = 0;
        function read() {
            if (pos >= end) throw invalid();
            return bytes[pos++];
        }
        const settings = {};
        for (const id of moduleIds) settings[id] = { ...defaults[id] };
        let list = [defaultMenu], last = 0;
        while (pos < end) {
            const tag = read();
            if (!tag) {
                list = [];
                while (pos < end) {
                    const binding = read();
                    list.push({ target: targets[binding >> 2]?.id, mode: bindingModes[binding & 3], key: bindingKeys[read()] });
                }
                break;
            }
            if (tag <= last || tag > fields.length) throw invalid();
            last = tag;
            const [id, key] = fields[tag - 1];
            const base = defaults[id][key];
            let value;
            if (typeof base === 'boolean') value = !base;
            else if (typeof base === 'number') {
                value = read();
                if (value === 255) {
                    if (pos + 8 > end) throw invalid();
                    value = view.getFloat64(pos);
                    pos += 8;
                } else if (value >= 248) {
                    const length = value - 247;
                    let digits = '';
                    for (let n = 0; n < length; n++) digits += String.fromCharCode(read());
                    value = Number(digits);
                    if (String(value) !== digits) throw invalid();
                }
            } else if (choices[key]) value = choices[key][read()];
            else value = '#' + ((read() << 16) | (read() << 8) | read()).toString(16).padStart(6, '0');
            settings[id][key] = value;
        }
        return validateProfile({ settings, bindings: list });
    }
    function importConfig(code) {
        assertLive();
        const profile = decodeConfig(code.trim());
        releaseAll();
        pending.clear();
        issues.clear();
        bindings = profile.bindings;
        for (const id of moduleIds) {
            if (!applyModule(id, profile.settings[id])) pending.set(id, profile.settings[id]);
        }
        reconcile();
        notify();
    }
    function setCapturing(value) {
        assertLive();
        if (typeof value !== 'boolean') throw new TypeError('Capture state must be boolean.');
        if (capturing === value) return;
        capturing = value;
        releaseAll();
        if (!capturing) reconcile();
        notify();
    }
    function inputCode(event) {
        if (event.type.startsWith('key')) return event.code;
        return event.pointerType === 'mouse' && event.button >= 0 && event.button <= 4 ? `Mouse${event.button}` : '';
    }
    function onDown(event) {
        if (stopped || capturing || event.repeat || event.isComposing || event.isTrusted === false) return;
        const key = inputCode(event);
        const binding = bindings.find(entry => entry.key === key);
        if (binding?.target === 'menu' && menuContext(event)) {
            if (pressed.has(key)) return;
            releaseAll();
            pressed.add(key);
            event.preventDefault();
            event.stopPropagation();
            core.setMenuOpen(!core.menuOpen);
            return;
        }
        if (!gameContext(event)) { releaseAll(); return; }
        if (!binding) { reconcile(event); return; }
        if (pressed.has(key)) return;
        pressed.add(key);
        if (binding.mode === 'toggle') {
            const [id, setting] = targetParts(binding.target), module = liveModule(id);
            if (!module) setIssue(binding.target, `${id}: module unavailable.`);
            else {
                const desired = !readTarget(module, setting);
                try {
                    writeTarget(id, module, setting, desired);
                    if (readTarget(module, setting) !== desired) setIssue(binding.target, `${binding.target}: requested state was refused.`);
                    else if (issues.delete(binding.target)) notify();
                } catch (error) { setIssue(binding.target, `${binding.target}: ${error.message}`); }
            }
        }
        // Feature bindings never swallow native game controls.
        reconcile(event);
    }
    function onUp(event) {
        if (event.isTrusted === false) return;
        const key = inputCode(event);
        if (!pressed.delete(key)) return;
        if (!capturing && !stopped) reconcile(event);
    }
    function onFocus() { reconcile(); }
    function onFocusOut() { releaseAll(); queueMicrotask(() => { if (!stopped) reconcile(); }); }
    function onBlur() { releaseAll(); }
    function onPointerLock() {
        const previous = lockedCanvas;
        lockedCanvas = document.pointerLockElement;
        if (previous && previous !== lockedCanvas) releaseAll();
        else reconcile();
    }
    function onCoreChange(id) {
        if (stopped || mutating || id === 'preferences') return;
        if (id === 'menu') {
            releaseAll();
            if (!core.menuOpen) reconcile();
            return;
        }
        if (!Object.hasOwn(defaults, id) && id !== 'runtime') return;
        if (pending.has(id) && applyModule(id, pending.get(id))) notify();
        reconcile();
    }
    function destroy() {
        if (stopped) return;
        stopped = true;
        listeners.abort();
        unsubscribe();
        releaseAll();
        pending.clear();
        core.remove('preferences', api);
    }
    const unsubscribe = core.subscribe(onCoreChange);
    const api = Object.freeze({
        targets,
        get bindings() { return bindings.slice(); },
        bindingFor: target => bindings.find(binding => binding.target === target),
        setBinding, removeBinding, setCapturing,
        exportConfig, importConfig,
        get message() {
            return [
                pending.size ? `Unavailable modules, waiting to apply: ${Array.from(pending.keys()).join(', ')}.` : '',
                ...issues.values()].filter(Boolean).join(' ');
        },
        destroy,
    });
    const options = { capture: true, signal: listeners.signal };
    window.addEventListener('keydown', onDown, options);
    window.addEventListener('keyup', onUp, options);
    window.addEventListener('pointerdown', onDown, options);
    window.addEventListener('pointerup', onUp, options);
    window.addEventListener('pointercancel', onBlur, options);
    window.addEventListener('blur', onBlur, options);
    window.addEventListener('focus', onFocus, options);
    window.addEventListener('pagehide', onBlur, options);
    document.addEventListener('focusin', onFocus, options);
    document.addEventListener('focusout', onFocusOut, options);
    document.addEventListener('visibilitychange', onFocus, options);
    document.addEventListener('pointerlockchange', onPointerLock, options);
    lockedCanvas = document.pointerLockElement;
    core.publish('preferences', api);
    reconcile();
    return api;
}

// Source: starline/modules/friends.js
function registerFriends(core) {
    'use strict';

    const STORAGE_KEY = 'unity-friends.v1';
    const PRIORITY_KEY = 'starline-priorities.v1';
    const MAX_NAME_LENGTH = 1024;
    core.get('friends')?.destroy();

    const controller = new AbortController();
    const friends = new Set();
    const priorities = new Set();
    const stores = new Map([[STORAGE_KEY, friends], [PRIORITY_KEY, priorities]]);
    const storageIssues = new Map();
    let destroyed = false;
    let storageMessage = '';
    let actionMessage = '';

    function normalize(name) {
        if (typeof name !== 'string') return null;
        const value = name.trim();
        return value.length > 0 && value.length <= MAX_NAME_LENGTH ? value : null;
    }

    // Validate the entire payload before replacing either independent list.
    function load(key, raw) {
        try {
            const names = raw === null ? [] : JSON.parse(raw);
            if (!Array.isArray(names) || names.some(name => normalize(name) === null || normalize(name) !== name)) {
                throw new TypeError('Invalid player list');
            }
            const list = stores.get(key);
            list.clear();
            for (const name of names) list.add(name);
            storageIssues.delete(key);
        } catch {
            const label = key === STORAGE_KEY ? 'Friends' : 'Priorities';
            storageIssues.set(key, `${label}: invalid stored data; the in-memory list is intact.`);
        }
    }

    for (const key of stores.keys()) {
        try { load(key, window.localStorage.getItem(key)); }
        catch { storageIssues.set(key, 'Storage unavailable: changes will remain in this tab only.'); }
    }

    function save(key) {
        try {
            window.localStorage.setItem(key, JSON.stringify(Array.from(stores.get(key))));
            storageIssues.delete(key);
            storageMessage = 'Saved locally for this site.';
        } catch {
            storageIssues.set(key, 'Save failed: this list is active in this tab only.');
        }
    }

    function change(name, adding, key) {
        if (destroyed) return false;
        const value = normalize(name);
        if (value === null) {
            actionMessage = 'Enter a nonempty name, up to 1024 UTF-16 units. Names are not truncated.';
            core.changed('friends');
            return false;
        }
        const list = stores.get(key);
        const friend = key === STORAGE_KEY;
        if (list.has(value) === adding) {
            actionMessage = friend
                ? (adding ? 'This name is already a friend.' : 'This name is not in your friends list.')
                : (adding ? 'This name already has visual priority.' : 'This name has no visual priority.');
            core.changed('friends');
            return false;
        }
        if (adding) list.add(value);
        else list.delete(value);
        actionMessage = friend ? (adding ? 'Friend added.' : 'Friend removed.')
            : (adding ? 'Visual priority set.' : 'Visual priority cleared.');
        save(key);
        core.changed('friends');
        return true;
    }

    function onStorage(event) {
        if (event.key !== null && !stores.has(event.key)) return;
        try {
            if (event.storageArea !== window.localStorage) return;
        } catch {
            storageIssues.set(STORAGE_KEY, 'Storage unavailable: the current lists are active in this tab only.');
            core.changed('friends');
            return;
        }
        if (event.key === null) {
            for (const key of stores.keys()) load(key, null);
        } else load(event.key, event.newValue);
        actionMessage = '';
        core.changed('friends');
    }

    function destroy() {
        if (destroyed) return;
        destroyed = true;
        controller.abort();
        friends.clear();
        priorities.clear();
        core.remove('friends', api);
    }

    const api = Object.freeze({
        has(name) { const value = normalize(name); return !destroyed && value !== null && friends.has(value); },
        add(name) { return change(name, true, STORAGE_KEY); },
        remove(name) { return change(name, false, STORAGE_KEY); },
        list() { return destroyed ? [] : Array.from(friends).sort(); },
        isPriority(name) { const value = normalize(name); return !destroyed && value !== null && priorities.has(value); },
        setPriority(name, enabled) {
            if (typeof enabled !== 'boolean') throw new TypeError('Priority must be boolean.');
            return change(name, enabled, PRIORITY_KEY);
        },
        priorityList() { return destroyed ? [] : Array.from(priorities).sort(); },
        destroy,
        get size() { return destroyed ? 0 : friends.size; },
        get prioritySize() { return destroyed ? 0 : priorities.size; },
        get storageMessage() { return storageIssues.size ? [...storageIssues.values()].join(' ') : storageMessage; },
        get actionMessage() { return actionMessage; }
    });
    window.addEventListener('storage', onStorage, { signal: controller.signal });
    core.publish('friends', api);
}

// Source: starline/modules/entities.js
function registerEntities(core) {
    'use strict';

    const PREFIX = '[Unity entities]';
    const COMPONENT_TYPE = 6535788;
    // Actual Weapon.icon sprites extracted from this build; shared sprites keep distinct weapon names.
    const WEAPON_ICON_INDEX = Object.freeze({
        "XM1014": 0,
        "Shotgun": 1,
        "Grenade": 2,
        "FN-Scar": 3,
        "P90": 4,
        "Deagle": 5,
        "Thompson": 6,
        "AK-109": 7,
        "Smoke": 8,
        "AK-47": 7,
        "UMP45": 9,
        "LaserGun": 10,
        "Famas": 11,
        "Flashbang": 12,
        "USPS": 13,
        "Beretta92fs": 14,
        "Uzi": 15,
        "Molotov": 16,
        "M4A4": 17,
        "Minigun": 18,
        "MP5": 19,
        "Cz": 20,
        "Vector": 15,
        "Tec9": 14,
        "PKM": 21,
        "Glock": 14,
        "Revolver": 22,
        "Glizzy": 23,
        "Axe": 24,
        "Knife": 25,
        "Karambit": 26,
        "Bayonet": 27,
        "Bare Fists": 28,
        "Butterfly": 29,
        "Awp": 30,
        "Kar98k": 31,
        "Flamethrower": 32,
        "RPG": 33,
        "Bomb": 34
    });
    const WEAPON_ICON_DATA = Object.freeze([
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAAATCAYAAABvLghXAAAEvUlEQVR42uWYXYhVVRTHf+vcOzN3hkYxxzJNzcbKPqiIiMj8gCAEsZBeIkKCqJdCsJfwKQmEHnoIJgihqKCyIHoZogKLwApCNGjQMU2yoQ+iqdFxGseZe86/h9aW3e7c5k4z4QyzYHPuPnvfddb6r7XXxzYuMkmq+M+HgJ3APWY29B/4tAGtwAhQYXbRQmAzcNrM3pdUBWRmuV1E4A3IzCz3+XHgGuBz4DTQB7QB7UAB5ID5GHA2y4AqMAEsBn4F9pjZ77MJfUnbgLeAw0CPmb0d1qozCCYODmZWTLI/8z25pBuBrcClgIB1vm0D0DlFUQpgSNJi/z3TNFWemTvHXUANWA28JmkNcBLotSaBvQBu9LwglJmpSUNlfvQkqRu4G3jMQS9c4ODpmRskb/DdMsqBH13R2UZFpJMBR4BNlsThMiXzyQD2mNYGLAKWACeAPxJ+mZnVJS0BdgD3ATcHFiXfVpOgNzLEjBxul2EYeBfo8KgRO0sleWbRugHjwApgY8RTwGYz21/1kJE3AXA30AKscUFu8uSy1uedPh8BHgD6k1BUSFoG7AKejLzCEqCVOIMSMBo9Y6rMoAEEjLruA26A8M0iATzz9Xp0ks97+Km7XIFnB0DVvf9Kf7HSF895WLgeWApc7se65pVGIzoMPGVmR91wS/1E7PT1jcDVkadkiaJlxrAGIbBRSJQDomkAb1EMN2A58MgMh6RaSMLdQK9XFJdMIRGFyqQK7Ad6gG+A2yS9DFzlRqwnfPNIsVhhS05FEXnyeWAwiqGZ8231tXZPdleUGHE6dBY443IccF0tkW/C5TgLHASOAl3Aepct88hwh4eyBZ6AD0gyk7QK+MxPQQEMAc8Dd3p1Uo8+nHpcMMYJ4CvghiiuA3wIvAM8AdzeIOwUwM/AIeA94LifvFc87r7g+751RetR6dnqMTacypVuhBZglYfH8chwAbCWkmc9OpX9wCnXqRW4H9hrZr81KlaayJPtkcN2mdlAWFgoqV9Sob/oJ0ldkrZLGpNU198p95G+l6SDkp6TtEXStUE4Sbsk7ZE0EPGIaVjS9kjYtZI+kNQ1S+p4K6kK/7FHUhY9w6ik/5NUvfBOUqekPgcigLrb155xwwTA8xLQP5X0qqTHJXWUCNUWzTdI+iUx5KCkXknrXNiKpMskLff/tAYlEgXLFK5Mc1STkZWAZ2WjGSOW7vWP7IsMUEgakXRM0vclgH/nnv60pHu9tk+tW4mFDxaXtFXSGQd+3PntkFSTVEu9rBnF5jpVzayQdC5JiB3AdT4f9OS6FxgDPgEmzGw4vVbwpqxecnxzL1Ofdd4hkZ4EPjazsWDIOJY22+DNaQNE5VZa+p0CHgW+BMbSXkFSS+hUHahGvURmZrmkTcCtUVKsAr1mdkRSi5lNMA+p7C5o1KuPHjM7lDRjcWOUh2uFSZJX4b3Gg5HnZ26IvoTn/CRJr3s8HpU0IemNcEXRbJL5lw4aSduc97iPIvqGzWfsg1f/4B7d7vOx+OJsGqVbLmkB8GLEG782/ijKOZrvBvjam5QvPOa/6cl5Wt7pt54V4CW/0ljvyXg1sEXSvv/p2njOhaBbJO0OpeBMNzDRvCZphfcDD0taNN+x/xMrwNRRNDC9TAAAAABJRU5ErkJggg==",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAAARCAYAAAAi5qlcAAAD6ElEQVR42u2YTYtcVRCGn7rdiXEyYyaaUTISB3WjGNCJLoIgKIK4EA26cqHgQhD/QtAfIKJLhUDETZaTLKKOgh8oiitFcYSIGIIymBhbJ5kPk+l7yoXvCcWhu9M96YzoTMHl9r2n7qlz3qp6q04bgLsfAB4GJoBZ4B2gZWY1QxZ3N8AANzNnA4owAAGxrkYj6O7eBKaAXcAtwE3AHmC1z7UtA3PAbmAeuAe4BvgKGAdaCqozsrEAbNO3F4DrNHabbJ8CzgIjWsNd0vsamJTu9cAisAVoAEvATn03ofs48JfGDdired4EFsxsMWNiRVRmp3gZodFrQccKoPLvpPH8znI2ufsE8ATwFDAGTAPXXkEwLAj0ZYED8KeAXhKYK9KptbatercdOA/cAFQCfUU6TWBU853TGi/qvQNt2VjWPEtBpyG9VdmtNM/vwB+6z5jZK6UDrAcQ2SlpjRmwD3gBuBPYrwVGqYNj+xULm8trTAJgUKk7fJfkoNUAqAVbVbBX69lLzIAdGjunoEvAk2b2XjPQgvcJ5JgWUyut9yiiTGk8CbytSHLgZuBZ4BFgX9hYWV+qLhl0OeC9eN8Y0IlZOn1nyrBTGv9B1NPWcwprr4VLOzhrm/QfEk3NysbtygxyBowrfXcqnW7VfbeMJPHhDnH2qAyMKX1Lmdc4Sssbe0QZa4zgep3KV2NI85R7f9/MHs008DLwvDw5Mii7dABwsovxBvCjitm0MmcO+FmFako6vwAn5chGmHdEBfZu4MA6OaCtNc8Dv4VMTSHStwSailmRM/0xBe0xzXcGeBegqeh/QAqpDwqwyxThyINJzysyeAT4WIXqpMB8WrrPKRA+BF4ysxM9aHAK+CjQQbO4NwL/dqKHfnQuiglmgS+A5bW2ze5+EHgQeCZ3QJcAc/dR4FO1cGstYClsJBYp04ZeNLNDRUd1vwBflHOmgQ8yT5rZqrtXHbKtuhrnk0F69wHFcuMS9pPPQcncfas8fG+I2EFALzuRFMZOA6+Z2esyfik7zKx29/3KvM/M7EKxUevWcUmnWodzjBcdoA/rDBQHt7v7t/6P1N5dkq62rign3H3G3VvF+zfCgau0W5WLdPfqCiLtPynNDoW0WxTUoc1DhXIOeAv4xMxOu/t9wB3A42rBjgno1CEvU4e/JXwj/i8x0iMDOmXE9+5+0N13FfM0hsydGyYD8rE6tpGpONScBT4HDgFfmlmr4GIHUnCCx0KzCXNvB7QD6EmtXebnn4BXgRkVxV8Df2faqP+Fw9H/rga0BHqlA8cR9ejHzex8Bl0RnjajeogOUL99VHTzDXDYzL4ruH2TSq6S/A03VS0hAgdrDwAAAABJRU5ErkJggg==",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAgCAYAAAABtRhCAAACj0lEQVR42rWXv2sUURDHP3vciQRL0UKiJnd2aaysjSBWESurNFbmR6EQm/gX2ETRGBCFQBpLExFMRBKxEOxMk4heonBdwMLmMJfkvjazMD727e4ZHRjevbc78503P/cggySlXJO0KWkvwp0MnpCUGCPpD92VLLBD0n1gPKYzKQCrAZdzlB+433VgAmjY/jbw2L+cJEkpQIAxU+hpC3gUnNWBlw70FjBHQdzCGNYkvcqI36akhotXyg1JGxbPX5LGvc7KP4pbePMRoGn7GR/TakmwLafAnxWBLpp7Z+x8LikArGXEztN+AfggsGSgTeBqNczUgG4CUznPd4FlS47YTZ8AD4EjQFIt4c7TOc/kMjJGX/2mCPADcC3neScjtrmUBTjprF4AWsD1iPw7Wx+4s9k8I0LAK4FwKngnIj9k8ZsMZGZjgGEvDePRAvpzPNQIDEuN5n8B5hnxV4BlqVlWT1iHA8EE6AKnbM2iM1ZfXWAvODsKtIuSZsV1jaYrjVYE8Ietb8u6IpFUCcZL3XWJYwXye8C2tTBP27a2zb2pi5eRVDE+58ZKx36fl/Re0kGENyQN2fjadTwiqS9r5FUOOYrqvQpUgka71WPGxqbEdtmyyGpJrRLAg4ERpQFDi/tLApa6XQrYdfwa+GyDdR/oAz4F73heB04Ax4GfxouWne1YWWQlQpoM67aejRi8A3wDht3ZarQGkyQ6D8ds/QjMAzcioPeAS8YATwsdHvk8fCGpLemLpAuSViKf+sOSnkvaMR6I6It/6htNWcYOGK9lvLNq7kxvN217epkWPlunTMFFAwyVzQeufJYXuyJAgDfAqIvdWuR208Dd0s274F/TyWC/YC4eBb5b2eS60d8O4DeMXfEYTHesjAAAAABJRU5ErkJggg==",
        "data:image/png;base64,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",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADwAAAAoCAYAAACiu5n/AAAFeUlEQVR42t2ZW4hVVRjHf9+ec9QZtanwlve0qKAeooK0QCqk8qWXeii6YBFEEAS9Rj1HUIQU9VIplJHSmxW9CEJQUhLdDExMu3mlHGecGWfO+fcw/1XLzXHOOePonOmDzVln7XPWXv/13f7ft+EcIikkFaW5SyVdJelGOlAkdUtaKGmNpPmemylphfFEtLBID1ADeoGngXXAaeADoALUmyxRAfYDfwMzgH3AIFBMFk6vNQxsAB4ArgOOeZ+jwI6I2CKpKxppFlgALAbuAe41qABWAwv9kGobmxrwhirAT/7eNckKrgGXAdd67Xx/XwIPAQeiDDYiJGkO8A5w/zinmn82k2IKLHzUiir8+QTwXmWc0+r1+IxPLB1OtAmWktnn/4tJMunyeuE9F75qwMGIUOUcJj0M7AbWAt3n2NhENxsXEHAjOQrsAg6kgJIDHdtFRF1SxcC7J2ljF0pinEMogJci4pWEsexbyYdvAh4GLmd6SmSgb5DU5RR7FuACKHxjI3Ap8MM0BCtfg7bQJUA1IupnmXRE1DLzXu4oN3uKzVmljJBrrtE4soxwynHoXaBul1UlY1MPOjLXgLuAnixSTzaIZkFLGaFo98D7gD0G/BHwrTGNPVBS0uJXwDWeH3Swqk2AIKgJsDiHBouSJjFTGgL6gZNman2+Pxc4boLR6/nvgK1mdrMiYq8VqhxwV0TUJK0HVhrsIuAxU7TJYkSJBJy0bxXAvAb3+4C3zcYOAj86tQwZ8DErYw5wxGCrwAlgMCJGJV0SEX20k0slPQm8aIoZbWh32Jax3Sc91xH/CoN9xtZUAV4HrjSYlZ7bGRF3XoxKIyQVzr9IWiTpU41JXc0l/eaEpOdNT9PaWyV9IWlDXoFJWibpWkmbJPVJetUpMe0n7anIxjHeuMwpGlUyKUonf6rbzA9L2gfcXfKrZgTgMmB3RPS70hqyCfYDn9mNqn7mr5KSeQJsjohvkps1iAWtjBOWCZH60QkEq9+Bfp9yzflvPnA78FxE1CJixAdb9YFsNvU7Xg4yky2NqGWMfdVcYGmLnDdZwBBwCDhmxpaKhg8dhDZKqgFvODji3/1u318QEb+NZ5LnK400HNbKlS72WyHoKfFXbJ491lQhqRoRr7l58DOwzBVYxQc7C7gPWAXMvGjlZCkAzJX0gqRBSbU2g9bfkt6XtLjBM26VtLY097ikIUn703/KraULYtINTLTm/LekhRNPJn3K2usFHpE0A9jrQLbDVG+mtfqUXWYesA14yzmWxHsvBuBwaTjiWnh5Cz2rMvCvgU3e/IAJwXqTgjow6NQ3A/gE2BMRf01Fx+/fLqWkJyQNSDppk24mo/7cLWmdpNUpn3u9VSkVZc9YngcnSV0XHXA2/sUATrXov2d8MFtKayZCUC1HXs8VFzIit+TDkm4zDSQjBM0k9Y9OW1MREaOZL440SAUjU1FvVhp0Kx81GU+t2WgxWB0GdrkQ6aJDpSiZdOFAFS2ynfS72cCbwDZJRd5M6FTAYf65Arh+gqXf0aky07YAp9aHpF7G3jT02OeKFtNQMPYa5Xhaq7M7Xv+lifWS/pA00mIqqmfpaKekFc1Ks04x6aSRI9Zupc2CH+BERBycDi3NShZ4lrZpjsoO7HtH5vp4tWhHRWngZXPgeosazlujtwDznNqmjUlXz6PlOhARR5p1GzpNw2qzB5yb9N5G9LFTAadNbneFI5t1zVc9u5RdeQpaA1w+HUw6r5R6JD0r6ahak3pWWGxjmkglC0AF8DFwB3Cza9lEQoY9npe9HK/6Xh/wuXtg9YgYSNy8EwFHVjhcbcY0y4COuNvYFxF9kha6x1V176mbsTcDh9ypnA2MRMSfnQy41fo4+J/IP03BVZciaP59AAAAAElFTkSuQmCC",
        "data:image/png;base64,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",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAgCAYAAAABtRhCAAABq0lEQVR42u2XzS4EQRSFv5ppP4mltZX28yKYF/AOwkQkNp5CRMSL2OBFEIONlQ0LC8lMHJvbcqemWpvRLRZOctJ9O111+tSt6lsVcJDkwwW+xmMUbwA7QMfiC+AEOC9eCCEMt5BUcFPSfQW7koKxI6lvvDIOjF3Xb1IMSQeqRt86y03Ax7ndDyRdW1yLYF/SmbsGRyQdxS5b/Bw+ZzF68YNWYrJMio3EszwpWBM6wCGwaOwae36mZtSLrhviJRPb80OblQznC3AzgWBuQgDHltdLIJTNTs/pCmYJ7kZLIcSMh3TN3c9UuHmP4jvg1PK3A2wD+yOtnKMtSa+OgzG5ay5XzOFbyqWfpfPAnOOkKJxiLhtbFh7FT2D9twTvTDS3nDYuWIiSEmwbX6MG7TE5CwwcH4BpYPm3HCbxL/gT9IDbuCZmXxTNqTEFnqP4HFiNXwqS2iUFc9yq/GRV5rPvP5HDzDkpKjTfHNJ+FJ8Yy6pJMod50w6DpFaJWFUOQ8UubcRhCGEoh70alkH519k2P4s2QHXmkNSZovEcxgeYRpfFyGkpEqw1hykxgA85NBPz9G/cPAAAAABJRU5ErkJggg==",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAAAdCAYAAAAaeWr3AAADeUlEQVR42s2ZTWtTQRSGn2uLCze6kW5ESpMguO6mq26ajyqIi+LOpR+tUUFL8TdoqUoVrQvdi1AqFtvUXyGI0CahQn+BO8Vk3JyBw2FyM0luSA4MM3Pv3Mm877znzEcSRmjOOYBk0G5CD5MkrttkBICzHoPrCC6ChGREoHsdQx6oAHVgL5aAGCKSEYGOHUMZKACLko6Aq0JENAFpJEyOCHSMlYEvwESW47NETI4R4JDsh6ZOT8TkmIDOqXJD8krkt9OSH/eKJUmS7jFgiKDPAjdVgPNWl1SVunWBTVO/LvkHSccDBSDnXNJjlD3V5b1XWUlmugHUpPw9gzikx9cEbki+AHwDfgMz8iw8uADoYUh8W0l8dUi/MyPAAW4Ds8AdoAgsSRlgK/NVoIuVFPgcsG78PmsSdLko+YwQ0NQEJBGzH+MCeZUqku+JLycCdrmLi2S+ExSwU4b8BrAm7jHQj3vAVxRobT6IteRHG0OcdQsa5fdTqUHQKCDfgeF6YFtalbIPgntmm+rft0x/q0LGsrhG1gp4omLBLPBe6kvAJyFlKSS/PLAb+IG2IaCilqtX0mFV1bW9CIB/oyS5DVwakgJ8fqDUsJXmf/6gcd+0aSll1NVMex/3MaAasXtrmLJ3i4mMziXvvG+rXIPeCrmAXcefK/8F+KfAXzMgvHI2ZO9eD7jTafXsCHig2uWBOWBeEqKQn0bi/jDk+9CuNif5OvCxV8ZC/lfv8cCyIeVHwL4iaEW981YAvgoIb+dMm8vAeVU/E1BWHngoY70gz076kcwgAWhF1FIX8LUeiCykvJvvEuTstyeD+Ey/CtgA7okUHwfcoiTvtfR1v4sDjPlIzX4mx8NTJr10zrVU+iPph3Ou7JzbkfqKcw7nXBJIn9V3h865irTFOZeXZ7HWVmnX9NVzSlNATpYtezKbNsEOCYb7KdveckC2BdWPlbGNC51ss5+ZT70SU6tATm5grBssqI1OA3htJJ8YEndM0PrVZXx1szIMbLE3wp2WQWvrMqOhJVATUBKFaPCdvulnxckEcMgF2l3aHAK35CS1lrIVbQMXgb9Sr6W4yUhB93KZ4YHUZO/+1Bw3CezsUFvQTAHrlFm/kddeM8Azkbm/0Tkwvn9X8hrwVto1x2GWo6/EIogoCtBSBwV48M1xBRz9p0QXMoodCGiOO2Br/wHSecNrWm/gUQAAAABJRU5ErkJggg==",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAAgCAYAAAAffCjxAAABSklEQVR42q2VMVLDMBBFnxVP6CiooHeg5hYOZwmB4SQUrjkFE3IVcFpKDgCGfArWRLGFsRz/mT/WaLRff1drKQGQNGGHhXFjXANfwBwogcJbS5IkPwNJSJoYLySVamPrMbeYXwI49lG76MK8OSGpJQRw+49Y5nGXolmbNBY/Arm/qX1LzznAU12z1Fuce7tkASelFb4eb4Dr+kBqRzfAfUc6Cswt7TsD7hxw1EijL+bmJgOmKZD0CFLHnAA5oOpx5CHsxTjr2iJSrNXhzlMvIoSKkKOg1Vi4yN+jl1D+RyNGCx2EdOCGHxb7BnwOdVSNldorsBpD6AS4HEPoGDgb89ROfWeHCF0ZV8B7eoDQgxFAqX+nRNxH07p/Ru9s13hm+mJG6HGTtFQ3tgEu/NfWWb5DL/+91NxYNaoGxm5CNTqX9BJRo2dJmV+jb+nJBrA2GURpAAAAAElFTkSuQmCC",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFMAAAAgCAYAAABuBERvAAACpklEQVR42u2ZQYvTQBSAv5TKqqC7F4uXrlBTFBS8eFI8twvehBXcnyDdi/9B1oviiv4Ab+J1a7dnQRAED4Kgm12xC6ILHgUPus+DLzCEJJM0aTdJ++CRIW9m8vL1vZm8qSMiqNSIl2MW+x+LXSz2w5B7rirAF2A3ZvyiZf6/FvtpssmoHmHwX8Iz7n1l+rICbGp7E7in7fPAQ736Us/4rFrG8RtxMLe07QN1LJERjDwvwu6mcNDs2wGG6kNHNQ0MZ8I//FUnIs23gO6UnSFBmg41Gt0xImvS/vfDIrMbArIo0qHAUouAOZecYLoF9veppnoR5Zuf5ieAByWAOQSe6bp5N5D2e0BLr+PIUkbf3tWBs8AT4FbGySTj+CQbRAt4BXwCPgdsJ4HjwG/VtBvOQkb/d/3IfK/OuEC7JEuUV8Q18ztwH7gJbM8Bji/1CbysXzm9CNh+6fUycAf4ADxOUe6dKjpMRMRXR0TaItITkb6IHAY0TkYisioij0TkrYhc0/lM9Z+zLCIfRWTNuFcJDcI0tZcC5rqINBXkashcJswbIjJQqJWCWcthfdoH3gBNbb+09F8DXgOjKn2wO44TCzNpJdQ0QO5b+i4D5xRmJQD6Gnc44Orxl2OoxOgGcJ3/Z45nIvoA3AZ+lhWmCc8HmGQ376X43hzoktAADoB1o41xXQCuAM/LBC9Vf+MIzjGish8CM6rCuaAwfXtDP39MOdAs+KFaGYA2mF0t2ZKUizvAxZzKydLBS5LmKynGb88yPBtMN+V5pjfrAG0w22WHOS14SWAmlZ2iwDwqeHEwF4FLKTYST4HONMC4yGylGDuYdXh5wvRmHV4czNZRr5dlBJhHZHp5wCw7vLwi05vDw/q/+d6kj6mqLGZtvmSJzkbSNJ8FcGHyD0Mzjy//c3dqAAAAAElFTkSuQmCC",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADkAAAAoCAYAAABEklK7AAAFJklEQVR42tWay49UVRDGf9XdM0MPA/JQeYghOooSF5q4MRpNSBRdGSfs2BgT2evChSv/AffGnSuN0a3GEEFjDNGdkSAhIPIYhpeCDMMwj+77uejv4knTPfTtB+k5ycnce+7tc6tO1an6vjoDKzRJJUk7JAVD3iSFe6n5WWUlBYFR4OmImJZUAbJuZfDfWOG6Jx0jQv+LrlJEZEVW6BNJ46vAkhVJayU91/wsmk0OEBGSdAB4ExgBHgAuA78DZ23RDcASMAesB8rAdaAKTAD/2FNuATP+zVbgX2AeeAhYBq55/HHgKrAGWOfxADYCN4AasMnzLQBrgdt+NgG8CkwCi8Bp4EPLt9TKRZG0VdIxNdol9d7q7pKUtbnupS1Kmkvuz0jaY13KpbutrjHgfa/sdeBh7x314E0l99x7Wl330kZt2cx9M7BP0kYgSqkVvXnLwA5gzI8yCzP0ETaRcd6uP0LTKkpSOSLmgR88trFPK30/W8kx5LeIuMIKCtS8Khmrs10CzqRa3zF1RNQlbQamHPlWa5sFJiSVgazUwp93JqljkK6qFcY77Vmb8V3AE7lelRYfvQx84Rz0CPB6nxXLt0A5ESoNbNFFoGmeowactGeOVJoCTwAzEbE/RxHAMSfZco8WW3aoL7cRLL9f8Huy24V/M2fvGvX1vOe86Ug679+st6HOed56dACXXgO+csTKuljxzG7/swXZAlwxesqMinYCb1noL4GjFvwvf3cBOA9sN6K66D4L1IHFBLsWQ/X++5KkmwlyydyLtHOS3jOj2S5pQtKa5Ft7/N7BHKkUlDHMmPJeTplTpYO5dni1um0XgF+B4xEx3STkiK1ZM749ApwzvKzY/Wr2hHz/ptcp3m6b7ioDDuUy+J4CpiX9ZAB9J4o6OJT83jZgOlEOu2G6yIUXvBMlp3sIOnkuDrOOcnIvoCwpl6NkhtJ3ANKJkuNdumseLWtWbjdQj4haE7JC0qzvT0XEcit23w9Au1J14HjBFJK7V6UFVPzT7povwEgiwxqnq88i4uuU2w7Ekv5ACXjF6KGoBcvASeAXA4rM5PVFk+0ceh21klUrfwg43u+aUqWV9SIik1QF9ndZh/nYufVUwvIXgBeAB839rgE/RsRtSc+b2R8E/nZlIgZZ8cqrA/sk/VGAuee580gyRzTP2+a7YybrzZW3GIQlw1bc5OrArgIVgbB1Pvcco0DdgiqBiXfh2IhYzEsVfahCdBxdp4BnDbNGOtiDMlT7FjhsxeotBM5aBRK/PzD+mpY/yrbATuAj75sbHaaJJVfRLuZ7qg0Nau0CjffFgFolX0kjjyrwDvCoQ/6WDtiFPM8ksDkvORQN/f1IFW2VTILDBuAA8HbCHLIOiHOeMurAGS/YwATuyl0tUNVAfI/xYxSs0IWp0OlhUzC3ZCki5iVdtbC3EtIaHVixZO73bkQc8t6uD5WSyd56A9ibuGkUIMQzwNE0XQydu0raBXzgsZkCBaxcoWs0zj5iWAuxAC8DzzgvbunQGnIOzYBv7KLFjszuo7tC47RILWqx99qLS8Bh4LvEfRnGwLPOkTWlPuoAAMyZGh20izOM+zG32gKNs4+zpkfn77G38kWo+vToBDA3jPmxGTtWJT0paZukvWYeC5KWkrPFZUk1j9V8fjm1Gv6foJXCuzukVp+uFp0qTaUOOZiccIKfBp7y+Elj2nEap0bfmxqNuXazyJAfWqaWHKdxWHKBRsV70jTqBvAYjbL8rJ/dwbbDhnLS9h90uRvOesYJ+AAAAABJRU5ErkJggg==",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB8AAAAfCAYAAAAfrhY5AAAB4klEQVR42rWWQU7bQBiFP7tIvQeJ911UqjgBDr0Ee0glepCqIOghKrFAAmJOgDgAUkTIApUeoovwuuA3GoYZe+yYX3pyJmPlzXvzz5tkJJakpumxobQnwD1QGdwaAT+Aq401SQH2DUVkUQtnQSNgz8a/khQ34FDSKoC54VzSraR/Hs5aRSUQK0L8056rAPGtpG1JbNCvxsAkMlcEtuAeOPHGcfIWW6aRPW5a7J4zXgLLvsqLnm4BHABXjcpbjtQm8GTfZd47f4Br4BHYAj571r90edbR8vPAXofIH+3zb2DukC/7Hq8y0tkPkp4acCZpFPrNvEeo+F383dQSsX9sifamuux56Y0XwLE1zw3wDfhiczfAKfAX+EiXDA9g7IRGjX2by1oQDao80fLSO16LwIXRudps/wTsBiyv6pQapCLdPVe4vkr6YKAv8parskhsvs6VZVlUuXumQ7VYVznwrDzQaCXvWLXqPJLfbeTVEHbnEdXFe5C/2ueI8hTV1brEIfKy4R9Kb9Uh4jpk3JmdiBtusl0AqyEaL+/YaLOuyRZT7ZOnNNpsKGKffJJAXA1F7JPPbE/XVp1CXMeqe/cWkqaSLr04vbM7PTk6+5C7mEg6MuLp4MRAJqnNo1FqhyfbbfUfElHqamBpa6cAAAAASUVORK5CYII=",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAAAcCAYAAACeeLqCAAAFFklEQVR42u2aTWhcVRTHf+fNS/NhTWvTLz9K0YWBoiVV0dgPuxALQnWhiKkra8GFgoi40aWoIIoLxYWCC0WQihStBFS0klrJwg/QmlZttKmNton9AEGbmLz3d5Hz9DpMZiYz81JMcuBymXffPe/e8/E/594zRgNIkpmZyozvBC4FEiAGhoE3zWyMeU5Wj9AzHmaWSuoA7gNWAJPOOwGWAruAlmD6T8Bm4CQQASn/MtN8UkBco+AjIHVhSdIa4FXgljJTE0CumDFAPj/JlDnfhF+P1We/l0p6SNIxTdGwpHOSJota6uOJ9wclrZbUKqkt4BcvQFAFnJfUDvQAW4Eu4ApgEHgOGAF2A+2Btf+HjT8bAfr8vRQ4BHQAQ8CT/k46rzxCkkmKJBXKtCWS9kgak9Qr6TFJmyRd4jw2+JgCq58JfVy0plhSNC9iQIbnFZR0N7AR2GJmn5d4pcPjQzWUFHkGQLOkTUAB+MLM/pzzQTiAliZguWcxBWA1sAhYCVwENHuWMwJskLTWs51WF+aXnmo2OaxUUkShxLMbgU987HlJnwFngU8907I5CUsOP89IOiTpF0kjDiVJGbhIPcD2+5xeST3+vBb4CSlxHr9LenSW9l84H3CXQdAaYIf3lAicaRC0o8DCC8B7brld7g3jnvOrxnOGgm+lwJ2SRoE3/FnDPcDM0gwSG6SEavYtM0szBax3+EkCBlYGLqJAELEL/TLgWYeqeg55Fgi6HegGDpvZ6zl6wGKXwaiZDc56DAC2uPWmMwiiVkLQy+o5XZfgnyUG6yRtayDv8BsJcA9wB/CzpKeBUY9ltXhb6gjQ7bEzKVp3Nr4P2B17AL6wyP1rpaSW03UVSr4W2JOjIV7g/VXAa+7R9Sg7coMuR1uBA7Gkix2/aYCFWU4CGgbez8kDxoFO4Gb//TXQ71CqGvhNeiZ5m2eR08W4tcDVMXCNB9FyQVNlBJxLYCyi5cBNOfFOHDoLgWCap0mTq4WgVoewqMw7zcC62D+kKi27lCKaHevypBRYkpMHpEBb8KzFFRLV6AFy4Vez1qgSXvcCe4FVwMO+MIAjfvdzGjgB3JUTBGVe+R3w0TSB0epUwJhnQNsDCOqrA4Im/BDbE2SEpWgCGIgrbHy/mb0S3IQ+4EJY7MpoAra52zKDDGqmMeV6b7NBm73lTUeBg/E07p4UY7uZPSHpHbf8AeAbv6a43TMf5eQB8hvWl2u0ykoK/sv3sMPTzxeAH/1baR18u/1gO1kkF3lw3gcMx8EmwxQqs+T1kjb6BPki+8zsKfeK6wL8zCMDkq/lhJn15XgQ63PDGjez0w1i+2G1VxFxEXQMOd5GwDm3Dhx2BoCXJEV+fN8e3P1rmlN0PdmJAQeADxwC87qKEPBrqaJTnmRmioHjwFeeyRwDHjez/mAxheDu4p/yoaRWx8oJH2+q496HMrelfwBH/cCYW9nyvJZFJbVLWiGppYpbwziDn6D4IknHJZ2VdFjSqTqKMtm8k5KGJN3rpU+DeVCSLLdRt8KsfrAKuJ+pGsAZ4C2PB23Ai8CVbuGFooAaQslYUaDLDih7mSpNAnybed5crAVYo91P0iJgP3CDZxjxNCnqD8CDwKkgyGfvHTGzMyxQVTXkrI8kNXl/q6TvSxRZRiT95hDzbgX+WR3aFqQ9s7+qZF7VKeltSYP+t5VHJHV5L0m7XHlNgQKztiD0OpUSed8s6XJJncHYSkk7JS1rYAXqf0t/A89q6VMVqEKhAAAAAElFTkSuQmCC",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAD8AAAAoCAYAAABJjCL8AAAFWElEQVR42t2aS4gcVRSGv1PdcSZOQh4+YpSAJhgVYxZqguBKUHQhBDXiQoUogqAoKK7ElYvgwm12unAhIkQUNQSFCFlEXSmJOIKoSUzGMY/JcybpcbrrdzF/hWvRM9OVmUysXLh0dc2Zqnvufx7/ObeD0pAUydeIiJwrYEgaAJoRcbrQM6YRbkZEW1IfcDfQApYAayxyEtgPLAA01WOA3DIHgRNAs4t8WG4tsNDXsxkBtIGlwGpgAlgM/AAMAu2IGG2WEB8A+gz5iKQMuA/4Ahj3wgb8Lx3gNNCYRnmsSBM4AByfZrM6wB3A1XOgfLHxfX4ewBjwLfA+sAsYjUT5BrAeeBx4EHgBeA3YbMRTZQCymlh8upEZ8B3wZEQMNRPn7gA/SjpmhL8HFiWoxDQPrYLGTOZ6ydze82bgGmAoK/l5FhGHgQ+Bo/br3DsWczCzGWbMwxwvQI0uga4RER1Jy4GdwEZvQMwDOlxi5APYEhEfSMqy7oFeASwHbuzRXOui+AlgxPop65bjI0IR8RuwAzhXY7S7BsCIEEDTCmcmNG0j3wQ2Adc5Ry5Mdm8+0epVplfZZcCqwn2b3oWOkb/LZGY18LFzOHOkuJJFxhQRPvds+H4qrxIhyi5iTR1guFhPU9Jq4AZgHfB2QkoaSYqLOfK5mAHBLOEP5xKC0gL6S9e5GWbL5GnEkXyZiZjM8lJGeRD4vXhpoeRGYKvNO92lbI5MN4BDXmQGXOt3TXixV1nuS+BP4Ajwq5WX2dlir+m8r8dNV08BpyNitEjX/nsBnvzO/oj4+wKvt98jqV/Sc5IGJR2SdEqToyMpL80qI5c0Jqkl6TFJA5JWSnpA0gZJqyXtkzQh6YCkVbMoXEJSw5+R3CuuF0lanBZuTef1lqTtwG6b0XrgM3PjfBZmH8Ao8C6wKyLGjOJwsuhDRvgT1woF1aZqwDM/iXJ16usWoAuIA5Gmt5Lwm8CWpIqrSkELP58AHoqI3c4iabBqu3D6xzl4yPLRSwRP1zwbcwlJmc2mUey8pDckDZdcoIrJS9JPktYUiJbel02znhnnbHNpZkKjiMhd3OQJyztlJHpBXaVZ3FsJbJLUn/D7RUAjInJJr3gOlEjWjHPWyne3psiBFcDrwE2JqVaJ8m2b83LgEaATEW1v8Mrkebc7C4zPiSlXGM0puH0TeMnNhfEkFfWqeFbarLXA85IWOvBsBPZJ2gFsi4jBy8Fzo+xvESH3u3Z60YeBe3pgebllGo7a7xj5Pkf44867uV3pmFtKLaA1n4jPFPwelXTU+fl8xdz+h6TNdahwml1QXwE87aKmSq494+bHtojY7kielYJhllhQ0dzksqGeoF2koVvNulQxtbUkvWom1ZyLVHSpR9aFNNxmX686GsCwOXYtmh+p8iFpKfCwA1KvZWyh6EjaJamT8uFI/BTwrHvrVSu3QWD/ZY/aFxHwIikdl1RErpA9FhH769TzyxJWJ9fBeYXFK3nGYFJP1+YArygB75V0tmLd3vbnz5Lu7HLQ+f9G3rl9HfCWC46qJi+3hwap2chMap5x8VG1cVFkhJPexEadAl5mzp0DZy8C9QXOEt/U8jRH0hpJv9h3J3r0+TxhdZ9KuqV2wc7Ib3VNfSTh21NF/LRRMQ7sBb6y9dTuWKvpDTgBXD/NMbSSLkwn+bXFGPA5MPqfdnCNkH8ReM81+NdGcq/r7KIya/hz1NcL/P1sRPxVN6UvIB8RJyR9xOSB/ctGeTFwvzn+BuAJYI97es8weZqyBNgjaZFZUu3QjyoLlrSAyR/5nGHy+Hq0aHFFxFDtlE9YWbkay0pySo93r4TxLxBJX32PFnD9AAAAAElFTkSuQmCC",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFMAAAAoCAYAAACCV8YCAAAGmklEQVR42u2a2YtcRRTGf6fnzsSZJE7G3STGJTHBDRcEd0REJQ9u4IP6IgiCoA8igoj47J/gLqIIKij6IKIPrqigxgVHAwFFozBJzDKTZbae7s+H/q6WndvL9ExMpjMFRfe5t6ruvafO+c5XpyqYQ5FUqr8WEVVJGXBWRGxxG6VN8u4RIUnhfvKY/5FbPL9h3/z/bOXZvsd/xplnZeYPvhS4KyIepsuKpGuAM4BJoBd4OyLGJcV8K7MX2AA8AVwA3Aks9aTtBX4FjrHSy0AFyNy3DPQA+ZgT/h+uqxIDKAPbgT6PVfFvPlbFfXssT/te7iW5HJZn/O4AVffP5Rm3WwqMA+8A1/neOLA2IrZJKmXzMFmRWOWQ6zrP3vu+3+uP3wyc5fZ/+mVOTuTlriXgK+BY9xVwUvK8afdd7Wt7bCmnuu1OjzPk9r8BJwL9vr/Fk1PyWDuANb63z3W15b/c7iRgDDjfCp/yeL1zdnNJfRExXXftOOAc4H7gWuA0v5ASi+sKb7d39AFrIuKPjixTUhiUN0ja7dnqszu8CJwLnJ24DMl/tbDsKMDfoolXQV8lsKCCj48OZRU8P4reMetEkZJWABcaE/vtcnuBWxOcKRVYfit5vkocYqtMFR4dKTOhAiXjzJ/A8Q46GwzcJMDfrSUPdvvs7u0pM+VR+SxExG7gA0mf2a0fAJY56EQD1+jUAg6H9bUqJRvOh8D+TiyzZEVWkuDzEnAjsKIOu+bbnaoFsNEM19QGHs8FMw8Aw8BrpnAAaleZWUSUJV0n6Q5gj6S9jtgrmmDkXGefOtioJh8WiVyqu99IViKrYKxoMXbeZhfwDbApImbacpUk4PQBVwJPApcnM1dtQXuiQ4sM87ucGP8IXAyc4ntTwKhlHPymgRMs7wSWmGsCjJhzLvH428xvS8a8XQlHHbfl5bx2t9sttye/DbwHbHX7TyJiUlI0tUwrMvMDNwCXGCuiblYPRdnrIPcq8LmfvyJZLR1I5Al7R668ff7wfsujXsFkiTzod6+4/ZCVM+WJOdZt97tdPzAAfBARm62XlUAljytZm+4mz96EX6LyPwSAGWCTVy/7I+L1I2h9HnbvrWmQbkeZ4aAzkWBXNCDH81Hy9frTwMuezImDMjRtZJUOkSJLde+iIpBvRInKkm42/SkXYFuzqga1muBtfc2few0wGBE7I+JAHUU7nBZZravKa9aCx+UJhvuAjcYTzcHFc4X1NOGSVd8fAXbnQfBwWWJ9DGmXfhw0AxavAC5KUmyzVZzqnlcCfnA6LqUgedteB5+vImLsSFBiJ1zuIEojaS3wiNNRI6YJ7WJlJMoLR8U3gHuBG4B3C7jgHqfengK+PxJcez4x4iHVypSkGUkVSdWkNio/S7pB0oCkKyV9LGmLpPMlrZO0XtLjkoYl/SRpTNItko5xn2whKjJroMQe4Crg9jr3nE2Zcjp/2M/ZERHDkgYcnZ8G3jKn6wN+j4jJhWx8WUEEz4CrgYedxKADRa4H1gKfmgH8keQ4Zbq1y9z1H8qRboMkmM1CxczM+LgOuMwrimqT6N0osdEDXOLJqQBfAsPOg+bKG5S0WtKQVxNdgYuR1+TabZK+kzRiDGyEj2Xfm5E0IWnS+FqVtK3uOWdKelbSiZYflPSFpLsk9Rek+xa0m0ftezQE3J3QoWYJi3Bi4DvTnX2+lgHTVly+HD3dFrvKSYxNwEhEvFm3HbLwlZkcHtjozNCU8W5ZA2JdAr4FXgE+AbZGxGhiiauB5x1s5ETBIHCtpC3UsvS/zObQwUJRZkjCmZPHqO0qjlHbPl1WsOqZcQR+JiJeSBSYkvo9wM8eI0tSW9uNxZNOYKhr+GSKl5KuNhZOqHmZ8u89knodibuHYM/FMm0dg8BNduGsINNczwJmgPMiotwoeDipXLTtWukW125knRslfZ1E52arnPz6Tkk3LlrmwdF8iNoRkXa2G8rARyblY11rZbNVZrLPM+iIW22y4lGyB/NmRDzHYvkX+6zIlcD1yR5Ks0xQhdrG1HpJZ3sdv1iAkqRV1I7/XWju19MixSbToqtMoZYuqvHfqDxGbeevJ9mhiyb7Mz3Ax+ajmz0hfZKWH+1BKIuI/U6LrUz2lRuVfEthO/CN92ZyS64e7UEoS7BwiQNLb5NjKiWvZH5JOGql4PjgUa3M3+3ug230GUiOKndFgoL5PMfolcoAteMlj/p/yWvpUa+jdwCfWfFTwPiiElucBZK0JjlgH9TSaqOLxLx1+Rvhwhhy251XtAAAAABJRU5ErkJggg==",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABIAAAAQCAYAAAAbBi9cAAAAd0lEQVR42uXSzQkCUQxG0fOeg3UI2oturcOtfdjPWIpOJcLEjYIMGh1xIfpBFvm7JCQlIryg+iTfVx/SD4OagT+/U9ONAS2xy67yIN5hi0ODKTZYvAG69qwrTthjklgkdkRfLg9ZsEommiWrtXALyhR//JDfBzoDNpcewY5xhMcAAAAASUVORK5CYII=",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADwAAAAgCAYAAABO6BuSAAACkklEQVR42uWZzYrTUBTHfylldDYKghtBUDMqznuo1WGewaUgfqDi0mcQSh30GXQnjNV5DqlM0w6ouBFciBsp9u/mBo7x5qtJk8544E9vmjbJL/ece8+5N5BEwjpkmyqeByAIAtqwDi2Z50U3Yt2Cv9swCs13AFHi8yMwAaZFoZvs7W4OYM/JAubZTwc8AfacpqsCHiRcKwS2gLsJwMhIpjd9L+mM8QIS4Httx3cMHDrIHnDZQA6dIgOZF3zn3fWuOln4J8DLVqElXZc0kjRz2pV0U9IlSR2PghxhdEHSa0k/nG4nzudqGTG8Ydx3ADzOievQE8/W5X+bmA2Ba679omjvLjW+JYWSnrneHUnalnTMaVPSQ0lDSWNl20zSN0n7kvqS7rv23B3HHsKiqm0+TECPHeSgAKTP5gn1EyFBVdUBHEO/UXWzsLuesYC6VBU4hh7WBLyfMvDRJnQytZwAj4B3NUTLIGW+rj1FLQPuy6UnwPOKDzt0wI3m5kXA04qH98BOxd5trSjJAs+qlnYWdO2oCVdetBrzAf8yerXAvb4CY5eC+rT0+iBWnP2VqYc/AN855Gah84C/HAXgGFpS4KuHTwCbpj0ree1zwK0SNfjxnOP1kufj649NpZdaDwPcA56a45PAWpmX6QoIG1Nl2nXaW+CBhfb18BXgdMVBo7sinnzDfW61vojXoNny978Azl3Em1WcL4MVY4xsDnDUe3gM9P8atIIgSKZhYydrF0ve6FOLHnLWPX/kYIf/XNwzNdk1q577Y1H7DNzJgM4DWqu4W3IqK5/vxgtkCegopV3E1oERcFBl76ntrZZDZ2mrnJ0CC9+RJ6azbNokVJoKDRAZhbOdvOcFpoGDqtupy9qB+ANSeaEMUhFnZgAAAABJRU5ErkJggg==",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAAATCAYAAABvLghXAAAFbElEQVR42uWZy4tWZRzHP7/3vO+MOs5ok5Y6pUF0wSQjoqA2XSDaGVFCLSxwH+37BwrSRUi1bFEQERXRorBFSLRII7IiK2LSGh3NcUad8dJ7+bbwe+SZ03kvM85rQQ88nNtz+f2+v/tzgjZNUrT5NO99RLToc5N0C/AyUAWuBXZGxKEe51a6DSnwo5T3/Dki1A/eqgmhWQFgJUQ02xGcMCkgA5oJ4SPAiN9FBwAyYDoi5sx8Bbje7+vAOj9vBC4AY5JmTH8jIiY9Ly5tfYleSVmB9q7CKipe/mwe02+p4tWAZkQ0uihve23ONygjWNJqj20By4E1Bq4OPAjcAPwFnANWGsAZYAvwCDBrMMv2b3rOPuA7YAg4AzwHDPh7DRgDVnjeH15/0Hu+6zEXTeOg6WsAn1poRaFXgSlgzvQSETMLEFYVUEQ0JS1LaMlxUrKXOgrA2p+DsRG4D7jOAAt42GDU7QI2+74O3Jysd94CytsFYNkiLLPdvFzrKl1cSq5YdWDS86IwZhD4CThm3gR8VtDsdOyBRAHPRcR+YzcGjETEjx2ENZA8NtM9wuYyADwLbAKuAR41sA0z24nhdMGamc5BuuySeognqdZUS4CodPDdzWRMmO58ncoCBN8qWTu3ll+tFEPAWeAdC2arLekLjzsPfA4cyZ8j4nyJ9cyzgAeAt4CbgD89cVWiTc0CaFEAJkq0j06mVxbQl2BeGXjqMjb9nnWJU+3aRQsjb98DE1bI48AnxnQE+CAiDl8OwpLWAk/YjzeAtYk2RDFYdwEjSr4tJntY7Lzi3OgirF4FHyWW3PD73EPUk7Fb3PP2uPEcAkYlfeS4Vw9J24A9FkCarcRCA/kitDn6MI8rEN6VtCgIJ1WCVIHPOPAPA7WKs4+d9nHZAsHvxbSjxH1FWbqbzFOP67fr0aH3rVxJembQq75P+Rmxl3kJuDPNcZ8GngIesnTUBqTic7+YUxd/3c5SVQi8Kgn2V4PWlM6KA/cBe5kPgdcjolVNqtm3JU05/bzd2VAvaV/afvF1nSV/xua4ymsMlWQdx4GvHLC2OphVgdUFRiodMpeyQKqSwjIHo5Xk62mQbXWIJemalcLYrAsuHwPvOzvaAByKiJakrGoLqAGjzoBOGqhWQljdRMy5zzpXX+7rhNOu/S6SmraiQadoOfi7XWcATAO7gL3AIQt9pTXlVuA1r5EzPum1WxboSl+HC8zWLcxI/HG15LkMuGwBWp8V9gxfZ93Pmo5jwI6ImDbWZ52qArRSQu4A7gVuc12QFkV7DMAR9/GIOCHpRuBor+W+K+q7vP7PEbErP2eRNGlgpk38UQsFC/H5iHjP64wCdwPbXb8ctmCmgG8N8hq/m7BV11ypnnZVPeuCcsxV9e/JfseSInPO66+3wE8Zi82u/qeAH4zLCWDc439z3bAqIqad+7ci4mR6XFE89xgDngFesMbuBb4BXo2I2WIxERENV9GVEldQVhtUS9K5lkt6FdbfB9xjKzro+HQYqEXEOUlDrtC3A68YsFNefyZxIfmeaWxomvZNPmOa8Pf1Ft6kg+WoAZ514KxZMWoW6pz3UkQcL9Cf+X0rOSsrT7ElRX4QJWmDpBcl7ZC0TlLN7wd8X5WUeXy2kIOnZK8oO/RKekXSk5K+1KX2taQVxbmShiXdX7JH5l4t3qf8LvGJbc0YpfhcxqhdTw/jcldQAYYj4vQ8U1mC49gi6J3WlPSGz6Qy4M2I2J2ebib0LkuKIC0wY4mCRlZKAni7DKcYmLWkR9aJBPuZO3faf1zSXknbbIn/0Np/i7a+/A8oMnY1frR0aQddJE7ZZ0uar2D9/lnyv23W9sfsUweX2l//l9rfXyUDMcGxuNYAAAAASUVORK5CYII=",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADoAAAALCAYAAAAunZ4gAAAB1ElEQVR42t3VO2gVQRQG4G/3bqKRCL4QVFDE1lo7sbCyERtLW0EtLRUsBUFsxNIujY0KVtoIYiGIWFj4QOKjicaYGK953OSuzR9ZQsiDJKIeGGZ25uyc+f8z55+irmvrYJuxCZ+xLgFWauU67XkRV1H5S6zKwXZjHG0UmGmQ0G34L5adXrSwAycxiRPpu8nu86zDEHZhLPG2Yhh96MFo5tqYWi3Qoq7rw7iJrwlUJsjGjMfTt3KoGv0B0MmhOiGrB19wJv90GuQM4TKOYA+u43zAP8Yl3MA+HMIVnMNr3MNRDIRQ+IaJlQA9mwBrZd1FSmIihM1lrD/ZGsHezBWp8U/YHqIGcQC3sTO+7/EOr5KgEXxPMsbxM3t3MFvUdX0h9fQv20wATQVgO20YzzBQ+T+sSuvDlpTVU9zBAwxWeIsfmA4jZa5fK+M616mYp6zdhgiVCTIdvw1heTbfvX8go6P4iBe4i0ep49812o9jUcWxAJwNQ61GzZUNYaniI+9lhf0h7DhO4xoeBvRBbGsQVjYUvzV3lgXWNObKxnM1maS0I35vUqsfAm5mITFaa3ZP4Vb6+0uJ4SLjhdaKhuB15z19S97ttbYnEbeXy/Ctl/lGr9p+ARd/jNaA8yo/AAAAAElFTkSuQmCC",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACEAAAAoCAYAAABw65OnAAAEFUlEQVR42r2Y32sdRRTHP2fvakyLrYiCtBItqNg+KIQWFBUUKYqCP/ok6D9QHwTBBxURlOKLICIIUhV/INE+KBSMv8AHpUUQC0UpVmiJFtFYEk3RmJjs7teHnImTce/dvfem/cIwu3N2zpw5Z86PHXBIMkkdSXnUMkmZ03dI+lorqCSVkt6QtNHpF0t6P6JL0ueSxgL/aJ3VRhtI6ng/6YyLZKG9Tt+XjJfe74+FqOFvuSQzM0naATwLjDn9b+B5M5uUlANbAcXzvV3n71cBlbccMKdfC2Bm8kU3OQ1gycwWcieMAm8BOxNBxyWNm9kJSVU0OSADSn8u/L2K6ObjSBoB9gF7gRGnn5D0cOYSjgFXOoNlZ1wCFwLj0YJ1sKRPkXt/N/AYsNHHctfS6+GDKtpJWFBRIzEFiVl6IQh3dcQvi+ZuCy8db6phkEc7Uo0AOe1Q1mjLAAUh5oA/k4/MJ5729+kuTKZbaqWbuVa8A5gFbgMucNNYxPRn946HgIuSHRnwe2RS67FYV+R+MJeBUw3f/uatG94BHujDPP8JIelS4HHgii5qC4cp3WUYOwo8Z2afSvoMuCvRZrMQwH7gPgbHHuA7SQeBr1yI/jThApQtXK3ONUMwqjzqbh7AhVfdrjOABoKZ5oAvfez6xKTqEeTWhF0b0Aylz3/XzOYkbQFuiLRaOO8fI+9RzbkqUDNC2i49g5ZRpvxW0iWe8rdKOpnM/UPSLs8dt0SZtYyy8eEmIcoetI8lXe4LhJpju6RXJR2VdEDSTYHu9cMLCY9pSTebpKaDswjMeEQ9A/wAfABMmlkZBFjJ1lZ68NsALPp7nuSg+4E7nOfbZnacHiaQpGOS7pS0zdN9WpBkDAlJ1i26Ve4xh8zsk5qJuW+9kHQZsMtrhE2uBXXhOQMcAabcpTtmVnYTIrjsg5LmgSk3xRTwk5mdijQxDhwARltu/h/gPUlPmtkvkqyNd6Q4KekVSTsjzdwr6XRSgzbhe0nXBAZNKLwtJwvMSno6KoR3S5r381Q1uPySPx+UNDKIJsqIiSRNePGKpEdauHYQpPD+1kGEUE3Aedn/Wc6X9KGPLbfQsCQ9NYyLZd4Kr6D3mNkS8CKw0KVcrKu0tgzr5xbln2fcdUf65HFezvAIG9kOfOQ/QaM1yapnKl8vCNjdorCt3cXiOgmxWuD0WxJkwLEkwQyDvE0RkxRFMxnwpu+i4tzDgG8yYAI47C5VnqPFC1/vCHCIqBj5tWW0GxahUpuXdDtJVXSPR7mm2D8sQqR8NL6EiW9jnjjL2gibey0u++L7qnBPNXGWBAn8vpC0wdfM/ldmeb85uSBbTw38JenGNWaIfToqt84AL7X9e+oTC/6XvyYkpIGl8g+O+596ts6CzAJz4RIt4F/dHuyEEXKDPQAAAABJRU5ErkJggg==",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAAAVCAYAAAC5d+tKAAAFPUlEQVR42u2Zz6tVVRTHP+v+ePqepvmj/IFWaFlWaCqIFjXQBgmRg6RJBOXAkmaN+gccBEYNGjgJJxHkQChDgkIINcuKysgQMn1qkGXqM59P77vnfBu4Ti035953L/bq+WrD5ty799r77L1+fNd372OMYpFkQKX4WyZiZgryFTPLJc0F3gR+BTab2aAkS2SLua3NErI45v/SxlBeq1436a+yRlJNUiX0WxdzT5NUH6t7r42iUicBm4FpwHfAl0AdyN1zh83sCEDw0szHrnA5A5aZ2R6PjizMXwXuASYBU4EFwGygGeaaDWwAXgNelVQzs+a4N4B7aC/wJLDKmy8CVYeiCnBZ0reuKHmtA0eBNQG6npW0GFgu6StX8ELgJmAJ0BNkW5Wi38Z9BAR4yF2pmStgciI6EXi4ZIq07X6vAMvS13nNw+9C0cX/qhu/VR4afxFgZpJ0J3CzN/0OXHZDCJjiz6PAcYeSBcDXwBCwOkYKcAy4GzgPXAHmBEVbYpBrknDi+fq3c10Cua0N4MKdhKw5m8nj5GZ2UNJG7z8NXHJvzIBbgQEz6/d3PQh8BEwH3gVWuizAXuAQsBh4CdjhEDULWAsscuNMKoGiYn+9njPqvi+V7aHkOVJfq/FpX+GYzYLt/ckCQ0K7ZoJCoV1YtxLHpLQxSZ53AI8AM4FBV+Amh6VBoC8s/JI/+4AvgO89oZ80s50+Zw/wgOeGpu9hghu7F9hrZj+MAbZXv6paa9BJUpK01BNjM5G1sNFe4IyZ/VhCD4soqrn8y8DTnjgX/g172ulKzt1QQwHmekIOOO/vz8JaqmFtRVst5KyYQ5olMsXeshHG1wL8rnInO+Vw+4oFurgyhGyh2LXJCwnY3PD2yQ4T68xscASDvgG8GJJ0HlhKPLBZSbK1kGzp4BDWaTnjeaUalFYpMVa7vryNQRrAvJK1HgOWmKQpwP7ANLqOLGAY+NyfWVhkNSTDAWA5cHvYCF3SQyW/s275QVCk/HywJSEIxdry8CxziFYyaV8GzAfmAo8Dh/1clJnZoZqZXZB0CLg3WDTlzyNtqgd4qEMlZEnS6kb5eQhr63B96btrQTnnzOyi56vRPKAd9/pJKxra5wuqJgbodnNV4ILzbvP8MT0oMJ0/G+F9CjIWZJse2hc7YC6576/u+HvFI7UH6CsYiTSqDNXKqLCZ5bWEL3MdMGTAz8BGZysV4C7gw5DsTgK7nckMAY8B65yxWDKXwrgCq08DHwPvAL8A51yRwwGnCVhcd3iZ4//XAt8AZz3HnfDLPxvlSzuNRI92+MVXU+1LLmk4VCXjtgWqiaReSf2Sznr/Vm+f5c+Jkg5Iyny+RniPJJ2XtE3SM5LmSpo63i4iC++qjuDZMZTi4S0P7RcAkzTRzC47530euM1l9gAzJG0B9kn6DVgBnHBPXheiMXev3mdmL5ScI9QiWtodnspO7PlYMUCjDXYV5Qiwy0+g5qG9HrglKOw5YLqkA854ngqsaKszpdX+fwpwEHgbuM/h6QzwqUPZIPBTuEoWkMcb0SS81aZNY/kuvlfSboeJhsPJsMPAgKQhb9tVQEsY+4SkwyVQFCEr8/YN1/mtwLr5DnAjQdC8EP5p2e7e+SgwwcyyAAFVM3tPUs29e5azjTSCCupX3C/VkqQvv7yzcKgp/WI2HkvN2cjrfjN5yk+2DaDfoWC7Q8NnxUWWY2fuyn8f+MAvy+b7iXoRsNRvQ2c6Y9nvis7KsNcV3eQ/VqwDCJjP1a9a/WY2EClbO/omaYZHxRpP0G/9Q5Tvhip/AKF+OxvGO5TPAAAAAElFTkSuQmCC",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAAAOCAYAAADQZhkSAAADb0lEQVR42u2X3YtVZRTGf8/ex/EDwxG/xYaIgiSFAoMC68KuvBAR9e/o/+iuvPHKuwK7ELGLiAIjhkoEtUSiEW1KxxFEGm1mzpyZs/fqomfL62afM2e0nD5mwebsvd/3Xftdz3reZ60jlsEiIgfeAl6XdCJ5vw5YA8wAOdCRVNTW7gduAW3PmfG8Tm3eDqAE9CxCAjKgA8xKmusT+wjwKvClpIXW3wiygBawE9gLFMAhYDPwPLAFuB0RY8C8wToAHAPmvHYqIiZ8H8BXwHvARmDBCXgAtCPipJ/f9vhrQHeRBMQAwGrAeZnJMB0R94B73reA9R6fA/Y5/tGImNAiAGIH9XmqfTxqY5LUtZ9XgFFgE/9fO20Cyie341P8S8sgZQnQAYSkckCW9ErgVuA4cBDY4NdFwir18R8NiaWBENV99gRbXACmgCGfvpZP4jpgwnut3nf9jdJ7ys3mHHhotg8D48AIsBW4ZOb/CpwEZu1rLbBa0iX6Hc+IWA88B+yy85FkAzuB1Xb4M/C5NxgG/AXgKPCy3ZVJMItZsURQCwc+64C/BSaBz1xP0hpS2m9hFo4bkC6wyglYY0A7SZLLBimq3rUlFREhSRERLwKbJF1MsBxO1lZy+jtQyuzfDrwDbANeAvYAOwz8Zme6n/2WJHO4QUNT6zh5UbuyGuhXnNy2gx0yMDcNXO6xSbOsDeSSHixDU1GBn1XKYVyDP/W4p4ooIrYBZ4A3+7CuYnCTVOS1dUWSsGmDNQRcAD7y83knuEkWrlgzP6jqyBN0WIMWzl4qEEsp1ga/SoIWAz21FnDfWpj5COYNWpv1SE6lk4WPMF7/PfC+f+8ARySdMkC7DX4B/GQGXwXGgB+BbyTNJ42AehT/xiag3rY+K6sAHxT4RwmQ1I2ImYTN+QCsqfQvnXsZOGGZGJU0lbAyi4g3DPC7wIfAWeCCpNkeLC4dTPAfNjngs8Dhmnw0dST1sRvAJ8A14GtJt2ogpt1Uv3Y3PV3lUln0b7aqKxnrwfJI/kzgbmEa+BT4Djgj6W4CZitpY4t6kUoAzz2vXE7Z+Ccl4HpDAa1+J830H4CPgQlJ46m8VK1ar6KZMtr3XVbssQRcdhu31p3IPHAOuOiO5G4qJTXQyxUYn76P3RgR1yLii4g4FhF76jodEbmvbAWxv87+ABMqkEWqY/gKAAAAAElFTkSuQmCC",
        "data:image/png;base64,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",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAAAVCAYAAAC5d+tKAAAE3UlEQVR42u2ZW6hVRRjHf9/e62xvmfdMzSwpu9AVSrRIiJIgop5DKKFe66Gn6F3qIZAegh7yofcoSAqCohB7qDShMuooZaadTFM7R808Z69/D/1XTdPaZ++tRz0H/GCYWWtmzXzX/zczC0ySQlIwRUhSQ1IzKXGW84Tr5ZKeTd9dCGpUjYhQRKgyxGQzRs5PRJQR0U6K+uXZ4xuSmsA0YK2kIiLU6/eJIzTORmdFMtkMYDZwHAigLakElAmu1Avz/pwyxURS6Pat+wNQRJRWVFhZVwJXAdW73cBhSfL4rkr0mLYf93r+O4AdkpoR0a5xgGb1yv3KIzORr8x1VmfFpuunJW3v0erhhXrxkuZEeL+kZcnzjZJK/U1VvbkDn3Wl4Xq+pE2SXpe0RdIxSU/VeHjRga+lklZJWu16cY+R8g9sFhHRljQHeAK4U9LLwFfAUeAgsA84Y8sPJ9aUpCeBz4H97k8tHfau2yXdC7wKXA3MS+prgTnAzMpbKo/P5pgNLJb0nvm5CTgGHAKGgF+A9ZIeB7YCpyKi7BJZSFoHvACMuMwCVkoaAGZFxHGPLSW1gIXAQ8B88/CoeZ8J/AEcsRN/CWwH9gLHI+LPTtFeJaBlwNfA3JoxPwOjVvBB4IgZ/RDYaAWeSEIzpdIKvMZGWuRvJ4LOmP8SOG0+5HWGbKAB90cOaX6+HlhuhyuAm4G3Lc96YI/n2w88bMi7og8eDwG/2UE+AX7wXGPmY1dlgKXAF8BiK7vhEj0oodULimRKKHvMAWS5ozRfqjF4GjX9UDvjrzJY0WH8aLJOHQ/tpL/osvZzRR4NCZRUjDX8rl2zYKsPBea7L/WpqEoxjS4GTpWajymtlFSOXKZOkVytO9BB2fLcdfwNOyp3AAeAZcB3wDtFZi11mOB3h/gBt3cZTq5z+I6ku4NEGW3gBmPmaWAJsOAsPTU3hLwu5g0/7wNW2Tnq1tgNvGJ+KogqgRUJn0s99jPge+AksNayrLHsC2s8vAQGnT8HnQv2uD0UESOdtqHDXugu4CfgG+BH4+gO54d5Fu6okwqSZkXEyR52QdONe0uMoy3nm7luN2vwuWrL3y8EVgMPJhj6EvCmcblt7B4EPgDW+V0FpfuAdy3rli5Juo62WZ5phuoV5ucyO5WAT4G3gLGIGKs7PGZOUaYnwa2SxiRt6GVrWW1Da06k/ykTfBhbI+mEpFFvPTd2GLdJUtuldP2A+y6X1JJUZGUgqSv+q75m9b4PXotknsa42GyrrgBm2FNGksSnzDuVnzrHO2hkp8OogYXoI4eUwEfAfcCvwN2GxUaC023gVmBnEuE7gfuBlcCciNgmKXo98dbIE0k+UgaL6nr4yiHIkDLYDyO9LpCN07lcQ9jww0leOuYTcuUU1fyHgW+BW/x8CrjHmLy7H/47yKMkx03MXZChpDEFLuSmJc5T1CinGRFDwGtJ1xsR8T5wqA6bLyYV6eXWFLkIHU22mQPjjJuZtAfOced1/m9DpxANeNfU8vbwfyjhKG7XHJ4mHRVTQePG9+ow+KLx/+OIOCmpUUVvpvhH3I4Eti7Ruf4P8KVY7T8C3zo2JU2XtFn/0oaJupk9H4LddqH/Ak3Q9XRjnL6WpLmSnpH0vKRFk1ZGSY8lp7RLdBEMsGCqRUAfUVJM9q31X9nrXiBDs9IMAAAAAElFTkSuQmCC",
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAgCAYAAAAMq2gFAAAC60lEQVR42q2Xz0uUYRDHP6ur3ftB+GKuux26CAWrh6IESamDdJG6RVhgBR5DDCKRIsJ/INugDuUhOngwimgpyCCihIJuS6trooc6GfRTnQ7OA9PT++y+iQMPM8/zzMz3mXnmeZ73RUTwWlZEJkXkq7ZJEdkjIg2BNigiH0Tku/LBGJ/U8S9dB8pAuzaAAeIpB5wDxoF9wJD2D/uK6RjjArCgYABFoDsAtFv5TeVloA/4FQLK6qpz2m80oHb13WasJyYyZ//DABeA2bRJjU1Po4nGGeRUpwykFOgp8NEAuwi/eQFdTAdSUgSGY8ZPGNkBDCnvUz4GHPQNUyLiUpcz4y9iorRUHxgf1/3qNGNll7qsVpoFumz6BZ1Ho+wGjlYpjh5g1AMaTgNbgeOewW9gO/AO2Al8Aa4CFeACsCUAtA1YBfJmLA+MpYEScMYzmFd+Up07kFtAhuo0H+OvlAaWgUVzOH36HxBHkZHfAsuu6o4B583kayN3aksK0gJcMf0bwJNQeWe08mwV/lWtAbsJBSLJFQRwCTgCTAcM6wN740o8MVAGOKTcFUTGRJrS+YoCtGg0lVCK6xLkvKIH966pwGsqT+gdN1/LiYtozcu7aH9FC+GeVlKkIE0qn9ID2q7X1pra2gDWqqUOrzxH9eANqCx61RSAGWAkaUS1zsSAiWJEgSKgVxcQbQbQIjBlHBYM0Iy2ps2KKG/2KG+AopibgI1WHcCSiQ5PXkrioC5h6hY9x0uBuQ2lLjKXrbtwp0zqZoCz3kdNVAuoBLw04z/1XXkEPAO6gFngPjCnOq1Amz6cz4HHQL/K9r0quae8EdjrLaBB+Zw67FewOU+vVR3fMbru4bT0PiUibcBDb2LFyM5RNXILCW1Jrx3YFXCSNU7iInI6Ifpkv4I6AqnbKPmpe+Mi2q8fKAva31HFyW3lp6vofFbeDDywQM3AgYSrdUBdCfVfrb8H678VHSIyLSKrNVpRRCJtxQT60+qbP2DUYVYKGaPfAAAAAElFTkSuQmCC"
    ]);
    // Player body CapsuleCollider references from this build's IL2CPP field-offset table.
    // Skinned renderer bounds can include an entire animation range, not the current body.
    const fields = {
        controllerCapsule: 60,
        shooterCapsule: 220,
        shooterTeam: 64, teamCode: 12,
        controllerShooter: 76,
        shooterHealth: 108,
        shooterAnimator: 68,
        shooterCamera: 184,
        shooterWeaponCamera: 188,
        animatorFpsCamera: 28,
        animatorTpsCamera: 32,
        animatorFallingCamera: 36,
        shooterWeapon: 228,
        weaponOwner: 112,
        weaponIsLocal: 108,
        healthMax: 88,
        healthCurrent: 108,
        viewOwner: 80,
        playerNickname: 20,
    };
    const SCAN_INTERVAL = 500; // Refresh membership only; transforms and camera are read every Unity frame.
    const EDGES = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
    const slots = {
        typeFromHandle: [1407, 2],
        findComponents: [40783, 4],
        gameObject: [2955, 2],
        objectName: [3301, 2],
        instanceId: [40769, 2],
        team: [21188, 2],
        transform: [2965, 2],
        position: [2966, 3],
        capsuleCenter: [45037, 3],
        capsuleRadius: [45039, 2],
        capsuleHeight: [45041, 2],
        transformPoint: [41092, 4],
        lossyScale: [41103, 3],
        rotation: [41063, 3],
        activeInHierarchy: [4949, 2],
        getEnabled: [3168, 2],
        mainCamera: [4853, 1],
        worldToScreen: [3038, 4],
        nearClip: [38481, 2],
        screenWidth: [38886, 1],
        screenHeight: [38887, 1],
        photonView: [27904, 2],
        isMine: [27861, 2],
        gcHandleAlloc: [2105, 2],
        spawnProtected: [19116, 2],
        gcHandleTarget: [8634, 2],
        gcHandleFree: [81418, 2],
    };
    const utf8 = new TextDecoder('utf-8');
    const utf16 = new TextDecoder('utf-16le');

    function attach(module) {
        const wasm = module.asm;
        const table = wasm?.__indirect_function_table;
        if (!(table instanceof WebAssembly.Table)
            || module.HEAPU32[4815368 >>> 2] !== 175600
            || module.HEAPU32[(COMPONENT_TYPE + 4) >>> 2] !== 0x120000
            || module.HEAPU32[(4815368 + 4) >>> 2] !== 5013
            || module.HEAPU32[(4815368 + 8) >>> 2] !== 7169520
            || module.HEAPU32[3959376 >>> 2] !== fields.controllerCapsule
            || module.HEAPU32[3973444 >>> 2] !== fields.shooterCapsule
            || module.HEAPU32[3973300 >>> 2] !== fields.shooterTeam
            || module.HEAPU32[4084848 >>> 2] !== fields.teamCode
            || module.HEAPU32[3959420 >>> 2] !== fields.controllerShooter
            || module.HEAPU32[3973356 >>> 2] !== fields.shooterHealth
            || module.HEAPU32[3973304 >>> 2] !== fields.shooterAnimator
            || module.HEAPU32[3973408 >>> 2] !== fields.shooterCamera
            || module.HEAPU32[3973412 >>> 2] !== fields.shooterWeaponCamera
            || module.HEAPU32[3962696 >>> 2] !== fields.animatorFpsCamera
            || module.HEAPU32[3962700 >>> 2] !== fields.animatorTpsCamera
            || module.HEAPU32[3962704 >>> 2] !== fields.animatorFallingCamera
            || module.HEAPU32[3973452 >>> 2] !== fields.shooterWeapon
            || module.HEAPU32[3976484 >>> 2] !== fields.weaponOwner
            || module.HEAPU32[3976480 >>> 2] !== fields.weaponIsLocal
            || module.HEAPU32[3966268 >>> 2] !== fields.healthMax
            || module.HEAPU32[3966272 >>> 2] !== fields.healthCurrent
            || module.HEAPU32[3966280 >>> 2] !== 136 // Health.spawnTime used by IsSpawnProtected.
            || module.HEAPU32[4080864 >>> 2] !== fields.viewOwner
            || module.HEAPU32[4079552 >>> 2] !== fields.playerNickname
            || module.HEAPU32[4064688 >>> 2] !== 8
            || module.HEAPU32[4064692 >>> 2] !== 12
            || module.HEAPU32[4064696 >>> 2] !== 16) {
            throw new Error(`${PREFIX} Unsupported build layout; no entity calls were made.`);
        }
        const native = {};
        for (const [name, [index, argc]] of Object.entries(slots)) {
            const fn = table.get(index);
            if (typeof fn !== 'function' || fn.length !== argc) {
                throw new Error(`${PREFIX} Unexpected WASM signature: ${name}.`);
            }
            native[name] = fn;
        }
        core.get('entities')?.stop();
        const typeNames = new Map();
        const seen = new Set();
        const weaponInfo = new Map();
        const weaponImages = [];
        const bounds = new Float64Array(6);
        const corners = new Float64Array(24);
        const projected = new Float64Array(24);
        const intersection = new Float64Array(3);
        const screenBounds = new Float64Array(4);
        let frameHook = null;
        let previousPostMainLoop = null;
        let playerHandles = [];
        let cameraPlayerHandle = 0; // Borrows an existing playerHandles root.
        let nextScan = 0;
        let layer = null;
        let context = null;
        let teammatePath = null;
        let friendPath = null;
        let priorityPath = null;
        let viewWidth = 0;
        let viewHeight = 0;
        let imageWidth = 0;
        let imageHeight = 0;
        let imageOffsetX = 0;
        let imageOffsetY = 0;
        let nextLog = 0;
        const logInterval = 5000;
        let closed = false;
        let enabled = true;
        let settings = Object.freeze({
            ...ESP_COLORS,
            teammates: true,
            boxes: true,
            health: true,
            names: true,
            weaponName: true,
            weaponIcon: true,
            invulnerable: true,
        });

        function configure(patch) {
            if (closed) return settings;
            if (!patch || typeof patch !== 'object') throw new TypeError('Expected visual settings.');
            const keys = Object.keys(settings);
            for (const key of keys) {
                if (!Object.hasOwn(patch, key)) continue;
                if (Object.hasOwn(ESP_COLORS, key)) {
                    if (!validColor(patch[key])) throw new TypeError(`${key} must be #RRGGBB.`);
                } else if (typeof patch[key] !== 'boolean') throw new TypeError(`${key} must be a boolean.`);
            }
            let next = null;
            for (const key of keys) {
                if (Object.hasOwn(patch, key) && patch[key] !== settings[key]) {
                    next ||= { ...settings };
                    next[key] = patch[key];
                }
            }
            if (next) {
                settings = Object.freeze(next);
                core.changed('entities');
            }
            return settings;
        }

        function setEnabled(value) {
            if (closed) return false;
            const next = Boolean(value);
            if (next === enabled) return enabled;
            enabled = next;
            if (!enabled) {
                layer.style.visibility = 'hidden';
                context.clearRect(0, 0, viewWidth, viewHeight);
                releasePlayers();
                weaponInfo.clear();
                teammatePath = null;
                friendPath = null;
                priorityPath = null;
            } else {
                nextLog = performance.now() + logInterval;
            }
            core.changed('entities');
            return enabled;
        }

        function cString(address) {
            const heap = module.HEAPU8;
            return utf8.decode(heap.subarray(address, heap.indexOf(0, address)));
        }

        function componentType(component) {
            const klass = module.HEAPU32[component >>> 2];
            let name = typeNames.get(klass);
            if (name === undefined) {
                // IL2CPP wasm32: image, gc_desc, name, namespace, byval_arg.
                const simple = cString(module.HEAPU32[(klass + 8) >>> 2]);
                const namespace = cString(module.HEAPU32[(klass + 12) >>> 2]);
                name = namespace ? `${namespace}.${simple}` : simple;
                typeNames.set(klass, name);
            }
            return name;
        }

        function raiseOverlay() {
            // Popovers stay above the game even when the Unity canvas itself is fullscreen.
            if (typeof layer.showPopover === 'function') {
                if (layer.matches(':popover-open')) layer.hidePopover();
                layer.showPopover();
            } else {
                const fullscreen = document.fullscreenElement;
                (fullscreen && fullscreen !== module.canvas ? fullscreen : document.body).appendChild(layer);
            }
        }

        function createOverlay() {
            if (!(module.canvas instanceof HTMLCanvasElement)) {
                throw new Error(`${PREFIX} Unity canvas is unavailable.`);
            }
            layer = document.createElement('canvas');
            layer.dataset.unityEntities = 'boxes';
            layer.setAttribute('aria-hidden', 'true');
            layer.style.cssText = 'position:fixed;inset:auto;left:0;top:0;margin:0;padding:0;border:0;'
                + 'box-sizing:content-box;background:transparent;pointer-events:none;z-index:2147483647;';
            if (typeof layer.showPopover === 'function') layer.popover = 'manual';
            document.body.appendChild(layer);
            context = layer.getContext('2d');
            if (!context) throw new Error(`${PREFIX} Canvas 2D is unavailable.`);
            raiseOverlay();
            document.addEventListener('fullscreenchange', raiseOverlay);
        }

        function prepareOverlay() {
            const canvas = module.canvas;
            const rect = canvas.getBoundingClientRect();
            layer.style.visibility = 'hidden';
            if (!canvas.isConnected || document.hidden || !(rect.width > 0 && rect.height > 0)
                || !(canvas.width > 0 && canvas.height > 0)) return false;
            const style = getComputedStyle(canvas);
            if (style.visibility === 'hidden' || style.display === 'none') return false;
            const insetX = (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.paddingLeft) || 0);
            const insetY = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.paddingTop) || 0);
            const edgesX = insetX + (parseFloat(style.borderRightWidth) || 0) + (parseFloat(style.paddingRight) || 0);
            const edgesY = insetY + (parseFloat(style.borderBottomWidth) || 0) + (parseFloat(style.paddingBottom) || 0);
            let contentWidth = parseFloat(style.width);
            let contentHeight = parseFloat(style.height);
            if (style.boxSizing === 'border-box') {
                contentWidth -= edgesX;
                contentHeight -= edgesY;
            }
            if (!(contentWidth > 0 && contentHeight > 0)) return false;
            const cssScaleX = rect.width / (contentWidth + edgesX);
            const cssScaleY = rect.height / (contentHeight + edgesY);
            // Fullscreen canvas defaults to contain: project into its bitmap,
            // not the letterbox. Keep cover/none cropped to the content box.
            let fittedWidth = contentWidth, fittedHeight = contentHeight;
            if (style.objectFit !== 'fill') {
                const sx = contentWidth / canvas.width, sy = contentHeight / canvas.height;
                let scale = style.objectFit === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy);
                if (style.objectFit === 'none') scale = 1;
                else if (style.objectFit === 'scale-down') scale = Math.min(1, scale);
                fittedWidth = canvas.width * scale;
                fittedHeight = canvas.height * scale;
            }
            let x = (contentWidth - fittedWidth) / 2, y = (contentHeight - fittedHeight) / 2;
            if (style.objectPosition !== '50% 50%') {
                const position = style.objectPosition.match(/^(-?[\d.]+)(%|px)\s+(-?[\d.]+)(%|px)$/);
                if (!position) return false;
                x = Number(position[1]) * (position[2] === '%' ? (contentWidth - fittedWidth) / 100 : 1);
                y = Number(position[3]) * (position[4] === '%' ? (contentHeight - fittedHeight) / 100 : 1);
            }
            const clipX = Math.max(0, x), clipY = Math.max(0, y);
            viewWidth = (Math.min(contentWidth, x + fittedWidth) - clipX) * cssScaleX;
            viewHeight = (Math.min(contentHeight, y + fittedHeight) - clipY) * cssScaleY;
            if (!(viewWidth > 0 && viewHeight > 0)) return false;
            imageWidth = fittedWidth * cssScaleX;
            imageHeight = fittedHeight * cssScaleY;
            imageOffsetX = (x - clipX) * cssScaleX;
            imageOffsetY = (y - clipY) * cssScaleY;
            layer.style.left = `${rect.left + (insetX + clipX) * cssScaleX}px`;
            layer.style.top = `${rect.top + (insetY + clipY) * cssScaleY}px`;
            layer.style.width = `${viewWidth}px`;
            layer.style.height = `${viewHeight}px`;
            layer.style.visibility = 'visible';
            const dpr = window.devicePixelRatio || 1;
            const width = Math.max(1, Math.round(viewWidth * dpr));
            const height = Math.max(1, Math.round(viewHeight * dpr));
            if (layer.width !== width) layer.width = width;
            if (layer.height !== height) layer.height = height;
            context.setTransform(width / viewWidth, 0, 0, height / viewHeight, 0, 0);
            context.clearRect(0, 0, viewWidth, viewHeight);
            context.beginPath();
            teammatePath = null;
            friendPath = null;
            priorityPath = null;
            context.font = '600 10px system-ui, sans-serif';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            return true;
        }

        function project(scratch, camera, x, y, z, output, offset) {
            const input = (scratch + 16) >>> 2;
            module.HEAPF32[input] = x;
            module.HEAPF32[input + 1] = y;
            module.HEAPF32[input + 2] = z;
            // Managed overload: (Vector3* return, Camera*, Vector3* world, MethodInfo*).
            native.worldToScreen(scratch, camera, scratch + 16, 0);
            const result = scratch >>> 2;
            output[offset] = module.HEAPF32[result];
            output[offset + 1] = module.HEAPF32[result + 1];
            output[offset + 2] = module.HEAPF32[result + 2];
        }

        function readBodyBounds(scratch, component) {
            const offset = componentType(component) === 'Shooter'
                ? fields.shooterCapsule : fields.controllerCapsule;
            const collider = module.HEAPU32[(component + offset) >>> 2];
            module.HEAPU32[(scratch + 60) >>> 2] = collider;
            if (!collider || !module.HEAPU32[(collider + 8) >>> 2]) return false;
            const gameObject = native.gameObject(collider, 0);
            module.HEAPU32[(scratch + 40) >>> 2] = gameObject;
            if (!gameObject || !module.HEAPU32[(gameObject + 8) >>> 2]
                || !native.activeInHierarchy(gameObject, 0)) return false;
            const transform = native.transform(collider, 0);
            module.HEAPU32[(scratch + 44) >>> 2] = transform;
            if (!transform || !module.HEAPU32[(transform + 8) >>> 2]) return false;

            // Shape properties are readable even when physics collision is disabled.
            const radius = native.capsuleRadius(collider, 0);
            const height = native.capsuleHeight(collider, 0);
            if (!Number.isFinite(radius) || !Number.isFinite(height) || radius <= 0 || height <= 0) return false;
            native.capsuleCenter(scratch + 16, collider, 0);
            native.transformPoint(scratch, transform, scratch + 16, 0);
            const p = scratch >>> 2;
            const x = module.HEAPF32[p];
            const y = module.HEAPF32[p + 1];
            const z = module.HEAPF32[p + 2];
            native.lossyScale(scratch, transform, 0);
            const sx = Math.abs(module.HEAPF32[p]);
            const sy = Math.abs(module.HEAPF32[p + 1]);
            const sz = Math.abs(module.HEAPF32[p + 2]);
            // These upright player capsules use local Y. A capsule's spherical caps remain
            // round under non-uniform scale; use the larger perpendicular scale for radius.
            const worldRadius = radius * Math.max(sx, sz);
            const halfSegment = Math.max(0, height * sy * 0.5 - worldRadius);
            native.rotation(scratch, transform, 0);
            const qx = module.HEAPF32[p];
            const qy = module.HEAPF32[p + 1];
            const qz = module.HEAPF32[p + 2];
            const qw = module.HEAPF32[p + 3];
            const ex = worldRadius + halfSegment * Math.abs(2 * (qx * qy - qw * qz));
            const ey = worldRadius + halfSegment * Math.abs(1 - 2 * (qx * qx + qz * qz));
            const ez = worldRadius + halfSegment * Math.abs(2 * (qy * qz + qw * qx));
            if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)
                || !Number.isFinite(ex) || !Number.isFinite(ey) || !Number.isFinite(ez)
                || !(worldRadius > 0)) return false;
            bounds[0] = x - ex;
            bounds[1] = y - ey;
            bounds[2] = z - ez;
            bounds[3] = x + ex;
            bounds[4] = y + ey;
            bounds[5] = z + ez;
            return true;
        }

        function readPlayerName(view, full = false) {
            const owner = module.HEAPU32[(view + fields.viewOwner) >>> 2];
            if (!owner) return '';
            const address = module.HEAPU32[(owner + fields.playerNickname) >>> 2];
            if (!full) return readText(address);
            if (!address) return '';
            const length = module.HEAPU32[(address + 8) >>> 2];
            // Friend identity uses the complete nickname, never the shortened ESP label.
            if (!(length > 0 && length <= 1024) || address + 12 + length * 2 > module.HEAPU8.length) return '';
            return utf16.decode(module.HEAPU8.subarray(address + 12, address + 12 + length * 2)).trim();
        }

        function readText(address) {
            if (!address) return '';
            // IL2CPP strings store a UTF-16 length at +8, followed by characters at +12.
            const length = module.HEAPU32[(address + 8) >>> 2];
            if (!length) return '';
            let count = Math.min(length, 64);
            const end = module.HEAPU16[((address + 12) >>> 1) + count - 1];
            if (count < length && end >= 0xd800 && end <= 0xdbff) count--;
            const name = utf16.decode(module.HEAPU8.subarray(address + 12, address + 12 + count * 2))
                .replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ').trim();
            return name ? name + (count < length ? '…' : '') : '';
        }

        function readHealthValue(address) {
            // This build stores inline ObscuredInt values: key, XOR value, initialized.
            // Its metadata offsets include an 8-byte boxed header; inline fields do not.
            // Read only: never invoke a getter that initializes or mutates the struct.
            if (!module.HEAPU8[address + 8]) return NaN;
            return module.HEAPU32[address >>> 2] ^ module.HEAPU32[(address + 4) >>> 2];
        }

        function readWeaponInfo(scratch, shooter, now) {
            // Remote models use currentGlobalWeapon, not the owner's first-person weapon.
            const weapon = module.HEAPU32[(shooter + fields.shooterWeapon) >>> 2];
            module.HEAPU32[(scratch + 60) >>> 2] = weapon;
            if (!weapon || !module.HEAPU32[(weapon + 8) >>> 2]
                || module.HEAPU32[(weapon + fields.weaponOwner) >>> 2] !== shooter
                || module.HEAPU8[weapon + fields.weaponIsLocal]) return null;
            const object = native.gameObject(weapon, 0);
            module.HEAPU32[(scratch + 40) >>> 2] = object;
            if (!object || !module.HEAPU32[(object + 8) >>> 2]
                || !native.activeInHierarchy(object, 0)) return null;
            // Cache by Unity instance ID, not a managed/native address that can be reused.
            const id = native.instanceId(weapon, 0);
            let info = weaponInfo.get(id);
            if (!info) {
                const address = native.objectName(weapon, 0);
                module.HEAPU32[(scratch + 44) >>> 2] = address;
                const name = readText(address).replace(/\s*\(Clone\)$/, '').trim();
                let image = null;
                if (Object.hasOwn(WEAPON_ICON_INDEX, name)) {
                    const index = WEAPON_ICON_INDEX[name];
                    image = weaponImages[index];
                    if (!image) {
                        image = new Image();
                        image.src = WEAPON_ICON_DATA[index];
                        weaponImages[index] = image;
                    }
                }
                info = { name: name.toUpperCase(), image, lastSeen: now };
                weaponInfo.set(id, info);
            }
            info.lastSeen = now;
            return info;
        }

        function drawWeapon(info, left, right, bottom) {
            if (!info?.name) return;
            context.font = '600 9px system-ui, sans-serif';
            context.textAlign = 'center';
            let imageWidth = 0, imageHeight = 0;
            const image = settings.weaponIcon ? info.image : null;
            if (image?.complete && image.naturalWidth > 0 && image.naturalHeight > 0) {
                const scale = Math.min(1, 44 / image.naturalWidth, 16 / image.naturalHeight,
                    (viewWidth - 16) / image.naturalWidth, (viewHeight - 22) / image.naturalHeight);
                imageWidth = image.naturalWidth * scale;
                imageHeight = image.naturalHeight * scale;
            }
            const textHeight = settings.weaponName ? 12 : 0;
            if (!textHeight && !imageHeight) return;
            const textWidth = textHeight ? Math.min(128, context.measureText(info.name).width + 8) : 0;
            const width = Math.min(viewWidth - 8, Math.max(textWidth, imageWidth + 8));
            const height = textHeight + (imageHeight ? imageHeight + 2 : 0);
            const x = Math.max(4, Math.min(viewWidth - width - 4, (left + right - width) / 2));
            const y = Math.max(4, Math.min(viewHeight - height - 4, bottom + 3));
            context.fillStyle = 'rgba(5,10,18,0.65)';
            context.fillRect(x, y, width, height);
            if (textHeight) {
                context.fillStyle = '#f5f8ff';
                context.fillText(info.name, x + width / 2, y + 6, width - 8);
            }
            if (imageHeight) context.drawImage(image, x + (width - imageWidth) / 2, y + textHeight + 1, imageWidth, imageHeight);
        }

        function drawPlayerDetails(scratch, component, view, now, friend, priority, teammate) {
            const left = screenBounds[0];
            const top = screenBounds[1];
            const right = screenBounds[2];
            const bottom = screenBounds[3];
            const shooter = componentType(component) === 'Shooter'
                ? component : module.HEAPU32[(component + fields.controllerShooter) >>> 2];
            module.HEAPU32[(scratch + 52) >>> 2] = shooter;
            let spawnProtected = false;
            if ((settings.health || settings.invulnerable) && shooter && module.HEAPU32[(shooter + 8) >>> 2]) {
                const health = module.HEAPU32[(shooter + fields.shooterHealth) >>> 2];
                module.HEAPU32[(scratch + 60) >>> 2] = health;
                if (health && module.HEAPU32[(health + 8) >>> 2]) {
                    // Ask Health itself: this also reflects early protection cancellation on shooting.
                    spawnProtected = settings.invulnerable && !!native.spawnProtected(health, 0);
                    const current = settings.health ? readHealthValue(health + fields.healthCurrent) : NaN;
                    const maximum = settings.health ? readHealthValue(health + fields.healthMax) : NaN;
                    if (Number.isFinite(current) && maximum > 0) {
                        const ratio = Math.max(0, Math.min(1, current / maximum));
                        const barHeight = bottom - top;
                        // At the left edge, move inside the box rather than lose the HP bar.
                        const x = left >= 10 ? left - 7 : left + 3;
                        context.fillStyle = 'rgba(5,10,18,0.9)';
                        context.fillRect(x - 1, top - 1, 5, barHeight + 2);
                        context.fillStyle = 'rgba(255,255,255,0.16)';
                        context.fillRect(x, top, 3, barHeight);
                        context.fillStyle = ratio > 0.5 ? '#36e891' : ratio > 0.25 ? '#ffd166' : '#ff5269';
                        context.fillRect(x, bottom - barHeight * ratio, 3, barHeight * ratio);
                    }
                }
            }
            if (viewWidth < 40 || viewHeight < 30) return;
            const name = settings.names ? readPlayerName(view) : '';
            context.font = '600 10px system-ui, sans-serif';
            context.textAlign = 'center';
            if (name) {
                const width = Math.min(180, viewWidth - 8, context.measureText(name).width + 10);
                const x = Math.max(4, Math.min(viewWidth - width - 4, (left + right - width) / 2));
                const y = Math.max(4, top - 20);
                context.fillStyle = 'rgba(5,10,18,0.75)';
                context.fillRect(x, y, width, 16);
                context.fillStyle = priority ? settings.priorityColor : friend ? settings.friendColor : teammate ? settings.teammateColor : settings.enemyColor;
                context.fillRect(x, y, width, 1);
                context.fillStyle = priority ? settings.priorityColor : '#f5f8ff';
                context.fillText(name, x + width / 2, y + 8, width - 10);
            }
            if ((settings.weaponName || settings.weaponIcon) && shooter && module.HEAPU32[(shooter + 8) >>> 2]) {
                drawWeapon(readWeaponInfo(scratch, shooter, now), left, right, bottom);
            }
            if (spawnProtected) {
                const status = 'INVULNERABLE';
                context.font = '500 9px system-ui, sans-serif';
                context.textAlign = 'left';
                const width = Math.min(viewWidth - 8, context.measureText(status).width);
                // Keep the right-side flag readable when the box touches the viewport edge.
                const x = Math.max(4, Math.min(right + 4, viewWidth - width - 4));
                const y = Math.max(7, Math.min(viewHeight - 7, top + 5));
                context.strokeStyle = 'rgba(0,0,0,0.9)';
                context.lineWidth = 2;
                context.strokeText(status, x, y, width);
                context.fillStyle = '#ffd166';
                context.fillText(status, x, y, width);
            }
            // Aim/reload are not replicated for remote players in this build.
            context.font = '600 10px system-ui, sans-serif';
            context.textAlign = 'center';
        }

        function traceBox(scratch, camera, width, height, near) {
            for (let i = 0; i < 8; i++) {
                const offset = i * 3;
                corners[offset] = bounds[i & 1 ? 3 : 0];
                corners[offset + 1] = bounds[i & 2 ? 4 : 1];
                corners[offset + 2] = bounds[i & 4 ? 5 : 2];
                project(scratch, camera, corners[offset], corners[offset + 1], corners[offset + 2], projected, offset);
            }
            const scaleX = imageWidth / width;
            const scaleY = imageHeight / height;
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            for (let i = 0; i < EDGES.length; i += 2) {
                const a = EDGES[i] * 3;
                const b = EDGES[i + 1] * 3;
                const az = projected[a + 2];
                const bz = projected[b + 2];
                if (!Number.isFinite(az) || !Number.isFinite(bz) || (az < near && bz < near)) continue;
                let ax = projected[a];
                let ay = projected[a + 1];
                let bx = projected[b];
                let by = projected[b + 1];
                if (az < near || bz < near) {
                    // Clip in world space before reprojection; behind-camera XY is not usable.
                    const t = (near - az) / (bz - az);
                    project(scratch, camera,
                        corners[a] + t * (corners[b] - corners[a]),
                        corners[a + 1] + t * (corners[b + 1] - corners[a + 1]),
                        corners[a + 2] + t * (corners[b + 2] - corners[a + 2]), intersection, 0);
                    if (az < near) {
                        ax = intersection[0];
                        ay = intersection[1];
                    } else {
                        bx = intersection[0];
                        by = intersection[1];
                    }
                }
                if (!Number.isFinite(ax) || !Number.isFinite(ay) || !Number.isFinite(bx) || !Number.isFinite(by)) continue;
                minX = Math.min(minX, ax, bx);
                minY = Math.min(minY, ay, by);
                maxX = Math.max(maxX, ax, bx);
                maxY = Math.max(maxY, ay, by);
            }
            // Clip a full, high-contrast frame instead of leaving tiny corners at the screen edges.
            // Unity uses a bottom-left origin; Canvas 2D uses a top-left origin.
            const left = Math.max(2, imageOffsetX + minX * scaleX);
            const right = Math.min(viewWidth - 2, imageOffsetX + maxX * scaleX);
            const top = Math.max(2, imageOffsetY + (height - maxY) * scaleY);
            const bottom = Math.min(viewHeight - 2, imageOffsetY + (height - minY) * scaleY);
            if (!(right > left && bottom > top)) return false;
            screenBounds[0] = left;
            screenBounds[1] = top;
            screenBounds[2] = right;
            screenBounds[3] = bottom;
            return true;
        }

        function releasePlayers() {
            const handles = playerHandles;
            playerHandles = [];
            cameraPlayerHandle = 0;
            nextScan = 0;
            for (const handle of handles) native.gcHandleFree(handle, 0);
        }

        function refreshPlayers(scratch, now) {
            const handles = [];
            seen.clear();
            try {
                const type = native.typeFromHandle(COMPONENT_TYPE, 0);
                module.HEAPU32[(scratch + 52) >>> 2] = type;
                const array = native.findComponents(type, 0, 0, 0);
                module.HEAPU32[(scratch + 32) >>> 2] = array;
                const count = module.HEAPU32[(array + 12) >>> 2];
                for (let i = 0; i < count; i++) {
                    const component = module.HEAPU32[(array + 16 + i * 4) >>> 2];
                    if (!component || !module.HEAPU32[(component + 8) >>> 2]) continue;
                    const playerType = componentType(component);
                    if (playerType !== 'Shooter' && playerType !== 'PlayerController') continue;
                    module.HEAPU32[(scratch + 36) >>> 2] = component;
                    const gameObject = native.gameObject(component, 0);
                    module.HEAPU32[(scratch + 40) >>> 2] = gameObject;
                    if (!gameObject) continue;
                    const nativeObject = module.HEAPU32[(gameObject + 8) >>> 2];
                    if (!nativeObject || seen.has(nativeObject)) continue;
                    // GCHandle.Alloc(object) creates a strong, non-pinned root across JS frames.
                    handles.push(native.gcHandleAlloc(component, 0));
                    seen.add(nativeObject);
                }
            } catch (error) {
                for (const handle of handles) native.gcHandleFree(handle, 0);
                throw error;
            } finally {
                seen.clear();
            }
            releasePlayers();
            playerHandles = handles;
            nextScan = now + SCAN_INTERVAL;
            for (const [id, info] of weaponInfo) {
                if (info.lastSeen < now - SCAN_INTERVAL) weaponInfo.delete(id);
            }
        }

        function ownedShooter(scratch, handle) {
            const component = native.gcHandleTarget(handle, 0);
            module.HEAPU32[(scratch + 36) >>> 2] = component;
            if (!component || !module.HEAPU32[(component + 8) >>> 2]) return 0;
            const view = native.photonView(component, 0);
            module.HEAPU32[(scratch + 56) >>> 2] = view;
            if (!view || !module.HEAPU32[(view + 8) >>> 2] || !native.isMine(view, 0)) return 0;
            const shooter = componentType(component) === 'Shooter'
                ? component : module.HEAPU32[(component + fields.controllerShooter) >>> 2];
            module.HEAPU32[(scratch + 52) >>> 2] = shooter;
            return shooter && module.HEAPU32[(shooter + 8) >>> 2] ? shooter : 0;
        }

        function activeCamera(scratch, camera) {
            module.HEAPU32[(scratch + 48) >>> 2] = camera;
            if (!camera || !module.HEAPU32[(camera + 8) >>> 2] || !native.getEnabled(camera, 0)) return false;
            const object = native.gameObject(camera, 0);
            module.HEAPU32[(scratch + 40) >>> 2] = object;
            return !!object && !!module.HEAPU32[(object + 8) >>> 2] && !!native.activeInHierarchy(object, 0);
        }

        function teamCode(scratch, shooter) {
            const member = module.HEAPU32[(shooter + fields.shooterTeam) >>> 2];
            if (!member || !module.HEAPU32[(member + 8) >>> 2]) return 0;
            module.HEAPU32[(scratch + 60) >>> 2] = member;
            const team = native.team(member, 0);
            return team ? module.HEAPU8[team + fields.teamCode] : 0;
        }

        function localShooter(scratch) {
            let shooter = cameraPlayerHandle ? ownedShooter(scratch, cameraPlayerHandle) : 0;
            if (!shooter) {
                const previous = cameraPlayerHandle;
                cameraPlayerHandle = 0;
                for (const handle of playerHandles) {
                    if (handle === previous) continue;
                    shooter = ownedShooter(scratch, handle);
                    if (shooter) { cameraPlayerHandle = handle; break; }
                }
            }
            return shooter;
        }

        function projectionCamera(scratch, shooter) {
            let weaponCamera = 0;
            if (shooter) {
                weaponCamera = module.HEAPU32[(shooter + fields.shooterWeaponCamera) >>> 2];
                const object = native.gameObject(shooter, 0);
                module.HEAPU32[(scratch + 40) >>> 2] = object;
                const animator = module.HEAPU32[(shooter + fields.shooterAnimator) >>> 2];
                module.HEAPU32[(scratch + 44) >>> 2] = animator;
                if (object && module.HEAPU32[(object + 8) >>> 2] && native.activeInHierarchy(object, 0)
                    && animator && module.HEAPU32[(animator + 8) >>> 2]) {
                    // Both MainCamera and WeaponCamera are tagged MainCamera in this
                    // prefab. Their FOVs diverge under override; never project the world
                    // through the weapon-only camera returned by Camera.main.
                    let camera = module.HEAPU32[(animator + fields.animatorFallingCamera) >>> 2];
                    if (camera !== weaponCamera && activeCamera(scratch, camera)) return camera;
                    camera = module.HEAPU32[(animator + fields.animatorTpsCamera) >>> 2];
                    if (camera !== weaponCamera && activeCamera(scratch, camera)) return camera;
                    camera = module.HEAPU32[(shooter + fields.shooterCamera) >>> 2];
                    if (camera !== weaponCamera
                        && camera === module.HEAPU32[(animator + fields.animatorFpsCamera) >>> 2]
                        && activeCamera(scratch, camera)) return camera;
                }
            }
            // Preserve ordinary lobby/spectator camera handling when no owned world
            // camera is active, but do not fall back to the known viewmodel camera.
            const camera = native.mainCamera(0);
            return camera !== weaponCamera && activeCamera(scratch, camera) ? camera : 0;
        }

        function scan(draw, collect, now, refresh = false) {
            if (closed) throw new Error(`${PREFIX} This Unity instance has quit.`);
            const saved = wasm.stackSave();
            // 0..15: output Vector3/Quaternion; 16..27: input Vector3.
            // 32..63: managed GC roots, including the current collider and its Transform.
            const scratch = wasm.stackAlloc(64);
            const rows = collect ? [] : null;
            module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
            try {
                if (refresh || now >= nextScan) refreshPlayers(scratch, now);
                let camera = 0;
                let width = 0;
                let height = 0;
                let near = 0;
                let localTeam = 0;
                if (draw) {
                    const local = localShooter(scratch);
                    if (local && (!settings.teammates || settings.boxes || settings.names)) localTeam = teamCode(scratch, local);
                    camera = projectionCamera(scratch, local);
                    module.HEAPU32[(scratch + 48) >>> 2] = camera;
                    if (camera && module.HEAPU32[(camera + 8) >>> 2]) {
                        width = native.screenWidth(0);
                        height = native.screenHeight(0);
                        near = native.nearClip(camera, 0);
                    }
                    draw = width > 0 && height > 0 && Number.isFinite(near) && near > 0;
                }
                if (!draw && !collect) return rows;
                for (const handle of playerHandles) {
                    const component = native.gcHandleTarget(handle, 0);
                    module.HEAPU32[(scratch + 36) >>> 2] = component;
                    if (!component || !module.HEAPU32[(component + 8) >>> 2]) continue;
                    // Both player types derive from MonoBehaviourPun. Recheck ownership each frame,
                    // including transfers/respawns; distance to the camera does not identify the owner.
                    const view = native.photonView(component, 0);
                    module.HEAPU32[(scratch + 56) >>> 2] = view;
                    if (!view || !module.HEAPU32[(view + 8) >>> 2] || native.isMine(view, 0)) continue;
                    if (collect) {
                        const transform = native.transform(component, 0);
                        module.HEAPU32[(scratch + 44) >>> 2] = transform;
                        if (transform && module.HEAPU32[(transform + 8) >>> 2]) {
                            native.position(scratch, transform, 0);
                            rows.push({
                                type: 'Player',
                                x: module.HEAPF32[scratch >>> 2],
                                y: module.HEAPF32[(scratch + 4) >>> 2],
                                z: module.HEAPF32[(scratch + 8) >>> 2],
                            });
                        }
                    }
                    let teammate = false;
                    if (localTeam) {
                        const shooter = componentType(component) === 'Shooter'
                            ? component : module.HEAPU32[(component + fields.controllerShooter) >>> 2];
                        teammate = !!shooter && !!module.HEAPU32[(shooter + 8) >>> 2] && teamCode(scratch, shooter) === localTeam;
                        if (teammate && !settings.teammates) continue;
                    }
                    if (draw && readBodyBounds(scratch, component)
                        && traceBox(scratch, camera, width, height, near)) {
                        const friends = core.get('friends');
                        const fullName = (settings.boxes || settings.names) && (friends?.size || friends?.prioritySize)
                            ? readPlayerName(view, true) : '';
                        const friend = !!fullName && friends.has(fullName);
                        const priority = !!fullName && friends.isPriority(fullName);
                        if (settings.boxes) {
                            const path = priority ? (priorityPath ||= new Path2D())
                                : friend ? (friendPath ||= new Path2D())
                                : teammate ? (teammatePath ||= new Path2D()) : context;
                            path.rect(screenBounds[0], screenBounds[1], screenBounds[2] - screenBounds[0], screenBounds[3] - screenBounds[1]);
                        }
                        drawPlayerDetails(scratch, component, view, now, friend, priority, teammate);
                    }
                }
            } finally {
                module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
                wasm.stackRestore(saved);
            }
            return rows;
        }

        function logRows(rows) {
            console.log(`${PREFIX} ${rows.length} players; world coordinates; ${new Date().toISOString()}`);
            console.table(rows, ['type', 'x', 'y', 'z']);
            return rows;
        }

        function getPlayers() {
            if (closed) return [];
            const saved = wasm.stackSave();
            const scratch = wasm.stackAlloc(64);
            module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
            try {
                const now = performance.now();
                if (now >= nextScan) refreshPlayers(scratch, now);
                const names = new Set();
                for (const handle of playerHandles) {
                    const component = native.gcHandleTarget(handle, 0);
                    module.HEAPU32[(scratch + 36) >>> 2] = component;
                    if (!component || !module.HEAPU32[(component + 8) >>> 2]) continue;
                    const view = native.photonView(component, 0);
                    module.HEAPU32[(scratch + 56) >>> 2] = view;
                    if (!view || !module.HEAPU32[(view + 8) >>> 2] || native.isMine(view, 0)) continue;
                    const name = readPlayerName(view, true);
                    if (name) names.add(name);
                }
                return [...names].sort();
            } finally {
                module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
                wasm.stackRestore(saved);
                if (!enabled || closed) releasePlayers();
            }
        }

        function dump() {
            try {
                return logRows(scan(false, true, performance.now(), true));
            } finally {
                // A manual dump while display is disabled must not retain GC roots.
                if (!enabled || closed) releasePlayers();
            }
        }

        function strokeBoxes(path, color) {
            context.lineWidth = 4;
            context.strokeStyle = 'rgba(0,0,0,0.95)';
            if (path) context.stroke(path); else context.stroke();
            context.lineWidth = 2;
            context.strokeStyle = color;
            if (path) context.stroke(path); else context.stroke();
        }

        function tick(now) {
            try {
                const draw = prepareOverlay();
                const log = now >= nextLog;
                const rows = scan(draw, log, now);
                if (draw && settings.boxes) {
                    strokeBoxes(null, settings.enemyColor);
                    if (teammatePath) strokeBoxes(teammatePath, settings.teammateColor);
                    if (friendPath) strokeBoxes(friendPath, settings.friendColor);
                    if (priorityPath) strokeBoxes(priorityPath, settings.priorityColor);
                }
                if (log) {
                    logRows(rows);
                    nextLog = now + logInterval;
                }
            } catch (error) {
                stop();
                console.error(`${PREFIX} Overlay/logging stopped after a native/read error.`, error);
            }
        }

        function stop() {
            if (closed) return;
            closed = true;
            enabled = false;
            if (frameHook !== null && module.postMainLoop === frameHook) {
                module.postMainLoop = previousPostMainLoop;
            }
            frameHook = null;
            previousPostMainLoop = null;
            releasePlayers();
            weaponInfo.clear();
            weaponImages.length = 0;
            document.removeEventListener('fullscreenchange', raiseOverlay);
            layer?.remove();
            layer = null;
            context = null;
            teammatePath = null;
            friendPath = null;
            priorityPath = null;
            core.remove('entities', api);
        }

        function initialize() {
            try {
                createOverlay();
                // Install exactly once. Display toggles leave the callback chain intact,
                // including callbacks installed by modules attached after this one.
                // postMainLoop runs after Unity updates/renders the camera.
                const previous = module.postMainLoop;
                const hook = function () {
                    if (typeof previous === 'function') Reflect.apply(previous, this, arguments);
                    if (frameHook === hook && !closed && enabled) tick(performance.now());
                };
                previousPostMainLoop = previous;
                frameHook = hook;
                module.postMainLoop = hook;
                dump();
                nextLog = performance.now() + logInterval;
            } catch (error) {
                stop();
                throw error;
            }
        }

        const api = Object.freeze({
            setEnabled, configure, dump, getPlayers, stop,
            get enabled() { return enabled; },
            get stopped() { return closed; },
            get settings() { return settings; },
        });
        initialize();
        core.onQuit(module, stop);
        core.publish('entities', api);
        console.info(PREFIX + ' Ready: boxes, HP, names, INVULNERABLE and equipped weapon names/icons; own player excluded.');
    }

    core.define('entities', attach);
}

// Source: starline/modules/fov.js
function registerFov(core) {
    'use strict';

    const BUILD = 'ce6ab76ecd2b060b44d20e72d4318b9e.wasm.br';
    const PREFIX = '[Unity FOV]';
    const COMPONENT_TYPE = 6535788;
    const FOV_KEY = 7049152;
    const SETTER_CACHE = 8023480;
    const fields = {
        animator: 68, health: 108, camera: 184, weaponCamera: 188, input: 200, currentWeapon: 224,
        fps: 28, tps: 32, falling: 36, dancing: 88,
        localDied: 128, globalDied: 168, isLocal: 108, shooter: 112,
        tweenCamera: 8,
    };
    const layout = [
        [4815368, 175600], [4815372, 5013], [4815376, 7169520],
        [COMPONENT_TYPE + 4, 0x120000],
        [3973304, fields.animator], [3973356, fields.health],
        [3973408, fields.camera], [3973424, fields.input], [3973448, fields.currentWeapon],
        [3973412, fields.weaponCamera],
        [3962696, fields.fps], [3962700, fields.tps], [3962704, fields.falling],
        [3970548, fields.dancing], [3966276, fields.localDied], [3966308, fields.globalDied],
        [3976480, fields.isLocal], [3976484, fields.shooter], [4061324, fields.tweenCamera],
    ];
    const slots = {
        typeFromHandle: [1407, 2], findComponents: [40783, 4],
        gameObject: [2955, 2], activeInHierarchy: [4949, 2], getEnabled: [3168, 2],
        getFov: [4854, 2], setFov: [38484, 3], getPreference: [40393, 3],
        tweenGetter: [25179, 2], initializeMetadata: [1689, 1],
        photonView: [27904, 2], isMine: [27861, 2],
        gcHandleAlloc: [2105, 2], gcHandleTarget: [8634, 2], gcHandleFree: [81418, 2],
    };
    const clampFov = value => Math.round(Math.max(40, Math.min(140, value)));

    // Export an imported callback with a real WASM signature; plain JS functions
    // cannot be installed in this build's funcref table.
    function typedCallback(parameters, results, callback) {
        const type = [1, 0x60, parameters.length, ...parameters, results.length, ...results];
        const bytes = new Uint8Array([
            0, 97, 115, 109, 1, 0, 0, 0,
            1, type.length, ...type,
            2, 7, 1, 1, 101, 1, 102, 0, 0,
            7, 5, 1, 1, 102, 0, 0,
        ]);
        return new WebAssembly.Instance(new WebAssembly.Module(bytes), { e: { f: callback } }).exports.f;
    }

    function attach(module) {
        const wasm = module.asm;
        const table = wasm?.__indirect_function_table;
        if (!(table instanceof WebAssembly.Table)) throw new Error(`${PREFIX} WASM function table unavailable.`);
        for (const [address, expected] of layout) {
            if (module.HEAPU32[address >>> 2] !== expected) {
                throw new Error(`${PREFIX} Unsupported layout at 0x${address.toString(16)}; no changes made.`);
            }
        }
        for (const [name, [index, argc]] of Object.entries(slots)) {
            const fn = table.get(index);
            if (typeof fn !== 'function' || fn.length !== argc) {
                throw new Error(`${PREFIX} Unexpected WASM signature: ${name}; no changes made.`);
            }
        }
        core.get('fov')?.stop();
        const native = Object.fromEntries(Object.entries(slots).map(([name, [index]]) => [name, table.get(index)]));
        const settings = { fov: 90, enabled: true, removeZoom: true };
        let stopped = false;
        let shooterHandle = 0;
        let session = null;
        let nextScan = 0;
        let setterIndex = 0;
        let originalSetter = null;
        let getterInstalled = false;
        let busy = false;
        let lastError = null;
        const previousPre = module.preMainLoop;
        const previousPost = module.postMainLoop;
        const pointer = (object, offset) => module.HEAPU32[(object + offset) >>> 2];
        const alive = object => !!object && !!pointer(object, 8);
        const target = handle => handle ? native.gcHandleTarget(handle, 0) : 0;
        const root = (scratch, offset, object) => {
            module.HEAPU32[(scratch + offset) >>> 2] = object;
            return object;
        };

        function withScratch(action, immediate = false) {
            const saved = wasm.stackSave();
            const scratch = wasm.stackAlloc(64);
            module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
            try {
                return action(scratch, immediate);
            } finally {
                module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
                wasm.stackRestore(saved);
            }
        }

        function named(object, name) {
            const klass = pointer(object, 0);
            const address = pointer(klass, 8);
            const namespace = pointer(klass, 12);
            if (!address || !namespace || module.HEAPU8[namespace] !== 0) return false;
            for (let i = 0; i < name.length; i++) {
                if (module.HEAPU8[address + i] !== name.charCodeAt(i)) return false;
            }
            return module.HEAPU8[address + name.length] === 0;
        }

        function active(component, scratch) {
            if (!alive(component)) return false;
            const object = root(scratch, 40, native.gameObject(component, 0));
            return alive(object) && !!native.activeInHierarchy(object, 0);
        }

        function playable(shooter, scratch) {
            if (!alive(shooter) || !named(shooter, 'Shooter')) return false;
            const view = root(scratch, 36, native.photonView(shooter, 0));
            if (!alive(view) || !native.isMine(view, 0)) return false;
            const health = pointer(shooter, fields.health);
            return alive(health) && !module.HEAPU8[health + fields.localDied]
                && !module.HEAPU8[health + fields.globalDied] && active(shooter, scratch);
        }

        function firstPerson(shooter, scratch) {
            const animator = root(scratch, 16, pointer(shooter, fields.animator));
            const input = pointer(shooter, fields.input);
            if (!alive(animator) || (alive(input) && module.HEAPU8[input + fields.dancing])) return 0;
            const camera = root(scratch, 20, pointer(animator, fields.fps));
            if (!alive(camera) || pointer(shooter, fields.camera) !== camera
                || camera === pointer(animator, fields.tps) || camera === pointer(animator, fields.falling)
                || !native.getEnabled(camera, 0) || !active(camera, scratch)
                || active(pointer(animator, fields.tps), scratch)
                || active(pointer(animator, fields.falling), scratch)) return 0;
            return camera;
        }

        function baseline() {
            // The verified Sniper Aim/StopAim source is GetInt("fov", 95) * 0.68f.
            // A metadata usage is not a string until IL2CPP has initialized it.
            let key = pointer(FOV_KEY, 0);
            if (key === 0xa0005e17) {
                native.initializeMetadata(FOV_KEY);
                key = pointer(FOV_KEY, 0);
            }
            if (!key || (key & 3) || key + 18 > module.HEAPU8.length
                || pointer(key, 8) !== 3 || module.HEAPU16[(key + 12) >>> 1] !== 102
                || module.HEAPU16[(key + 14) >>> 1] !== 111
                || module.HEAPU16[(key + 16) >>> 1] !== 118) {
                throw new Error('Unsupported FOV preference metadata.');
            }
            const value = Math.fround(Math.fround(native.getPreference(key, 95, 0)) * Math.fround(0.68));
            if (!Number.isFinite(value) || value <= 0 || value >= 180) throw new Error('Invalid native FOV preference.');
            return value;
        }

        function leave() {
            if (!session) return;
            const state = session;
            session = null;
            try {
                try { restoreCamera(state); } finally {
                    if (state.view) restoreCamera(state.view);
                }
            } finally {
                for (const handle of state.handles) native.gcHandleFree(handle, 0);
            }
        }

        function restoreCamera(state) {
            const camera = target(state.camera);
            // Restore the latest native tween sample, not an obsolete entry-time
            // FOV. Never overwrite a newer camera owner or a reused native object.
            if (alive(camera) && pointer(camera, 8) === state.nativeCamera
                && native.getFov(camera, 0) === state.applied) {
                originalSetter(state.nativeCamera, state.shadow);
            }
        }

        function releaseShooter() {
            if (!shooterHandle) return;
            native.gcHandleFree(shooterHandle, 0);
            shooterHandle = 0;
        }

        function acquire(scratch, immediate) {
            const now = performance.now();
            if (!immediate && now < nextScan) return 0;
            nextScan = now + 500;
            const type = root(scratch, 0, native.typeFromHandle(COMPONENT_TYPE, 0));
            const array = root(scratch, 4, native.findComponents(type, 0, 0, 0));
            if (!array) return 0;
            const count = pointer(array, 12);
            for (let i = 0; i < count; i++) {
                const shooter = root(scratch, 8, pointer(array, 16 + i * 4));
                if (!playable(shooter, scratch)) continue;
                shooterHandle = native.gcHandleAlloc(shooter, 0);
                if (!shooterHandle) throw new Error('Could not retain local Shooter.');
                return shooter;
            }
            return 0;
        }

        function installNativeHooks(camera) {
            if (setterIndex) {
                if (pointer(SETTER_CACHE, 0) !== setterIndex || table.get(setterIndex) !== setterHook
                    || table.get(slots.tweenGetter[0]) !== getterHook) {
                    throw new Error('Native camera hooks changed; returning camera control.');
                }
                return;
            }
            // Initialize the real injected setter cache without changing projection.
            native.setFov(camera, native.getFov(camera, 0), 0);
            const index = pointer(SETTER_CACHE, 0);
            if (!index || index >= table.length) throw new Error('Invalid native FOV setter cache.');
            const fn = table.get(index);
            if (typeof fn !== 'function' || fn.length !== 2) throw new Error('Unexpected native FOV setter signature.');
            originalSetter = fn;
            setterIndex = index;
            table.set(index, setterHook);
            table.set(slots.tweenGetter[0], getterHook);
            getterInstalled = true;
        }

        function rendered() {
            // World-space player labels are also drawn by the weapon camera.
            // Both passes need the world's projection, including during ADS.
            return settings.removeZoom ? settings.fov : Math.fround(settings.fov * session.shadow / session.base);
        }

        function apply(state) {
            const camera = target(state.camera);
            const current = native.getFov(camera, 0);
            if (current !== state.applied) state.shadow = current;
            const value = rendered();
            if (!Number.isFinite(value) || value <= 0 || value >= 180) {
                throw new Error('Native camera FOV is outside its supported projection range.');
            }
            if (current !== value) originalSetter(state.nativeCamera, value);
            state.applied = value;
        }

        function update(scratch, immediate = false) {
            if (stopped || !settings.enabled) return;
            let shooter = target(shooterHandle);
            if (shooterHandle && !playable(shooter, scratch)) {
                leave();
                releaseShooter();
                shooter = 0;
            }
            if (!shooter) shooter = acquire(scratch, immediate);
            if (!shooter) return;
            const camera = firstPerson(shooter, scratch);
            const weapon = root(scratch, 12, pointer(shooter, fields.currentWeapon));
            const localWeapon = alive(weapon) && !!module.HEAPU8[weapon + fields.isLocal]
                && pointer(weapon, fields.shooter) === shooter;
            let weaponCamera = root(scratch, 24, pointer(shooter, fields.weaponCamera));
            if (!alive(weaponCamera) || weaponCamera === camera || !native.getEnabled(weaponCamera, 0)
                || !active(weaponCamera, scratch)) weaponCamera = 0;
            if (session && (!camera || !localWeapon || target(session.camera) !== camera
                || target(session.weapon) !== weapon || pointer(camera, 8) !== session.nativeCamera
                || (session.view ? target(session.view.camera) : 0) !== weaponCamera
                || (session.view && pointer(weaponCamera, 8) !== session.view.nativeCamera))) leave();
            if (!camera || !localWeapon) return;
            const base = baseline();
            installNativeHooks(camera);
            if (!session) {
                const current = native.getFov(camera, 0);
                session = { handles: [], camera: 0, weapon: 0, nativeCamera: pointer(camera, 8),
                    shadow: current, applied: current, base, view: null };
                for (const [name, object] of [['camera', camera], ['weapon', weapon]]) {
                    const handle = native.gcHandleAlloc(object, 0);
                    if (!handle) throw new Error(`Could not retain FOV ${name}.`);
                    session.handles.push(handle);
                    session[name] = handle;
                }
                if (weaponCamera) {
                    const currentView = native.getFov(weaponCamera, 0);
                    const handle = native.gcHandleAlloc(weaponCamera, 0);
                    if (!handle) throw new Error('Could not retain weapon camera.');
                    session.handles.push(handle);
                    session.view = { camera: handle, nativeCamera: pointer(weaponCamera, 8),
                        shadow: currentView, applied: currentView };
                }
            }
            session.base = base;
            apply(session);
            if (session.view) apply(session.view);
        }

        function fail(error) {
            lastError = String(error?.message || error);
            try { stop(); } finally { console.error(`${PREFIX} Stopped after a native/read error.`, error); }
        }

        function runFrame(immediate = false) {
            if (stopped || !settings.enabled || busy) return;
            busy = true;
            try {
                withScratch(update, immediate);
            } catch (error) {
                fail(error);
            } finally {
                busy = false;
            }
        }

        const setterHook = typedCallback([0x7f, 0x7d], [], (nativeCamera, value) => {
            // Runs inside Unity's actual Camera setter, before culling/rendering,
            // including writes from ADS started after preMainLoop in the same frame.
            runFrame(true);
            const state = !stopped && session
                ? (session.nativeCamera === nativeCamera ? session
                    : session.view?.nativeCamera === nativeCamera ? session.view : null) : null;
            if (state) {
                state.shadow = value;
                state.applied = rendered();
                originalSetter(nativeCamera, state.applied);
                // A world-camera tween may run after the weapon-camera tween.
                // Synchronize now, not in postMainLoop after labels were rendered.
                if (state === session && session.view && session.view.applied !== state.applied) {
                    session.view.applied = state.applied;
                    originalSetter(session.view.nativeCamera, state.applied);
                }
            } else originalSetter(nativeCamera, value);
        });
        const getterHook = typedCallback([0x7f, 0x7f], [0x7d], (closure, method) => {
            runFrame(true);
            // Only DOTween's DOFieldOfView start-value getter sees the unmodified
            // native track. Public Camera.get_fieldOfView still reports reality.
            if (!stopped && session && pointer(closure, fields.tweenCamera) === target(session.camera)) {
                return session.shadow;
            }
            if (!stopped && session?.view
                && pointer(closure, fields.tweenCamera) === target(session.view.camera)) {
                return session.view.shadow;
            }
            return native.tweenGetter(closure, method);
        });

        function preHook() {
            const result = typeof previousPre === 'function'
                ? Reflect.apply(previousPre, this, arguments) : undefined;
            if (result !== false) runFrame();
            return result;
        }

        function postHook() {
            const result = typeof previousPost === 'function'
                ? Reflect.apply(previousPost, this, arguments) : undefined;
            runFrame();
            return result;
        }

        function setFov(value) {
            if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError('FOV must be a finite number.');
            if (stopped) return settings.fov;
            settings.fov = clampFov(value);
            runFrame(true);
            core.changed('fov');
            return settings.fov;
        }

        function setEnabled(value) {
            if (typeof value !== 'boolean') throw new TypeError('Enabled must be boolean.');
            if (stopped) return false;
            settings.enabled = value;
            if (value) runFrame(true);
            else {
                try { withScratch(leave); } catch (error) { fail(error); }
                finally { releaseShooter(); }
            }
            core.changed('fov');
            return settings.enabled && !stopped;
        }

        function setRemoveZoom(value) {
            if (typeof value !== 'boolean') throw new TypeError('Remove zoom must be boolean.');
            if (stopped) return settings.removeZoom;
            settings.removeZoom = value;
            runFrame(true);
            core.changed('fov');
            return settings.removeZoom;
        }

        function stop() {
            if (stopped) return;
            stopped = true;
            try { withScratch(leave); } finally {
                releaseShooter();
                if (setterIndex && table.get(setterIndex) === setterHook) table.set(setterIndex, originalSetter);
                if (getterInstalled && table.get(slots.tweenGetter[0]) === getterHook) {
                    table.set(slots.tweenGetter[0], native.tweenGetter);
                }
                if (module.preMainLoop === preHook) module.preMainLoop = previousPre;
                if (module.postMainLoop === postHook) module.postMainLoop = previousPost;
                core.remove('fov', api);
            }
        }

        const api = Object.freeze({
            setFov, setEnabled, setRemoveZoom, stop,
            get settings() { return Object.freeze({ ...settings }); },
            get enabled() { return settings.enabled && !stopped; },
            get stopped() { return stopped; },
            get state() {
                return Object.freeze({ stopped, active: !!session,
                    shooter: target(shooterHandle), camera: session ? target(session.camera) : 0,
                    weapon: session ? target(session.weapon) : 0,
                    weaponCamera: session?.view ? target(session.view.camera) : 0,
                    weaponNativeFov: session?.view?.shadow ?? null,
                    weaponRenderedFov: session?.view?.applied ?? null,
                    nativeFov: session?.shadow ?? null, baseFov: session?.base ?? null,
                    renderedFov: session?.applied ?? null, setterIndex, lastError });
            },
        });
        module.preMainLoop = preHook;
        module.postMainLoop = postHook;
        core.onQuit(module, stop);
        core.publish('fov', api);
        runFrame();
    }

    core.define('fov', attach);
}

// Source: starline/modules/scope.js
function registerScope(core) {
    'use strict';

    const PREFIX = '[Unity no sniper scope]';
    const COMPONENT_TYPE = 6535788;
    // resources.assets: TRYSNIPER Sprite190 / Texture71, 512x512. Copy the
    // original RGBA pixels at x=255..256 (y=21..489) and y=253..254
    // (x=22..489), leaving everything else transparent. This preserves the
    // asymmetric, antialiased artwork, not a newly drawn centered crosshair.
    const RETICLE = 'data:image/png;base64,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';
    const fields = {
        health: 108, currentWeapon: 224, shooterMask: 488,
        localDied: 128, globalDied: 168,
        isLocal: 108, shooter: 112, mask: 116,
    };
    const layout = [
        [4815368, 175600], [4815372, 5013], [4815376, 7169520],
        [COMPONENT_TYPE + 4, 0x120000],
        [3973356, fields.health], [3973448, fields.currentWeapon],
        [3973580, fields.shooterMask], [3966276, fields.localDied],
        [3966308, fields.globalDied], [3976480, fields.isLocal],
        [3976484, fields.shooter], [3976488, fields.mask],
    ];
    const slots = {
        typeFromHandle: [1407, 2], findComponents: [40783, 4],
        gameObject: [2955, 2], activeInHierarchy: [4949, 2],
        gameObjectTransform: [3126, 2], getLocalScale: [41067, 3], setLocalScale: [12220, 3],
        getRect: [41015, 3], getPosition: [2966, 3],
        getParent: [41068, 2], getLossyScale: [41103, 3],
        screenWidth: [38886, 1], screenHeight: [38887, 1],
        photonView: [27904, 2], isMine: [27861, 2],
        gcHandleAlloc: [2105, 2], gcHandleTarget: [8634, 2],
        gcHandleFree: [81418, 2],
    };
    function attach(module) {
        const wasm = module.asm;
        const table = wasm?.__indirect_function_table;
        if (!(table instanceof WebAssembly.Table)) {
            throw new Error(`${PREFIX} WASM function table unavailable; no changes made.`);
        }
        for (const [address, expected] of layout) {
            if (module.HEAPU32[address >>> 2] !== expected) {
                throw new Error(`${PREFIX} Unsupported build layout at 0x${address.toString(16)}; no changes made.`);
            }
        }
        const native = {};
        for (const [name, [index, argc]] of Object.entries(slots)) {
            const fn = table.get(index);
            if (typeof fn !== 'function' || fn.length !== argc) {
                throw new Error(`${PREFIX} Unexpected WASM signature: ${name}; no changes made.`);
            }
            native[name] = fn;
        }
        core.get('scope')?.stop();
        let enabled = true;
        let stopped = false;
        let shooterHandle = 0;
        let session = null;
        let nextScan = 0;
        const previousPre = module.preMainLoop;
        const previousPost = module.postMainLoop;
        const overlay = document.createElement('div');
        overlay.setAttribute('aria-hidden', 'true');
        overlay.style.cssText = 'all:initial;position:fixed;inset:auto;margin:0;padding:0;border:0;'
            + 'max-width:none;max-height:none;background:transparent;pointer-events:none;'
            + 'overflow:hidden;z-index:2147483647;box-sizing:content-box;';
        // The top layer also works when the canvas itself, rather than its
        // container, is fullscreen. A normal body sibling would disappear.
        const topLayer = typeof overlay.showPopover === 'function';
        if (topLayer) overlay.setAttribute('popover', 'manual');
        const image = document.createElement('img');
        image.alt = '';
        image.draggable = false;
        image.style.cssText = 'all:initial;position:absolute;left:0;top:0;width:512px;height:512px;'
            + 'max-width:none;max-height:none;transform-origin:0 0;pointer-events:none;';
        image.src = RETICLE;
        overlay.appendChild(image);
        function onImageError() {
            stop();
            console.error(`${PREFIX} Could not load original reticle; native scope restored.`);
        }
        image.addEventListener('error', onImageError, { once: true });
        const pointer = (object, offset) => module.HEAPU32[(object + offset) >>> 2];
        const alive = object => !!object && !!pointer(object, 8);
        const target = handle => handle ? native.gcHandleTarget(handle, 0) : 0;
        const root = (scratch, offset, object) => {
            module.HEAPU32[(scratch + offset) >>> 2] = object;
            return object;
        };

        function withScratch(action) {
            const saved = wasm.stackSave();
            const scratch = wasm.stackAlloc(112);
            module.HEAPU32.fill(0, scratch >>> 2, (scratch + 112) >>> 2);
            try {
                return action(scratch);
            } finally {
                module.HEAPU32.fill(0, scratch >>> 2, (scratch + 112) >>> 2);
                wasm.stackRestore(saved);
            }
        }

        function named(object, name) {
            const klass = pointer(object, 0);
            const address = pointer(klass, 8);
            const namespace = pointer(klass, 12);
            if (!address || !namespace || module.HEAPU8[namespace] !== 0) return false;
            for (let i = 0; i < name.length; i++) {
                if (module.HEAPU8[address + i] !== name.charCodeAt(i)) return false;
            }
            return module.HEAPU8[address + name.length] === 0;
        }

        function playable(shooter, scratch) {
            if (!alive(shooter) || !named(shooter, 'Shooter')) return false;
            const view = root(scratch, 32, native.photonView(shooter, 0));
            if (!alive(view) || !native.isMine(view, 0)) return false;
            const health = pointer(shooter, fields.health);
            if (!alive(health) || module.HEAPU8[health + fields.localDied]
                || module.HEAPU8[health + fields.globalDied]) return false;
            const object = root(scratch, 36, native.gameObject(shooter, 0));
            return alive(object) && !!native.activeInHierarchy(object, 0);
        }

        function localSniper(shooter, weapon) {
            if (!alive(weapon) || !named(weapon, 'Sniper')
                || pointer(shooter, fields.currentWeapon) !== weapon
                || !module.HEAPU8[weapon + fields.isLocal]
                || pointer(weapon, fields.shooter) !== shooter) return false;
            // Exact Sniper virtual Aim/StopAim slots, not subclasses or aimable weapons.
            const klass = pointer(weapon, 0);
            return pointer(klass, 256) === 21063 && pointer(klass, 264) === 21064;
        }

        function sameMask(shooter, weapon, mask) {
            return alive(mask) && pointer(weapon, fields.mask) === mask
                && pointer(shooter, fields.shooterMask) === mask;
        }
        function removeReticle() {
            overlay.remove();
        }

        function showReticle(scratch, transform) {
            // Suppress the mask before native Update can activate it, but never
            // display its reticle until the game's ADS delay has really ended.
            const mask = target(session.mask);
            if (!alive(mask) || !native.activeInHierarchy(mask, 0)) {
                removeReticle();
                return;
            }
            const canvas = module.canvas;
            if (!(canvas instanceof HTMLCanvasElement) || !canvas.isConnected
                || !image.complete || image.naturalWidth !== 512) {
                removeReticle();
                return;
            }
            const parent = root(scratch, 24, native.getParent(transform, 0));
            if (!alive(parent)) {
                removeReticle();
                return;
            }
            const screenWidth = native.screenWidth(0);
            const screenHeight = native.screenHeight(0);
            const bounds = canvas.getBoundingClientRect();
            const style = getComputedStyle(canvas);
            const borderLeft = parseFloat(style.borderLeftWidth) || 0;
            const borderRight = parseFloat(style.borderRightWidth) || 0;
            const borderTop = parseFloat(style.borderTopWidth) || 0;
            const borderBottom = parseFloat(style.borderBottomWidth) || 0;
            const paddingLeft = parseFloat(style.paddingLeft) || 0;
            const paddingRight = parseFloat(style.paddingRight) || 0;
            const paddingTop = parseFloat(style.paddingTop) || 0;
            const paddingBottom = parseFloat(style.paddingBottom) || 0;
            let width = parseFloat(style.width);
            let height = parseFloat(style.height);
            const edgesX = borderLeft + borderRight + paddingLeft + paddingRight;
            const edgesY = borderTop + borderBottom + paddingTop + paddingBottom;
            if (style.boxSizing === 'border-box') {
                width -= edgesX;
                height -= edgesY;
            }
            if (!(screenWidth > 0 && screenHeight > 0 && width > 0 && height > 0
                && canvas.width > 0 && canvas.height > 0)
                || style.visibility === 'hidden' || style.display === 'none') {
                removeReticle();
                return;
            }
            // Fit the bitmap inside the untransformed CSS content box first.
            // Fullscreen canvases commonly use contain; CSS transforms may then
            // independently scale each axis of that already-letterboxed image.
            let imageWidth = width;
            let imageHeight = height;
            if (style.objectFit !== 'fill') {
                const fitX = width / canvas.width;
                const fitY = height / canvas.height;
                let fit;
                switch (style.objectFit) {
                    case 'contain': fit = Math.min(fitX, fitY); break;
                    case 'cover': fit = Math.max(fitX, fitY); break;
                    case 'none': fit = 1; break;
                    case 'scale-down': fit = Math.min(1, fitX, fitY); break;
                    default: removeReticle(); return;
                }
                imageWidth = canvas.width * fit;
                imageHeight = canvas.height * fit;
            }
            let imageX = (width - imageWidth) * 0.5;
            let imageY = (height - imageHeight) * 0.5;
            if (style.objectPosition !== '50% 50%') {
                const position = style.objectPosition.match(/^(-?[\d.]+)(%|px)\s+(-?[\d.]+)(%|px)$/);
                if (!position) {
                    removeReticle();
                    return;
                }
                imageX = Number(position[1]) * (position[2] === '%' ? (width - imageWidth) / 100 : 1);
                imageY = Number(position[3]) * (position[4] === '%' ? (height - imageHeight) / 100 : 1);
            }
            const cssScaleX = bounds.width / (width + edgesX);
            const cssScaleY = bounds.height / (height + edgesY);
            width *= cssScaleX;
            height *= cssScaleY;
            imageWidth *= cssScaleX;
            imageHeight *= cssScaleY;
            imageX *= cssScaleX;
            imageY *= cssScaleY;
            // LocalCanvas is screen-space overlay; Regular/Image7550 stretches
            // the complete root rect, with no preserveAspect. Read its live rect
            // and parent scale, not a guessed viewport-centered square. The
            // root's own zero scale does not affect its position or local rect.
            native.getPosition(scratch + 64, transform, 0);
            native.getLossyScale(scratch + 80, parent, 0);
            native.getRect(scratch + 96, transform, 0);
            const heap = module.HEAPF32;
            const position = (scratch + 64) >>> 2;
            const scale = (scratch + 80) >>> 2;
            const rect = (scratch + 96) >>> 2;
            const sx = heap[scale] * session.x;
            const sy = heap[scale + 1] * session.y;
            const rx = imageWidth / screenWidth;
            const ry = imageHeight / screenHeight;
            const left = imageX + (heap[position] + heap[rect] * sx) * rx;
            const top = imageY + (screenHeight - heap[position + 1]
                - (heap[rect + 1] + heap[rect + 3]) * sy) * ry;
            const a = heap[rect + 2] * sx * rx / 512;
            const d = heap[rect + 3] * sy * ry / 512;
            if (!Number.isFinite(left) || !Number.isFinite(top)
                || !Number.isFinite(a) || !Number.isFinite(d) || a === 0 || d === 0) {
                removeReticle();
                return;
            }
            overlay.style.left = `${bounds.left + (borderLeft + paddingLeft) * cssScaleX}px`;
            overlay.style.top = `${bounds.top + (borderTop + paddingTop) * cssScaleY}px`;
            overlay.style.width = `${width}px`;
            overlay.style.height = `${height}px`;
            image.style.transform = `matrix(${a},0,0,${d},${left},${top})`;
            if (!overlay.isConnected) {
                (document.body || document.documentElement).appendChild(overlay);
                if (topLayer) overlay.showPopover();
            }
        }

        function onFullscreen() {
            // Reopen above a newly promoted fullscreen element.
            removeReticle();
            runFrame();
        }


        function leave(scratch) {
            removeReticle();
            if (!session) return;
            const state = session;
            session = null;
            try {
                const transform = target(state.transform);
                if (!state.applied || !alive(transform)) return;
                native.getLocalScale(scratch + 40, transform, 0);
                const index = (scratch + 40) >>> 2;
                // Never overwrite a newer game-owned scale. Active state and native
                // ADS flags were never changed, so restoring cannot resurrect a mask.
                if (module.HEAPF32[index] !== 0 || module.HEAPF32[index + 1] !== 0
                    || module.HEAPF32[index + 2] !== 0) return;
                module.HEAPF32[index] = state.x;
                module.HEAPF32[index + 1] = state.y;
                module.HEAPF32[index + 2] = state.z;
                native.setLocalScale(transform, scratch + 40, 0);
            } finally {
                for (const handle of state.handles) native.gcHandleFree(handle, 0);
            }
        }

        function releaseShooter() {
            if (!shooterHandle) return;
            native.gcHandleFree(shooterHandle, 0);
            shooterHandle = 0;
        }

        function acquire(scratch) {
            const now = performance.now();
            if (now < nextScan) return 0;
            nextScan = now + 500;
            const type = root(scratch, 0, native.typeFromHandle(COMPONENT_TYPE, 0));
            const array = root(scratch, 4, native.findComponents(type, 0, 0, 0));
            if (!array) return 0;
            const count = pointer(array, 12);
            for (let i = 0; i < count; i++) {
                const shooter = root(scratch, 8, pointer(array, 16 + i * 4));
                if (!playable(shooter, scratch)) continue;
                shooterHandle = native.gcHandleAlloc(shooter, 0);
                if (!shooterHandle) throw new Error('Could not retain local Shooter.');
                return shooter;
            }
            return 0;
        }

        function update(scratch) {
            let shooter = target(shooterHandle);
            if (shooter && !playable(shooter, scratch)) {
                leave(scratch);
                releaseShooter();
                shooter = 0;
            }
            if (!shooter) shooter = acquire(scratch);
            if (!shooter) return;
            const weapon = root(scratch, 12, pointer(shooter, fields.currentWeapon));
            const sniper = localSniper(shooter, weapon);
            if (session && (!sniper || target(session.weapon) !== weapon
                || !sameMask(shooter, weapon, target(session.mask))
                || !alive(target(session.transform)))) leave(scratch);
            if (!sniper) return;
            const mask = root(scratch, 16, pointer(weapon, fields.mask));
            // Prepare suppression even during hipfire/pending ADS: native Update
            // may activate this mask after preHook and before rendering.
            if (!sameMask(shooter, weapon, mask)
                || !image.complete || image.naturalWidth !== 512) {
                leave(scratch);
                return;
            }
            if (!session) {
                // Keep all managed objects alive across native calls and frames.
                const transform = root(scratch, 20, native.gameObjectTransform(mask, 0));
                if (!alive(transform)) return;
                session = { handles: [], weapon: 0, mask: 0, transform: 0,
                    applied: false, x: 0, y: 0, z: 0 };
                for (const [name, object] of [['weapon', weapon], ['mask', mask], ['transform', transform]]) {
                    const handle = native.gcHandleAlloc(object, 0);
                    if (!handle) throw new Error(`Could not retain sniper ${name}.`);
                    session.handles.push(handle);
                    session[name] = handle;
                }
            }
            const transform = target(session.transform);
            native.getLocalScale(scratch + 40, transform, 0);
            const index = (scratch + 40) >>> 2;
            const x = module.HEAPF32[index];
            const y = module.HEAPF32[index + 1];
            const z = module.HEAPF32[index + 2];
            if (x === 0 && y === 0 && z === 0) {
                if (session.applied) showReticle(scratch, transform);
                else removeReticle();
                return;
            }
            // Preserve nonuniform scale and any newer layout/animation value.
            session.x = x;
            session.y = y;
            session.z = z;
            session.applied = true;
            module.HEAPF32[index] = 0;
            module.HEAPF32[index + 1] = 0;
            module.HEAPF32[index + 2] = 0;
            // Only this dedicated overlay's transform is touched. Native callbacks
            // still own showSniperMask, active state, zoom, crosshair and weapon visuals.
            native.setLocalScale(transform, scratch + 40, 0);
            showReticle(scratch, transform);
        }

        function runFrame() {
            if (stopped || !enabled) return;
            try {
                withScratch(update);
            } catch (error) {
                stop();
                console.error(`${PREFIX} Stopped after a native/read error.`, error);
            }
        }

        function preHook() {
            const result = typeof previousPre === 'function'
                ? Reflect.apply(previousPre, this, arguments) : undefined;
            if (result !== false) runFrame();
            return result;
        }

        function postHook() {
            const result = typeof previousPost === 'function'
                ? Reflect.apply(previousPost, this, arguments) : undefined;
            runFrame();
            return result;
        }

        function toggle() {
            if (stopped) return false;
            enabled = !enabled;
            try {
                withScratch(scratch => {
                    if (enabled) {
                        nextScan = 0;
                        update(scratch);
                    } else {
                        leave(scratch);
                        releaseShooter();
                    }
                });
                console.info(`${PREFIX} ${enabled ? 'ON' : 'OFF'}`);
            } catch (error) {
                stop();
                console.error(`${PREFIX} Toggle failed.`, error);
            }
            core.changed('scope');
            return enabled && !stopped;
        }

        function stop() {
            if (stopped) return;
            stopped = true;
            enabled = false;
            try {
                withScratch(leave);
            } finally {
                releaseShooter();
                if (module.preMainLoop === preHook) module.preMainLoop = previousPre;
                if (module.postMainLoop === postHook) module.postMainLoop = previousPost;
                document.removeEventListener('fullscreenchange', onFullscreen);
                image.removeEventListener('error', onImageError);
                core.remove('scope', api);
            }
        }

        const api = Object.freeze({
            toggle, stop,
            get enabled() { return enabled && !stopped; },
            get stopped() { return stopped; },
        });
        module.preMainLoop = preHook;
        module.postMainLoop = postHook;
        document.addEventListener('fullscreenchange', onFullscreen);
        core.onQuit(module, stop);
        core.publish('scope', api);
        runFrame();
        console.info(`${PREFIX} Ready; enabled by default. Configure a binding in the menu.`);
    }

    core.define('scope', attach);
}

// Source: starline/modules/thirdperson.js
function registerThirdperson(core) {
    'use strict';

    const PREFIX = '[Unity third person]';
    const COMPONENT_TYPE = 6535788;
    const THIRD_PERSON_TYPE = 6624396;
    const GAME_OBJECT_TYPE = 6537836;
    const MESH_FILTER_TYPE = 6595140;
    const MESH_RENDERER_TYPE = 6595364;
    const SKINNED_RENDERER_TYPE = 6616916;
    const MESH_TYPE = 6540948;
    const CROUCH_NAME = 7046696;
    const fields = {
        animator: 68,
        health: 108,
        playerController: 116,
        weaponCamera: 188,
        input: 200,
        fpsCamera: 28,
        tpsCamera: 32,
        fallingCamera: 36,
        paused: 80,
        dancing: 88,
        localDied: 128,
        globalDied: 168,
        crouching: 416,
        onGround: 228,
        rigidbody: 176,
        networkGrounded: 44,
        networkCrouching: 45,
        animationParent: 60,
        bodyAnimator: 64,
        moveThreshold: 52,
        moveVertical: 80,
        moveHorizontal: 84,
        globalWeaponParent: 208,
        localWeapon: 224,
        globalWeapon: 228,
        weaponRenderers: 44,
        weaponType: 84,
        handsModel: 200,
    };
    const layout = [
        [4815368, 175600], [4815372, 5013], [4815376, 7169520],
        // IL2CPP replaces Il2CppType.data's on-disk index with a metadata handle.
        // Only the adjacent type flags are invariant after initialization.
        [COMPONENT_TYPE + 4, 0x120000], [THIRD_PERSON_TYPE + 4, 0x120000],
        [3973304, fields.animator], [3973356, fields.health],
        [3973412, fields.weaponCamera], [3973424, fields.input],
        [3962696, fields.fpsCamera], [3962700, fields.tpsCamera],
        [3962704, fields.fallingCamera], [3970540, fields.paused],
        [3970548, fields.dancing], [3966276, fields.localDied],
        [3966308, fields.globalDied],
        [3973364, fields.playerController], [3973492, fields.crouching],
        [3959556, fields.onGround], [3959536, fields.rigidbody],
        [3962712, fields.networkGrounded], [3962716, fields.networkCrouching],
        [3962736, fields.animationParent],
        [3962740, fields.bodyAnimator], [3962728, fields.moveThreshold],
        [3962748, fields.moveVertical], [3962752, fields.moveHorizontal],
        [3973432, fields.globalWeaponParent], [3973448, fields.localWeapon],
        [3973452, fields.globalWeapon], [3976416, fields.weaponRenderers],
        [3976456, fields.weaponType], [3976572, fields.handsModel],
        [GAME_OBJECT_TYPE + 4, 0x120000], [MESH_FILTER_TYPE + 4, 0x120000],
        [MESH_RENDERER_TYPE + 4, 0x120000],
        [SKINNED_RENDERER_TYPE + 4, 0x120000], [MESH_TYPE + 4, 0x120000],
    ];
    const slots = {
        typeFromHandle: [1407, 2],
        findComponents: [40783, 4],
        gameObject: [2955, 2],
        getComponent: [3030, 3],
        activeSelf: [12405, 2],
        activeInHierarchy: [4949, 2],
        setActive: [3125, 3],
        getEnabled: [3168, 2],
        setEnabled: [3046, 3],
        getFov: [4854, 2],
        setFov: [38484, 3],
        photonView: [27904, 2],
        isMine: [27861, 2],
        velocity: [45205, 3],
        inverseDirection: [41089, 4],
        deltaTime: [40953, 1],
        animationMove: [18251, 2],
        animationGrounded: [18249, 3],
        initializeMetadata: [1689, 1],
        animatorBool: [37612, 3],
        setAnimatorBool: [37613, 4],
        animatorState: [37625, 4],
        animatorPlay: [37634, 5],
        animatorHash: [37638, 2],
        animationHold: [18252, 3],
        intString: [3628, 2],
        createInstance: [1651, 2],
        addComponent: [40615, 3],
        transform: [2965, 2],
        objectTransform: [3126, 2],
        parent: [41068, 2],
        isChildOf: [4091, 3],
        setParent: [41073, 4],
        localPosition: [41054, 3],
        setLocalPosition: [41055, 3],
        localRotation: [41065, 3],
        setLocalRotation: [41066, 3],
        localScale: [41067, 3],
        setLocalScale: [12220, 3],
        setLocalEuler: [41059, 3],
        sharedMesh: [39361, 2],
        setSharedMesh: [39362, 3],
        sharedMaterials: [39101, 2],
        setSharedMaterials: [39102, 3],
        setRendererEnabled: [39083, 3],
        bakeMesh: [39375, 4],
        getCullingMask: [11421, 2],
        setCullingMask: [38500, 3],
        objectName: [3301, 2],
        destroy: [3090, 2],
        gcHandleAlloc: [2105, 2],
        gcHandleTarget: [8634, 2],
        gcHandleFree: [81418, 2],
    };
    const utf8 = new TextDecoder('utf-8');
    const utf16 = new TextDecoder('utf-16le');
    function attach(module) {
        const wasm = module.asm;
        const table = wasm?.__indirect_function_table;
        if (!(table instanceof WebAssembly.Table)) {
            throw new Error(`${PREFIX} WASM function table unavailable; no camera calls were made.`);
        }
        for (const [address, expected] of layout) {
            const actual = module.HEAPU32[address >>> 2];
            if (actual !== expected) {
                throw new Error(`${PREFIX} Unsupported build layout at 0x${address.toString(16)}: `
                    + `expected ${expected}, got ${actual}; no camera calls were made.`);
            }
        }
        const native = {};
        for (const [name, [index, argc]] of Object.entries(slots)) {
            const fn = table.get(index);
            if (typeof fn !== 'function' || fn.length !== argc) {
                throw new Error(`${PREFIX} Unexpected WASM signature: ${name}.`);
            }
            native[name] = fn;
        }
        native.initializeMetadata(CROUCH_NAME);
        // These are class/static-data references used by native SetWeapon/RPCSetWeapon.
        for (const address of [6911468, 6914000, 6907660, 6905576, 6902688]) {
            native.initializeMetadata(address);
        }
        core.get('thirdperson')?.stop();
        let session = null;
        let stopped = false;
        const previousPostMainLoop = module.postMainLoop;

        const pointer = (object, offset) => module.HEAPU32[(object + offset) >>> 2];
        const alive = object => !!object && !!pointer(object, 8);
        const root = (scratch, offset, object) => {
            module.HEAPU32[(scratch + offset) >>> 2] = object;
            return object;
        };

        function withScratch(action) {
            const saved = wasm.stackSave();
            const scratch = wasm.stackAlloc(64);
            module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
            try {
                return action(scratch);
            } finally {
                module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
                wasm.stackRestore(saved);
            }
        }

        function isShooter(component) {
            const name = pointer(pointer(component, 0), 8);
            return utf8.decode(module.HEAPU8.subarray(name, module.HEAPU8.indexOf(0, name))) === 'Shooter';
        }

        function playable(shooter, scratch) {
            if (!alive(shooter)) return false;
            const view = root(scratch, 36, native.photonView(shooter, 0));
            if (!alive(view) || !native.isMine(view, 0)) return false;
            const object = root(scratch, 40, native.gameObject(shooter, 0));
            const health = pointer(shooter, fields.health);
            return alive(object) && native.activeInHierarchy(object, 0) && alive(health)
                && !module.HEAPU8[health + fields.localDied]
                && !module.HEAPU8[health + fields.globalDied];
        }

        function dancing(shooter) {
            const input = alive(shooter) ? pointer(shooter, fields.input) : 0;
            return alive(input) && !!module.HEAPU8[input + fields.dancing];
        }

        function falling(shooter, scratch) {
            const animator = alive(shooter) ? pointer(shooter, fields.animator) : 0;
            const camera = alive(animator) ? pointer(animator, fields.fallingCamera) : 0;
            if (!alive(camera)) return false;
            const object = root(scratch, 44, native.gameObject(camera, 0));
            return alive(object) && !!native.activeInHierarchy(object, 0);
        }

        function retain(object, kind, before, applied = before, records = session.records) {
            const record = { handle: native.gcHandleAlloc(object, 0), kind, before, applied, changed: false };
            records.push(record);
            return record;
        }

        function target(record) {
            return native.gcHandleTarget(record.handle, 0);
        }

        function readSetting(record, object) {
            if (record.kind === 'active') return native.activeSelf(object, 0);
            if (record.kind === 'enabled') return native.getEnabled(object, 0);
            if (record.kind === 'crouch') return native.animatorBool(object, pointer(CROUCH_NAME, 0), 0);
            if (record.kind === 'mask') return native.getCullingMask(object, 0);
            return native.getFov(object, 0);
        }

        function writeSetting(record, object, value) {
            if (record.kind === 'active') native.setActive(object, value, 0);
            else if (record.kind === 'enabled') native.setEnabled(object, value, 0);
            else if (record.kind === 'crouch') native.setAnimatorBool(object, pointer(CROUCH_NAME, 0), value, 0);
            else if (record.kind === 'mask') native.setCullingMask(object, value, 0);
            else native.setFov(object, value, 0);
        }

        function apply(record, value) {
            record.applied = value;
            record.changed = true;
            writeSetting(record, target(record), value);
        }

        function clearWeapon(state) {
            const visual = state.weapon;
            state.weapon = null;
            if (!visual) return;
            try {
                const object = visual.root && target(visual.root);
                if (alive(object)) {
                    native.setActive(object, 0, 0);
                    native.destroy(object, 0);
                }
            } finally {
                try {
                    for (const record of visual.records) {
                        const object = target(record);
                        if (!alive(object)) continue;
                        if (record.kind === 'mesh' || record.kind === 'orphan') native.destroy(object, 0);
                        else if (record.changed && readSetting(record, object) === record.applied) {
                            writeSetting(record, object, record.before);
                        }
                    }
                } finally {
                    for (const record of visual.records) native.gcHandleFree(record.handle, 0);
                }
            }
        }

        function inherits(object, usage) {
            const klass = pointer(object, 0);
            const expected = pointer(usage, 0);
            const depth = module.HEAPU8[expected + 184];
            return module.HEAPU8[klass + 184] >= depth
                && pointer(pointer(klass, 100), (depth - 1) * 4) === expected;
        }

        function managedString(object) {
            const length = pointer(object, 8);
            return utf16.decode(
                module.HEAPU8.subarray(object + 12, object + 12 + length * 2));
        }

        function setPosition(transform, scratch, x, y, z) {
            module.HEAPF32[scratch >>> 2] = x;
            module.HEAPF32[(scratch + 4) >>> 2] = y;
            module.HEAPF32[(scratch + 8) >>> 2] = z;
            native.setLocalPosition(transform, scratch, 0);
        }

        function updateWeapon(shooter, scratch) {
            const source = pointer(shooter, fields.localWeapon);
            const holder = pointer(shooter, fields.globalWeaponParent);
            const state = session;
            // If the game supplies its own global representation, relinquish the mode.
            if (alive(pointer(shooter, fields.globalWeapon))) return false;
            if (state.weapon && target(state.weapon.source) === source
                && target(state.weapon.holder) === holder && alive(source) && alive(holder)) return true;
            clearWeapon(state);
            if (!alive(source)) return true; // Native weapon swap/death can have an empty interval.
            if (!alive(holder)) return false;

            // Read the same prefab selection as SetWeapon. Use its authored transforms, not
            // recoil/aim/load transforms from the live FPS gun. Only live materials are shared.
            const shooterStatic = pointer(pointer(6911468, 0), 92);
            const selected = pointer(shooterStatic, 8);
            const index = module.HEAP32[(shooterStatic + 12) >>> 2];
            if (!selected || index < 0 || index >= pointer(selected, 12)) return false;
            const weaponIndex = module.HEAP32[(selected + 16 + index * 4) >>> 2];
            const carrier = pointer(pointer(pointer(6914000, 0), 92), 4);
            const data = alive(carrier) && pointer(carrier, 16);
            const prefabs = data && pointer(data, 56);
            if (!prefabs || weaponIndex < 0 || weaponIndex >= pointer(prefabs, 12)) return false;
            const prefab = pointer(prefabs, 16 + weaponIndex * 4);
            if (!alive(prefab) || pointer(prefab, 0) !== pointer(source, 0)) return false;
            const renderers = pointer(prefab, fields.weaponRenderers);
            const sourceRenderers = pointer(source, fields.weaponRenderers);
            if (!renderers || !sourceRenderers || !pointer(renderers, 12)
                || pointer(renderers, 12) !== pointer(sourceRenderers, 12)) return false;

            const visual = { records: [], root: null, source: null, holder: null };
            state.weapon = visual; // Partial construction is owned before any native allocation.
            const keep = object => retain(object, 'root', 0, 0, visual.records);
            visual.source = keep(source);
            visual.holder = keep(holder);
            const objectType = keep(native.typeFromHandle(GAME_OBJECT_TYPE, 0));
            const filterType = keep(native.typeFromHandle(MESH_FILTER_TYPE, 0));
            const rendererType = keep(native.typeFromHandle(MESH_RENDERER_TYPE, 0));
            const skinnedType = keep(native.typeFromHandle(SKINNED_RENDERER_TYPE, 0));
            const meshType = keep(native.typeFromHandle(MESH_TYPE, 0));
            const holderObject = native.gameObject(holder, 0);
            const holderActive = retain(holderObject, 'active', native.activeSelf(holderObject, 0),
                undefined, visual.records);
            if (!holderActive.before) apply(holderActive, 1);
            if (!native.activeInHierarchy(holderObject, 0)) return false;
            const container = native.createInstance(target(objectType), 0);
            visual.root = keep(container);
            native.setActive(container, 0, 0);
            const containerTransform = native.objectTransform(container, 0);
            keep(containerTransform);
            native.setParent(containerTransform, holder, 0, 0);
            const prefabRoot = native.transform(prefab, 0);
            keep(prefabRoot);
            const nodes = new Map();

            function copyBranch(original) {
                if (nodes.has(original)) return nodes.get(original);
                if (!alive(original)) throw new Error(`${PREFIX} Weapon renderer is outside its prefab.`);
                keep(original);
                const parent = original === prefabRoot ? containerTransform
                    : copyBranch(native.parent(original, 0));
                const object = native.createInstance(target(objectType), 0);
                // Own the object before parenting; cleanup also handles a failed native call.
                const objectRecord = retain(object, 'orphan', 0, 0, visual.records);
                const transform = native.objectTransform(object, 0);
                keep(transform);
                native.setParent(transform, parent, 0, 0);
                objectRecord.kind = 'root';
                native.localRotation(scratch, original, 0);
                native.setLocalRotation(transform, scratch, 0);
                native.localScale(scratch, original, 0);
                native.setLocalScale(transform, scratch, 0);
                if (original === prefabRoot) setPosition(transform, scratch, 0, 0, 0);
                else {
                    native.localPosition(scratch, original, 0);
                    native.setLocalPosition(transform, scratch, 0);
                }
                nodes.set(original, transform);
                return transform;
            }

            const copies = [];
            const hands = pointer(prefab, fields.handsModel);
            const handsTransform = alive(hands) ? native.objectTransform(hands, 0) : 0;
            if (handsTransform) keep(handsTransform);
            for (let i = 0; i < pointer(renderers, 12); i++) {
                const renderer = pointer(renderers, 16 + i * 4);
                const liveRenderer = pointer(sourceRenderers, 16 + i * 4);
                if (!alive(renderer) || !alive(liveRenderer)) return false;
                const original = native.transform(renderer, 0);
                keep(original);
                // RPCSetWeapon destroys handsModel; FPS arms are not part of the world gun.
                if (handsTransform && native.isChildOf(original, handsTransform, 0)) continue;
                const filter = native.getComponent(renderer, target(filterType), 0);
                let mesh;
                if (alive(filter)) mesh = native.sharedMesh(filter, 0);
                else {
                    const skinned = native.getComponent(renderer, target(skinnedType), 0);
                    // Bake actual authored skinned geometry; never substitute an empty mesh.
                    if (!alive(skinned)) throw new Error(`${PREFIX} Unsupported weapon renderer; TPS relinquished.`);
                    keep(skinned);
                    mesh = native.createInstance(target(meshType), 0);
                    retain(mesh, 'mesh', 0, 0, visual.records);
                    native.bakeMesh(skinned, mesh, 0, 0);
                }
                if (!alive(mesh)) return false;
                keep(mesh);
                const transform = copyBranch(original);
                const object = native.gameObject(transform, 0);
                const meshFilter = native.addComponent(object, target(filterType), 0);
                keep(meshFilter);
                native.setSharedMesh(meshFilter, mesh, 0);
                const copy = native.addComponent(object, target(rendererType), 0);
                keep(copy);
                const materials = root(scratch, 48, native.sharedMaterials(liveRenderer, 0));
                native.setSharedMaterials(copy, materials, 0);
                native.setRendererEnabled(copy, 1, 0);
                copies.push(transform);
            }

            if (!copies.length) return false;
            // RPCSetWeapon's real global layout, without its Instantiate/Weapon/Photon side
            // effects. The container is identity under the authored global hand attachment.
            if (copies.length && (inherits(source, 6907660)
                || inherits(source, 6905576) || inherits(source, 6902688))) {
                const first = copies[0];
                if (inherits(source, 6907660)) {
                    for (let i = 1; i < copies.length; i++) native.setParent(copies[i], first, 1, 0);
                }
                native.setParent(first, containerTransform, 1, 0);
                if (inherits(source, 6907660)) {
                    const name = managedString(native.objectName(source, 0));
                    if (name.includes('Butterfly')) setPosition(first, scratch, -1.46, 1.05, -1.23);
                    else if (name.includes('Karambit')) {
                        setPosition(first, scratch, -0.269, -0.418, 2.751);
                        module.HEAPF32[scratch >>> 2] = 20.96257972717285;
                        module.HEAPF32[(scratch + 4) >>> 2] = 168.54818725585938;
                        module.HEAPF32[(scratch + 8) >>> 2] = 144.8292236328125;
                        native.setLocalEuler(first, scratch, 0);
                    } else setPosition(first, scratch, -0.12, -0.03, 1.48);
                } else if (inherits(source, 6905576)) setPosition(first, scratch, 0.64, 1.43, -0.25);
                else setPosition(first, scratch, -0.16, 0.28, 0.15);
            }
            const animation = state.animation;
            const type = module.HEAP32[(prefab + fields.weaponType) >>> 2];
            module.HEAP32[scratch >>> 2] = type;
            const name = root(scratch, 48, native.intString(scratch, 0));
            animation.holdHash = native.animatorHash(name, 0);
            native.animationHold(target(animation.manager), type, 0);
            native.setActive(container, 1, 0);
            return true;
        }

        function updateAnimation(shooter, scratch) {
            const state = session.animation;
            const manager = target(state.manager);
            const body = target(state.body);
            const parent = target(state.parent);
            const controller = target(state.controller);
            const rigidbody = target(state.rigidbody);
            if (!alive(manager) || !alive(body) || !alive(parent) || !alive(controller) || !alive(rigidbody)
                || pointer(shooter, fields.animator) !== manager
                || pointer(shooter, fields.playerController) !== controller
                || pointer(controller, fields.rigidbody) !== rigidbody
                || pointer(manager, fields.bodyAnimator) !== body
                || pointer(manager, fields.animationParent) !== parent) return false;

            // Local physics can tick less often than rendering. Velocity stays valid between
            // physics steps; per-render displacement incorrectly alternates locomotion and idle.
            if (!(native.deltaTime(0) > 0)) return true;
            native.velocity(scratch + 16, rigidbody, 0);
            const x = module.HEAPF32[(scratch + 16) >>> 2];
            const z = module.HEAPF32[(scratch + 24) >>> 2];
            const threshold = module.HEAPF32[(manager + fields.moveThreshold) >>> 2];
            let vertical = 0;
            let horizontal = 0;
            if (x * x + z * z > threshold * threshold) {
                module.HEAPF32[(scratch + 20) >>> 2] = 0;
                native.inverseDirection(scratch, parent, scratch + 16, 0);
                const localX = module.HEAPF32[scratch >>> 2];
                const localZ = module.HEAPF32[(scratch + 8) >>> 2];
                const epsilon = Math.max(Math.abs(localX), Math.abs(localZ)) * 0.001;
                vertical = Math.abs(localZ) > epsilon ? Math.sign(localZ) : 0;
                horizontal = Math.abs(localX) > epsilon ? Math.sign(localX) : 0;
            }
            if (vertical !== state.vertical || horizontal !== state.horizontal) {
                module.HEAPF32[(manager + fields.moveVertical) >>> 2] = vertical;
                module.HEAPF32[(manager + fields.moveHorizontal) >>> 2] = horizontal;
                // Reuse the game's Move parameter mapping; do not advance Animator twice.
                native.animationMove(manager, 0);
                state.vertical = vertical;
                state.horizontal = horizontal;
            }
            const crouched = module.HEAPU8[shooter + fields.crouching] ? 1 : 0;
            // SetCrouch always writes networkCrouching but skips Animator.SetBool when the
            // manager's GO is inactive (the local FPS hierarchy). Read the actual parameter,
            // not that cache; the body's Animator remains the sole pose authority.
            if (readSetting(state.crouch, body) !== crouched) apply(state.crouch, crouched);
            const grounded = module.HEAPU8[controller + fields.onGround] ? 1 : 0;
            if (state.grounded === -1 || grounded !== module.HEAPU8[manager + fields.networkGrounded]) {
                // These setters affect only this Animator, unlike Shooter's RPC methods.
                // Air-state triggers must fire on transitions, never every frame.
                native.animationGrounded(manager, grounded, 0);
                state.grounded = grounded;
            }
            return true;
        }

        function restoreAnimation(state, scratch, preservePose) {
            const body = target(state.body);
            if (!preservePose && alive(body) && state.holdHash !== null) {
                native.animatorState(scratch, body, 1, 0);
                if (module.HEAP32[scratch >>> 2] === state.holdHash) {
                    native.animatorPlay(body, state.beforeHoldHash, 1, state.beforeHoldTime, 0);
                }
            }
            const manager = target(state.manager);
            if (!alive(manager)
                || module.HEAPF32[(manager + fields.moveVertical) >>> 2] !== state.vertical
                || module.HEAPF32[(manager + fields.moveHorizontal) >>> 2] !== state.horizontal) return;
            module.HEAPF32[(manager + fields.moveVertical) >>> 2] = state.beforeVertical;
            module.HEAPF32[(manager + fields.moveHorizontal) >>> 2] = state.beforeHorizontal;
            const parent = target(state.parent);
            if (alive(body) && alive(parent)
                && pointer(manager, fields.bodyAnimator) === body
                && pointer(manager, fields.animationParent) === parent) {
                native.animationMove(manager, 0);
            }
        }

        function leave(scratch) {
            if (!session) return;
            const state = session;
            const shooter = target(state.shooter);
            const preserveCameras = dancing(shooter) || falling(shooter, scratch);
            const restoreFirstPerson = playable(shooter, scratch) && !preserveCameras;
            // Clear ownership first: cleanup cannot accidentally re-enable the mode.
            session = null;
            try {
                clearWeapon(state);
                if (state.animation) restoreAnimation(state.animation, scratch, preserveCameras);
                for (let i = state.records.length - 1; i >= 0; i--) {
                    const record = state.records[i];
                    if (!record.changed) continue;
                    const object = target(record);
                    if (!alive(object)) continue;
                    // Death/spectating must not reactivate FPS. Dance/landing owns its camera switch.
                    if (record.kind === 'active'
                        && (preserveCameras || (record === state.fps && !restoreFirstPerson))) continue;
                    if (preserveCameras && (record.kind === 'crouch'
                        || record === state.animation?.bodyEnabled)) continue;
                    // Do not overwrite a newer setting made by the game.
                    if (readSetting(record, object) === record.applied) {
                        writeSetting(record, object, record.before);
                    }
                }
            } finally {
                for (const record of state.records) native.gcHandleFree(record.handle, 0);
            }
        }

        function enter(scratch) {
            const type = root(scratch, 0, native.typeFromHandle(COMPONENT_TYPE, 0));
            const array = root(scratch, 4, native.findComponents(type, 0, 0, 0));
            const count = pointer(array, 12);
            for (let i = 0; i < count; i++) {
                const shooter = root(scratch, 8, pointer(array, 16 + i * 4));
                if (!alive(shooter) || !isShooter(shooter) || !playable(shooter, scratch)) continue;
                const input = pointer(shooter, fields.input);
                if (dancing(shooter) || falling(shooter, scratch)
                    || (alive(input) && module.HEAPU8[input + fields.paused])) continue;
                const animator = pointer(shooter, fields.animator);
                if (!alive(animator)) continue;
                const fpsCamera = root(scratch, 12, pointer(animator, fields.fpsCamera));
                const tpsCamera = root(scratch, 16, pointer(animator, fields.tpsCamera));
                if (!alive(fpsCamera) || !alive(tpsCamera) || fpsCamera === tpsCamera) continue;
                const fps = root(scratch, 20, native.gameObject(fpsCamera, 0));
                const tps = root(scratch, 24, native.gameObject(tpsCamera, 0));
                if (!alive(fps) || !alive(tps) || fps === tps
                    || !native.activeInHierarchy(fps, 0) || native.activeSelf(tps, 0)) continue;
                const thirdType = root(scratch, 28, native.typeFromHandle(THIRD_PERSON_TYPE, 0));
                const controller = root(scratch, 32, native.getComponent(tpsCamera, thirdType, 0));
                if (!alive(controller)) continue;
                const body = pointer(animator, fields.bodyAnimator);
                const parent = pointer(animator, fields.animationParent);
                const movementController = pointer(shooter, fields.playerController);
                if (!alive(body) || !alive(parent) || !alive(movementController)) continue;
                const rigidbody = pointer(movementController, fields.rigidbody);
                if (!alive(rigidbody)) continue;

                session = { records: [] };
                session.shooter = retain(shooter, 'root', 0);
                session.fpsCamera = retain(fpsCamera, 'root', 0);
                session.fps = retain(fps, 'active', native.activeSelf(fps, 0));
                session.tps = retain(tps, 'active', native.activeSelf(tps, 0));
                const cameraEnabled = retain(tpsCamera, 'enabled', native.getEnabled(tpsCamera, 0));
                const controllerEnabled = retain(controller, 'enabled', native.getEnabled(controller, 0));
                session.fov = retain(tpsCamera, 'fov', native.getFov(tpsCamera, 0));
                const weapon = root(scratch, 48, pointer(shooter, fields.weaponCamera));
                const weaponEnabled = alive(weapon) && weapon !== tpsCamera && weapon !== fpsCamera
                    ? retain(weapon, 'enabled', native.getEnabled(weapon, 0)) : null;
                session.weaponCamera = weapon;
                native.animatorState(scratch, body, 1, 0);
                const beforeHoldHash = module.HEAP32[(scratch + 8) >>> 2];
                const beforeHoldTime = module.HEAPF32[(scratch + 12) >>> 2];
                session.animation = {
                    manager: retain(animator, 'root', 0),
                    body: retain(body, 'root', 0),
                    parent: retain(parent, 'root', 0),
                    controller: retain(movementController, 'root', 0),
                    rigidbody: retain(rigidbody, 'root', 0),
                    beforeVertical: module.HEAPF32[(animator + fields.moveVertical) >>> 2],
                    beforeHorizontal: module.HEAPF32[(animator + fields.moveHorizontal) >>> 2],
                    vertical: NaN, horizontal: NaN, grounded: -1,
                    crouch: retain(body, 'crouch', native.animatorBool(body, pointer(CROUCH_NAME, 0), 0)),
                    bodyEnabled: retain(body, 'enabled', native.getEnabled(body, 0)),
                    beforeHoldHash, beforeHoldTime, holdHash: null,
                };

                // Reuse the native cameras without starting a dance or changing input.
                if (!session.animation.bodyEnabled.before) apply(session.animation.bodyEnabled, 1);
                const mask = retain(tpsCamera, 'mask', native.getCullingMask(tpsCamera, 0));
                // New visual-only GameObjects use Unity's world layer (0), never FPS layer 15.
                if (!(mask.before & 1)) apply(mask, mask.before | 1);
                apply(session.fov, native.getFov(fpsCamera, 0));
                if (!controllerEnabled.before) apply(controllerEnabled, 1);
                if (!cameraEnabled.before) apply(cameraEnabled, 1);
                if (weaponEnabled?.before) apply(weaponEnabled, 0);
                apply(session.fps, 0);
                apply(session.tps, 1);
                updateAnimation(shooter, scratch);
                if (!updateWeapon(shooter, scratch)) {
                    leave(scratch);
                    return false;
                }
                return true;
            }
            return false;
        }

        function toggle() {
            if (stopped) return false;
            try {
                withScratch(scratch => {
                    if (session) leave(scratch);
                    else if (!enter(scratch)) {
                        console.info(`${PREFIX} Join/spawn first; switching is unavailable during menus, death or dancing.`);
                    }
                });
                console.info(`${PREFIX} ${session ? 'Third person ON' : 'First person'}`);
                core.changed('thirdperson');
                return !!session;
            } catch (error) {
                stop();
                console.error(`${PREFIX} Camera toggle stopped after a native/read error.`, error);
                return false;
            }
        }

        function update(scratch) {
            const shooter = target(session.shooter);
            const fps = target(session.fps);
            const tps = target(session.tps);
            if (!playable(shooter, scratch) || dancing(shooter) || falling(shooter, scratch)
                || !alive(fps) || !alive(tps) || native.activeSelf(fps, 0) || !native.activeSelf(tps, 0)) {
                leave(scratch);
                console.info(`${PREFIX} Camera returned to game control.`);
                return;
            }
            const fpsCamera = target(session.fpsCamera);
            const tpsCamera = target(session.fov);
            const animator = pointer(shooter, fields.animator);
            if (!alive(fpsCamera) || !alive(tpsCamera) || !alive(animator)
                || pointer(animator, fields.fpsCamera) !== fpsCamera
                || pointer(animator, fields.tpsCamera) !== tpsCamera
                || pointer(shooter, fields.weaponCamera) !== session.weaponCamera) {
                leave(scratch);
                return;
            }
            const fov = native.getFov(fpsCamera, 0);
            if (fov !== session.fov.applied) apply(session.fov, fov);
            if (!updateAnimation(shooter, scratch) || !updateWeapon(shooter, scratch)) leave(scratch);
        }

        function frameHook() {
            const result = typeof previousPostMainLoop === 'function'
                ? Reflect.apply(previousPostMainLoop, this, arguments) : undefined;
            if (stopped || !session || result === false) return result;
            try {
                withScratch(update);
                if (!session) core.changed('thirdperson');
            } catch (error) {
                stop();
                console.error(`${PREFIX} Camera monitoring stopped after a native/read error.`, error);
            }
            return result;
        }

        function stop() {
            if (stopped) return;
            stopped = true;
            try {
                withScratch(leave);
            } finally {
                if (module.postMainLoop === frameHook) module.postMainLoop = previousPostMainLoop;
                core.remove('thirdperson', api);
            }
        }

        const api = Object.freeze({
            toggle, stop,
            get enabled() { return !!session && !stopped; },
            get stopped() { return stopped; },
        });
        module.postMainLoop = frameHook;
        core.onQuit(module, stop);
        core.publish('thirdperson', api);
        console.info(`${PREFIX} Ready. Configure a binding in the menu.`);
    }

    core.define('thirdperson', attach);
}

// Source: starline/modules/strafe.js
function registerStrafe(core) {
    'use strict';
    const BUILD = 'ce6ab76ecd2b060b44d20e72d4318b9e.wasm.br';
    const PREFIX = '[Unity auto strafe]';
    const COMPONENT_TYPE = 6535788;
    const JUMP_KEY = 'Space';
    const SCAN_INTERVAL = 500;
    // control: 0 = maximum auto-acceleration, 1 = gentler corrections near the chosen course.
    const fields = {
        ladder: 48,
        shooter: 76,
        input: 92,
        acceleration: 112,
        airLimit: 132,
        rigidbody: 176,
        direction: 192,
        grounded: 228,
        umbrella: 256,
        health: 108,
        vehicle: 512,
        paused: 80,
        dancing: 88,
        mobile: 104,
        localDied: 128,
        globalDied: 168,
        chat: 8,
        movementDisabled: 9,
        inventory: 11,
    };
    const layout = [
        [4815368, 175600], [4815372, 5013], [4815376, 7169520],
        // Il2CppType.data becomes a runtime handle; only the flags stay invariant.
        [COMPONENT_TYPE + 4, 0x120000],
        [3959360, fields.ladder], [3959420, fields.shooter], [3959436, fields.input],
        [3959456, fields.acceleration], [3959476, fields.airLimit],
        [3959536, fields.rigidbody], [3959544, fields.direction],
        [3959556, fields.grounded], [3959588, fields.umbrella],
        [3973356, fields.health], [3973604, fields.vehicle],
        [3970540, fields.paused], [3970548, fields.dancing], [3970564, fields.mobile],
        [3966276, fields.localDied], [3966308, fields.globalDied],
        [3970568, fields.chat], [3970572, fields.movementDisabled], [3970592, fields.inventory],
    ];
    const slots = {
        typeFromHandle: [1407, 2],
        findComponents: [40783, 4],
        gameObject: [2955, 2],
        transform: [2965, 2],
        forward: [4610, 3],
        activeInHierarchy: [4949, 2],
        getEnabled: [3168, 2],
        photonView: [27904, 2],
        isMine: [27861, 2],
        movement: [20112, 4],
        velocity: [45205, 3],
        fixedDeltaTime: [40957, 1],
        timeScale: [40959, 1],
        gcHandleAlloc: [2105, 2],
        gcHandleTarget: [8634, 2],
        gcHandleFree: [81418, 2],
    };
    const utf8 = new TextDecoder('utf-8');
    const attached = new WeakSet();

    function matches(module) {
        return typeof module?.codeUrl === 'string'
            && new URL(module.codeUrl, document.baseURI).pathname.split('/').pop() === BUILD;
    }

    function attach(module) {
        if (!matches(module) || attached.has(module)) return;
        const wasm = module.asm;
        const table = wasm?.__indirect_function_table;
        if (!(table instanceof WebAssembly.Table)) {
            throw new Error(`${PREFIX} WASM function table unavailable; no movement calls were made.`);
        }
        for (const [address, expected] of layout) {
            const actual = module.HEAPU32[address >>> 2];
            if (actual !== expected) {
                throw new Error(`${PREFIX} Unsupported build layout at 0x${address.toString(16)}: `
                    + `expected ${expected}, got ${actual}; no movement calls were made.`);
            }
        }
        const native = {};
        for (const [name, [index, argc]] of Object.entries(slots)) {
            const fn = table.get(index);
            if (typeof fn !== 'function' || fn.length !== argc) {
                throw new Error(`${PREFIX} Unexpected WASM signature: ${name}.`);
            }
            native[name] = fn;
        }
        attached.add(module);
        core.get('strafe')?.stop();
        const before = new Uint32Array(3);
        const applied = new Uint32Array(3);
        const settings = { ...STRAFE_DEFAULTS };
        const speedOwner = wasm.slSpeedController;
        const previousPre = module.preMainLoop;
        const previousPost = module.postMainLoop;
        let controllerHandle = 0;
        let nextScan = 0;
        let enabled = false;
        let spaceHeld = false;
        let shiftKeys = 0;
        let syntheticJump = false;
        let jumpEvent = null;
        let hopFlight = false;
        let steering = false;
        let pending = false;
        let stopped = false;
        let side = 1;

        const pointer = (object, offset) => module.HEAPU32[(object + offset) >>> 2];
        const alive = object => !!object && !!pointer(object, 8);
        const root = (scratch, offset, object) => {
            module.HEAPU32[(scratch + offset) >>> 2] = object;
            return object;
        };

        function withScratch(action) {
            const saved = wasm.stackSave();
            const scratch = wasm.stackAlloc(64);
            module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
            try {
                return action(scratch);
            } finally {
                module.HEAPU32.fill(0, scratch >>> 2, (scratch + 64) >>> 2);
                wasm.stackRestore(saved);
            }
        }

        function restoreDirection() {
            if (!pending) return;
            pending = false;
            const controller = native.gcHandleTarget(controllerHandle, 0);
            if (!alive(controller)) return;
            const address = (controller + fields.direction) >>> 2;
            // Unity Update normally replaces inputDir after FixedUpdate. Keep that newer input.
            for (let i = 0; i < 3; i++) {
                if (module.HEAPU32[address + i] !== applied[i]) return;
            }
            for (let i = 0; i < 3; i++) module.HEAPU32[address + i] = before[i];
        }

        function sendJump(type) {
            const event = new KeyboardEvent(type, {
                code: JUMP_KEY, key: ' ', keyCode: 32, which: 32,
                bubbles: true, cancelable: true,
            });
            jumpEvent = event;
            try {
                module.canvas.dispatchEvent(event);
            } finally {
                jumpEvent = null;
            }
        }

        function releaseJump() {
            if (!syntheticJump) return;
            syntheticJump = false;
            // A real keydown transfers ownership to the player until their keyup.
            if (!spaceHeld) sendJump('keyup');
        }

        function releaseController() {
            if (speedOwner) speedOwner.value = 0;
            releaseJump();
            hopFlight = false;
            restoreDirection();
            if (controllerHandle) native.gcHandleFree(controllerHandle, 0);
            controllerHandle = 0;
            nextScan = 0;
            steering = false;
        }

        function ownedController(controller, scratch) {
            if (!alive(controller) || !native.getEnabled(controller, 0)) return false;
            const view = root(scratch, 40, native.photonView(controller, 0));
            if (!alive(view) || !native.isMine(view, 0)) return false;
            const object = root(scratch, 44, native.gameObject(controller, 0));
            return alive(object) && !!native.activeInHierarchy(object, 0);
        }

        function findController(scratch) {
            if (controllerHandle) {
                const controller = native.gcHandleTarget(controllerHandle, 0);
                if (ownedController(controller, scratch)) return controller;
                releaseController();
            }
            const now = performance.now();
            if (now < nextScan) return 0;
            nextScan = now + SCAN_INTERVAL;
            const type = root(scratch, 36, native.typeFromHandle(COMPONENT_TYPE, 0));
            const array = root(scratch, 32, native.findComponents(type, 0, 0, 0));
            const count = pointer(array, 12);
            for (let i = 0; i < count; i++) {
                const controller = root(scratch, 36, pointer(array, 16 + i * 4));
                if (!alive(controller)) continue;
                const name = pointer(pointer(controller, 0), 8);
                if (utf8.decode(module.HEAPU8.subarray(name, module.HEAPU8.indexOf(0, name))) !== 'PlayerController'
                    || !ownedController(controller, scratch)) continue;
                controllerHandle = native.gcHandleAlloc(controller, 0);
                return controller;
            }
            return 0;
        }

        function gameFocused() {
            const element = document.activeElement;
            return !core.menuOpen && !document.hidden && document.hasFocus() && document.pointerLockElement === module.canvas
                && !(element instanceof Element && element.closest('input,textarea,select,[contenteditable]'));
        }

        function prepareFlight(controller) {
            // inputDir is already transformed by the player's yaw. Ignore slope Y.
            const direction = (controller + fields.direction) >>> 2;
            const x = module.HEAPF32[direction], z = module.HEAPF32[direction + 2];
            const y = Number(spaceHeld) - Number(shiftKeys !== 0);
            const length = Math.hypot(x, y, z);
            if (!Number.isFinite(length)) return;
            const scale = length > 1e-5 ? settings.flySpeed / length : 0;
            wasm.slFlyX.value = x * scale;
            wasm.slFlyY.value = y * scale;
            wasm.slFlyZ.value = z * scale;
            speedOwner.value = controller;
        }

        function prepare(scratch) {
            steering = false;
            const releasedJump = syntheticJump;
            releaseJump();
            const speedActive = settings.fly || settings.groundOverride || settings.airOverride;
            if ((!speedActive && !settings.autoHop && (!enabled || !spaceHeld)) || !gameFocused()) {
                releaseController();
                return;
            }
            hopFlight = settings.autoHop && hopFlight;
            if (!(native.timeScale(0) > 0)) {
                hopFlight = false;
                return;
            }
            const controller = findController(scratch);
            if (!controller || module.HEAPU8[controller + fields.umbrella]
                || alive(pointer(controller, fields.ladder))) {
                hopFlight = false;
                return;
            }
            const input = root(scratch, 48, pointer(controller, fields.input));
            const shooter = root(scratch, 52, pointer(controller, fields.shooter));
            const rigidbody = root(scratch, 56, pointer(controller, fields.rigidbody));
            if (!alive(input) || !alive(shooter) || !alive(rigidbody)) {
                hopFlight = false;
                return;
            }
            const health = root(scratch, 60, pointer(shooter, fields.health));
            if (!alive(health) || module.HEAPU8[health + fields.localDied]
                || module.HEAPU8[health + fields.globalDied] || alive(pointer(shooter, fields.vehicle))
                || module.HEAPU8[input + fields.paused] || module.HEAPU8[input + fields.dancing]
                || module.HEAPU8[input + fields.mobile]) {
                hopFlight = false;
                return;
            }
            // PlayerInputHandler.Movement uses these class static fields to suppress game input.
            const statics = pointer(pointer(input, 0), 92);
            if (!statics || module.HEAPU8[statics + fields.chat]
                || module.HEAPU8[statics + fields.movementDisabled]
                || module.HEAPU8[statics + fields.inventory]) {
                hopFlight = false;
                return;
            }
            if (settings.fly) {
                prepareFlight(controller);
                return;
            }
            const grounded = !!module.HEAPU8[controller + fields.grounded];
            if (settings.autoHop && grounded && !spaceHeld && !releasedJump) {
                // Normal InputAction press/release edges. GetMovementInput owns jumpPending;
                // FixedUpdate and Jump(false) retain all native eligibility/cooldown checks.
                // Leave one complete loop between pulses so Unity can observe the release.
                syntheticJump = true;
                sendJump('keydown');
                hopFlight = true;
            }
            if (speedActive) {
                // Either override owns movement across takeoff and landing.
                speedOwner.value = controller;
                return;
            }
            if (!enabled || !(spaceHeld || hopFlight) || grounded) return;
            const dt = native.fixedDeltaTime(0);
            const acceleration = module.HEAPF32[(controller + fields.acceleration) >>> 2];
            const limit = module.HEAPF32[(controller + fields.airLimit) >>> 2];
            if (!(dt > 0 && acceleration > 0 && limit > 0) || !Number.isFinite(dt + acceleration + limit)) return;

            native.velocity(scratch, rigidbody, 0);
            const worldX = module.HEAPF32[scratch >>> 2];
            const worldZ = module.HEAPF32[(scratch + 8) >>> 2];
            const speed = Math.hypot(worldX, worldZ);
            // Float32 physics can settle a few ULPs below the goal. Do not keep overriding
            // manual steering for an impulse too small to change the native velocity.
            if (!Number.isFinite(speed) || speed >= settings.targetSpeed * (1 - 1e-6)) return;

            const transform = root(scratch, 44, native.transform(controller, 0));
            if (!alive(transform)) return;
            native.forward(scratch, transform, 0);
            let forwardX = module.HEAPF32[scratch >>> 2];
            let forwardZ = module.HEAPF32[(scratch + 8) >>> 2];
            const forwardLength = Math.hypot(forwardX, forwardZ);
            if (!(forwardLength > 0) || !Number.isFinite(forwardLength)) return;
            forwardX /= forwardLength;
            forwardZ /= forwardLength;
            native.movement(scratch, input, 0, 0);
            let desiredX = module.HEAPF32[scratch >>> 2];
            let desiredZ = module.HEAPF32[(scratch + 4) >>> 2];
            const desiredLength = Math.hypot(desiredX, desiredZ);
            if (!Number.isFinite(desiredLength)) return;
            if (desiredLength > 0) {
                desiredX /= desiredLength;
                desiredZ /= desiredLength;
            } else {
                desiredX = 0;
                desiredZ = 1;
            }
            const localVelocityX = worldX * forwardZ - worldZ * forwardX;
            const localVelocityZ = worldX * forwardX + worldZ * forwardZ;
            let wishX = desiredX;
            let wishZ = desiredZ;
            const accelerationStep = acceleration * dt;
            if (speed > 0.001) {
                const velocityX = localVelocityX / speed;
                const velocityZ = localVelocityZ / speed;
                const alignment = velocityX * desiredX + velocityZ * desiredZ;
                // Deliberate braking/reversal with WASD takes precedence over auto-acceleration.
                if (desiredLength > 0 && alignment < -0.05) return;
                const error = Math.atan2(velocityZ * desiredX - velocityX * desiredZ, alignment);
                const deadZone = (0.25 + 0.75 * settings.control) * Math.PI / 180;
                // Keep the previous side inside the dead zone instead of flipping every frame.
                if (error > deadZone) side = 1;
                else if (error < -deadZone) side = -1;
                const turning = Math.min(1, Math.abs(error) / (Math.PI / 6));
                const strength = 1 - 0.8 * settings.control * (1 - turning);
                const thrust = Math.min(accelerationStep, limit) * strength;
                // Reduce lateral impulses near the course, but retain full turning authority
                // for a substantial mouse/WASD turn. Never rotate the player's view.
                const cosine = Math.min(1, Math.max(0, limit - thrust) / speed);
                const sine = Math.sqrt(Math.max(0, 1 - cosine * cosine));
                wishX = velocityX * cosine + side * velocityZ * sine;
                wishZ = velocityZ * cosine - side * velocityX * sine;
            }
            const projection = localVelocityX * wishX + localVelocityZ * wishZ;
            const add = Math.max(0, Math.min(accelerationStep, limit - projection));
            const budget = (settings.targetSpeed - speed) * (settings.targetSpeed + speed);
            if (add * (2 * projection + add) > budget) {
                // In AirAccelerate's saturation branch, speed gain squared is limit² - p².
                // Approach the goal with a smaller native impulse instead of clamping velocity.
                const cappedProjection = Math.sqrt(Math.max(0, limit * limit - budget));
                if (speed <= 0.001 || cappedProjection > speed) return;
                const cosine = Math.min(1, cappedProjection / speed);
                const sine = Math.sqrt(Math.max(0, 1 - cosine * cosine));
                wishX = (localVelocityX * cosine + side * localVelocityZ * sine) / speed;
                wishZ = (localVelocityZ * cosine - side * localVelocityX * sine) / speed;
            }
            const address = (controller + fields.direction) >>> 2;
            for (let i = 0; i < 3; i++) before[i] = module.HEAPU32[address + i];
            // Strafe assistance touches only the wish direction, never view/velocity.
            module.HEAPF32[address] = forwardZ * wishX + forwardX * wishZ;
            module.HEAPF32[address + 1] = 0;
            module.HEAPF32[address + 2] = -forwardX * wishX + forwardZ * wishZ;
            for (let i = 0; i < 3; i++) applied[i] = module.HEAPU32[address + i];
            pending = true;
            steering = true;
        }

        function preHook() {
            if (speedOwner) speedOwner.value = 0;
            restoreDirection();
            const result = typeof previousPre === 'function' ? Reflect.apply(previousPre, this, arguments) : undefined;
            if (stopped || result === false) {
                releaseController();
                return result;
            }
            try {
                withScratch(prepare);
            } catch (error) {
                stop();
                console.error(`${PREFIX} Disabled after a native/read error.`, error);
            }
            return result;
        }

        function postHook() {
            if (speedOwner) speedOwner.value = 0;
            try {
                restoreDirection();
            } finally {
                if (typeof previousPost === 'function') Reflect.apply(previousPost, this, arguments);
            }
        }

        function configure({ targetSpeed = settings.targetSpeed, control = settings.control,
            autoHop = settings.autoHop, groundOverride = settings.groundOverride, airOverride = settings.airOverride,
            groundSpeed = settings.groundSpeed, airSpeed = settings.airSpeed,
            fly = settings.fly, flySpeed = settings.flySpeed } = {}) {
            if (typeof groundOverride !== 'boolean' || typeof airOverride !== 'boolean') {
                throw new TypeError('Speed overrides must be boolean.');
            }
            if (typeof fly !== 'boolean') throw new TypeError('Fly must be a boolean.');
            if (fly && (!true || !wasm.slFly)) throw new Error('a');
            if (!validSpeed(groundSpeed) || !validSpeed(airSpeed) || !validSpeed(flySpeed)) throw new RangeError('Enter a positive speed in units/s.');
            if ((groundOverride || airOverride) && !speedOwner) {
                throw new Error('Speed controls require the matching Unity build. Reload with Starline enabled before startup.');
            }
            if (!Number.isFinite(targetSpeed) || targetSpeed <= 0) {
                throw new RangeError('targetSpeed must be a finite number greater than zero.');
            }
            if (!Number.isFinite(control) || control < 0 || control > 1) {
                throw new RangeError('control must be between 0 and 1.');
            }
            if (typeof autoHop !== 'boolean') throw new TypeError('autoHop must be a boolean.');
            if (stopped) throw new Error(`${PREFIX} This instance has been stopped.`);
            if (!autoHop || fly) {
                releaseJump();
                hopFlight = false;
            }
            restoreDirection();
            steering = false;
            Object.assign(settings, { targetSpeed, control, autoHop, groundOverride, airOverride, groundSpeed, airSpeed, fly, flySpeed });
            if (speedOwner) {
                speedOwner.value = 0;
                wasm.slGroundSpeed.value = groundOverride ? groundSpeed : 0;
                wasm.slAirSpeed.value = airOverride ? airSpeed : 0;
                if (wasm.slFly) wasm.slFly.value = Number(fly);
            }
            core.changed('strafe');
            console.info(`${PREFIX} Target ${targetSpeed} units/s; control ${control}.`);
            return Object.freeze({ ...settings });
        }

        function toggle() {
            if (stopped) return false;
            enabled = !enabled;
            if (!enabled) releaseController();
            else nextScan = 0;
            core.changed('strafe');
            console.info(`${PREFIX} ${enabled
                ? `ON — target ${settings.targetSpeed} units/s, control ${settings.control}; hold Space`
                : 'OFF'}`);
            return enabled;
        }

        function resetInput() {
            releaseController();
            spaceHeld = false;
            shiftKeys = 0;
        }

        function onKey(event) {
            if (event === jumpEvent) return;
            if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
                const bit = event.code === 'ShiftLeft' ? 1 : 2;
                if (event.type === 'keyup') shiftKeys &= ~bit;
                else if (gameFocused()) shiftKeys |= bit;
                return;
            }
            if (event.code === JUMP_KEY) {
                if (event.type === 'keyup') {
                    syntheticJump = false;
                    spaceHeld = false;
                    if (!settings.fly) releaseController();
                } else if (gameFocused()) {
                    spaceHeld = true;
                    syntheticJump = false;
                }
                // The game must still receive Space for its normal jump handling.
                return;
            }
        }

        function onFocusChange() {
            if (!gameFocused()) resetInput();
        }

        function stop() {
            if (stopped) return;
            stopped = true;
            enabled = false;
            settings.autoHop = settings.fly = false;
            if (wasm.slFly) wasm.slFly.value = 0;
            try {
                resetInput();
            } finally {
                if (module.preMainLoop === preHook) module.preMainLoop = previousPre;
                if (module.postMainLoop === postHook) module.postMainLoop = previousPost;
                window.removeEventListener('keydown', onKey, true);
                window.removeEventListener('keyup', onKey, true);
                window.removeEventListener('blur', resetInput);
                document.removeEventListener('pointerlockchange', onFocusChange);
                document.removeEventListener('visibilitychange', onFocusChange);
                unsubscribe();
                core.remove('strafe', api);
            }
        }

        const unsubscribe = core.subscribe(id => {
            if (id === 'menu' && core.menuOpen) resetInput();
        });
        module.preMainLoop = preHook;
        module.postMainLoop = postHook;
        window.addEventListener('keydown', onKey, true);
        window.addEventListener('keyup', onKey, true);
        window.addEventListener('blur', resetInput);
        document.addEventListener('pointerlockchange', onFocusChange);
        document.addEventListener('visibilitychange', onFocusChange);
        core.onQuit(module, stop);
        const api = Object.freeze({ toggle, stop, configure,
            get settings() { return Object.freeze({ ...settings }); },
            get stopped() { return stopped; },
            get enabled() { return enabled; }, get active() { return steering; } });
        core.publish('strafe', api);
        console.info(`${PREFIX} Ready, OFF. Configure a binding in the menu; hold Space while airborne. `
            + `Auto hop uses the game's Space jump binding. Target ${settings.targetSpeed} units/s.`);
    }

    core.define('strafe', attach);
}

// Source: starline/modules/legit.js
function registerLegit(core) {
    'use strict';
    const BUILD = 'ce6ab76ecd2b060b44d20e72d4318b9e.wasm.br';
    const PREFIX = '[Legit]';
    const COMPONENT_TYPE = 6535788;
    const SCAN_INTERVAL = 500;
    const NETWORK_CLASS = 6908808;
    const fields = {
        team: 64, health: 108, controller: 116, mask: 180, camera: 184, input: 200,
        head: 212, body: 220, weapon: 224, range: 280, reloading: 472, vehicle: 512,
        weaponType: 84, isLocal: 108, weaponShooter: 112, multiplier: 164, scoped: 204, weaponReloading: 205,
        aimDuration: 252, rifleMultiplier: 320, sniperMultiplier: 324,
        ladder: 48, controllerShooter: 76, velocity: 180, grounded: 228, jumpPending: 229, instability: 232, umbrella: 256,
        networkInstance: 56, gameMode: 20, modeId: 28,
        rotation: 204, bypassLook: 284, paused: 80, dancing: 88, mobile: 104,
        healthCurrent: 108, localDied: 128, globalDied: 168,
        chat: 8, movementDisabled: 9, shootingDisabled: 10, inventory: 11, teamCode: 12,
        viewOwner: 80, playerNickname: 20,
    };
    const layout = [
        [4815368, 175600], [4815372, 5013], [4815376, 7169520], [COMPONENT_TYPE + 4, 0x120000],
        [3973300, fields.team], [3973356, fields.health], [3973364, fields.controller],
        [3973404, fields.mask], [3973408, fields.camera], [3973424, fields.input],
        [3973436, fields.head], [3973444, fields.body], [3973464, fields.range], [3973604, fields.vehicle],
        [3973448, fields.weapon], [3973556, fields.reloading], [3976456, fields.weaponType],
        [3976480, fields.isLocal], [3976484, fields.weaponShooter], [3976536, fields.multiplier],
        [3976576, fields.scoped], [3976580, fields.weaponReloading],
        [3960752, fields.aimDuration], [3974784, fields.aimDuration],
        [3960788, fields.rifleMultiplier], [3974824, fields.sniperMultiplier],
        [3959360, fields.ladder], [3959420, fields.controllerShooter], [3959540, fields.velocity],
        [3959556, fields.grounded], [3959560, fields.jumpPending], [3959568, fields.instability], [3959588, fields.umbrella],
        [3969780, fields.networkInstance], [3969756, fields.gameMode], [3965632, fields.modeId],
        [3959548, fields.rotation], [3959624, fields.bypassLook],
        [3970540, fields.paused], [3970548, fields.dancing], [3970564, fields.mobile],
        [3966272, fields.healthCurrent], [3966276, fields.localDied], [3966308, fields.globalDied],
        [3966280, 136], // Health.spawnTime, used by the native spawn-protection predicate.
        [3970568, fields.chat], [3970572, fields.movementDisabled],
        [3970576, fields.shootingDisabled], [3970592, fields.inventory], [4084848, fields.teamCode],
        [4064688, 8], [4064692, 12], [4064696, 16], // Inline ObscuredInt: subtract its boxed header.
        [4080864, fields.viewOwner], [4079552, fields.playerNickname],
        [4064668, 20], // Inline ObscuredFloat.inited is at +12; use the game's range getter.
        [4087700, 48], // RaycastHit's unboxed collider field ends at byte 44.
    ];
    const slots = {
        typeFromHandle: [1407, 2], findComponents: [40783, 4],
        gameObject: [2955, 2], transform: [2965, 2], position: [2966, 3], forward: [4610, 3],
        transformPoint: [41092, 4], activeInHierarchy: [4949, 2], enabled: [3168, 2],
        photonView: [27904, 2], isMine: [27861, 2], team: [21188, 2],
        colliderEnabled: [3171, 2], boxCenter: [3198, 3], sphereCenter: [3202, 3], capsuleCenter: [45037, 3],
        raycast: [45074, 7], hitCollider: [45198, 2], weaponRange: [16037, 2],
        deltaTime: [40953, 1], timeScale: [40959, 1],
        isSpawnProtected: [19116, 2],
        mainCamera: [4853, 1], getFov: [4854, 2], aspect: [38498, 2], cameraRect: [38513, 3],
        gcHandleAlloc: [2105, 2], gcHandleTarget: [8634, 2], gcHandleFree: [81418, 2],
    };
    const attached = new WeakSet();
    const utf8 = new TextDecoder('utf-8');
    const utf16 = new TextDecoder('utf-16le');

    function matches(module) {
        return module && typeof module.codeUrl === 'string'
            && new URL(module.codeUrl, document.baseURI).pathname.endsWith('/' + BUILD);
    }

    function attach(module) {
        if (!matches(module) || attached.has(module)) return;
        const wasm = module.asm;
        const table = wasm?.__indirect_function_table;
        if (!(table instanceof WebAssembly.Table)) throw new Error(`${PREFIX} WASM function table unavailable.`);
        for (const [address, expected] of layout) {
            const actual = module.HEAPU32[address >>> 2];
            if (actual !== expected) throw new Error(`${PREFIX} Unsupported build layout at 0x${address.toString(16)}: expected ${expected}, got ${actual}; no aim/input changes were made.`);
        }
        const native = {};
        for (const [name, [index, argc]] of Object.entries(slots)) {
            const fn = table.get(index);
            if (typeof fn !== 'function' || fn.length !== argc) throw new Error(`${PREFIX} Unexpected WASM signature: ${name}.`);
            native[name] = fn;
        }
        if (!(module.canvas instanceof HTMLCanvasElement)) throw new Error(`${PREFIX} Game canvas unavailable.`);
        core.get('legit')?.stop();
        attached.add(module);
        const settings = { ...LEGIT_DEFAULTS };
        const shotOwner = wasm.slShooter;
        const players = [];
        const names = new Map();
        const view = new Float64Array(6);
        const selected = { shooter: 0, collider: 0, dx: 0, dy: 0, dz: 0, score: 0 };
        const previousPre = module.preMainLoop;
        const previousPost = module.postMainLoop;
        let localHandle = 0;
        let nextScan = 0;
        let lockedShooter = 0;
        let lockedCollider = 0;
        let leftHeld = false;
        let physicalButtons = 0;
        let clientX = 0, clientY = 0, screenX = 0, screenY = 0;
        let ctrlKey = false, shiftKey = false, altKey = false, metaKey = false;
        let syntheticDown = false;
        let releasePending = false;
        let triggerShooter = 0, triggerCollider = 0, triggerWeapon = 0, triggerSince = 0;
        let scopeDeadline = 0, brakeDeadline = 0;
        let aiming = false;
        let stopped = false;
        let layer = null, context = null;
        let usePopover = false;
        let layerLeft = NaN, layerTop = NaN, layerWidth = 0, layerHeight = 0;

        const pointer = (object, offset) => module.HEAPU32[(object + offset) >>> 2];
        const alive = object => !!object && !!pointer(object, 8);
        const root = (scratch, slot, object) => {
            module.HEAPU32[(scratch + 160 + slot * 4) >>> 2] = object;
            return object;
        };
        function withScratch(action, now, released) {
            const saved = wasm.stackSave();
            const scratch = wasm.stackAlloc(256);
            module.HEAPU32.fill(0, scratch >>> 2, (scratch + 256) >>> 2);
            try { return action(scratch, now, released); }
            finally {
                module.HEAPU32.fill(0, scratch >>> 2, (scratch + 256) >>> 2);
                wasm.stackRestore(saved);
            }
        }
        function className(object) {
            const klass = pointer(object, 0);
            let name = names.get(klass);
            if (name === undefined) {
                const readString = address => utf8.decode(module.HEAPU8.subarray(address, module.HEAPU8.indexOf(0, address)));
                const simple = readString(pointer(klass, 8));
                const namespace = readString(pointer(klass, 12));
                name = namespace ? namespace + '.' + simple : simple;
                names.set(klass, name);
            }
            return name;
        }
        function releasePlayers() {
            for (const handle of players) native.gcHandleFree(handle, 0);
            players.length = 0;
            localHandle = 0;
            nextScan = 0;
        }
        function scan(scratch, now) {
            if (now < nextScan) return;
            const type = root(scratch, 0, native.typeFromHandle(COMPONENT_TYPE, 0));
            const array = root(scratch, 1, native.findComponents(type, 0, 0, 0));
            // The rooted result array retains all components while the old handles are released.
            releasePlayers();
            nextScan = now + SCAN_INTERVAL;
            const count = pointer(array, 12);
            for (let i = 0; i < count; i++) {
                const shooter = root(scratch, 2, pointer(array, 16 + i * 4));
                if (!alive(shooter) || className(shooter) !== 'Shooter') continue;
                const handle = native.gcHandleAlloc(shooter, 0);
                players.push(handle);
                const photon = root(scratch, 3, native.photonView(shooter, 0));
                if (alive(photon) && native.isMine(photon, 0)) localHandle = handle;
            }
        }
        function living(shooter, scratch) {
            if (!alive(shooter) || !native.enabled(shooter, 0)) return false;
            const object = root(scratch, 4, native.gameObject(shooter, 0));
            if (!alive(object) || !native.activeInHierarchy(object, 0)) return false;
            const health = root(scratch, 5, pointer(shooter, fields.health));
            if (!alive(health) || module.HEAPU8[health + fields.localDied] || module.HEAPU8[health + fields.globalDied]) return false;
            const value = health + fields.healthCurrent;
            return !!module.HEAPU8[value + 8]
                && (module.HEAPU32[value >>> 2] ^ module.HEAPU32[(value + 4) >>> 2]) > 0;
        }
        function teamCode(shooter, scratch) {
            const member = root(scratch, 6, pointer(shooter, fields.team));
            if (!alive(member)) return 0;
            const team = root(scratch, 7, native.team(member, 0));
            return team ? module.HEAPU8[team + fields.teamCode] : 0;
        }
        function isFriend(photon) {
            const friends = core.get('friends');
            if (!friends?.size) return false;
            const owner = pointer(photon, fields.viewOwner);
            if (!owner) return false;
            const address = pointer(owner, fields.playerNickname);
            if (!address) return false;
            const length = pointer(address, 8);
            if (!(length > 0 && length <= 1024) || address + 12 + length * 2 > module.HEAPU8.length) return false;
            return friends.has(utf16.decode(module.HEAPU8.subarray(address + 12, address + 12 + length * 2)).trim());
        }
        function enemy(shooter, local, localTeam, scratch) {
            if (shooter === local || !living(shooter, scratch)) return false;
            const photon = root(scratch, 8, native.photonView(shooter, 0));
            if (!alive(photon) || native.isMine(photon, 0)) return false;
            if (isFriend(photon)) return false;
            const health = root(scratch, 5, pointer(shooter, fields.health));
            if (native.isSpawnProtected(health, 0)) return false;
            const otherTeam = teamCode(shooter, scratch);
            return !localTeam || (otherTeam > 0 && otherTeam !== localTeam);
        }
        function gameFocused() {
            const element = document.activeElement;
            return !core.menuOpen && !document.hidden && document.hasFocus()
                && document.pointerLockElement === module.canvas
                && !(element instanceof Element && element.closest('input,textarea,select,[contenteditable]'));
        }
        function hideRing() {
            if (!layer) return;
            layer.style.visibility = 'hidden';
            if (usePopover && layer.matches(':popover-open')) layer.hidePopover();
        }
        function raiseOverlay() {
            if (!layer || stopped || !settings.showFov || !gameFocused()) { hideRing(); return; }
            if (usePopover) {
                try {
                    if (layer.matches(':popover-open')) layer.hidePopover();
                    layer.showPopover();
                    return;
                } catch {
                    usePopover = false;
                    layer.removeAttribute('popover');
                }
            }
            // Match the entities overlay fallback; canvas descendants cannot render.
            const fullscreen = document.fullscreenElement;
            const parent = fullscreen && fullscreen !== module.canvas ? fullscreen : document.body || document.documentElement;
            if (layer.parentNode !== parent) parent.appendChild(layer);
        }
        function createOverlay() {
            layer = document.createElement('canvas');
            layer.dataset.unityLegit = 'fov';
            layer.setAttribute('aria-hidden', 'true');
            layer.style.cssText = 'position:fixed;inset:auto;left:0;top:0;margin:0;padding:0;border:0;'
                + 'box-sizing:content-box;max-width:none;max-height:none;background:transparent;'
                + 'pointer-events:none;z-index:2147483646;visibility:hidden;';
            usePopover = typeof layer.showPopover === 'function' && typeof layer.hidePopover === 'function';
            if (usePopover) layer.popover = 'manual';
            context = layer.getContext('2d');
            if (!context) throw new Error(`${PREFIX} Canvas 2D is unavailable.`);
            (document.body || document.documentElement).appendChild(layer);
            document.addEventListener('fullscreenchange', raiseOverlay);
        }
        function drawRing(scratch) {
            // A half-cone of 90° or more has no boundary in front of the camera.
            if (settings.fov >= 90 || !module.canvas.isConnected) { hideRing(); return; }
            const rect = module.canvas.getBoundingClientRect();
            if (!(rect.width > 0 && rect.height > 0) || !Number.isFinite(rect.left + rect.top + rect.width + rect.height)) { hideRing(); return; }
            const camera = root(scratch, 0, native.mainCamera(0));
            if (!alive(camera) || !native.enabled(camera, 0)) { hideRing(); return; }
            const object = root(scratch, 1, native.gameObject(camera, 0));
            if (!alive(object) || !native.activeInHierarchy(object, 0)) { hideRing(); return; }
            const cameraFov = native.getFov(camera, 0);
            const aspect = native.aspect(camera, 0);
            native.cameraRect(scratch, camera, 0);
            const x = module.HEAPF32[scratch >>> 2], y = module.HEAPF32[(scratch + 4) >>> 2];
            const w = module.HEAPF32[(scratch + 8) >>> 2], h = module.HEAPF32[(scratch + 12) >>> 2];
            if (!(cameraFov > 0 && cameraFov < 180 && aspect > 0 && w > 0 && h > 0)
                || !Number.isFinite(cameraFov + aspect + x + y + w + h)) { hideRing(); return; }
            // Canvas pixels can be letterboxed independently of Camera.rect (notably fullscreen).
            const style = getComputedStyle(module.canvas);
            const contentX = parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
            const contentY = parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
            const contentWidth = rect.width - contentX - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
            const contentHeight = rect.height - contentY - parseFloat(style.borderBottomWidth) - parseFloat(style.paddingBottom);
            if (!(contentWidth > 0 && contentHeight > 0 && module.canvas.width > 0 && module.canvas.height > 0)) { hideRing(); return; }
            let imageWidth = contentWidth, imageHeight = contentHeight;
            if (style.objectFit !== 'fill') {
                const scaleX = contentWidth / module.canvas.width, scaleY = contentHeight / module.canvas.height;
                let scale = style.objectFit === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
                if (style.objectFit === 'none') scale = 1;
                else if (style.objectFit === 'scale-down') scale = Math.min(1, scale);
                imageWidth = module.canvas.width * scale;
                imageHeight = module.canvas.height * scale;
            }
            let imageX = contentX + (contentWidth - imageWidth) * 0.5;
            let imageY = contentY + (contentHeight - imageHeight) * 0.5;
            if (style.objectPosition !== '50% 50%') {
                const position = style.objectPosition.match(/^(-?[\d.]+)(%|px)\s+(-?[\d.]+)(%|px)$/);
                if (!position) { hideRing(); return; }
                imageX = contentX + Number(position[1]) * (position[2] === '%' ? (contentWidth - imageWidth) / 100 : 1);
                imageY = contentY + Number(position[3]) * (position[4] === '%' ? (contentHeight - imageHeight) / 100 : 1);
            }
            // Unity viewport coordinates start at bottom-left, CSS at top-left.
            const viewportX = imageX + x * imageWidth, viewportY = imageY + (1 - y - h) * imageHeight;
            const viewportWidth = w * imageWidth, viewportHeight = h * imageHeight;
            const clipX = Math.max(contentX, viewportX), clipY = Math.max(contentY, viewportY);
            const clipWidth = Math.min(contentX + contentWidth, viewportX + viewportWidth) - clipX;
            const clipHeight = Math.min(contentY + contentHeight, viewportY + viewportHeight) - clipY;
            if (!(clipWidth > 0 && clipHeight > 0)) { hideRing(); return; }
            const radiusY = viewportHeight * 0.5 * Math.tan(settings.fov * Math.PI / 180) / Math.tan(cameraFov * Math.PI / 360);
            const radiusX = radiusY * (viewportWidth / viewportHeight) / aspect;
            if (!(radiusX > 0 && radiusY > 0) || !Number.isFinite(radiusX + radiusY)) { hideRing(); return; }
            if (!layer) createOverlay();
            if (layerLeft !== rect.left) { layerLeft = rect.left; layer.style.left = `${layerLeft}px`; }
            if (layerTop !== rect.top) { layerTop = rect.top; layer.style.top = `${layerTop}px`; }
            if (layerWidth !== rect.width) { layerWidth = rect.width; layer.style.width = `${layerWidth}px`; }
            if (layerHeight !== rect.height) { layerHeight = rect.height; layer.style.height = `${layerHeight}px`; }
            const dpr = window.devicePixelRatio || 1;
            const width = Math.max(1, Math.round(rect.width * dpr));
            const height = Math.max(1, Math.round(rect.height * dpr));
            if (layer.width !== width) layer.width = width;
            if (layer.height !== height) layer.height = height;
            context.setTransform(width / rect.width, 0, 0, height / rect.height, 0, 0);
            context.clearRect(0, 0, rect.width, rect.height);
            context.save();
            context.beginPath();
            context.rect(clipX, clipY, clipWidth, clipHeight);
            context.clip();
            context.beginPath();
            context.ellipse(viewportX + viewportWidth * 0.5, viewportY + viewportHeight * 0.5, radiusX, radiusY, 0, 0, Math.PI * 2);
            context.strokeStyle = 'rgba(0,0,0,0.65)';
            context.lineWidth = 3;
            context.stroke();
            context.strokeStyle = 'rgba(235,242,255,0.85)';
            context.lineWidth = 1;
            context.stroke();
            context.restore();
            if (layer.style.visibility !== 'visible' || (usePopover && !layer.matches(':popover-open'))) raiseOverlay();
            layer.style.visibility = 'visible';
        }
        function clearRequests() {
            if (wasm.slAimWeapon) wasm.slAimWeapon.value = 0;
            if (wasm.slStopController) wasm.slStopController.value = 0;
        }
        function resetTrigger() {
            clearRequests();
            triggerShooter = 0;
            triggerCollider = 0;
            triggerWeapon = 0;
            triggerSince = 0;
            scopeDeadline = brakeDeadline = 0;
        }
        function resetSelection() {
            if (shotOwner) shotOwner.value = 0;
            aiming = false;
            lockedShooter = 0;
            lockedCollider = 0;
            resetTrigger();
        }
        function mouseButton(down) {
            module.canvas.dispatchEvent(new MouseEvent(down ? 'mousedown' : 'mouseup', {
                button: 0, buttons: down ? physicalButtons | 1 : physicalButtons & ~1,
                clientX, clientY, screenX, screenY, ctrlKey, shiftKey, altKey, metaKey,
                bubbles: true, cancelable: true, view: window,
            }));
        }
        function releaseShot() {
            if (!syntheticDown) return;
            syntheticDown = false;
            if (!leftHeld) {
                releasePending = true;
                mouseButton(false);
            }
        }
        function resetInput() {
            releaseShot();
            leftHeld = false;
            physicalButtons = 0;
            resetSelection();
            releasePlayers();
        }
        function onMouse(event) {
            if (!event.isTrusted) return; // Never treat our own input pulse as a physical button.
            clientX = event.clientX; clientY = event.clientY;
            screenX = event.screenX; screenY = event.screenY;
            ctrlKey = event.ctrlKey; shiftKey = event.shiftKey; altKey = event.altKey; metaKey = event.metaKey;
            physicalButtons = event.buttons;
            leftHeld = !!(event.buttons & 1);
            if (event.type === 'mouseup' && event.button === 0) releasePending = true;
            if (leftHeld) {
                // A real press takes ownership. Cleanup must not send an up over held hardware LMB.
                syntheticDown = false;
                resetTrigger();
            }
        }
        function suspendInput() {
            resetInput();
            hideRing();
        }
        function onFocusChange() {
            if (!gameFocused()) suspendInput();
        }
        function onFriendsChange() {
            releaseShot();
            resetSelection();
        }
        function putVector(address, x, y, z) {
            module.HEAPF32[address >>> 2] = x;
            module.HEAPF32[(address + 4) >>> 2] = y;
            module.HEAPF32[(address + 8) >>> 2] = z;
        }
        function cast(scratch, x, y, z, distance, mask) {
            putVector(scratch + 16, x, y, z);
            if (!native.raycast(scratch, scratch + 16, scratch + 32, distance, mask, 0, 0)) return 0;
            const hit = root(scratch, 15, native.hitCollider(scratch + 32, 0));
            return alive(hit) ? hit : 0;
        }
        function scopeMultiplier(weapon) {
            // The base Weapon has Aim/StopAim slots too, but no working sights.
            const klass = pointer(weapon, 0);
            const aim = pointer(klass, 256), stop = pointer(klass, 264);
            if (aim === 21063 && stop === 21064 && className(weapon) === 'Sniper') return fields.sniperMultiplier;
            if (aim === 17803 && stop === 17804 && className(weapon) === 'AimableWeapon') return fields.rifleMultiplier;
            return 0;
        }
        function spreadMisses(scratch, hit, x, y, z, range, mask, amplitude) {
            // Test the same world-axis cube as Shooter.Shoot against the actual
            // hitbox. Distance, off-center aim and partial cover all matter.
            for (let i = 0; i < 8; i++) {
                if (cast(scratch, x + (i & 1 ? amplitude : -amplitude),
                    y + (i & 2 ? amplitude : -amplitude),
                    z + (i & 4 ? amplitude : -amplitude), range, mask) !== hit) return true;
            }
            return false;
        }
        function stabilizing(scratch, now, controller, weapon, hit, x, y, z, range, mask) {
            const klass = pointer(NETWORK_CLASS, 0);
            const statics = klass && !(klass & 3) && klass + 96 <= module.HEAPU8.length ? pointer(klass, 92) : 0;
            const network = statics && pointer(statics, fields.networkInstance);
            const mode = alive(network) && pointer(network, fields.gameMode);
            const instability = module.HEAPF32[(controller + fields.instability) >>> 2];
            if (wasm.slNoSpread?.value || !alive(mode) || !(instability >= 0) || !Number.isFinite(instability)) {
                scopeDeadline = brakeDeadline = 0;
                return false;
            }
            const scoped = !!module.HEAPU8[weapon + fields.scoped];
            const amplitude = spreadAmplitude(instability, scoped, pointer(mode, fields.modeId));
            const sight = settings.autoScope ? scopeMultiplier(weapon) : 0;
            // A shot may drop the scope. Re-evaluate the new hip-fire spread before re-aiming.
            if (!scoped && scopeDeadline === Infinity) scopeDeadline = 0;
            const canScope = sight && !scoped && !scopeDeadline;
            const ground = settings.autoStop && module.HEAPU8[controller + fields.grounded]
                && !module.HEAPU8[controller + fields.jumpPending] && !module.HEAPU8[controller + fields.umbrella]
                && !alive(pointer(controller, fields.ladder));
            let moving = false;
            if (!ground) brakeDeadline = 0;
            else if (!brakeDeadline || now < brakeDeadline) {
                const velocity = (controller + fields.velocity) >>> 2;
                const vx = module.HEAPF32[velocity], vz = module.HEAPF32[velocity + 2];
                moving = vx * vx + vz * vz > 0.01;
            }
            const wide = (canScope || moving) && amplitude > 0 && spreadMisses(scratch, hit, x, y, z, range, mask, amplitude);
            let waiting = false;
            if (wide && canScope) {
                const duration = module.HEAPF32[(weapon + fields.aimDuration) >>> 2];
                if (Number.isFinite(duration) && duration >= 0) scopeDeadline = now + Math.min(1000, duration * 1000 + 250);
            }
            // isAiming changes immediately; the tighter multiplier is applied by
            // the animation callback. Keep ADS through the burst, not just until
            // its own spread reduction makes the corner tests pass.
            if (scopeDeadline > 0) {
                if (!scoped && now >= scopeDeadline) scopeDeadline = -1;
                else {
                    wasm.slAimWeapon.value = weapon;
                    if (scoped && (now >= scopeDeadline || module.HEAPF32[(weapon + fields.multiplier) >>> 2]
                        === module.HEAPF32[(weapon + sight) >>> 2])) scopeDeadline = Infinity;
                    waiting = scopeDeadline !== Infinity;
                }
            }
            if (wide && moving && !brakeDeadline) {
                // Never hold movement indefinitely for recoil or an unreachable spread.
                brakeDeadline = Math.max(now + 300, triggerSince + settings.triggerDelay, waiting ? scopeDeadline : 0);
            }
            if (now < brakeDeadline) {
                wasm.slStopController.value = controller;
                if (wide && moving) waiting = true;
            }
            return waiting;
        }
        function candidate(shooter, collider, scratch, range, mask, minimum) {
            root(scratch, 12, collider);
            if (!alive(collider) || !native.colliderEnabled(collider, 0)) return;
            const name = className(collider);
            const center = name === 'UnityEngine.BoxCollider' ? native.boxCenter
                : name === 'UnityEngine.SphereCollider' ? native.sphereCenter
                : name === 'UnityEngine.CapsuleCollider' ? native.capsuleCenter : null;
            if (!center) return; // Only supported real collider centers; never substitute rendered bounds.
            const transform = root(scratch, 13, native.transform(collider, 0));
            if (!alive(transform)) return;
            center(scratch + 80, collider, 0);
            native.transformPoint(scratch + 96, transform, scratch + 80, 0);
            const x = module.HEAPF32[(scratch + 96) >>> 2];
            const y = module.HEAPF32[(scratch + 100) >>> 2];
            const z = module.HEAPF32[(scratch + 104) >>> 2];
            const dx = x - view[0], dy = y - view[1], dz = z - view[2];
            const distance = Math.hypot(dx, dy, dz);
            if (!(distance > 0 && distance <= range)) return;
            const score = Math.max(-1, (dx * view[3] + dy * view[4] + dz * view[5]) / distance);
            if (!(score >= minimum && score > selected.score)) return;
            const nx = dx / distance, ny = dy / distance, nz = dz / distance;
            if (cast(scratch, nx, ny, nz, Math.min(range, distance + 0.01), mask) !== collider) return;
            selected.shooter = shooter; selected.collider = collider;
            selected.dx = nx; selected.dy = ny; selected.dz = nz; selected.score = score;
        }
        function selectTarget(local, localTeam, scratch, range, mask) {
            const minimum = settings.fov === 90 ? 0 : Math.cos(settings.fov * Math.PI / 180);
            selected.shooter = 0; selected.collider = 0; selected.score = -Infinity;
            // Retain a visible in-cone target while aim is active.
            if (lockedShooter) {
                for (const handle of players) {
                    const shooter = root(scratch, 11, native.gcHandleTarget(handle, 0));
                    if (shooter !== lockedShooter || !enemy(shooter, local, localTeam, scratch)) continue;
                    if (lockedCollider === pointer(shooter, fields.head) || lockedCollider === pointer(shooter, fields.body)) {
                        candidate(shooter, lockedCollider, scratch, range, mask, minimum);
                    }
                    break;
                }
            }
            if (!selected.shooter) {
                for (const handle of players) {
                    const shooter = root(scratch, 11, native.gcHandleTarget(handle, 0));
                    if (!enemy(shooter, local, localTeam, scratch)) continue;
                    if (settings.hitbox !== 'body') candidate(shooter, pointer(shooter, fields.head), scratch, range, mask, minimum);
                    if (settings.hitbox !== 'head') candidate(shooter, pointer(shooter, fields.body), scratch, range, mask, minimum);
                }
            }
            lockedShooter = selected.shooter;
            lockedCollider = selected.collider;
        }
        function hitEnemy(hit, local, localTeam, scratch) {
            if (!hit) return 0;
            for (const handle of players) {
                const shooter = root(scratch, 11, native.gcHandleTarget(handle, 0));
                if (!alive(shooter)) continue;
                const matchesHead = settings.hitbox !== 'body' && hit === pointer(shooter, fields.head);
                const matchesBody = settings.hitbox !== 'head' && hit === pointer(shooter, fields.body);
                if ((matchesHead || matchesBody) && enemy(shooter, local, localTeam, scratch)) return shooter;
            }
            return 0;
        }
        function aimSilent(local) {
            wasm.slShotX.value = selected.dx;
            wasm.slShotY.value = selected.dy;
            wasm.slShotZ.value = selected.dz;
            shotOwner.value = local;
            aiming = true;
        }
        const wrapAngle = degrees => ((degrees + 180) % 360 + 360) % 360 - 180;
        function prepare(scratch, now, released) {
            if (shotOwner) shotOwner.value = 0;
            aiming = false;
            if (!(native.timeScale(0) > 0)) { resetSelection(); return; }
            scan(scratch, now);
            if (!localHandle) { resetSelection(); return; }
            const local = root(scratch, 9, native.gcHandleTarget(localHandle, 0));
            if (!alive(local)) { nextScan = 0; resetSelection(); return; }
            if (!living(local, scratch)) { resetSelection(); return; }
            const photon = root(scratch, 8, native.photonView(local, 0));
            if (!alive(photon) || !native.isMine(photon, 0)) { nextScan = 0; resetSelection(); return; }
            const controller = root(scratch, 10, pointer(local, fields.controller));
            const input = root(scratch, 16, pointer(local, fields.input));
            if (!alive(controller) || !native.enabled(controller, 0) || !alive(input)
                || module.HEAPU8[controller + fields.bypassLook] || alive(pointer(local, fields.vehicle))
                || module.HEAPU8[input + fields.paused] || module.HEAPU8[input + fields.dancing]
                || module.HEAPU8[input + fields.mobile]) { resetSelection(); return; }
            const statics = pointer(pointer(input, 0), 92);
            if (!statics || module.HEAPU8[statics + fields.chat] || module.HEAPU8[statics + fields.inventory]
                || module.HEAPU8[statics + fields.movementDisabled] || module.HEAPU8[statics + fields.shootingDisabled]) { resetSelection(); return; }
            const camera = root(scratch, 17, pointer(local, fields.camera));
            if (!alive(camera) || !module.HEAPU8[local + fields.range + 12]) { resetSelection(); return; }
            const range = native.weaponRange(local + fields.range, 0);
            if (!(range > 0) || !Number.isFinite(range)) { resetSelection(); return; }
            const transform = root(scratch, 18, native.transform(camera, 0));
            if (!alive(transform)) { resetSelection(); return; }
            // Use the same origin/forward and layer mask as Shooter.Shoot, including third person.
            native.position(scratch, transform, 0);
            native.forward(scratch + 16, transform, 0);
            for (let i = 0; i < 3; i++) { view[i] = module.HEAPF32[(scratch + i * 4) >>> 2]; view[i + 3] = module.HEAPF32[(scratch + 16 + i * 4) >>> 2]; }
            const length = Math.hypot(view[3], view[4], view[5]);
            if (!(length > 0) || !Number.isFinite(length + view[0] + view[1] + view[2])) { resetSelection(); return; }
            view[3] /= length; view[4] /= length; view[5] /= length;
            const mask = pointer(local, fields.mask) | 0;
            const localTeam = teamCode(local, scratch);
            const canTrigger = settings.trigger && !leftHeld;
            let predictedX = view[3], predictedY = view[4], predictedZ = view[5];
            if (settings.aim || (settings.silent && canTrigger)) {
                selectTarget(local, localTeam, scratch, range, mask);
                if (selected.shooter && settings.silent) {
                    if (settings.aim) aimSilent(local);
                } else if (selected.shooter) {
                    const dt = native.deltaTime(0);
                    const pitch = module.HEAPF32[(controller + fields.rotation) >>> 2];
                    const yaw = module.HEAPF32[(controller + fields.rotation + 4) >>> 2];
                    if (dt > 0 && Number.isFinite(dt + pitch + yaw)) {
                        const targetYaw = Math.atan2(selected.dx, selected.dz) * 180 / Math.PI;
                        const targetPitch = -Math.atan2(selected.dy, Math.hypot(selected.dx, selected.dz)) * 180 / Math.PI;
                        const cameraYaw = Math.atan2(view[3], view[5]) * 180 / Math.PI;
                        const cameraPitch = -Math.atan2(view[4], Math.hypot(view[3], view[5])) * 180 / Math.PI;
                        const alpha = settings.smooth === 0 ? 1 : -Math.expm1(-Math.min(dt, 0.1) * 1000 / settings.smooth);
                        const yawStep = wrapAngle(targetYaw - cameraYaw) * alpha;
                        const newPitch = Math.max(-90, Math.min(90, pitch + (targetPitch - cameraPitch) * alpha));
                        module.HEAPF32[(controller + fields.rotation) >>> 2] = newPitch;
                        module.HEAPF32[(controller + fields.rotation + 4) >>> 2] = yaw + yawStep;
                        const predictedYaw = (cameraYaw + yawStep) * Math.PI / 180;
                        const predictedPitch = (cameraPitch + newPitch - pitch) * Math.PI / 180;
                        predictedX = Math.sin(predictedYaw) * Math.cos(predictedPitch);
                        predictedY = -Math.sin(predictedPitch);
                        predictedZ = Math.cos(predictedYaw) * Math.cos(predictedPitch);
                        aiming = true;
                    }
                }
            } else { lockedShooter = 0; lockedCollider = 0; selected.shooter = 0; }
            if (!canTrigger) { resetTrigger(); return; }
            let hit, target;
            if (settings.silent) {
                // candidate() already raycast the shot direction to this collider.
                if (!selected.shooter) { resetTrigger(); return; }
                hit = selected.collider;
                target = selected.shooter;
            } else {
                hit = cast(scratch, view[3], view[4], view[5], range, mask);
                target = hitEnemy(hit, local, localTeam, scratch);
                if (!target || (aiming && target !== selected.shooter)
                    || (aiming && cast(scratch, predictedX, predictedY, predictedZ, range, mask) !== hit)) { resetTrigger(); return; }
            }
            const assist = settings.autoScope || settings.autoStop;
            const weapon = assist ? root(scratch, 19, pointer(local, fields.weapon)) : 0;
            if (assist && (!alive(weapon) || !native.enabled(weapon, 0) || !module.HEAPU8[weapon + fields.isLocal]
                || pointer(weapon, fields.weaponShooter) !== local || pointer(controller, fields.controllerShooter) !== local
                || module.HEAPU8[local + fields.reloading] || module.HEAPU8[weapon + fields.weaponReloading])) {
                resetTrigger(); return;
            }
            if (target !== triggerShooter || hit !== triggerCollider || weapon !== triggerWeapon) {
                resetTrigger();
                triggerShooter = target; triggerCollider = hit; triggerWeapon = weapon; triggerSince = now;
            }
            if (assist && pointer(weapon, fields.weaponType) <= 1 && stabilizing(scratch, now, controller, weapon, hit,
                settings.silent ? selected.dx : predictedX, settings.silent ? selected.dy : predictedY,
                settings.silent ? selected.dz : predictedZ, range, mask)) return;
            // One complete Unity iteration must see LMB released between synthetic presses.
            if (released || now - triggerSince < settings.triggerDelay) return;
            // With Aim off, redirect only the trigger pulse, never a manual shot.
            if (settings.silent && !settings.aim) aimSilent(local);
            syntheticDown = true;
            mouseButton(true);
            triggerSince = now;
            brakeDeadline = 0;
        }
        function preHook() {
            // Release only our preceding pulse, before the next real Unity input update.
            releaseShot();
            clearRequests();
            const result = typeof previousPre === 'function' ? Reflect.apply(previousPre, this, arguments) : undefined;
            if (stopped || result === false) { resetSelection(); return result; }
            if ((!settings.aim && !settings.trigger) || !gameFocused()) {
                resetSelection();
                releasePlayers();
                return result;
            }
            try { withScratch(prepare, performance.now(), releasePending); }
            catch (error) { stop(); console.error(`${PREFIX} Disabled after a native/read error.`, error); }
            return result;
        }
        function postHook() {
            if (shotOwner) shotOwner.value = 0;
            clearRequests();
            // Only a completed Unity iteration can acknowledge the released button state.
            // Keep this pending across skipped frames and configuration changes.
            if (!syntheticDown && !leftHeld) releasePending = false;
            const result = typeof previousPost === 'function' ? Reflect.apply(previousPost, this, arguments) : undefined;
            if (stopped || !settings.showFov || !gameFocused()) { hideRing(); return result; }
            try { withScratch(drawRing); }
            catch (error) { stop(); console.error(`${PREFIX} Disabled after an overlay/native error.`, error); }
            return result;
        }
        function getSettings() { return Object.freeze({ ...settings }); }
        function updateSettings(patch) {
            if (stopped) throw new Error(`${PREFIX} This instance has been stopped.`);
            if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new TypeError('Settings must be an object.');
            for (const key of Object.keys(patch)) if (!Object.hasOwn(settings, key)) throw new TypeError(`Unknown setting: ${key}`);
            const next = { ...settings, ...patch };
            for (const key of ['aim', 'silent', 'trigger', 'autoScope', 'autoStop', 'showFov']) {
                if (typeof next[key] !== 'boolean') throw new TypeError(`${key} must be boolean.`);
            }
            if ((next.silent && !shotOwner) || (next.autoScope && !wasm.slAimWeapon) || (next.autoStop && !wasm.slStopController)) {
                throw new Error('Silent and Trigger assists require the matching Unity build. Reload with Starline enabled before startup.');
            }
            if (!['head', 'body', 'nearest'].includes(next.hitbox)) throw new RangeError('hitbox must be head, body or nearest.');
            for (const [key, min, max] of [['fov', AIM_FOV.min, AIM_FOV.max], ['smooth', 0, 500], ['triggerDelay', 0, 500]]) {
                if (!Number.isFinite(next[key]) || next[key] < min || next[key] > max) throw new RangeError(`${key} must be between ${min} and ${max}.`);
            }
            releaseShot();
            resetSelection();
            Object.assign(settings, next);
            if (!settings.showFov) hideRing();
            if (!settings.aim && !settings.trigger) releasePlayers();
            return getSettings();
        }
        function configure(patch) {
            const result = updateSettings(patch);
            core.changed('legit');
            return result;
        }
        function stop() {
            if (stopped) return;
            stopped = true;
            settings.aim = false; settings.trigger = false;
            try { resetInput(); }
            finally {
                if (module.preMainLoop === preHook) module.preMainLoop = previousPre;
                if (module.postMainLoop === postHook) module.postMainLoop = previousPost;
                window.removeEventListener('mousedown', onMouse, true);
                window.removeEventListener('mouseup', onMouse, true);
                window.removeEventListener('mousemove', onMouse, true);
                window.removeEventListener('blur', suspendInput);
                unsubscribe();
                document.removeEventListener('pointerlockchange', onFocusChange);
                document.removeEventListener('visibilitychange', onFocusChange);
                document.removeEventListener('fullscreenchange', raiseOverlay);
                hideRing();
                layer?.remove();
                layer = null; context = null;
                core.remove('legit', api);
            }
        }
        const unsubscribe = core.subscribe(id => {
            if (id === 'menu' && core.menuOpen) suspendInput();
            else if (id === 'friends') onFriendsChange();
        });
        module.preMainLoop = preHook;
        module.postMainLoop = postHook;
        window.addEventListener('mousedown', onMouse, true);
        window.addEventListener('mouseup', onMouse, true);
        window.addEventListener('mousemove', onMouse, true);
        window.addEventListener('blur', suspendInput);
        document.addEventListener('pointerlockchange', onFocusChange);
        document.addEventListener('visibilitychange', onFocusChange);
        core.onQuit(module, stop);
        const api = Object.freeze({ configure, stop,
            get settings() { return getSettings(); }, get stopped() { return stopped; },
            get aiming() { return aiming; }, get triggerPressed() { return syntheticDown; } });
        core.publish('legit', api);
        console.info(`${PREFIX} Ready, aim/trigger OFF, FOV ring ON. Native spawn-protection, visibility, team and weapon-range checks remain in effect.`);
    }
    core.define('legit', attach);
}

// Source: starline/modules/nickname.js
function registerNickname(core) {
    'use strict';

    const BUILD = 'ce6ab76ecd2b060b44d20e72d4318b9e.wasm.br';
    const PREFIX = '[Unity session nickname]';
    // At most 64 UTF-16 units: below the TAB formatter's 65-unit limit, without
    // splitting supplementary characters. This is a display limit, not an account rule.
    const MAX_CHARACTERS = 32;
    const layout = [
        [4730752, 174479], [4730756, 471], [4730760, 7118480],
        [4728000, 174731], [4728004, 572], [4728008, 7116192],
        [5074288, 176094], [5074292, 12618], [5074296, 7356544],
        // Photon.Realtime.Player: RoomReference, ActorNumber, IsLocal, NickName.
        [4079536, 8], [4079540, 12], [4079544, 16], [4079552, 20],
        [7088744, 21326], // UIManager.GetNiceGuestName.
        [7117584, 27400], // Player.set_NickName, token 0x0600015d.
        [7358948, 74947], // String.Ctor(char*, int, int), token 0x0600025a.
    ];
    const slots = {
        guestName: [21326, 1],
        inRoom: [27690, 1], localPlayer: [27668, 1], currentRoom: [27667, 1],
        playerRoom: [27394, 2], actorNumber: [27396, 2],
        getName: [27399, 2], setName: [27400, 3], stringFromChars: [74947, 4],
        gcHandleAlloc: [2105, 2], gcHandleTarget: [8634, 2], gcHandleFree: [81418, 2],
    };
    const utf16 = new TextDecoder('utf-16le', { ignoreBOM: true });
    const attached = new WeakSet();

    function validate(name) {
        if (typeof name !== 'string') throw new TypeError('Enter a display name.');
        if (!name || name !== name.trim() || !/[\p{L}\p{N}\p{P}\p{S}]/u.test(name)) {
            throw new Error('Use a visible name without leading or trailing spaces.');
        }
        // C includes control/format/bidi characters, unpaired surrogates, private
        // use and unassigned code points. TMP rich-text delimiters are never allowed.
        // if (/[\p{C}\p{Zl}\p{Zp}<>]/u.test(name)) {
        //     throw new Error('Control, hidden, bidi and rich-text characters are not allowed.');
        // }
        let count = 0;
        // for (const character of name) {
        //     if (++count > MAX_CHARACTERS) throw new Error('Use at most 32 characters.');
        // }
    }

    function attach(module) {
        if (typeof module?.codeUrl !== 'string'
            || new URL(module.codeUrl, document.baseURI).pathname.split('/').pop() !== BUILD
            || attached.has(module)) return;
        const wasm = module.asm;
        const table = wasm?.__indirect_function_table;
        if (!(table instanceof WebAssembly.Table)) throw new Error(`${PREFIX} WASM table unavailable.`);
        for (const [address, expected] of layout) {
            if (module.HEAPU32[address >>> 2] !== expected) {
                throw new Error(`${PREFIX} Unsupported build layout; no nickname calls were made.`);
            }
        }
        const native = {};
        for (const [name, [slot, argc]] of Object.entries(slots)) {
            const fn = table.get(slot);
            if (typeof fn !== 'function' || fn.length !== argc) {
                throw new Error(`${PREFIX} Unexpected WASM signature: ${name}.`);
            }
            native[name] = fn;
        }
        for (const name of ['stackSave', 'stackAlloc', 'stackRestore']) {
            if (typeof wasm[name] !== 'function') throw new Error(`${PREFIX} Native stack unavailable.`);
        }
        attached.add(module);
        core.get('nickname')?.stop();
        const previousPost = module.postMainLoop;
        let owned = null;
        let stopped = false;
        let message = '';
        let current = '';

        function report(text) {
            // message = text;
            core.changed('nickname');
        }

        function withScratch(action) {
            const saved = wasm.stackSave();
            const scratch = wasm.stackAlloc(160);
            module.HEAPU32.fill(0, scratch >>> 2, (scratch + 160) >>> 2);
            try { return action(scratch); }
            finally {
                module.HEAPU32.fill(0, scratch >>> 2, (scratch + 160) >>> 2);
                wasm.stackRestore(saved);
            }
        }

        function root(scratch, offset, object) {
            module.HEAPU32[(scratch + offset) >>> 2] = object;
            return object;
        }

        function readName(string) {
            if (!string) return '';
            const length = module.HEAPU32[(string + 8) >>> 2];
            return utf16.decode(module.HEAPU8.subarray(string + 12, string + 12 + length * 2));
        }

        function releaseOwned() {
            const previous = owned;
            owned = null;
            if (!previous) return;
            for (const key of ['applied', 'original', 'room', 'player']) {
                if (previous[key]) native.gcHandleFree(previous[key], 0);
            }
        }

        function session(scratch) {
            if (!native.inRoom(0)) return 0;
            const player = root(scratch, 0, native.localPlayer(0));
            const room = root(scratch, 4, native.currentRoom(0));
            // Never expose the arbitrary-player setter to callers. Only the exact
            // current local player, with its current room, may reach it.
            if (!player || !room || !module.HEAPU8[player + 16]
                || native.playerRoom(player, 0) !== room) return 0;
            root(scratch, 8, native.getName(player, 0));
            return player;
        }

        function stillOwned(scratch, player) {
            return !!owned && !!player
                && native.gcHandleTarget(owned.player, 0) === player
                && native.gcHandleTarget(owned.room, 0) === module.HEAPU32[(scratch + 4) >>> 2]
                && native.actorNumber(player, 0) === owned.actor
                && native.gcHandleTarget(owned.applied, 0) === module.HEAPU32[(scratch + 8) >>> 2];
        }

        function observe(scratch) {
            const player = session(scratch);
            if (owned && !stillOwned(scratch, player)) {
                releaseOwned();
                report('Name or session changed; previous restore was discarded.');
            }
            return player;
        }

        function apply(player, string) {
            let handle = native.gcHandleAlloc(string, 0);
            try {
                native.setName(player, string, 0);
            } finally {
                try {
                    // Even a throwing setter may have changed the field. Preserve
                    // the previous owned value on refusal, or adopt the exact new
                    // value on success; never strand a prior explicit Apply.
                    const result = native.getName(player, 0);
                    if (result === string) {
                        if (owned.applied) native.gcHandleFree(owned.applied, 0);
                        owned.applied = handle;
                        handle = 0;
                    } else if (!owned.applied || result !== native.gcHandleTarget(owned.applied, 0)) {
                        releaseOwned();
                    }
                } finally {
                    if (handle) native.gcHandleFree(handle, 0);
                }
            }
        }

        function setName(name) {
            if (stopped) throw new Error('Nickname module has stopped.');
            // Invalid input never reaches any native function, including getters.
            try { validate(name); }
            catch (error) { report(error.message); throw error; }
            try {
                return withScratch(scratch => {
                    const player = observe(scratch);
                    if (!player) { report('Join a room before applying a nickname.'); return false; }
                    const before = module.HEAPU32[(scratch + 8) >>> 2];
                    current = readName(before);
                    if (name === current) { report('This is already your room nickname.'); return true; }
                    if (!owned) {
                        owned = { player: 0, room: 0, original: 0, applied: 0,
                            actor: native.actorNumber(player, 0), name: current };
                        owned.player = native.gcHandleAlloc(player, 0);
                        owned.room = native.gcHandleAlloc(module.HEAPU32[(scratch + 4) >>> 2], 0);
                        if (before) owned.original = native.gcHandleAlloc(before, 0);
                    }
                    for (let i = 0; i < name.length; i++) {
                        module.HEAPU16[(scratch + 32 + i * 2) >>> 1] = name.charCodeAt(i);
                    }
                    // Copies unmanaged UTF-16 through the real String constructor;
                    // never edits an immutable managed string or an account/profile.
                    const string = root(scratch, 12, native.stringFromChars(scratch + 32, 0, name.length, 0));
                    // Player.set_NickName writes the same field read by TAB's
                    // LeaderboardManager.UpdateLeaderboard and sends Photon property 255.
                    // Its void ABI discards the send result: never claim server acceptance.
                    apply(player, string);
                    const afterPlayer = session(scratch);
                    const retained = stillOwned(scratch, afterPlayer);
                    if (!retained || module.HEAPU32[(scratch + 8) >>> 2] !== string) {
                        current = afterPlayer ? readName(module.HEAPU32[(scratch + 8) >>> 2]) : '';
                        if (!retained) releaseOwned();
                        report('Nickname was not retained by the current session.');
                        return false;
                    }
                    current = readName(module.HEAPU32[(scratch + 8) >>> 2]);
                    report('Applied locally; room acceptance is unconfirmed.');
                    return true;
                });
            } catch (error) {
                // A throwing native call can have side effects. Retain ownership
                // only if its exact applied string survived, so Restore remains safe.
                report('Native nickname update failed; no automatic retry.');
                throw error;
            }
        }

        function restore() {
            if (stopped) return false;
            try {
                return withScratch(scratch => {
                    const hadOwned = !!owned;
                    const player = observe(scratch);
                    if (!owned) {
                        if (!hadOwned) report('No owned nickname to restore.');
                        return false;
                    }
                    const original = root(scratch, 12, owned.original
                        ? native.gcHandleTarget(owned.original, 0) : 0);
                    native.setName(player, original, 0);
                    const afterPlayer = session(scratch);
                    const restored = afterPlayer === player
                        && native.gcHandleTarget(owned.room, 0) === module.HEAPU32[(scratch + 4) >>> 2]
                        && native.actorNumber(player, 0) === owned.actor
                        && module.HEAPU32[(scratch + 8) >>> 2] === original;
                    current = afterPlayer ? readName(module.HEAPU32[(scratch + 8) >>> 2]) : '';
                    // On a native refusal keep a still-owned value available for a
                    // subsequent explicit Restore, never a background retry.
                    if (restored || !stillOwned(scratch, afterPlayer)) releaseOwned();
                    report(restored ? 'Restored locally; room acceptance is unconfirmed.'
                        : 'Restore was not retained by the current session.');
                    return restored;
                });
            } catch (error) {
                report('Native nickname restore failed; no automatic retry.');
                throw error;
            }
        }

        function postHook() {
            const result = typeof previousPost === 'function' ? Reflect.apply(previousPost, this, arguments) : undefined;
            if (!stopped && owned) {
                // Read-only ownership tracking, including leaving/rejoining a room.
                // No frame ever applies or restores a nickname.
                try { withScratch(observe); }
                catch (error) {
                    releaseOwned();
                    report('Session read failed; automatic restore was discarded.');
                    console.error(`${PREFIX} Session read failed.`, error);
                }
            }
            return result;
        }

        function stop() {
            if (stopped) return;
            try { if (owned) restore(); }
            finally {
                stopped = true;
                releaseOwned();
                if (module.postMainLoop === postHook) module.postMainLoop = previousPost;
                core.remove('nickname', api);
            }
        }

        function randomName() {
            if (stopped) throw new Error('Nickname module stopped.');
            return readName(native.guestName(0));
        }

        const api = Object.freeze({ setName, randomName, restore, stop,
            get current() {
                if (!stopped) {
                    try {
                        withScratch(scratch => {
                            const player = observe(scratch);
                            current = player ? readName(module.HEAPU32[(scratch + 8) >>> 2]) : '';
                        });
                    } catch { current = ''; message = 'Unable to read the current room nickname.'; }
                }
                return current;
            },
            get original() { return owned?.name ?? null; },
            get message() { return message; },
            get stopped() { return stopped; },
        });
        module.postMainLoop = postHook;
        core.onQuit(module, stop);
        core.publish('nickname', api);
    }

    core.define('nickname', attach);
}

// Source: starline/modules/spread.js
function registerSpread(core) {
    'use strict';
    const BUILD = 'ce6ab76ecd2b060b44d20e72d4318b9e.wasm.br';
    const PREFIX = '[Spread]';
    const SHOOTER_CLASS = 6911468;
    const NETWORK_CLASS = 6908808;
    const fields = {
        animator: 68, health: 108, controller: 116, camera: 184, weaponCamera: 188, input: 200, weapon: 224,
        animatorShooter: 20, fps: 28, tps: 32, falling: 36,
        inputShooter: 60, inputController: 68,
        localDied: 128, globalDied: 168, healthCurrent: 108,
        instability: 232, controllerShooter: 76, mode: 28,
        weaponType: 84, isLocal: 108, weaponShooter: 112, aiming: 204,
        paused: 80, dancing: 88, chat: 8, shootingDisabled: 10, inventory: 11,
    };
    const layout = [
        [4815368, 175600], [4815372, 5013], [4815376, 7169520],
        [3973248, 0], [3973304, fields.animator], [3973356, fields.health], [3973364, fields.controller],
        [3962688, fields.animatorShooter], [3962696, fields.fps], [3962700, fields.tps], [3962704, fields.falling],
        [3970520, fields.inputShooter], [3970528, fields.inputController], [3970576, fields.shootingDisabled],
        [3973408, fields.camera], [3973412, fields.weaponCamera], [3973424, fields.input], [3973448, fields.weapon],
        [3966272, fields.healthCurrent], [3966276, fields.localDied], [3966308, fields.globalDied],
        [3959568, fields.instability], [3959420, fields.controllerShooter], [3959336, fields.mode],
        [3976456, fields.weaponType], [3976480, fields.isLocal], [3976484, fields.weaponShooter], [3976576, fields.aiming],
        [3970540, fields.paused], [3970548, fields.dancing], [3970568, fields.chat], [3970592, fields.inventory],
        [3969756, 20], [3969780, 56], [3965632, 28],
        [4064688, 8], [4064692, 12], [4064696, 16],
    ];
    const slots = {
        gameObject: [2955, 2], activeInHierarchy: [4949, 2], enabled: [3168, 2],
        photonView: [27904, 2], isMine: [27861, 2],
        getFov: [4854, 2], aspect: [38498, 2], cameraRect: [38513, 3],
        orthographic: [3042, 2], targetTexture: [38518, 2],
        transform: [2965, 2], forward: [4610, 3], right: [41060, 3], up: [4859, 3],
    };
    const attached = new WeakSet();

    function attach(module) {
        if (!module || typeof module.codeUrl !== 'string'
            || !new URL(module.codeUrl, document.baseURI).pathname.endsWith('/' + BUILD) || attached.has(module)) return;
        const wasm = module.asm;
        const table = wasm?.__indirect_function_table;
        if (!(table instanceof WebAssembly.Table)) throw new Error(`${PREFIX} WASM function table unavailable.`);
        for (const [address, expected] of layout) {
            if (module.HEAPU32[address >>> 2] !== expected) throw new Error(`${PREFIX} Unsupported layout at 0x${address.toString(16)}.`);
        }
        const native = {};
        for (const [name, [index, argc]] of Object.entries(slots)) {
            const fn = table.get(index);
            if (typeof fn !== 'function' || fn.length !== argc) throw new Error(`${PREFIX} Unexpected WASM signature: ${name}.`);
            native[name] = fn;
        }
        for (const [name, argc] of [['stackSave', 0], ['stackAlloc', 1], ['stackRestore', 1]]) {
            if (typeof wasm[name] !== 'function' || wasm[name].length !== argc) throw new Error(`${PREFIX} Unexpected stack ABI: ${name}.`);
        }
        if (!(module.canvas instanceof HTMLCanvasElement)) throw new Error(`${PREFIX} Game canvas unavailable.`);
        core.get('spread')?.stop();
        attached.add(module);
        let enabled = false, stopped = false, status = 'Disabled';
        let layer = null, context = null, usePopover = false;
        let layerLeft = NaN, layerTop = NaN, layerWidth = 0, layerHeight = 0;
        const previousPost = module.postMainLoop;
        const pointer = (object, offset) => module.HEAPU32[(object + offset) >>> 2];
        const validPointer = (object, size) => object > 0 && !(object & 3) && object + size <= module.HEAPU8.length;
        const alive = object => validPointer(object, 12) && !!pointer(object, 8);
        const root = (scratch, slot, object) => {
            module.HEAPU32[(scratch + 16 + slot * 4) >>> 2] = object;
            return object;
        };
        function named(object, name) {
            const klass = pointer(object, 0);
            if (!validPointer(klass, 96)) return false;
            const address = pointer(klass, 8), namespace = pointer(klass, 12);
            if (!(address > 0 && address + name.length + 1 <= module.HEAPU8.length)
                || !namespace || module.HEAPU8[namespace] !== 0) return false;
            for (let i = 0; i < name.length; i++) if (module.HEAPU8[address + i] !== name.charCodeAt(i)) return false;
            return module.HEAPU8[address + name.length] === 0;
        }
        function statics(address) {
            const klass = pointer(address, 0);
            // An unresolved IL2CPP metadata usage is an encoded token, not a class.
            return validPointer(klass, 96) ? pointer(klass, 92) : 0;
        }
        function inHierarchy(component, scratch) {
            if (!alive(component)) return false;
            const object = root(scratch, 10, native.gameObject(component, 0));
            return alive(object) && !!native.activeInHierarchy(object, 0);
        }
        function active(component, scratch) {
            return alive(component) && !!native.enabled(component, 0) && inHierarchy(component, scratch);
        }
        function renderedCamera(shooter, shotCamera, scratch) {
            const animator = root(scratch, 12, pointer(shooter, fields.animator));
            if (!alive(animator) || pointer(animator, fields.animatorShooter) !== shooter
                || pointer(animator, fields.fps) !== shotCamera) {
                hide('World camera unavailable'); return 0;
            }
            let camera = 0;
            const weaponCamera = pointer(shooter, fields.weaponCamera);
            // Both world and weapon cameras carry MainCamera in the player prefab.
            // Follow the local animator's falling/TPS/FPS priority, never that tag
            // lookup or the weapon-only projection (whose FOV can differ).
            for (let offset = fields.falling; offset >= fields.fps; offset -= 4) {
                const candidate = root(scratch, 13, pointer(animator, offset));
                if (candidate === weaponCamera || !active(candidate, scratch)) continue;
                camera = root(scratch, 7, candidate);
                break;
            }
            if (!camera || native.orthographic(camera, 0) || native.targetTexture(camera, 0)) {
                hide('World camera unavailable'); return 0;
            }
            return camera;
        }
        function viewEnabled() {
            return enabled && !stopped && !core.menuOpen && !document.hidden && document.hasFocus() && module.canvas.isConnected;
        }
        function hide(reason = '') {
            status = stopped ? 'Stopped' : !enabled ? 'Disabled'
                : typeof reason === 'string' && reason ? reason
                : core.menuOpen ? 'Menu open' : document.hidden ? 'Page hidden'
                : !document.hasFocus() ? 'Window unfocused' : !module.canvas.isConnected ? 'Canvas detached' : 'View hidden';
            if (!layer) return;
            layer.style.visibility = 'hidden';
            if (usePopover && layer.matches(':popover-open')) layer.hidePopover();
        }
        function raise() {
            if (!layer || !viewEnabled()) { hide(); return false; }
            if (usePopover) {
                try {
                    if (!layer.matches(':popover-open')) layer.showPopover();
                    return true;
                } catch {
                    usePopover = false;
                    layer.removeAttribute('popover');
                }
            }
            const fullscreen = document.fullscreenElement;
            // Canvas children cannot paint; without top-layer support fail closed.
            if (fullscreen === module.canvas) { hide('Fullscreen overlay unavailable'); return false; }
            const parent = fullscreen || document.body || document.documentElement;
            if (layer.parentNode !== parent) parent.appendChild(layer);
            return true;
        }
        function createOverlay() {
            layer = document.createElement('canvas');
            layer.dataset.unitySpread = 'envelope';
            layer.setAttribute('aria-hidden', 'true');
            layer.style.cssText = 'position:fixed;inset:auto;left:0;top:0;margin:0;padding:0;border:0;'
                + 'box-sizing:content-box;max-width:none;max-height:none;background:transparent;'
                + 'pointer-events:none;z-index:2147483646;visibility:hidden;';
            usePopover = typeof layer.showPopover === 'function' && typeof layer.hidePopover === 'function';
            if (usePopover) layer.popover = 'manual';
            context = layer.getContext('2d');
            if (!context) throw new Error(`${PREFIX} Canvas 2D is unavailable.`);
            (document.body || document.documentElement).appendChild(layer);
        }
        function draw(scratch) {
            if (wasm.slNoSpread?.value) { hide('Zero spread'); return; }
            // Shooter.Start (74310) assigns current only for PhotonView.IsMine.
            // Its static root owns the local graph; scratch roots retain this frame's
            // objects during native getters. No player enumeration or persistent handles.
            const shooterStatics = statics(SHOOTER_CLASS);
            const shooter = root(scratch, 0, shooterStatics ? pointer(shooterStatics, 0) : 0);
            if (!alive(shooter) || !named(shooter, 'Shooter') || !active(shooter, scratch)) { hide('Local player unavailable'); return; }
            const photon = root(scratch, 1, native.photonView(shooter, 0));
            if (!alive(photon) || !native.isMine(photon, 0)) { hide('Not locally owned'); return; }
            const health = root(scratch, 2, pointer(shooter, fields.health));
            if (!alive(health)) { hide('Health unavailable'); return; }
            if (module.HEAPU8[health + fields.localDied] || module.HEAPU8[health + fields.globalDied]) { hide('Player dead'); return; }
            const hp = health + fields.healthCurrent;
            if (!module.HEAPU8[hp + 8]) { hide('Health not initialized'); return; }
            if ((module.HEAPU32[hp >>> 2] ^ module.HEAPU32[(hp + 4) >>> 2]) <= 0) { hide('Player dead'); return; }
            const controller = root(scratch, 3, pointer(shooter, fields.controller));
            const input = root(scratch, 4, pointer(shooter, fields.input));
            const weapon = root(scratch, 5, pointer(shooter, fields.weapon));
            if (!active(controller, scratch) || pointer(controller, fields.controllerShooter) !== shooter) {
                hide('Player controller unavailable'); return;
            }
            // The player prefab's PlayerInputHandler is disabled. Shooter.Update
            // (74311) calls Shooting/Aiming directly; Behaviour.enabled is NOT its
            // playability contract. Retain hierarchy, owner and native input guards.
            if (!inHierarchy(input, scratch) || pointer(input, fields.inputShooter) !== shooter
                || pointer(input, fields.inputController) !== controller) { hide('Player input unavailable'); return; }
            if (module.HEAPU8[input + fields.paused]) { hide('Game paused'); return; }
            if (module.HEAPU8[input + fields.dancing]) { hide('Player dancing'); return; }
            if (!active(weapon, scratch) || !module.HEAPU8[weapon + fields.isLocal]
                || pointer(weapon, fields.weaponShooter) !== shooter) { hide('Local weapon unavailable'); return; }
            if (pointer(weapon, fields.weaponType) > 1) { hide('Not a firearm'); return; }
            const inputStatics = statics(input);
            if (!inputStatics) { hide('Player input unavailable'); return; }
            if (module.HEAPU8[inputStatics + fields.chat]) { hide('Chat focused'); return; }
            if (module.HEAPU8[inputStatics + fields.shootingDisabled]) { hide('Shooting disabled'); return; }
            if (module.HEAPU8[inputStatics + fields.inventory]) { hide('Inventory open'); return; }
            // The original FPS camera remains the shot-direction source even when
            // TPS disables its GameObject. Only the rendered camera must be active.
            const shotCamera = root(scratch, 6, pointer(shooter, fields.camera));
            if (!alive(shotCamera)) { hide('Shot camera unavailable'); return; }
            const camera = renderedCamera(shooter, shotCamera, scratch);
            if (!camera) return;
            const networkStatics = statics(NETWORK_CLASS);
            const network = root(scratch, 8, networkStatics ? pointer(networkStatics, 56) : 0);
            const mode = root(scratch, 9, alive(network) ? pointer(network, 20) : 0);
            // GameMode is a ScriptableObject, not a Behaviour or Component.
            if (!alive(mode)) { hide('Game mode unavailable'); return; }
            // PlayerController.UpdateCrosshair (75548) writes the native result at
            // +232: max(0,(m-1)*20) + m*(speed*3 + staticAdd + airborne + recoil*5),
            // m = instabilityMultiplier * (crouching ? 0.7 : 1). It includes ADS
            // changes to the weapon multiplier. Never substitute the UI's +30 size.
            // Shooter.Shoot (74313) uses this value, halves it while aiming, and
            // sets it to zero in mode 10. Each world-axis offset is independently
            // Random.Range(-value,value)*0.0005; shotgun's extra pellets do likewise.
            const instability = module.HEAPF32[(controller + fields.instability) >>> 2];
            if (!(instability >= 0) || !Number.isFinite(instability)) { hide('Invalid native spread'); return; }
            const amplitude = spreadAmplitude(instability, module.HEAPU8[weapon + fields.aiming], pointer(mode, 28));
            if (!(amplitude > 0)) { hide('Zero spread'); return; } // No invented minimum-size disc.
            const transform = root(scratch, 11, native.transform(shotCamera, 0));
            const viewTransform = root(scratch, 14, native.transform(camera, 0));
            if (!alive(transform) || !alive(viewTransform)) { hide('Camera transform unavailable'); return; }
            native.forward(scratch, transform, 0);
            const fx = module.HEAPF32[scratch >>> 2], fy = module.HEAPF32[(scratch + 4) >>> 2], fz = module.HEAPF32[(scratch + 8) >>> 2];
            native.forward(scratch, viewTransform, 0);
            const zx = module.HEAPF32[scratch >>> 2], zy = module.HEAPF32[(scratch + 4) >>> 2], zz = module.HEAPF32[(scratch + 8) >>> 2];
            native.right(scratch, viewTransform, 0);
            const rx = module.HEAPF32[scratch >>> 2], ry = module.HEAPF32[(scratch + 4) >>> 2], rz = module.HEAPF32[(scratch + 8) >>> 2];
            native.up(scratch, viewTransform, 0);
            const ux = module.HEAPF32[scratch >>> 2], uy = module.HEAPF32[(scratch + 4) >>> 2], uz = module.HEAPF32[(scratch + 8) >>> 2];
            const depth = fx * zx + fy * zy + fz * zz;
            if (!(depth > 0) || !Number.isFinite(depth)) { hide('Shot direction outside view'); return; }
            const centerX = (fx * rx + fy * ry + fz * rz) / depth;
            const centerY = (fx * ux + fy * uy + fz * uz) / depth;
            // Project the original world-axis cube, not TPS's forward direction.
            // With positive depths its perspective image is convex, so the exact
            // circle centered on the unperturbed direction is bounded by a vertex.
            // This is an angular envelope, not a fabricated target-distance/parallax.
            let tangent = 0;
            for (let corner = 0; corner < 8; corner++) {
                // Match the native f32 vector addition at each support endpoint.
                const vx = Math.fround(fx + (corner & 1 ? amplitude : -amplitude));
                const vy = Math.fround(fy + (corner & 2 ? amplitude : -amplitude));
                const vz = Math.fround(fz + (corner & 4 ? amplitude : -amplitude));
                const depth = vx * zx + vy * zy + vz * zz;
                if (!(depth > 0)) { hide('Shot direction outside view'); return; }
                tangent = Math.max(tangent, Math.hypot(
                    (vx * rx + vy * ry + vz * rz) / depth - centerX,
                    (vx * ux + vy * uy + vz * uz) / depth - centerY));
            }
            paint(scratch, camera, tangent, centerX, centerY);
        }
        function paint(scratch, camera, tangent, centerX, centerY) {
            const rect = module.canvas.getBoundingClientRect();
            const style = getComputedStyle(module.canvas);
            if (!(rect.width > 0 && rect.height > 0) || !Number.isFinite(rect.left + rect.top + rect.width + rect.height)
                || style.visibility !== 'visible' || style.display === 'none') { hide('Game canvas hidden'); return; }
            const fov = native.getFov(camera, 0), aspect = native.aspect(camera, 0);
            native.cameraRect(scratch, camera, 0);
            const x = module.HEAPF32[scratch >>> 2], y = module.HEAPF32[(scratch + 4) >>> 2];
            const w = module.HEAPF32[(scratch + 8) >>> 2], h = module.HEAPF32[(scratch + 12) >>> 2];
            if (!(fov > 0 && fov < 180 && aspect > 0 && w > 0 && h > 0) || !Number.isFinite(fov + aspect + x + y + w + h)) { hide('Invalid camera projection'); return; }
            const left = parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
            const top = parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
            const horizontal = left + parseFloat(style.borderRightWidth) + parseFloat(style.paddingRight);
            const vertical = top + parseFloat(style.borderBottomWidth) + parseFloat(style.paddingBottom);
            const cssWidth = parseFloat(style.width), cssHeight = parseFloat(style.height);
            const contentWidth = cssWidth - (style.boxSizing === 'border-box' ? horizontal : 0);
            const contentHeight = cssHeight - (style.boxSizing === 'border-box' ? vertical : 0);
            const scaleX = rect.width / (contentWidth + horizontal), scaleY = rect.height / (contentHeight + vertical);
            if (!(contentWidth > 0 && contentHeight > 0 && module.canvas.width > 0 && module.canvas.height > 0)) { hide('Game canvas hidden'); return; }
            let imageWidth = contentWidth, imageHeight = contentHeight;
            if (style.objectFit !== 'fill') {
                const sx = contentWidth / module.canvas.width, sy = contentHeight / module.canvas.height;
                let scale = style.objectFit === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy);
                if (style.objectFit === 'none') scale = 1;
                else if (style.objectFit === 'scale-down') scale = Math.min(1, scale);
                imageWidth = module.canvas.width * scale; imageHeight = module.canvas.height * scale;
            }
            let imageX = left + (contentWidth - imageWidth) * 0.5, imageY = top + (contentHeight - imageHeight) * 0.5;
            if (style.objectPosition !== '50% 50%') {
                const position = style.objectPosition.match(/^(-?[\d.]+)(%|px)\s+(-?[\d.]+)(%|px)$/);
                if (!position) { hide('Unsupported canvas position'); return; }
                imageX = left + Number(position[1]) * (position[2] === '%' ? (contentWidth - imageWidth) / 100 : 1);
                imageY = top + Number(position[3]) * (position[4] === '%' ? (contentHeight - imageHeight) / 100 : 1);
            }
            const viewportX = (imageX + x * imageWidth) * scaleX, viewportY = (imageY + (1 - y - h) * imageHeight) * scaleY;
            const viewportWidth = w * imageWidth * scaleX, viewportHeight = h * imageHeight * scaleY;
            const clipX = Math.max(left * scaleX, viewportX), clipY = Math.max(top * scaleY, viewportY);
            const clipWidth = Math.min((left + contentWidth) * scaleX, viewportX + viewportWidth) - clipX;
            const clipHeight = Math.min((top + contentHeight) * scaleY, viewportY + viewportHeight) - clipY;
            // Public Camera.fieldOfView reports the currently rendered projection,
            // including the FOV module's override and native ADS tween.
            const projectionY = viewportHeight * 0.5 / Math.tan(fov * Math.PI / 360);
            const projectionX = projectionY * (viewportWidth / viewportHeight) / aspect;
            const radiusX = tangent * projectionX, radiusY = tangent * projectionY;
            const circleX = viewportX + viewportWidth * 0.5 + centerX * projectionX;
            const circleY = viewportY + viewportHeight * 0.5 - centerY * projectionY;
            if (!(clipWidth > 0 && clipHeight > 0 && radiusX > 0 && radiusY > 0)
                || !Number.isFinite(radiusX + radiusY + circleX + circleY)) { hide('Invalid camera projection'); return; }
            if (!layer) createOverlay();
            if (layerLeft !== rect.left) { layerLeft = rect.left; layer.style.left = `${layerLeft}px`; }
            if (layerTop !== rect.top) { layerTop = rect.top; layer.style.top = `${layerTop}px`; }
            if (layerWidth !== rect.width) { layerWidth = rect.width; layer.style.width = `${layerWidth}px`; }
            if (layerHeight !== rect.height) { layerHeight = rect.height; layer.style.height = `${layerHeight}px`; }
            const dpr = window.devicePixelRatio || 1;
            const width = Math.max(1, Math.round(rect.width * dpr)), height = Math.max(1, Math.round(rect.height * dpr));
            if (layer.width !== width) layer.width = width;
            if (layer.height !== height) layer.height = height;
            context.setTransform(width / rect.width, 0, 0, height / rect.height, 0, 0);
            context.clearRect(0, 0, rect.width, rect.height);
            context.save();
            context.beginPath(); context.rect(clipX, clipY, clipWidth, clipHeight); context.clip();
            context.beginPath();
            context.ellipse(circleX, circleY, radiusX, radiusY, 0, 0, Math.PI * 2);
            context.strokeStyle = 'rgba(0,0,0,0.65)'; context.lineWidth = 3; context.stroke();
            context.strokeStyle = 'rgba(235,242,255,0.85)'; context.lineWidth = 1; context.stroke();
            context.restore();
            if (raise()) { layer.style.visibility = 'visible'; status = 'Visible'; }
        }
        function postHook() {
            const result = typeof previousPost === 'function' ? Reflect.apply(previousPost, this, arguments) : undefined;
            if (!viewEnabled()) { hide(); return result; }
            if (result === false) { hide('Frame skipped'); return result; }
            const saved = wasm.stackSave();
            const scratch = wasm.stackAlloc(80);
            module.HEAPU32.fill(0, scratch >>> 2, (scratch + 80) >>> 2);
            try { draw(scratch); }
            catch (error) { stop(); console.error(`${PREFIX} Disabled after a native/overlay error.`, error); }
            finally {
                module.HEAPU32.fill(0, scratch >>> 2, (scratch + 80) >>> 2);
                wasm.stackRestore(saved);
            }
            return result;
        }
        function setEnabled(value) {
            if (stopped) throw new Error(`${PREFIX} This instance has been stopped.`);
            if (typeof value !== 'boolean') throw new TypeError('enabled must be boolean.');
            enabled = value;
            if (!enabled) hide();
            else status = 'Waiting for frame';
            core.changed('spread');
            return enabled;
        }
        function onViewChange() { if (!viewEnabled()) hide(); }
        function onFullscreen() { hide(); }
        function stop() {
            if (stopped) return;
            stopped = true; enabled = false;
            if (module.postMainLoop === postHook) module.postMainLoop = previousPost;
            window.removeEventListener('blur', hide);
            document.removeEventListener('visibilitychange', onViewChange);
            document.removeEventListener('fullscreenchange', onFullscreen);
            unsubscribe();
            hide(); layer?.remove(); layer = null; context = null;
            core.remove('spread', api);
        }
        const unsubscribe = core.subscribe(id => { if (id === 'menu') onViewChange(); });
        module.postMainLoop = postHook;
        window.addEventListener('blur', hide);
        document.addEventListener('visibilitychange', onViewChange);
        document.addEventListener('fullscreenchange', onFullscreen);
        core.onQuit(module, stop);
        const api = Object.freeze({
            setEnabled, stop,
            get enabled() { return enabled; }, get stopped() { return stopped; },
            get status() { return status; },
        });
        core.publish('spread', api);
    }
    core.define('spread', attach);
}

// Source: starline-menu-web/menu.js
'use strict';

function createStarlineMenu(core) {
    const controller = new AbortController();
    const bindings = [];
    const groups = [];
    const tabs = [];
    const errors = new Map();
    const ownedTabindexes = new Set();
    const rosterRows = new Map();
    const savedRows = new Map();
    const moduleIds = ['legit', 'rage', 'entities', 'fov', 'thirdperson', 'scope', 'strafe', 'friends', 'nickname', 'spread', 'ads', 'aspect', 'respawn', 'firing'];
    let opened = false;
    let destroyed = false;
    let timer = null;
    let refreshing = false;
    let activeTab = 'Legit';
    let menuError = '';
    let rosterError = '';
    let rosterNames = [];
    const bindLabels = [];
    const toggleTargets = new Map();
    let preferenceError = '';
    let popupRefresh = null;
    let popupController = null;
    let popupReturn = null;
    let capture = null;
    let swallowCaptureClick = false;

    function listen(target, event, handler, options = {}) {
        target.addEventListener(event, handler, { ...options, signal: controller.signal });
    }
    function node(tag, className, text, parent) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;
        if (parent) parent.append(element);
        return element;
    }
    function text(element, value) {
        if (element.textContent !== value) element.textContent = value;
    }
    function message(error) {
        return error instanceof Error ? error.message : String(error);
    }
    function ready(id) {
        const api = core.get(id);
        return core.status(id).state === 'ready' && api && !api.stopped ? api : null;
    }

    const host = node('section');
    host.id = 'starline-menu';
    host.hidden = true;
    host.tabIndex = -1;
    host.setAttribute('role', 'dialog');
    host.setAttribute('aria-modal', 'true');
    host.setAttribute('aria-labelledby', 'starline-title');
    node('style', '', STARLINE_MENU_CSS, host);
    const stage = node('div', '', undefined, host);
    stage.id = 'stage';
    const windowElement = node('div', 'win live', undefined, stage);
    node('div', 'band head', undefined, windowElement);
    const header = windowElement;
    const title = positioned(header, 'starline', 0, 0, 102, 54, 'm13', 'center', 'var(--accent)');
    title.id = 'starline-title';
    const tablist = node('nav', '', undefined, header);
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', 'Settings');
    const closeButton = node('button', 'help m12b', undefined, header);
    node('i', '', undefined, closeButton);
    positioned(closeButton, '×', 0, 0, 26, 26, 'm12b', 'center');
    Object.assign(closeButton.style, { left: '622px', top: '14px', width: '26px', height: '26px' });
    closeButton.type = 'button';
    closeButton.setAttribute('aria-label', 'Close menu');
    closeButton.title = 'Close (Escape)';
    const content = node('div', 'body', undefined, windowElement);
    const alert = node('p', 'sl-alert', '', windowElement);
    alert.setAttribute('role', 'status');
    alert.setAttribute('aria-live', 'polite');
    alert.hidden = true;
    node('div', 'band foot', undefined, windowElement);
    const footer = node('footer', '', undefined, windowElement);
    for (const top of [54, 428]) {
        const line = node('div', 'hl', undefined, windowElement);
        line.style.top = `${top}px`;
    }
    node('div', 'vl', undefined, windowElement);
    const tabGlow = node('div', 'glow', undefined, windowElement);
    tabGlow.style.top = '54.5px';
    tabGlow.style.setProperty('--hw', '66px');
    const footerLabels = ['general', 'input paused', 'menu unbound', ''];
    const footerSlots = footerLabels.map((label, index) => {
        const slot = node('div', 'sub m11', label, footer);
        slot.style.left = `${index * 165}px`;
        return slot;
    });
    footerSlots[0].classList.add('on');
    const readiness = footerSlots[3];
    const subGlow = node('div', 'glow', undefined, windowElement);
    Object.assign(subGlow.style, { top: '428.5px', left: '82.5px' });
    subGlow.style.setProperty('--hw', '82px');

    // Original icons.hpp geometry, in the template's 28px SVG viewport.
    const circle = (x, y, r, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
    const line = (x1, y1, x2, y2, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="${w}"/>`;
    const poly = (points, w, closed = false) => `<${closed ? 'polygon' : 'polyline'} points="${points.map(p => p.map(v => v.toFixed(3)).join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const aimIcon = s => circle(0, 0, s * .44, 1.25) + circle(0, 0, s * .16, 1.2)
        + line(0, -s * .54, 0, -s * .30, 1.2) + line(0, s * .30, 0, s * .54, 1.2)
        + line(-s * .54, 0, -s * .30, 0, 1.2) + line(s * .30, 0, s * .54, 0, 1.2);
    const playersIcon = s => {
        const lx = -s * .16, rx = s * .22;
        return circle(lx, -s * .19, s * .16, 1.25)
            + poly([[lx - s * .30, s * .34], [lx - s * .25, s * .12], [lx - s * .12, s * .05], [lx + s * .12, s * .05], [lx + s * .25, s * .12], [lx + s * .30, s * .34]], 1.25)
            + circle(rx, -s * .16, s * .16 * .88, 1.15)
            + poly([[rx + s * .02, s * .06], [rx + s * .16, s * .11], [rx + s * .25, s * .32]], 1.15);
    };
    const eyeIcon = s => {
        const top = [], bottom = [];
        for (let i = 0; i <= 12; i++) {
            const t = i / 12, x = (t - .5) * s * .96, a = Math.sin(t * 3.1415926) * s * .32;
            top.push([x, -a]); bottom.push([x, a]);
        }
        return poly(top, 1.25) + poly(bottom, 1.25) + circle(0, 0, s * .17, 1.2) + `<circle r="${s * .065}" fill="currentColor"/>`;
    };
    const gearIcon = s => {
        const points = [], step = 2 * 3.1415926 / 8;
        for (let i = 0; i < 8; i++) {
            for (const [offset, radius] of [[0, .31], [.18, .45], [.50, .45], [.68, .31]]) {
                const a = (i + offset) * step;
                points.push([Math.cos(a) * s * radius, Math.sin(a) * s * radius]);
            }
        }
        return circle(0, 0, s * .17, 1.2) + poly(points, 1.15, true);
    };
    const icons = { Legit: aimIcon, Rage: aimIcon, Visuals: playersIcon, Camera: eyeIcon, Misc: gearIcon, Players: playersIcon };
    const svg = (x, y, inner) => `<svg class="ico" width="28" height="28" viewBox="-14 -14 28 28" aria-hidden="true" style="left:${x - 14}px;top:${y - 14}px">${inner}</svg>`;
    function positioned(parent, value, x, y, width, height, cls = 'm11', align = 'left', color) {
        const result = node('div', `t ${cls}`, value, parent);
        Object.assign(result.style, {
            left: `${Math.floor(x)}px`, top: `${Math.floor(y)}px`,
            width: `${Math.floor(x + width) - Math.floor(x)}px`,
            height: `${Math.floor(y + height) - Math.floor(y)}px`,
            lineHeight: `${Math.floor(y + height) - Math.floor(y)}px`, textAlign: align
        });
        if (color) result.style.color = color;
        return result;
    }
    function tab(name) {
        const button = node('button', 'tab', undefined, tablist);
        button.style.left = `${110 + tabs.length * 63}px`;
        button.type = 'button';
        button.id = `starline-tab-${name}`;
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-controls', `starline-panel-${name}`);
        // Only static, local SVG markup enters innerHTML; player names never do.
        button.innerHTML = svg(31.5, 16, icons[name](16));
        positioned(button, name.toLowerCase(), 0, 27, 63, 18, 'm11', 'center');
        const panel = node('div', 'sl-panel', undefined, content);
        Object.assign(panel.style, { position: 'absolute', inset: '0' });
        panel.id = `starline-panel-${name}`;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', button.id);
        panel.hidden = name !== activeTab;
        button.setAttribute('aria-selected', String(name === activeTab));
        button.tabIndex = name === activeTab ? 0 : -1;
        tabs.push({ name, button, panel });
        listen(button, 'click', () => selectTab(name));
        listen(button, 'keydown', event => {
            const index = tabs.findIndex(entry => entry.name === name);
            let next;
            if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
            if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
            if (event.key === 'Home') next = 0;
            if (event.key === 'End') next = tabs.length - 1;
            if (next === undefined) return;
            event.preventDefault();
            selectTab(tabs[next].name);
            tabs[next].button.focus();
        });
        return panel;
    }
    function selectTab(name) {
        closePopup();
        activeTab = name;
        text(footerSlots[0], name.toLowerCase());
        for (const entry of tabs) {
            const selected = entry.name === name;
            entry.panel.hidden = !selected;
            entry.button.setAttribute('aria-selected', String(selected));
            entry.button.classList.toggle('active', selected);
            entry.button.tabIndex = selected ? 0 : -1;
            if (selected) tabGlow.style.left = `${110 + (tabs.indexOf(entry) + .5) * 63}px`;
        }
        refresh(true, name === 'Players');
    }
    function group(panel, label, id) {
        const index = panel.children.length;
        const box = node('section', 'gb', undefined, panel);
        const stacked = panel.classList.contains('sl-stack');
        Object.assign(box.style, {
            left: `${stacked ? 0 : index * 325}px`, top: `${stacked ? index * 182 : 0}px`,
            width: '315px', height: `${stacked ? 172 : 354}px`
        });
        positioned(box, label.toLowerCase(), 11, 1, 293, 24, 'm11 gb-t');
        node('div', 'gb-s', undefined, box);
        const status = node('div', 'sl-status m10', '', box);
        Object.assign(status.style, { position: 'absolute', left: '11px', right: '11px', bottom: '7px' });
        box.dataset.rowY = '31';
        groups.push({ id, status });
        return box;
    }
    function row(parent, cls, height, gap) {
        const y = Number(parent.dataset.rowY || 31);
        const element = node('div', `row ${cls}`, undefined, parent);
        Object.assign(element.style, { left: '11px', top: `${Math.floor(y)}px`, width: '293px', height: `${height}px` });
        parent.dataset.rowY = String(y + height + gap);
        return element;
    }
    function note(parent, value) {
        const element = row(parent, 'sl-note m11', 45, 4);
        element.textContent = value;
        return element;
    }
    function act(id, operation) {
        const api = ready(id);
        if (!api) { refresh(true); return false; }
        let result = false;
        try {
            result = operation(api);
            errors.delete(id);
        } catch (error) {
            errors.set(id, message(error));
        }
        refresh(true);
        return result;
    }
    function check(parent, id, label, read, write, target) {
        toggleTargets.set(target, { id, read, write });
        const element = row(parent, 'cbr', 20.5, 1.5);
        element.tabIndex = 0;
        element.setAttribute('role', 'checkbox');
        element.setAttribute('aria-label', label);
        const labelElement = node('div', 'cb-lbl', undefined, element);
        labelElement.style.width = '180px';
        node('span', '', label.toLowerCase(), labelElement);
        const bind = node('button', 'bind m10', '[+]', element);
        bind.type = 'button';
        bind.style.right = '20px';
        bind.setAttribute('aria-label', `${label} binding`);
        bind.setAttribute('aria-haspopup', 'dialog');
        bindLabels.push({ target, element: bind });
        listen(bind, 'pointerdown', event => event.stopPropagation());
        listen(bind, 'keydown', event => event.stopPropagation());
        listen(bind, 'click', event => { event.stopPropagation(); openBinding(target, bind); });
        listen(element, 'contextmenu', event => {
            event.preventDefault();
            openBinding(target, bind);
        });
        listen(element, 'keydown', event => {
            if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
                event.preventDefault();
                openBinding(target, bind);
            }
        });
        const cbx = node('div', 'cbx', undefined, element);
        cbx.innerHTML = '<i></i><b></b>' + svg(6.5, 6.5, poly([[-13 * .74 * .32, 13 * .74 * .02], [-13 * .74 * .08, 13 * .74 * .26], [13 * .74 * .34, -13 * .74 * .24]], 1.7));
        const change = () => act(id, api => write(api, !read(api)));
        listen(element, 'pointerdown', event => { if (event.button === 0) change(); });
        listen(element, 'keydown', event => {
            if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); change(); }
        });
        bindings.push({ id, update(api) {
            element.setAttribute('aria-disabled', String(!api));
            element.tabIndex = api ? 0 : -1;
            const checked = api ? Boolean(read(api)) : false;
            element.classList.toggle('on', checked);
            element.setAttribute('aria-checked', String(checked));
        } });
    }
    function number(parent, id, label, key, bounds, write, available) {
        const element = row(parent, 'slr', 29, 2);
        const labelElement = node('div', 'l', label.toLowerCase(), element);
        labelElement.style.width = '65%';
        const valueElement = node('div', 'vv', '', element);
        Object.assign(valueElement.style, { left: '65%', width: '35%' });
        const track = node('div', 'trk', undefined, element);
        track.style.width = '293px';
        const fill = node('div', 'fil', undefined, track);
        const knob = node('div', 'knob', undefined, element);
        const hit = node('div', 'hit', undefined, element);
        hit.style.width = '297px';
        hit.tabIndex = 0;
        hit.setAttribute('role', 'slider');
        hit.setAttribute('aria-label', label);
        const min = bounds.sliderMin ?? bounds.min;
        let max = bounds.max ?? 100;
        let dragging = false;
        function apply(value) {
            const rounded = Math.round(value / bounds.step) * bounds.step;
            act(id, api => write(api, Math.min(max, Math.max(min, rounded))));
        }
        function fromPointer(event) {
            const rect = track.getBoundingClientRect();
            apply(min + Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) * (max - min));
        }
        listen(hit, 'pointerenter', () => element.classList.add('hov'));
        listen(hit, 'pointerleave', () => element.classList.remove('hov'));
        listen(hit, 'pointerdown', event => {
            if (event.button !== 0 || hit.tabIndex < 0 || !ready(id)) return;
            event.preventDefault();
            hit.focus();
            dragging = true;
            element.classList.add('act');
            hit.setPointerCapture(event.pointerId);
            fromPointer(event);
        });
        listen(hit, 'pointermove', event => { if (dragging) fromPointer(event); });
        const stop = () => { dragging = false; element.classList.remove('act'); };
        listen(hit, 'pointerup', stop);
        listen(hit, 'lostpointercapture', stop);
        listen(hit, 'keydown', event => {
            const api = ready(id);
            if (!api || hit.tabIndex < 0) return;
            const value = api.settings[key];
            const next = { ArrowLeft: value - bounds.step, ArrowDown: value - bounds.step,
                ArrowRight: value + bounds.step, ArrowUp: value + bounds.step, Home: min, End: max }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            apply(next);
        });
        let editor = null;
        if (bounds.exact || bounds.max === undefined) {
            editor = node('input', 'sl-exact m10', undefined, valueElement);
            editor.type = 'number';
            editor.min = String(bounds.positive ? Number.MIN_VALUE : min);
            if (bounds.max !== undefined) editor.max = String(bounds.max);
            editor.step = bounds.exact ? String(bounds.step) : 'any';
            editor.setAttribute('aria-label', label);
            listen(editor, 'change', () => {
                const value = editor.valueAsNumber;
                if (!Number.isFinite(value) || !editor.validity.valid) {
                    errors.set(id, bounds.positive ? `${label} must be greater than zero.` : `${label}: enter an integer from ${min} to ${max}.`);
                    refresh(true);
                } else act(id, api => write(api, value));
            });
        }
        bindings.push({ id, update(api, force) {
            const disabled = !api || (available && !available(api.settings));
            if (available) element.setAttribute('aria-disabled', String(disabled));
            hit.setAttribute('aria-disabled', String(Boolean(disabled)));
            hit.tabIndex = disabled ? -1 : 0;
            if (editor) editor.disabled = Boolean(disabled);
            if (!api) {
                if (editor) editor.value = '';
                else text(valueElement, '—');
                fill.style.display = 'none';
                knob.style.display = 'none';
                return;
            }
            const value = api.settings[key];
            max = bounds.max ?? Math.max(100, value);
            const percentage = Math.min(1, Math.max(0, (value - min) / (max - min)));
            if (editor) {
                if (force || document.activeElement !== editor) editor.value = String(value);
            } else text(valueElement, value.toFixed(bounds.step < 1 ? (bounds.step < .1 ? 2 : 1) : 0));
            fill.style.display = percentage > .005 ? '' : 'none';
            fill.style.width = `${Math.max(4, 293 * percentage)}px`;
            knob.style.display = '';
            knob.style.left = `${293 * percentage}px`;
            hit.setAttribute('aria-valuemin', String(min));
            hit.setAttribute('aria-valuemax', String(max));
            hit.setAttribute('aria-valuenow', String(value));
        } });
    }
    let popup = null;
    function stopCapture() {
        if (!capture) return;
        capture = null;
        core.get('preferences')?.setCapturing(false);
    }
    function closePopup() {
        stopCapture();
        popupRefresh = null;
        popupController?.abort();
        popupController = null;
        if (!popup) return;
        popup.remove();
        popup = null;
        windowElement.classList.add('live');
        keybindUtility.classList.remove('on');
        configUtility.classList.remove('on');
        if (opened && popupReturn?.isConnected) popupReturn.focus({ preventScroll: true });
        popupReturn = null;
    }
    function keyLabel(key) {
        if (!key) return 'none';
        if (/^Key[A-Z]$/.test(key)) return key.slice(3).toLowerCase();
        if (/^Digit[0-9]$/.test(key)) return key.slice(5);
        if (/^Mouse[0-4]$/.test(key)) return ['m1', 'm3', 'm2', 'm4', 'm5'][Number(key.slice(5))];
        return key.toLowerCase();
    }
    function preferenceAction(operation) {
        const api = core.get('preferences');
        if (!api) { preferenceError = 'Preferences unavailable.'; refresh(); return false; }
        try {
            preferenceError = '';
            operation(api);
            refresh();
            return true;
        } catch (error) {
            preferenceError = message(error);
            refresh();
            return false;
        }
    }
    function popupListen(element, type, handler) {
        element.addEventListener(type, handler, { signal: popupController.signal });
    }
    function utility(label, left, inner, action) {
        const button = node('button', 'ub', undefined, header);
        button.type = 'button';
        button.setAttribute('aria-label', label);
        button.setAttribute('aria-haspopup', 'dialog');
        button.title = label;
        Object.assign(button.style, { left: `${left}px`, top: '15px' });
        button.innerHTML = svg(11, 12, inner);
        listen(button, 'click', () => action(button));
        return button;
    }
    const keycapSize = 14 * .40;
    const keybindUtility = utility('Keybinds manager', 540,
        `<rect x="${Math.floor(-keycapSize)}" y="${Math.floor(-keycapSize * .88)}" width="${Math.floor(keycapSize) - Math.floor(-keycapSize)}" height="${Math.floor(keycapSize * .88) - Math.floor(-keycapSize * .88)}" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.2"/>`
        + line(-keycapSize * .32, -keycapSize * .32, -keycapSize * .32, keycapSize * .32, 1.15)
        + line(keycapSize * .28, -keycapSize * .32, -keycapSize * .22, 0, 1.15)
        + line(-keycapSize * .22, 0, keycapSize * .32, keycapSize * .32, 1.15), openKeybindManager);
    const floppySize = 13.5 * .42;
    const iconRect = (x, y, w, h) => `<rect x="${Math.floor(x)}" y="${Math.floor(y)}" width="${Math.floor(x + w) - Math.floor(x)}" height="${Math.floor(y + h) - Math.floor(y)}" fill="none" stroke="currentColor" stroke-width="1.1"/>`;
    const configUtility = utility('Configs', 592,
        poly([[-floppySize, -floppySize], [floppySize * .55, -floppySize], [floppySize, -floppySize * .55], [floppySize, floppySize], [-floppySize, floppySize]], 1.25, true)
        + iconRect(-floppySize * .48, -floppySize, floppySize * .85, floppySize * .55)
        + iconRect(-floppySize * .52, floppySize * .12, floppySize * 1.04, floppySize * .88), openConfigs);
    function preferencePopup(title, width, height, anchor, left, top) {
        closePopup();
        preferenceError = '';
        popupReturn = anchor;
        popupController = new AbortController();
        popup = node('div', 'pop live anim sl-preferences', undefined, stage);
        popup.tabIndex = -1;
        popup.setAttribute('role', 'dialog');
        popup.setAttribute('aria-label', title);
        Object.assign(popup.style, {
            left: `${Math.max(4, Math.min(left, innerWidth / scale - width - 4))}px`,
            top: `${Math.max(4, Math.min(top, innerHeight / scale - height - 4))}px`,
            width: `${width}px`, height: `${height}px`
        });
        positioned(popup, title, 12, 5, width - 24, 22, 'm12 acc-t');
        const divider = node('div', 'pl', undefined, popup);
        Object.assign(divider.style, { left: '1px', right: '1px', top: '28px' });
        windowElement.classList.remove('live');
        popup.focus({ preventScroll: true });
        return popup;
    }
    function popupButton(parent, label, left, top, width, height, action) {
        const button = node('button', 'btn m11', label, parent);
        button.type = 'button';
        Object.assign(button.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, lineHeight: `${height}px` });
        popupListen(button, 'click', action);
        return button;
    }
    function popupStatus(parent, top, width) {
        const status = node('p', 'sl-preference-status m10', '', parent);
        Object.assign(status.style, { left: '10px', top: `${top}px`, bottom: '10px', width: `${width - 20}px` });
        status.setAttribute('role', 'status');
        return status;
    }
    function startCapture(target, mode) {
        if (capture?.target === target) {
            stopCapture();
        } else {
            stopCapture();
            if (!preferenceAction(api => api.setCapturing(true))) return;
            capture = { target, mode };
        }
        refresh();
    }
    function captureKey(key) {
        const pending = capture;
        if (!pending) return;
        const success = preferenceAction(api => {
            if (key === 'Delete' || key === 'Backspace') api.removeBinding(pending.target);
            else api.setBinding(pending.target, key, pending.mode);
        });
        if (success) stopCapture();
        refresh();
    }
    function openBinding(target, anchor) {
        const api = core.get('preferences');
        const entry = api?.targets.find(entry => entry.id === target);
        if (!entry) return;
        const rect = anchor.getBoundingClientRect();
        const panel = preferencePopup(`${entry.label.toLowerCase()} bind`, 192, 230, anchor, rect.left / scale, rect.bottom / scale + 3);
        let mode = api.bindingFor(target)?.mode || 'toggle';
        const key = popupButton(panel, '', 10, 33, 172, 24, () => startCapture(target, mode));
        const modeButtons = [];
        const modes = target === 'menu' ? ['toggle'] : ['always', 'hold', 'toggle', 'off'];
        modes.forEach((value, index) => {
            const button = popupButton(panel, value, 10 + (index % 2) * 86, 64 + Math.floor(index / 2) * 26, 80, 22, () => {
                stopCapture();
                const current = core.get('preferences')?.bindingFor(target);
                if (value === 'always' || current?.key) {
                    if (preferenceAction(api => api.setBinding(target, current?.key || '', value))) mode = value;
                } else {
                    mode = value;
                    startCapture(target, mode);
                }
                refresh();
            });
            modeButtons.push({ value, button });
        });
        popupButton(panel, 'clear bind', 10, 120, 172, 22, () => {
            stopCapture();
            preferenceAction(api => api.removeBinding(target));
        });
        const status = popupStatus(panel, 151, 192);
        popupRefresh = () => {
            const preferences = core.get('preferences');
            const binding = preferences?.bindingFor(target);
            text(key, capture ? '[ press key... ]' : `[ ${keyLabel(binding?.key)} ]`);
            key.classList.toggle('acc', Boolean(capture));
            for (const item of modeButtons) item.button.classList.toggle('acc', item.value === mode);
            const hint = capture ? 'Esc cancels · Delete / Backspace clears. Mouse buttons accepted.' : 'Click key to capture. Menu recovery: window.starline.menu()';
            text(status, [preferenceError || preferences?.message, hint].filter(Boolean).join(' '));
        };
        refresh();
    }
    function openKeybindManager(anchor) {
        const api = core.get('preferences');
        if (!api) { preferenceAction(() => {}); return; }
        const panel = preferencePopup('keybinds manager', 336, 316, anchor, x + 340, y + 60);
        keybindUtility.classList.add('on');
        positioned(panel, 'feature', 12, 36, 112, 15, 'm10');
        positioned(panel, 'key', 128, 36, 54, 15, 'm10', 'center');
        positioned(panel, 'mode', 186, 36, 58, 15, 'm10', 'center');
        positioned(panel, 'state', 248, 36, 32, 15, 'm10', 'center');
        const list = node('div', 'sl-preference-list', undefined, panel);
        Object.assign(list.style, { left: '10px', top: '55px', width: '316px', height: '177px' });
        const rows = api.targets.map(target => {
            const row = node('div', 'box sl-bind-row', undefined, list);
            const label = positioned(row, target.label.toLowerCase(), 6, 0, 108, 24, 'm11 ell');
            label.title = target.label;
            const key = popupButton(row, '', 118, 2, 54, 20, () => {
                const mode = core.get('preferences')?.bindingFor(target.id)?.mode || 'toggle';
                startCapture(target.id, mode);
            });
            key.setAttribute('aria-label', `Capture ${target.label} binding`);
            const mode = popupButton(row, '', 176, 2, 58, 20, () => {
                stopCapture();
                const binding = core.get('preferences')?.bindingFor(target.id);
                const modes = target.id === 'menu' ? ['toggle'] : ['always', 'hold', 'toggle', 'off'];
                const next = modes[(modes.indexOf(binding?.mode) + 1) % modes.length];
                if (next === 'always' || binding?.key) preferenceAction(api => api.setBinding(target.id, binding?.key || '', next));
                else startCapture(target.id, next);
            });
            mode.setAttribute('aria-label', `Cycle ${target.label} binding mode`);
            const state = popupButton(row, '', 238, 2, 32, 20, () => {
                if (target.id === 'menu') { setOpen(false); return; }
                const toggle = toggleTargets.get(target.id);
                if (toggle) act(toggle.id, api => toggle.write(api, !toggle.read(api)));
            });
            state.setAttribute('aria-label', `Toggle ${target.label}`);
            const clear = popupButton(row, '×', 274, 2, 22, 20, () => {
                stopCapture();
                preferenceAction(api => api.removeBinding(target.id));
            });
            clear.setAttribute('aria-label', `Clear ${target.label} binding`);
            popupListen(row, 'contextmenu', event => { event.preventDefault(); openBinding(target.id, anchor); });
            return { target: target.id, key, mode, state, clear };
        });
        const status = popupStatus(panel, 244, 336);
        popupRefresh = () => {
            const preferences = core.get('preferences');
            for (const row of rows) {
                const binding = preferences?.bindingFor(row.target);
                const waiting = capture?.target === row.target;
                text(row.key, waiting ? '...' : `[${keyLabel(binding?.key)}]`);
                row.key.title = binding?.key || 'Assign binding';
                row.key.classList.toggle('acc', waiting);
                text(row.mode, waiting ? capture.mode : binding?.mode || '—');
                const toggle = toggleTargets.get(row.target);
                const api = toggle ? ready(toggle.id) : null;
                const enabled = row.target === 'menu' ? opened : api ? Boolean(toggle.read(api)) : null;
                text(row.state, enabled === null ? '—' : enabled ? 'on' : 'off');
                row.state.disabled = enabled === null;
                row.state.classList.toggle('acc', enabled === true);
                row.clear.disabled = !binding;
            }
            const hint = capture ? 'Press a key or mouse button. Esc cancels; Delete / Backspace clears.' : 'Click key to bind; mode to cycle; state to toggle. Menu recovery: window.starline.menu()';
            text(status, [preferenceError || preferences?.message, hint].filter(Boolean).join(' '));
        };
        refresh();
    }
    function openConfigs(anchor) {
        const panel = preferencePopup('configs', 288, 148, anchor, x + 388, y + 60);
        configUtility.classList.add('on');
        const form = node('form', '', undefined, panel);
        const input = node('input', '', undefined, form);
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.placeholder = 'Paste config code here';
        input.setAttribute('aria-label', 'Config code');
        Object.assign(input.style, { position: 'absolute', left: '10px', top: '39px', width: '268px' });
        const hint = 'Export copies settings and binds. Import uses the field or, if empty, the clipboard.';
        const status = popupStatus(panel, 100, 288);
        let notice = hint;
        let request = 0;
        popupRefresh = () => {
            const detail = core.get('preferences')?.message;
            text(status, preferenceError || (detail ? `${notice} ${detail}` : notice));
        };
        function show(message) {
            notice = message;
            preferenceError = '';
            popupRefresh();
        }
        function selectCode() {
            input.focus({ preventScroll: true });
            input.select();
        }
        async function exportCode() {
            const id = ++request;
            if (!preferenceAction(api => { input.value = api.exportConfig(); })) return;
            selectCode();
            try {
                await navigator.clipboard.writeText(input.value);
                if (popup === panel && id === request) show('Config copied. Save the code to use it again.');
            } catch {
                if (popup !== panel || id !== request) return;
                selectCode();
                show('Clipboard unavailable. Press Ctrl+C to copy the selected code.');
            }
        }
        async function importCode() {
            const id = ++request;
            let code = input.value.trim();
            if (!code) {
                try { code = await navigator.clipboard.readText(); }
                catch {
                    if (popup !== panel || id !== request) return;
                    input.focus({ preventScroll: true });
                    show('Paste the code with Ctrl+V, then press Enter.');
                    return;
                }
                if (popup !== panel || id !== request) return;
            }
            if (preferenceAction(api => api.importConfig(code))) {
                input.value = '';
                show('Config imported.');
            } else selectCode();
        }
        popupListen(input, 'input', () => {
            request++;
            show(input.value.trim() ? 'Click Import config or press Enter to apply.' : hint);
        });
        popupListen(form, 'submit', event => {
            event.preventDefault();
            importCode();
        });
        popupButton(panel, 'Export config', 10, 70, 130, 24, exportCode).classList.add('acc');
        popupButton(panel, 'Import config', 148, 70, 130, 24, importCode);
        input.focus({ preventScroll: true });
        refresh();
    }
    function refreshPreferences() {
        const preferences = core.get('preferences');
        for (const entry of bindLabels) {
            const binding = preferences?.bindingFor(entry.target);
            text(entry.element, binding ? `[${keyLabel(binding.key)}]` : '[+]');
            entry.element.classList.toggle('bound', Boolean(binding));
            entry.element.disabled = !preferences;
            entry.element.title = binding ? `${binding.key} · ${binding.mode} · click to edit` : 'Assign binding (or right-click the toggle)';
        }
        const menuKey = preferences?.bindingFor('menu')?.key;
        text(footerSlots[2], menuKey ? `${keyLabel(menuKey)} · menu` : 'menu unbound');
        footerSlots[2].title = 'Menu recovery: window.starline.menu()';
        closeButton.title = `Close (${menuKey ? `${keyLabel(menuKey)} / ` : ''}Escape)`;
        popupRefresh?.();
    }
    function dropdown(parent, id, label, key, options) {
        const element = row(parent, 'ddr', 23, 2.5);
        const labelElement = node('div', 'l', label.toLowerCase(), element);
        labelElement.style.width = '52%';
        const box = node('div', 'bx', undefined, element);
        const width = Math.floor(11 + 293) - Math.floor(11 + 293 * .52);
        Object.assign(box.style, { left: `${Math.floor(11 + 293 * .52) - 11}px`, width: `${width}px` });
        box.tabIndex = 0;
        box.setAttribute('role', 'button');
        box.setAttribute('aria-label', label);
        box.setAttribute('aria-haspopup', 'listbox');
        const value = node('div', 't ell v', '', box);
        value.style.width = `${width - 18}px`;
        box.insertAdjacentHTML('beforeend', svg(width - 8, 9.5, poly([[-7 * .18, -7 * .32], [7 * .18, 0], [-7 * .18, 7 * .32]], 1.2)));
        const open = () => {
            if (!ready(id)) return;
            closePopup();
            const rect = box.getBoundingClientRect();
            const w = Math.max(293 * .48, 128), h = 10 + options.length * 23;
            popup = node('div', 'pop live anim', undefined, stage);
            popup.setAttribute('role', 'listbox');
            popup.setAttribute('aria-label', label);
            Object.assign(popup.style, {
                left: `${Math.max(0, Math.min(rect.left / scale, innerWidth / scale - w))}px`,
                top: `${Math.max(0, Math.min(rect.bottom / scale + 3, innerHeight / scale - h))}px`,
                width: `${w}px`, height: `${h}px`
            });
            windowElement.classList.remove('live');
            options.forEach((option, index) => {
                const item = node('div', 'ddi', undefined, popup);
                Object.assign(item.style, { left: '4px', top: `${5 + index * 23}px`, width: `${w - 8}px`, height: '21px' });
                item.tabIndex = 0;
                item.setAttribute('role', 'option');
                const selected = ready(id).settings[key] === option;
                item.classList.toggle('sel', selected);
                item.setAttribute('aria-selected', String(selected));
                positioned(item, option, 8, 0, w - 22, 21, 'm11 nm');
                const choose = () => {
                    act(id, api => api.configure({ [key]: option }));
                    closePopup();
                    box.focus();
                };
                item.addEventListener('pointerdown', event => { if (event.button === 0) choose(); });
                item.addEventListener('keydown', event => {
                    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(); }
                    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        event.preventDefault();
                        const children = popup.children;
                        children[(index + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length].focus();
                    }
                });
            });
            popup.children[options.indexOf(ready(id).settings[key])]?.focus();
        };
        listen(element, 'pointerdown', event => { if (event.button === 0) open(); });
        listen(box, 'keydown', event => {
            if (['Enter', ' ', 'ArrowDown'].includes(event.key)) { event.preventDefault(); open(); }
        });
        bindings.push({ id, update(api) {
            text(value, api ? api.settings[key] : '—');
            box.setAttribute('aria-disabled', String(!api));
            box.tabIndex = api ? 0 : -1;
        } });
    }
    const configure = key => (api, value) => api.configure({ [key]: value });
    const setting = key => api => api.settings[key];
    const toggle = (api, value) => { if (api.enabled !== value) return api.toggle(); };

    const legit = tab('Legit');
    const aim = group(legit, 'Aim settings', 'legit');
    check(aim, 'legit', 'Enable aim', setting('aim'), configure('aim'), 'legit.aim');
    check(aim, 'legit', 'Silent', setting('silent'), configure('silent'), 'legit.silent');
    check(aim, 'legit', 'Show FOV circle', setting('showFov'), configure('showFov'), 'legit.showFov');
    dropdown(aim, 'legit', 'Hitbox', 'hitbox', ['head', 'body', 'nearest']);
    number(aim, 'legit', 'FOV', 'fov', AIM_FOV, configure('fov'));
    number(aim, 'legit', 'Smoothing (ms)', 'smooth', { min: 0, max: 500, step: 1 }, configure('smooth'));
    const trigger = group(legit, 'Trigger settings', 'legit');
    check(trigger, 'legit', 'Enable trigger', setting('trigger'), configure('trigger'), 'legit.trigger');
    check(trigger, 'legit', 'Auto-scope', setting('autoScope'), configure('autoScope'), 'legit.autoScope');
    check(trigger, 'legit', 'Auto-stop', setting('autoStop'), configure('autoStop'), 'legit.autoStop');
    number(trigger, 'legit', 'Trigger delay (ms)', 'triggerDelay', { min: 0, max: 500, step: 1 }, configure('triggerDelay'));
    // note(trigger, 'Assists activate when spread can miss the hitbox. Auto-stop only brakes on the ground.');
    // note(trigger, 'Menu open: input paused. Friends excluded.');

    const rage = tab('Rage');
    const pose = group(rage, 'anti aim', 'rage');
    check(pose, 'rage', 'Enable anti aim', api => api.enabled, (api, value) => api.setEnabled(value), 'rage.enabled');
    dropdown(pose, 'rage', 'Pitch', 'pitch', pitchModes);
    number(pose, 'rage', 'Custom pitch', 'customPitch', poseRanges.customPitch, configure('customPitch'), s => s.pitch === 'Custom');
    dropdown(pose, 'rage', 'Yaw', 'yaw', yawModes);
    number(pose, 'rage', 'Custom yaw', 'customYaw', poseRanges.customYaw, configure('customYaw'), s => s.yaw === 'Custom');
    // note(pose, 'None keeps the original pitch. Custom pitch: −90° up, +90° down. Yaw is relative to your facing direction.');
    const poseStatus = note(pose, '');
    bindings.push({ id: 'rage', update(api) { text(poseStatus, api?.status || ''); } });

    const rageExtras = node('div', 'sl-stack', undefined, rage);
    Object.assign(rageExtras.style, { position: 'absolute', left: '325px', top: '0', width: '315px', height: '354px' });
    const spin = group(rageExtras, 'Spin', 'rage');
    number(spin, 'rage', 'Spin speed', 'spin', poseRanges.spin, configure('spin'));
    const firing = group(rageExtras, 'Shooting', 'firing');
    check(firing, 'firing', 'Rapid fire', setting('rapidFire'), configure('rapidFire'), 'firing.rapidFire');
    number(firing, 'firing', 'Fire rate (×)', 'fireMultiplier', FIRE_MULTIPLIER, configure('fireMultiplier'), s => s.rapidFire);
    check(firing, 'firing', 'No spread', setting('noSpread'), configure('noSpread'), 'firing.noSpread');
    check(firing, 'firing', 'No recoil', setting('noRecoil'), configure('noRecoil'), 'firing.noRecoil');
    check(firing, 'firing', 'Instant reload', setting('instantReload'), configure('instantReload'), 'firing.instantReload');

    const visuals = tab('Visuals');
    const display = group(visuals, 'Entity display', 'entities');
    check(display, 'entities', 'Player visuals', api => api.enabled, (api, value) => api.setEnabled(value), 'entities.enabled');
    for (const [key, label] of [['teammates', 'Show teammates'], ['boxes', 'Boxes'], ['health', 'Health'], ['names', 'Names'], ['weaponName', 'Weapon name']]) {
        check(display, 'entities', label, setting(key), configure(key), `entities.${key}`);
    }
    for (const [key, label] of [['enemyColor', 'Enemy color'], ['teammateColor', 'Teammate color'],
        ['friendColor', 'Friend color'], ['priorityColor', 'Priority color']]) {
        const line = row(display, 'm11', 25, 2);
        const caption = node('label', '', label.toLowerCase(), line);
        const input = node('input', '', undefined, caption);
        input.type = 'color';
        input.setAttribute('aria-label', label);
        Object.assign(input.style, { position: 'absolute', right: '0', top: '0', width: '44px', height: '20px',
            appearance: 'auto', cursor: 'pointer', border: '1px solid #40434d' });
        listen(input, 'input', () => act('entities', api => api.configure({ [key]: input.value })));
        bindings.push({ id: 'entities', update(api) {
            input.disabled = !api;
            const color = api ? api.settings[key] : ESP_COLORS[key];
            if (input.value !== color) input.value = color;
        } });
    }
    const visualExtras = node('div', 'sl-stack', undefined, visuals);
    Object.assign(visualExtras.style, { position: 'absolute', left: '325px', top: '0', width: '315px', height: '354px' });
    const flags = group(visualExtras, 'Equipment & status', 'entities');
    for (const [key, label] of [['weaponIcon', 'Weapon icon'], ['invulnerable', 'Invulnerability']]) {
        check(flags, 'entities', label, setting(key), configure(key), `entities.${key}`);
    }

    const spread = group(visualExtras, 'Spread circle', 'spread');
    check(spread, 'spread', 'Spread circle', api => api.enabled, (api, value) => api.setEnabled(value), 'spread.enabled');
    // const spreadStatus = note(spread, 'Maximum spread envelope.');
    // bindings.push({ id: 'spread', update(api) {
    //     // text(spreadStatus, api?.enabled ? api.status : 'Maximum spread envelope.');
    //     spreadStatus.title = spreadStatus.textContent;
    // } });

    const camera = tab('Camera');
    const projection = node('div', 'sl-stack', undefined, camera);
    Object.assign(projection.style, { position: 'absolute', left: '0', top: '0', width: '315px', height: '354px' });
    const fov = group(projection, 'First-person FOV', 'fov');
    check(fov, 'fov', 'Enable override', api => api.enabled, (api, value) => api.setEnabled(value), 'fov.enabled');
    number(fov, 'fov', 'Vertical FOV', 'fov', { min: 40, max: 140, step: 1 }, (api, value) => api.setFov(value));
    check(fov, 'fov', 'Remove zoom', setting('removeZoom'), (api, value) => api.setRemoveZoom(value), 'fov.removeZoom');
    const aspectGroup = group(projection, 'Display', 'aspect');
    dropdown(aspectGroup, 'aspect', 'Aspect ratio', 'ratio', aspectPresets);
    check(aspectGroup, 'firing', 'No weapon sway', setting('noWeaponSway'), configure('noWeaponSway'), 'firing.noWeaponSway');
    check(aspectGroup, 'firing', 'No landing shake', setting('noLandingShake'), configure('noLandingShake'), 'firing.noLandingShake');
    const perspective = node('div', 'sl-stack', undefined, camera);
    Object.assign(perspective.style, { position: 'absolute', left: '325px', top: '0', width: '315px', height: '354px' });
    const thirdperson = group(perspective, 'Perspective', 'thirdperson');
    check(thirdperson, 'thirdperson', 'Third person', api => api.enabled, toggle, 'thirdperson.enabled');
    // note(thirdperson, 'Requires a playable actor.');
    const scope = group(perspective, 'Scope', 'scope');
    check(scope, 'scope', 'Remove scope mask', api => api.enabled, toggle, 'scope.enabled');

    const misc = tab('Misc');
    const strafe = group(misc, 'Movement & extras', 'strafe');
    check(strafe, 'strafe', 'auto strafe', api => api.enabled, toggle, 'strafe.enabled');
    // number(strafe, 'strafe', 'Target speed', 'targetSpeed', { positive: true, sliderMin: 0.1, step: 0.1 }, configure('targetSpeed'));
    // number(strafe, 'strafe', 'Control', 'control', { min: 0, max: 1, step: 0.01 }, configure('control'));
    for (const mode of ['ground', 'air']) {
        const name = mode === 'ground' ? 'Ground' : 'Air';
        const flag = mode + 'Override', key = mode + 'Speed';
        check(strafe, 'strafe', `Override ${mode} speed`, setting(flag), configure(flag), `strafe.${flag}`);
        number(strafe, 'strafe', `${name} speed`, key, { positive: true, sliderMin: 0.1, step: 0.1 }, configure(key));
    }
    // note(strafe, 'Speed applies while moving. Type a value for exact speed. Hold Space for auto strafe.');
    check(strafe, 'ads', 'Ad remover', api => api.enabled, (api, value) => api.setEnabled(value), 'ads.enabled');
    check(strafe, 'respawn', 'Instant respawn', setting('instant'), configure('instant'), 'respawn.instant');
    check(strafe, 'respawn', 'Auto respawn', setting('auto'), configure('auto'), 'respawn.auto');
    const miscExtras = node('div', 'sl-stack', undefined, misc);
    Object.assign(miscExtras.style, { position: 'absolute', left: '325px', top: '0', width: '315px', height: '354px' });
    const hop = group(miscExtras, 'Jump & flight', 'strafe');
    check(hop, 'strafe', 'Auto hop', setting('autoHop'), configure('autoHop'), 'strafe.autoHop');
    check(hop, 'strafe', 'Fly', setting('fly'), configure('fly'), 'strafe.fly');
    number(hop, 'strafe', 'Fly speed', 'flySpeed', { positive: true, sliderMin: 0.1, step: 0.1 }, configure('flySpeed'));
    // note(hop, 'Fly: WASD to move, Space up, Shift down. Release all keys to hover.');
    
    const nickname = group(miscExtras, 'Name changer', 'nickname');
    const nicknameForm = node('form', 'sl-friend-form', undefined, nickname);
    const nicknameLabel = node('label', '', 'Name changer', nicknameForm);
    nicknameLabel.htmlFor = 'starline-nickname';
    const nicknamePair = node('div', 'sl-pair', undefined, nicknameForm);
    const nicknameInput = node('input', '', undefined, nicknamePair);
    nicknameInput.id = nicknameLabel.htmlFor;
    nicknameInput.type = 'text';
    nicknameInput.autocomplete = 'off';
    nicknameInput.spellcheck = false;
    nicknameInput.placeholder = 'New nickname';
    const nicknameApply = node('button', 'sl-button', 'Apply', nicknamePair);
    nicknameApply.type = 'submit';
    const nicknameRandom = node('button', 'sl-button', 'Random', nicknamePair);
    nicknameRandom.type = 'button';
    const nicknameCurrent = positioned(nickname, '', 11, 87, 293, 16, 'sl-name m10');
    const nicknameMessage = node('div', 'sl-note m10', '', nickname);
    Object.assign(nicknameMessage.style, { position: 'absolute', left: '11px', top: '108px', width: '293px', height: '36px', lineHeight: '14px' });
    nicknameMessage.setAttribute('role', 'status');
    listen(nicknameForm, 'submit', event => {
        event.preventDefault();
        act('nickname', api => api.setName(nicknameInput.value));
    });
    listen(nicknameRandom, 'click', () => act('nickname', api => {
        nicknameInput.value = api.randomName();
    }));
    bindings.push({ id: 'nickname', update(api) {
        const current = api ? api.current : '';
        nicknameInput.disabled = !api;
        nicknameApply.disabled = !api;
        nicknameRandom.disabled = !api;
        text(nicknameCurrent, api ? `Current: ${current || '—'}` : '');
        nicknameCurrent.title = nicknameCurrent.textContent;
        text(nicknameMessage, api && !errors.has('nickname') ? api.message : '');
        nicknameMessage.title = nicknameMessage.textContent;
    } });

    const players = tab('Players');
    const roster = group(players, 'Live players', 'entities');
    const rosterStatus = note(roster, '');
    const rosterList = node('ul', 'sl-list', undefined, roster);
    Object.assign(rosterList.style, { position: 'absolute', left: '11px', right: '11px', top: '80px', bottom: '28px', overflowY: 'auto' });
    const saved = group(players, 'Saved players', 'friends');
    const form = node('form', 'sl-friend-form', undefined, saved);
    Object.assign(form.style, { position: 'absolute', left: '11px', right: '11px', top: '31px' });
    const nameLabel = node('label', '', 'Full player name (case-sensitive)', form);
    nameLabel.htmlFor = 'starline-friend-name';
    const editor = node('div', 'sl-pair', undefined, form);
    const nameInput = node('input', '', undefined, editor);
    nameInput.id = nameLabel.htmlFor;
    nameInput.type = 'text';
    nameInput.autocomplete = 'off';
    nameInput.spellcheck = false;
    nameInput.placeholder = 'Enter exact name';
    const addButton = node('button', 'sl-button', 'Friend', editor);
    addButton.type = 'submit';
    addButton.setAttribute('aria-label', 'Add friend by name');
    const priorityButton = node('button', 'sl-button', 'Priority', editor);
    priorityButton.type = 'button';
    priorityButton.setAttribute('aria-label', 'Mark priority by name');
    const savedTitle = positioned(saved, '', 11, 85, 293, 20, 'm10');
    const savedList = node('ul', 'sl-list', undefined, saved);
    Object.assign(savedList.style, { position: 'absolute', left: '11px', right: '11px', top: '109px', bottom: '81px', overflowY: 'auto' });
    const storageStatus = positioned(saved, '', 11, 278, 293, 22, 'm10');
    const actionStatus = positioned(saved, '', 11, 302, 293, 22, 'm10');
    actionStatus.setAttribute('role', 'status');
    listen(form, 'submit', event => {
        event.preventDefault();
        if (act('friends', api => api.add(nameInput.value))) nameInput.value = '';
    });
    listen(priorityButton, 'click', () => {
        if (act('friends', api => api.setPriority(nameInput.value, true))) nameInput.value = '';
    });

    function reconcilePlayers(list, rows, names, api) {
        const wanted = new Set(names);
        for (const [name, entry] of rows) {
            if (wanted.has(name)) continue;
            if (entry.row.contains(document.activeElement)) nameInput.focus({ preventScroll: true });
            entry.row.remove();
            rows.delete(name);
        }
        let next = list.firstElementChild;
        for (const name of names) {
            let entry = rows.get(name);
            if (!entry) {
                const row = node('li', 'sl-friend-row');
                const label = node('span', 'sl-name', name, row);
                label.title = name;
                const friendButton = node('button', 'sl-button', 'Friend', row);
                const priorityButton = node('button', 'sl-button', 'Priority', row);
                for (const [button, action] of [[friendButton, 'friend'], [priorityButton, 'priority']]) {
                    button.type = 'button';
                    button.dataset.playerName = name;
                    button.dataset.playerAction = action;
                }
                entry = { row, friendButton, priorityButton };
                rows.set(name, entry);
            }
            const friend = !!api && api.has(name);
            const priority = !!api && api.isPriority(name);
            entry.row.dataset.friend = String(friend);
            entry.row.dataset.priority = String(priority);
            entry.friendButton.setAttribute('aria-label', `${friend ? 'Remove friend' : 'Add friend'}: ${name}`);
            entry.friendButton.setAttribute('aria-pressed', String(friend));
            entry.priorityButton.setAttribute('aria-label', `${priority ? 'Clear priority' : 'Mark priority'}: ${name}`);
            entry.priorityButton.setAttribute('aria-pressed', String(priority));
            entry.friendButton.disabled = entry.priorityButton.disabled = !api;
            if (entry.row !== next) list.insertBefore(entry.row, next);
            next = entry.row.nextElementSibling;
        }
    }
    function playerClick(event) {
        const button = event.target.closest('button[data-player-name]');
        if (!button) return;
        const name = button.dataset.playerName;
        act('friends', api => button.dataset.playerAction === 'priority'
            ? api.setPriority(name, !api.isPriority(name))
            : api.has(name) ? api.remove(name) : api.add(name));
    }
    listen(rosterList, 'click', playerClick);
    listen(savedList, 'click', playerClick);

    function refreshPlayers(scan) {
        const api = ready('friends');
        nameInput.disabled = addButton.disabled = priorityButton.disabled = !api;
        const names = api ? [...new Set([...api.list(), ...api.priorityList()])].sort() : [];
        reconcilePlayers(savedList, savedRows, names, api);
        text(savedTitle, api ? `${api.size} friends · ${api.prioritySize} priority · visual only` : 'Player storage unavailable');
        text(storageStatus, api ? api.storageMessage : '');
        text(actionStatus, api ? api.actionMessage : '');
        storageStatus.title = storageStatus.textContent;
        actionStatus.title = actionStatus.textContent;
        const entities = ready('entities');
        if (!entities) { rosterNames = []; rosterError = ''; }
        else if (scan) {
            try {
                rosterNames = entities.getPlayers();
                rosterError = '';
            } catch (error) {
                rosterNames = [];
                rosterError = message(error);
            }
        }
        reconcilePlayers(rosterList, rosterRows, rosterNames, api);
        text(rosterStatus, rosterError ? `Roster error: ${rosterError}` : !entities ? 'Waiting for the game roster. Manual editing is available.' : rosterNames.length ? `${rosterNames.length} players · priority is visual only; friends stay excluded` : 'No other players available.');
    }

    function refresh(force = false, scan = false) {
        if (!opened || destroyed || refreshing) return;
        refreshing = true;
        try {
            refreshPreferences();
            for (const binding of bindings) {
                try { binding.update(ready(binding.id), force); }
                catch (error) { errors.set(binding.id, message(error)); binding.update(null, force); }
            }
            if (activeTab === 'Players') {
                try { refreshPlayers(scan); }
                catch (error) { errors.set('friends', message(error)); }
            }
            for (const entry of groups) {
                const status = core.status(entry.id);
                const error = errors.get(entry.id);
                const available = ready(entry.id);
                const value = error ? `Error: ${error}` : available ? 'Ready' : `${status.state === 'ready' ? 'stopped' : status.state}${status.message ? ` · ${status.message}` : ''}`;
                text(entry.status, available && !error ? '' : value);
                entry.status.title = value;
                entry.status.classList.toggle('sl-error', Boolean(error) || status.state === 'error');
            }
            let count = 0;
            const failures = [];
            for (const id of moduleIds) {
                if (ready(id)) count++;
                const status = core.status(id);
                if (status.state === 'error') failures.push(`${id}: ${status.message || 'Module error'}`);
            }
            const statusText = [menuError, popup ? '' : preferenceError, ...failures].filter(Boolean).join(' · ');
            text(alert, statusText);
            alert.hidden = !statusText;
            text(readiness, `${count}/${moduleIds.length} ready`);
            readiness.title = moduleIds.map(id => `${id}: ${core.status(id).state}`).join('\n');
        } finally {
            refreshing = false;
        }
    }

    function releasePointer() {
        if (!opened || !document.pointerLockElement) return;
        try {
            const result = document.exitPointerLock();
            if (result && typeof result.catch === 'function') result.catch(pointerFailure);
        } catch (error) { pointerFailure(error); }
    }
    function pointerFailure(error) {
        if (!opened || destroyed) return;
        menuError = `Could not release pointer lock: ${message(error)}. Press Escape.`;
        refresh();
    }
    let popover = typeof host.showPopover === 'function';
    if (popover) host.setAttribute('popover', 'manual');
    function mount() {
        const parent = document.fullscreenElement || document.body || document.documentElement;
        if (!parent || host.parentNode === parent) return;
        if (popover && host.matches(':popover-open')) host.hidePopover();
        parent.append(host);
    }
    function showLayer() {
        host.hidden = false;
        if (popover && !host.matches(':popover-open')) {
            try { host.showPopover(); }
            catch (error) {
                popover = false;
                host.removeAttribute('popover');
                menuError = `Top-layer display unavailable: ${message(error)}`;
            }
        }
    }
    function restoreFocus() {
        const canvas = core.canvas;
        if (!canvas || !canvas.isConnected || canvas.ownerDocument !== document) return;
        if (!canvas.hasAttribute('tabindex')) {
            canvas.setAttribute('tabindex', '-1');
            ownedTabindexes.add(canvas);
        }
        canvas.focus({ preventScroll: true });
    }
    function setOpen(value) {
        if (destroyed || opened === value) return;
        opened = value;
        // Native input is suspended before pointer lock or focus can change.
        core.setMenuOpen(value);
        if (value) {
            menuError = '';
            mount();
            showLayer();
            updateViewport();
            releasePointer();
            refresh(true, activeTab === 'Players');
            tabs.find(entry => entry.name === activeTab).button.focus({ preventScroll: true });
            timer = window.setInterval(() => refresh(false, activeTab === 'Players'), 750);
        } else {
            window.clearInterval(timer);
            timer = null;
            closePopup();
            drag = null;
            if (popover && host.matches(':popover-open')) host.hidePopover();
            host.hidden = true;
            rosterNames = [];
            restoreFocus();
        }
    }
    function keydown(event) {
        swallowCaptureClick = false;
        if (event.isComposing || event.keyCode === 229 || !opened) return;
        if (capture) {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (event.repeat) return;
            if (event.key === 'Escape') { stopCapture(); refresh(); }
            else if (event.code) captureKey(event.code);
            return;
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopImmediatePropagation();
            if (popup) closePopup();
            else setOpen(false);
        } else if (event.key === 'Tab') {
            const focusable = [...(popup || host).querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]')]
                .filter(element => element.tabIndex >= 0 && element.getClientRects().length);
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (!first) { event.preventDefault(); (popup || host).focus(); return; }
            if (!(popup || host).contains(document.activeElement) || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
                event.preventDefault();
                (event.shiftKey ? last : first).focus();
            }
        }
    }
    let scale = 1;
    let moved = false;
    let x = 0, y = 0, drag = null;
    function positionWindow() {
        x = Math.max(4, Math.min(x, Math.max(4, innerWidth / scale - 664)));
        y = Math.max(4, Math.min(y, Math.max(4, innerHeight / scale - 466)));
        windowElement.style.left = `${x}px`;
        windowElement.style.top = `${y}px`;
    }
    function updateViewport() {
        // Shrink further when the viewport cannot contain the 660x462 window.
        scale = Math.min(Math.max(.72, Math.min(innerWidth / 1580, innerHeight / 860)), 2.2,
            innerWidth / 668, innerHeight / 470);
        stage.style.width = `${innerWidth / scale}px`;
        stage.style.height = `${innerHeight / scale}px`;
        stage.style.transform = `scale(${scale})`;
        if (!moved) { x = Math.floor(innerWidth / scale * .248); y = Math.floor(innerHeight / scale * .218); }
        positionWindow();
        closePopup();
    }
    listen(windowElement, 'pointerdown', event => {
        if (event.button !== 0 || popup || event.target.closest('.tab,.help,.ub')) return;
        if (event.clientY / scale - y > 54) return;
        drag = { dx: event.clientX / scale - x, dy: event.clientY / scale - y };
        windowElement.setPointerCapture(event.pointerId);
    });
    listen(windowElement, 'pointermove', event => {
        if (!drag) return;
        x = event.clientX / scale - drag.dx;
        y = event.clientY / scale - drag.dy;
        moved = true;
        positionWindow();
    });
    listen(windowElement, 'pointerup', () => { drag = null; });
    listen(windowElement, 'lostpointercapture', () => { drag = null; });
    listen(window, 'pointerdown', event => {
        swallowCaptureClick = false;
        if (!capture || !opened) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        swallowCaptureClick = true;
        captureKey(`Mouse${event.button}`);
    }, { capture: true });
    for (const type of ['click', 'auxclick', 'contextmenu']) {
        listen(window, type, event => {
            if (!swallowCaptureClick) return;
            event.preventDefault();
            event.stopImmediatePropagation();
        }, { capture: true });
    }
    listen(window, 'blur', () => { stopCapture(); refresh(); });
    listen(document, 'visibilitychange', () => {
        if (document.hidden) { stopCapture(); refresh(); }
    });
    listen(host, 'contextmenu', event => event.preventDefault());
    listen(host, 'pointerdown', event => {
        if (popup && !popup.contains(event.target)) {
            event.preventDefault();
            event.stopImmediatePropagation();
            closePopup();
        }
    }, { capture: true });
    listen(window, 'resize', updateViewport);
    listen(window, 'keydown', keydown, { capture: true });
    for (const type of ['keydown', 'keyup', 'keypress']) {
        listen(window, type, event => {
            const target = event.target;
            if (!opened || !host.contains(target) || !(target instanceof Element)) return;
            if (!target.matches('input, textarea, select') && !target.isContentEditable) return;
            // Stop game capture handlers before they cancel native text editing.
            // Do not preventDefault: typing, IME and implicit form submission need it.
            event.stopImmediatePropagation();
        }, { capture: true });
    }
    listen(document, 'pointerlockchange', releasePointer);
    listen(document, 'fullscreenchange', () => {
        const focus = host.contains(document.activeElement) ? document.activeElement : null;
        mount();
        if (opened) {
            showLayer();
            updateViewport();
            releasePointer();
            (focus && focus.isConnected ? focus : tabs.find(entry => entry.name === activeTab).button).focus({ preventScroll: true });
            refresh();
        }
    });
    listen(document, 'focusin', event => {
        if (opened && !host.contains(event.target)) (popup || closeButton).focus({ preventScroll: true });
    });
    for (const event of ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'mousemove', 'click', 'dblclick', 'contextmenu', 'wheel', 'touchstart', 'touchmove', 'touchend']) {
        listen(host, event, event => event.stopPropagation());
    }
    listen(closeButton, 'click', () => setOpen(false));
    const unsubscribe = core.subscribe(id => {
        if (id === 'menu') { setOpen(Boolean(core.menuOpen)); return; }
        if (opened) refresh(false, id === 'entities' && activeTab === 'Players');
    });
    selectTab(activeTab);
    tabGlow.classList.add('anim');
    mount();
    updateViewport();
    if (core.menuOpen) setOpen(true);
    return Object.freeze({
        toggle() { setOpen(!opened); },
        close() { setOpen(false); },
        get open() { return opened; },
        destroy() {
            if (destroyed) return;
            setOpen(false);
            destroyed = true;
            window.clearInterval(timer);
            unsubscribe();
            controller.abort();
            for (const canvas of ownedTabindexes) {
                if (canvas.getAttribute('tabindex') === '-1') canvas.removeAttribute('tabindex');
            }
            ownedTabindexes.clear();
            rosterRows.clear();
            savedRows.clear();
            toggleTargets.clear();
            bindLabels.length = 0;
            host.remove();
        }
    });
}

// Source: starline/entry.js
window.starline?.stop?.();
const core = createStarlineCore();
registerFriends(core);
registerEntities(core);
registerFov(core);
registerScope(core);
registerThirdperson(core);
registerStrafe(core);
registerLegit(core);
registerRage(core);
registerNickname(core);
registerSpread(core);
registerAds(core);
registerAspect(core);
registerRespawn(core);
registerFiring(core);
createStarlinePreferences(core);
const menu = createStarlineMenu(core);
const api = Object.freeze({
    menu: () => menu.toggle(),
    get: core.get,
    status: core.status,
    get menuOpen() { return core.menuOpen; },
    stop() {
        core.stop();
        if (window.starline === api) delete window.starline;
    },
});
window.starline = api;
core.install(menu);

})();

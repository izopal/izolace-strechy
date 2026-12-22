# Витяг CSS з трьох сторінок додатка

Це тільки правила кнопок, вкладок, підказок, дуг-колод і шапок. Повні файли надто великі для чату.

## kancelar.html (вибрані CSS-правила)
```css
/* Layout: zamykací obrazovka, pak horní lišta se záložkami a jeden panel obsahu. Vzhled webu Izolace střechy (tmavě modrá, jantarová, Barlow). */
:root{--bg:#14233a;--panel:#1b3050;--panel2:#223a5c;--fg:#eef3fa;--muted:#9fb0c6;--line:rgba(238,243,250,.2);--amber:#e8891c;--red:#ff8a80;--green:#6fd08c;
 --display:'Barlow Condensed','Arial Narrow',Arial,sans-serif;--body:'Barlow',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;color-scheme:dark}
button,input,select,textarea{font:inherit;color:inherit}
.fb.al,.tb.al{position:relative}
.fb.al::after,.tb.al::after{content:"▲";position:absolute;top:2px;right:6px;font-size:13px;line-height:1;color:#e8891c;text-shadow:0 0 6px rgba(232,137,28,.7)}
.btn{display:inline-block;border:2px solid var(--amber);background:var(--amber);color:#1b1206;font:600 16px var(--body);padding:10px 16px;cursor:pointer;text-decoration:none}
.btn.g{background:transparent;color:var(--fg);border-color:var(--line)}
.btn.s{padding:6px 11px;font-size:14px}
.btn.r{border-color:var(--red);background:transparent;color:var(--red)}
.btn[disabled]{opacity:.5}
.btn:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,.tab:focus-visible{outline:3px solid var(--amber);outline-offset:1px}
.top{position:sticky;top:0;z-index:20;background:var(--bg);padding-top:env(safe-area-inset-top,0px);margin:0 -14px;padding-left:14px;padding-right:14px;border-bottom:2px solid var(--amber)}
.lst button{scroll-snap-align:start;display:flex;justify-content:space-between;gap:10px;text-align:left;border:0;border-bottom:1px solid var(--line);background:transparent;padding:9px 10px;cursor:pointer}
.lst button:active{background:var(--panel2)}
#toast{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:60;background:rgba(12,22,38,.94);border:1px solid rgba(255,255,255,.14);border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.4);font:600 14px/1.35 var(--body);padding:9px 14px;max-width:92%;opacity:0;pointer-events:none;transition:opacity .25s;text-align:center}
#toast.on{opacity:1}
/* --- плаваючі елементи (як у конструкторі) --- */
.tabs,.bar .btn,#lockbtn{display:none!important}
.top{position:static;border-bottom:1px solid var(--line)}
.fb{border:2px solid var(--amber);background:rgba(20,35,58,.94);color:var(--fg);font:700 9.5px/1 var(--display);letter-spacing:.06em;text-transform:uppercase;width:72px;height:54px;padding:3px 2px;border-radius:27px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;overflow:hidden}
.fb svg,.arc .tb svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.fb span{max-width:66px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fb{width:52px;height:52px;border:0;background:none;box-shadow:none;border-radius:50%;padding:0;color:var(--amber);overflow:visible}
.fb svg{width:32px;height:32px;stroke-width:2;filter:drop-shadow(0 2px 5px rgba(0,0,0,.85))}
.fb span{display:none}
.fb:active{transform:scale(.9)}
.fb[aria-expanded=true]{color:var(--amber);box-shadow:inset 0 2px 6px rgba(0,0,0,.6)}
.arcbd{position:fixed;top:0;right:0;bottom:0;left:0;inset:0;z-index:41}
.arcbd[hidden]{display:none}
.arc{position:fixed;left:0;right:0;bottom:0;height:calc(190px + env(safe-area-inset-bottom,0px));z-index:42;transform:translateY(108%);transition:transform .45s cubic-bezier(.5,0,.3,1);background:linear-gradient(180deg,rgba(10,20,36,0) 0%,rgba(10,20,36,.6) 38%,rgba(8,16,30,.96) 100%);touch-action:none;overflow:hidden}
.arc.open{transform:none;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.arc .mark{position:absolute;top:46px;left:50%;margin-left:-7px;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid var(--amber)}
.arc .tb{position:absolute;left:50%;top:74px;margin-left:-32px;width:64px;height:64px;border:2px solid var(--line);background:#1b3050;color:var(--fg);font:600 9.5px/1.1 var(--body);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-align:center;padding:3px 2px;border-radius:20px;cursor:pointer;will-change:transform,opacity;overflow:hidden}
.arc .tb span{max-width:58px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.arc .tb.pri{border-color:var(--amber)}
.arc .tb.cen{color:var(--amber);border-color:var(--amber);box-shadow:inset 0 2px 6px rgba(0,0,0,.5)}
.langsw button{border:1px solid var(--line);background:transparent;color:var(--muted);font:700 12px var(--display);letter-spacing:.08em;padding:6px 10px;cursor:pointer}
.langsw button[aria-pressed=true]{background:var(--amber);border-color:var(--amber);color:#1b1206}
.cnhint{position:fixed;z-index:60;display:none;pointer-events:none;padding:8px 14px;border-radius:14px;background:rgba(12,22,38,.94);border:1px solid rgba(255,255,255,.14);box-shadow:0 8px 24px rgba(0,0,0,.4);color:var(--fg);font:600 14px var(--body);white-space:nowrap;transition:opacity .14s}
.cnhint.ok{color:#7fe3a1}
.lockbar button{flex:none;display:flex;align-items:center;gap:6px;border:0;border-radius:11px;padding:9px 13px;font:600 14px var(--body);background:rgba(255,255,255,.1);color:var(--fg);cursor:pointer}
.lockbar.on button{background:var(--amber);color:#1b1206}
#lock .btn,#ov .btn{border-radius:14px;border:0;min-height:52px;width:100%;font:600 17px var(--body);letter-spacing:0;text-transform:none;display:flex;align-items:center;justify-content:center;gap:10px;text-align:center}
#lock .btn.g,#ov .btn.g{background:rgba(255,255,255,.1);color:var(--fg)}
#lock .btn:not(.g),#ov .btn:not(.g):not(.r){background:var(--amber);color:#1b1206}
#lock .btn.r,#ov .btn.r{background:rgba(255,138,128,.14);color:var(--red)}
body.view #main .btn{display:none!important}
body.guest #k-ed,body.guest #k-fa,body.guest #k-pdf,body.guest #k-snd,body.guest #k-cp,body.guest #f-pdf,body.guest #f-snd,body.guest #f-sv,body.guest #f-new,body.guest #a-paid,body.guest #a-send,body.guest #a-imp,body.guest #a-odb,body.guest #c-imp,body.guest #p-wk,body.guest #p-imp,body.guest #p-newd,body.guest #p-pdf,body.guest #p-xls,body.guest #p-pdf2,body.guest #p-xls2,body.guest #c-add,body.guest #c-list,body.guest #fi-add,body.guest #fi-addd,body.guest #d-bk,body.guest #d-pw,body.guest #t-snd,body.guest #t-pdf,body.guest #t-back,body.guest .fb:nth-child(2){display:none!important}
#lock .lkrow .btn{width:auto;flex:1}
#lock .btn svg,#lk-bio svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.pwrow button{right:6px;width:44px;height:44px;padding:0;display:grid;place-items:center;border-radius:12px;color:var(--muted)}
.pwrow button svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pwrow button{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:var(--muted);font:700 12px var(--display);letter-spacing:.06em;text-transform:uppercase;padding:10px 8px;cursor:pointer}
/* --- vytlačený styl jako domovská stránka (modrá na modré, vtlačené a vytlačené prvky) --- */
:root{--emb:#8fb0dc;--emb2:#5b7fae;--sh-out:-1px -1px 1px rgba(255,255,255,.1),1px 2px 3px rgba(0,6,20,.55);--sh-in:inset 2px 3px 7px rgba(0,6,20,.7),inset -1px -1px 2px rgba(255,255,255,.12);--tx:-1px -1px 0 rgba(255,255,255,.2),1.5px 2px 1.2px rgba(0,8,24,.8)}
.lst button{border-bottom:1px solid rgba(255,255,255,.06)}
.btn{border:0;border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(0,8,24,.12));color:var(--amber);box-shadow:var(--sh-out);text-shadow:var(--tx);letter-spacing:.03em}
.btn:active{box-shadow:var(--sh-in)}
.btn.g{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(0,8,24,.12));color:var(--emb)}
.btn.r{background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(0,8,24,.12));color:var(--red)}
#lock .btn:not(.g),#ov .btn:not(.g):not(.r){background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(0,8,24,.12));color:var(--amber)}
#lock .btn.g,#ov .btn.g{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(0,8,24,.12));color:var(--emb)}
#lock .btn.r,#ov .btn.r{background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(0,8,24,.12));color:var(--red)}
#lock .btn,#ov .btn{box-shadow:var(--sh-out)}
#lock .btn:active,#ov .btn:active{box-shadow:var(--sh-in)}
.top{border-bottom:0;box-shadow:0 2px 3px rgba(0,6,20,.45),0 1px 0 rgba(255,255,255,.07)}
.lockbar button{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(0,8,24,.12));box-shadow:var(--sh-out);color:var(--emb)}
.lockbar.on button{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(0,8,24,.12));color:var(--amber)}
.langsw button{border:0;border-radius:10px;background:rgba(0,8,24,.2);box-shadow:var(--sh-out);color:var(--emb2);text-shadow:var(--tx)}
.langsw button[aria-pressed=true]{background:rgba(0,8,24,.35);box-shadow:var(--sh-in);color:var(--amber)}
.arc .tb{border:0;border-radius:18px;background:rgba(27,48,80,.9);box-shadow:var(--sh-out);color:var(--emb)}
.arc .tb.pri{box-shadow:var(--sh-out),0 0 0 1px rgba(232,137,28,.5)}
.arc .tb.cen{box-shadow:var(--sh-in);color:var(--amber)}
#ov .btn.ix{position:absolute;top:12px;right:12px;width:40px;min-width:40px;height:40px;padding:0;margin:0;font-size:18px;line-height:1;display:flex;align-items:center;justify-content:center;z-index:3}
#ov .btn.ixok{top:12px;right:60px;min-height:40px;color:#e8891c}
#ov .btn.ixx{top:12px;right:12px;width:40px;min-width:40px;height:40px;min-height:40px;color:#e8891c}
#ov .btn.ixx svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;transition:transform .18s ease,color .18s ease}
#ov .btn.ixx:active svg{transform:rotate(90deg) scale(1.15)}
#ov .btn.ixx:hover{color:#e8891c}
#ov .btn.ixx:hover svg{transform:rotate(90deg) scale(1.15)}
#ov .btn.ixx svg{transition:none}
.stp{display:flex;gap:6px;margin-top:8px}
.stp button{flex:1;padding:8px 4px;border-radius:10px;border:0;background:rgba(255,255,255,.07);color:#9fb0c6;font:600 13px var(--body,sans-serif)}
.stp button.on{background:rgba(232,137,28,.25);color:#e8891c}
.krb .btn{min-width:40px;min-height:40px;padding:0;display:flex;align-items:center;justify-content:center}
.kt{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:4px -14px 10px;padding:0 14px}
.kt::-webkit-scrollbar{display:none}
.kt button{flex:none;border:0;border-radius:16px;padding:8px 13px;font:600 13px var(--body);background:rgba(255,255,255,.09);color:var(--fg);white-space:nowrap;cursor:pointer}
.kt button.on{background:var(--amber);color:#1b1206}
.kt,.stp{position:relative}
.kpw>button{position:relative;z-index:1}
.kt button,.stp button{transition:background-color .22s ease,color .22s ease}
.kbar{position:fixed;left:12px;right:12px;bottom:calc(max(14px,env(safe-area-inset-bottom,0px) + 8px) + 76px);z-index:39;display:flex;align-items:center;gap:8px;padding:8px 10px 8px 14px;border-radius:18px;background:rgba(14,30,52,.96);box-shadow:0 4px 18px rgba(0,0,0,.45)}
.kbar .btn{padding:10px 14px;margin:0}
.cb input[type=search]::-webkit-search-cancel-button,.cb input[type=search]::-webkit-search-decoration{-webkit-appearance:none;display:none}
.pk .wh-top button{font-size:15px;padding:6px}
.dl-b .btn{min-height:50px;width:100%;font:600 17px var(--body);letter-spacing:0;text-transform:none;border-radius:14px;padding:0 10px}
.wh-top button{background:none;border:0;font:600 17px var(--body,sans-serif);padding:10px 6px;color:#9fb0c6;cursor:pointer}
#ov #p-day .row.dr .btn{width:auto;flex:none;min-width:48px;min-height:44px;padding:8px 14px}
```

## vidhuky.html (вибрані CSS-правила)
```css
:root{--bg:#12263f;--bg2:#1b3050;--ink:#f3f6fa;--mut:#9fb0c6;--acc:#e8891c;--blu:#3b7dd8;--grn:#1f9d55;--ln:rgba(255,255,255,.12)}
button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.top{display:flex;gap:8px;flex-wrap:wrap}
:root{--btn:66px;--ih:60px}
.dk{min-width:150px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;height:82px;min-width:124px;padding:4px 14px 6px;border:0;border-radius:16px;background:transparent;color:#8fb0dc;box-shadow:none;white-space:nowrap;-webkit-tap-highlight-color:transparent;font:400 20px/1 'Marck Script','Snell Roundhand','Segoe Script','Brush Script MT',cursive;letter-spacing:.07em;text-shadow:-1px -1px 0 rgba(255,255,255,.22),1.5px 2px 1.2px rgba(0,6,20,.8)}
.dk svg{width:40px;height:40px;fill:currentColor;flex:none;filter:drop-shadow(-1px -1px 0 rgba(255,255,255,.22)) drop-shadow(1.5px 2px 1.2px rgba(0,6,20,.8))}
.dk[aria-expanded=true],.dk:active{color:#6f93c4;background:rgba(0,8,24,.3);box-shadow:inset 2px 3px 6px rgba(0,6,20,.75),inset -1px -1px 2px rgba(255,255,255,.12)}
.dk[aria-expanded=true]::after{content:"";position:absolute;left:22%;right:22%;bottom:5px;height:3px;border-radius:2px;background:var(--acc);box-shadow:0 0 6px rgba(232,137,28,.8)}
.arc{transition:none}
.arcbd{position:fixed;inset:0;z-index:29}
.arcbd[hidden]{display:none}
.arc{position:fixed;left:0;right:0;bottom:0;height:calc(190px + env(safe-area-inset-bottom,0px));z-index:30;transform:translateY(108%);transition:transform .45s cubic-bezier(.5,0,.3,1);background:linear-gradient(180deg,rgba(14,29,49,0) 0%,rgba(14,29,49,.78) 38%,#0e1d31 100%);touch-action:none;overflow:hidden}
.arc.open{transform:none;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.arc .mark{position:absolute;top:46px;left:50%;margin-left:-7px;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid var(--acc);filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}
.arc .tb{position:absolute;left:50%;top:76px;margin-left:calc(var(--btn) / -2);width:var(--btn);height:var(--ih);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px 1px;border:1px solid rgba(255,255,255,.16);border-radius:12px;background:rgba(27,48,80,.96);color:var(--ink);font:600 9.5px/1.1 system-ui,-apple-system,"Segoe UI",Arial,sans-serif;text-align:center;will-change:transform,opacity;box-shadow:0 4px 10px rgba(0,0,0,.35)}
.arc .tb svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.arc .tb.cen{color:var(--acc);box-shadow:inset 2px 3px 6px rgba(0,0,0,.5)}
.arc .tb.off svg,.arc .tb.off span{opacity:.4}
.arc .tb .bd0{top:-7px;right:-5px}
```

## konstruktor.html (вибрані CSS-правила)
```css
/* Layout: celoobrazovkové plátno, vlevo svislý panel nástrojů, vpravo panel akcí, dole zoom. Vzhled převzatý z projektu virtual-sity (zelené pozadí, měkké stíny tlačítek). */
:root{
  --bg:#22aa55; --ink:#eaf6ef; --muted:#9fc3b0; --panel:rgba(12,46,30,.94); --line:rgba(255,255,255,.16);
  --amber:#ffb84d; --warn:#ff8a80;
  --shadow:-2px -2px 5px rgba(255,255,255,.14),3px 3px 6px rgba(0,0,0,.38);
  --shadow-in:inset -3px -3px 6px rgba(255,255,255,.10),inset 3px 3px 7px rgba(0,0,0,.42);
  --btn:58px; --ih:60px; --gap:10px;
  color-scheme:dark;
}
.tb{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:var(--btn);min-height:var(--btn);padding:6px 2px;border:0;border-radius:12px;background:rgba(10,60,35,.78);color:var(--ink);box-shadow:var(--shadow);cursor:pointer;font:600 10px/1.1 system-ui,-apple-system,'Segoe UI',Arial,sans-serif;letter-spacing:.02em;text-align:center}
.tb svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.tb[aria-pressed="true"],.tb:active{box-shadow:var(--shadow-in);color:var(--amber)}
.tb:focus-visible,.zb:focus-visible,.lang:focus-visible,input:focus-visible,.cx:focus-visible{outline:3px solid var(--amber);outline-offset:2px}
.lang button{font:700 12px system-ui,sans-serif;padding:7px 10px;border:0;background:rgba(10,60,35,.45);color:var(--ink);cursor:pointer}
.lang button[aria-pressed="true"]{background:var(--ink);color:#0c2e1e}
.mp button{flex:none;height:44px;min-width:44px;padding:0 12px;border-radius:10px;border:0;background:rgba(255,255,255,.14);color:var(--ink);font:600 14px system-ui,sans-serif;cursor:pointer}
.mp button.go{background:var(--amber);color:#1b2a20}
.mp button:disabled{opacity:.4}
.mp .mt button{height:44px;width:44px;min-width:44px;padding:0;border-radius:12px;background:rgba(255,255,255,.94);color:#2b2a26;box-shadow:0 2px 8px rgba(0,0,0,.2);font:700 13px system-ui,sans-serif;display:grid;place-items:center}
.mp .mt button[hidden]{display:none}
.wk .wb button[hidden]{display:none}
.wk button{flex:1;height:54px;border-radius:14px;border:0;background:rgba(0,0,0,.65);color:#fff;font:700 16px system-ui,sans-serif}
.wk button.go{background:#e8891c;color:#1b1b1b}
.toast{position:absolute;left:50%;bottom:calc(max(14px,env(safe-area-inset-bottom,0px) + 8px) + 86px + 76px);transform:translateX(-50%);z-index:6;max-width:min(92%,520px);padding:9px 14px;border-radius:14px;background:var(--panel);border:1px solid rgba(255,255,255,.14);box-shadow:0 8px 24px rgba(0,0,0,.4);font:600 14px/1.35 system-ui,-apple-system,'Segoe UI',Arial,sans-serif;text-align:center;opacity:0;pointer-events:none;transition:opacity .25s}
.toast.on{opacity:1}
.toast b{color:var(--amber)}
.slsel button{flex:1;font:700 14px system-ui,sans-serif;padding:10px 6px;border:1px solid var(--line);background:rgba(0,0,0,.2);color:var(--ink);cursor:pointer;margin-left:-1px}
.slsel button[aria-pressed="true"]{background:var(--amber);color:#1b2a1f;border-color:var(--amber)}
.drum .tb{position:absolute;left:0;top:50%;height:var(--ih);min-height:0;margin-top:calc(var(--ih) / -2);padding:4px 1px;font-size:9.5px;letter-spacing:0;overflow:hidden;backface-visibility:hidden;will-change:transform,opacity}
:root{--btn:50px;--ih:54px}
.tb svg{width:24px;height:24px}
.toast{transition:none}
.size .tip{position:absolute;right:0;bottom:calc(100% + 8px);max-width:230px;padding:9px 14px;border-radius:14px;background:var(--panel);border:1px solid rgba(255,255,255,.14);color:var(--ink);font:600 14px/1.35 system-ui,-apple-system,'Segoe UI',Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)}
.size .tip[hidden]{display:none}
.dockrow .tb{width:auto;min-width:120px;height:56px;min-height:0;border-radius:16px;padding:6px 16px;font:400 26px/1 'Marck Script','Snell Roundhand','Segoe Script','Brush Script MT',cursive;letter-spacing:.09em;word-spacing:.12em;gap:0;white-space:nowrap;color:#33b063;-webkit-text-stroke:0;background:transparent;border:0;backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:none;text-shadow:-1px -1px 0 rgba(255,255,255,.6),1.5px 2px 1.2px rgba(0,55,25,.65)}
.dockrow .tb svg:not(.emb){display:none}
.dockrow .tb[aria-expanded="true"],.dockrow .tb:active{color:#1f8a47;background:rgba(0,60,25,.16);box-shadow:inset 2px 3px 6px rgba(0,45,20,.55),inset -1px -1px 2px rgba(255,255,255,.35);text-shadow:1px 1px 0 rgba(255,255,255,.5),-1px -1px 1.2px rgba(0,55,25,.7)}
.dockrow .tb[aria-expanded="true"] svg.emb,.dockrow .tb:active svg.emb{filter:drop-shadow(1px 1px 0 rgba(255,255,255,.5)) drop-shadow(-1px -1px 1.2px rgba(0,55,25,.7))}
.dockrow .tb{position:relative}
.arcbd{position:absolute;top:0;right:0;bottom:0;left:0;inset:0;z-index:7}
.arcbd[hidden]{display:none}
.arc{position:absolute;left:0;right:0;bottom:0;height:calc(190px + env(safe-area-inset-bottom,0px));z-index:8;transform:translateY(108%);transition:transform .45s cubic-bezier(.5,0,.3,1);background:linear-gradient(180deg,rgba(8,48,28,0) 0%,rgba(8,48,28,.55) 38%,rgb(15,70,40) 100%);touch-action:none;overflow:hidden}
.arc.open{transform:none;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.arc .mark{position:absolute;top:46px;left:50%;margin-left:-7px;width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:10px solid var(--amber);filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}
.arc .tb{position:absolute;left:50%;top:76px;margin-left:calc(var(--btn) / -2);height:var(--ih);min-height:0;padding:4px 1px;font-size:10px;will-change:transform,opacity}
.arc .tb.cen{color:var(--amber);box-shadow:var(--shadow-in)}
.arc .tb[aria-pressed="true"]:not(.cen){color:var(--ink);box-shadow:var(--shadow)}
/* ===== virtual-sity vzhled (zelené pozadí) + doplňky ===== */
:root{--font-ui:system-ui,-apple-system,'Segoe UI',Arial,sans-serif}
.exbtn button[disabled]{opacity:.6}
```

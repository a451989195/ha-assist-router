// Landscape dashboard. Entities and labels are supplied by the dashboard owner.
const style = `
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
:host{display:block;min-width:0;max-width:100%;width:100%;margin:0;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;background:#151931;color:white;font-variant-numeric:tabular-nums}
button,input{font:inherit;color:inherit}
button{background:none;border:0;padding:0;cursor:pointer;transition:transform .16s}
button:active{transform:scale(.965)}
svg{vertical-align:middle;flex-shrink:0}
h1,h2,p{margin:0}
button:focus-visible{outline:2px solid #208cff;outline-offset:1px}
#view{position:relative;margin:auto;overflow:hidden;width:100%;background:#151931 url(/assist_router/lake.jpg?v=3.4.0) center/cover}
#screen{position:absolute;left:0;top:0;width:1024px;height:768px;transform-origin:0 0;background-image:url(/assist_router/lake.jpg?v=3.4.0);background-position:center;background-size:cover;overflow:hidden;padding:17px 24px 22px;color:var(--ink);--radius:21px;--space:10px;--edge:inset 0 0 0 1px #ffffff55;--shadow:0 6px 16px #27335b0b;--sun:#f8a32b;--on:#fff;--onInk:#162031;--onMuted:#666a75;--control:#62778918;--iconBg:#e1eaf5a0;--glass:blur(24px) saturate(130%)}
#screen.b{--ink:#fff;--sub:#ffffffbb;--line:#ffffff1e;--tile:rgba(18,20,39,.54);--edge:inset 0 1px 0 #ffffff2e,inset 0 0 0 1px #ffffff12;--shadow:0 5px 15px #0b0a2312;--icon:#f4e8e1;--iconBg:#ffffff17;--accent:#ffb15a;--on:#fff8f0f7;--onInk:#402b21;--onMuted:#866956;--control:#ffffff17;--track:#ffffff32;--section:white;--wbg:linear-gradient(155deg,#352d4c77,#2e243e99);--glass:blur(14px) saturate(125%);--chip:#1d193851}
#screen:before{content:"";position:absolute;inset:0;pointer-events:none}
.b:before{background:linear-gradient(180deg,#151c4036,transparent 32%)}
main,header,.top{position:relative}
.top,.flex,.tile,.chip,.grp,.title,.side,.weatherhead,.mini,.switch,.hdr,.ctrl,.knob,.tempctl,.metas{display:flex;align-items:center}
.top{height:23px;font-size:13px;font-weight:560;justify-content:space-between;letter-spacing:.1px;padding:0 3px;color:var(--section)}
.top .grp{gap:6px}
.top .date{opacity:.8;font-weight:450;margin-left:7px}
.top svg{width:17px;height:17px}
.top .battery{width:25px}
header{height:79px;display:flex;justify-content:space-between;align-items:center;color:var(--section)}
h1{font-size:31px;letter-spacing:-1px;font-weight:660}
.title{gap:10px;white-space:nowrap}
.title svg{width:33px;height:33px}
.metas{gap:7px}
.chip{height:40px;padding:0 13px;gap:6px;border-radius:23px;background:var(--chip);box-shadow:var(--edge);font-weight:500;font-size:13px;white-space:nowrap;-webkit-backdrop-filter:var(--glass);backdrop-filter:var(--glass)}
.chip svg{width:18px;height:18px}
.chip .ico{color:var(--accent)}
.b .chip .ico{color:#ffcf8a}
.chip .green{color:#1da77c}
.b .green{color:#73eec5}
.side{gap:8px}
.energy{background:var(--on);color:var(--onInk);font-size:14px;padding:0 15px}
.energy svg:first-child{color:var(--accent)}
.side .round{width:40px;justify-content:center;padding:0}
main{display:grid;grid-template-columns:1.035fr 1fr 1.05fr;gap:18px}
.col{min-width:0}
h2{font-size:19px;color:var(--section);font-weight:640;line-height:28px;letter-spacing:-.5px;padding:0 3px;margin-bottom:12px;display:flex;align-items:center;gap:6px}
.b h2{text-shadow:0 1px 5px #25193e44}
h2 svg{width:14px;height:14px;opacity:.6}
h2 .meta{margin-left:auto;font-size:12px;font-weight:500;letter-spacing:0;opacity:.83}
.stack{display:grid;gap:var(--space);height:586px}
.left{grid-template-rows:390px 88px 88px}
.middle{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(6,1fr)}
.right{grid-template-rows:repeat(4,108px) 114px}
.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space)}
.panel{border-radius:var(--radius);background:var(--tile);box-shadow:var(--edge),var(--shadow);-webkit-backdrop-filter:var(--glass);backdrop-filter:var(--glass);min-width:0;position:relative;overflow:hidden}
.tile{padding:12px;gap:9px;width:100%;height:100%;text-align:left;position:relative}
.caption{font-size:14.5px;font-weight:590;white-space:nowrap;line-height:21px;letter-spacing:-.3px}
.sub{font-size:12px;font-weight:440;line-height:18px;margin-top:1px;color:var(--sub);white-space:nowrap;display:block}
.ico{width:24px;height:24px}
.sym{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;color:var(--icon);background:var(--iconBg);flex-shrink:0}
.sym .ico{width:23px;height:23px}
.on{background:var(--on);color:var(--onInk)}
.on .sub{color:var(--onMuted)}
.on .sym{color:#ed930d;background:#fff0cd}
.on .sym svg{fill:#ffbf3c;stroke:#e9910b}
.level{position:absolute;left:14px;right:14px;height:4px;border-radius:5px;bottom:12px;background:var(--track);pointer-events:none;overflow:hidden}
.on .level{background:#e9e3d9}
.level i{display:block;height:100%;background:var(--sun);border-radius:4px}
.dim .tile{padding-bottom:22px}
.rack{display:flex;flex-direction:column;justify-content:center;padding:12px 15px;gap:12px}
.hdr{gap:10px}
.grow{flex:1;min-width:0}
.rack .ctrl{margin-left:auto}
.ctrl{gap:6px}
.ctrl button,.ctrl>span{height:32px;width:34px;display:grid;place-items:center;border-radius:50%;background:var(--control)}
.ctrl svg{width:16px;height:16px}
.rack .level{position:static;height:5px}
.rack .level i{background:var(--accent)}
.ac{padding:12px 15px;display:flex;flex-direction:column;justify-content:space-between}
.ac .sym{width:36px;height:36px}
.ac.active .sym,.onair .sym{color:#0974e2;background:#daefff}
.b .ac.active .sym{background:#65d6f32c;color:#8bedff}
.ac .temp{font-size:26px;font-weight:500;letter-spacing:-1px}
.ac .temp.off{font-size:21px;color:var(--sub)}
.ac .hdr{width:100%;text-align:left}
.ac .sub{margin:0}
.ac .ctrl{justify-content:space-between;gap:10px}
.ac .ctrl button{border-radius:14px;flex:1;width:auto;display:flex;gap:5px;justify-content:center;font-size:12px;font-weight:500;height:32px}
.ac .ctrl .power{background:var(--accent);color:white;flex:1.3}
.b .ac .power{color:#122031}
.ac .ctrl .mode{flex:1.28}
.ac .ctrl .more{flex:1.55}
.ac .ctrl button svg{width:17px;height:17px}
.ac .ctrl button:disabled{opacity:.37;cursor:default}
.curtain{padding:12px;display:flex;flex-direction:column;justify-content:space-around;gap:10px}
.curtain .ctrl{justify-content:space-between}
.curtain .ctrl button{width:32%;border-radius:14px}
.curtain .hdr{gap:8px;text-align:left}
.curtain .sym{color:var(--accent)}
.weather{padding:15px 16px;color:white;background:var(--wbg);display:flex;flex-direction:column;justify-content:space-between;isolation:isolate}
.weather:before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at right top,#ffffff33,transparent 58%),linear-gradient(180deg,transparent,#044b9161)}
.b .weather:before{background:linear-gradient(#6239490f,#151b3780)}
.weatherhead{justify-content:space-between}
.weatherhead>div{min-width:0}
.city{font-size:16px;font-weight:570;display:flex;align-items:center;gap:5px}
.city svg{width:14px;height:14px}
.weather-source{font-size:10px;line-height:13px;flex-shrink:0;text-align:right;color:inherit}
.weather-source a{color:inherit;text-decoration:underline}
.current{font-size:55px;font-weight:300;letter-spacing:-2px;line-height:1.1;margin:5px 0}
.tempdesc{display:flex;align-items:center;gap:10px}
.tempdesc span{font-size:16px;white-space:nowrap}
.minmax{font-size:12.5px;font-weight:500}
.bigicon{height:93px;width:107px;overflow:visible;filter:drop-shadow(0 6px 9px #153b6118)}
.hourly{display:flex;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;padding:12px 0;gap:0;border-bottom:1px solid #ffffff36;border-top:1px solid #ffffff36}
.hourly::-webkit-scrollbar{display:none}
.hourly div,.week>div{display:grid;justify-items:center;gap:6px;flex:0 0 16.666%;scroll-snap-align:start;font-size:12px;line-height:15px}
.hourly b{font-size:15px;font-weight:540}
.weather .wi{width:25px;height:25px;overflow:visible}
.hourly small{font-size:11px;opacity:.8}
.week{display:flex}
.week>div{flex:0 0 14.285%;gap:7px}
.week .wi{width:23px;height:23px}
.chart{position:relative;height:76px}
.chart svg{width:100%;height:100%}
.chart label{position:absolute;transform:translate(-50%,-50%);font-size:12px;font-weight:560}
.chartbox{display:flex;flex-direction:column;gap:4px}
.strip{display:grid;grid-template-columns:42px 28px 38px 1fr 34px;gap:7px;align-items:center;height:25px;font-size:12px}
.strip .wi{width:20px;height:20px}
.strip .tr{height:5px;border-radius:5px;background:var(--track);position:relative}
.tr i{position:absolute;top:0;height:100%;background:linear-gradient(90deg,#6dc7f4,#f3c15d);border-radius:4px}
.strip span:nth-child(3){color:var(--sub);text-align:right}
.strip b{font-weight:550;text-align:right}
@media(prefers-reduced-motion:reduce){
*{transition:none!important}}
#screen.portrait{width:768px;height:1024px;padding:20px 24px;overflow:auto;scrollbar-width:none}
.portrait main{grid-template-columns:1fr 1fr}
.portrait .col:last-child{grid-column:1/3}
.portrait .right{grid-template-columns:repeat(3,1fr);height:auto;grid-template-rows:repeat(2,105px)!important}
.portrait .right .pair{display:contents}
.portrait h1{font-size:24px}
.portrait .chip{padding:0 10px;font-size:12px;gap:4px}
.portrait .chip:nth-child(3){display:none}
.portrait .side .round{display:none}
.portrait .curtain{padding:12px 15px}
.portrait .metas{gap:6px}
.portrait .title{gap:6px}
.portrait .title svg{width:25px}
.portrait header{height:72px}
.portrait .stack.middle,.portrait .stack.left{height:576px}
.portrait .stack.left{grid-template-rows:380px 88px 88px}
.hourly,.weatherhead,.chartbox,.weather>.strips{flex-shrink:0}
.ac .ctrl button{white-space:nowrap}
.ac .ctrl [data-act="mode"],.ac .ctrl [data-act="ac"]{flex:1.35}
.ac.active .ctrl [data-act="ac"]{background:var(--accent);color:white}
.b .ac.active .ctrl [data-act="ac"]{color:#1e2731}
.portrait .ac .ctrl{gap:5px}
.portrait .ac .ctrl button{gap:3px}
.portrait .ac .ctrl button svg{width:14px;height:14px}
.portrait .ac .ctrl [data-act="mode"],.portrait .ac .ctrl [data-act="ac"]{flex:1.55}
.portrait .ac{padding:11px}
.portrait .weatherhead{max-height:96px}
.portrait .hourly{padding:7px 0}
.portrait .hourly div{gap:4px}
.b .energy svg{color:#915c2b!important}
.b .top,.b header{ text-shadow:0 1px 8px #2119362b }
:host{--tap:44px;line-height:normal}
#view{height:100vh;height:100dvh;overflow-x:hidden;overflow-y:auto;overscroll-behavior-y:contain;min-width:0;max-width:100%;-webkit-overflow-scrolling:touch}
#screen{-webkit-text-size-adjust:100%;text-size-adjust:100%}
#screen button{touch-action:manipulation}
button[disabled]{opacity:.42;cursor:default}
.tile .caption,.hdr .caption{overflow:hidden;text-overflow:ellipsis}
.on .level{background:#ddc9b5}.level{display:block}
.slide{position:absolute;bottom:0;left:0;right:0;width:100%;height:31px;cursor:pointer;margin:0;padding:0 13px;background:transparent;appearance:none;-webkit-appearance:none}
.slide::-webkit-slider-runnable-track{background:transparent;height:5px}
.slide::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;border-radius:9px;background:transparent;width:12px;height:12px;margin-top:-4px}
.slide:active::-webkit-slider-thumb{background:white;box-shadow:0 0 4px #38230677}
.slide::-moz-range-thumb{background:transparent;border:0}
.dim .tile{height:calc(100% - 30px);padding:10px 12px 0}
.dim .level{bottom:13px;height:5px}
.rack .level{height:5px;position:absolute;bottom:13px}
.rack{justify-content:flex-start;padding-top:11px}
#screen .ctrl button{position:relative;height:36px}
.ctrl button:before{content:"";position:absolute;inset:-4px -2px}
#screen .ctrl button.sel{background:#ffd087;color:#30220d}
#screen .ctrl .hv{flex:1.3}
#screen .ctrl .hv svg{width:15px;height:15px}
.portrait .curtain{padding:8px 13px;gap:5px}
button.weatherhead{text-align:left;width:100%}
.sub{overflow:hidden;text-overflow:ellipsis}
.hint{position:absolute;bottom:23px;left:50%;transform:translateX(-50%);background:#151424ed;color:white;border-radius:24px;padding:12px 20px;pointer-events:none;font-size:15px}
.hint:empty{display:none}
.sym[data-act]{cursor:pointer}
#screen .chip{font-size:13px}
#screen.portrait .chip{font-size:12px}
#screen .warn{color:#ffbd78}
#screen .chip.warn{background:#5c2b30c9;color:#ffe2b5}
.tempdesc span{font-size:15px}
.nowday{font-size:12px}
/* Desktop browsers render the cards at native CSS sizes, rather than
   stretching the tablet's fixed-size landscape layout. */
#screen.desktop{position:relative;width:100%;max-width:1640px;height:100%;min-height:720px;margin:0 auto;display:flex;flex-direction:column;overflow:visible;background:none;transform:none;padding:17px 24px 22px}
#screen.desktop.b{--tile:rgba(18,20,39,.64);--glass:blur(12px) saturate(120%)}
.desktop .top{flex-shrink:0}
.desktop header{height:auto;min-height:79px;flex-shrink:0;flex-wrap:wrap;gap:10px}
.desktop main{flex:1;min-height:0;grid-template-columns:minmax(0,1.035fr) minmax(0,1fr) minmax(0,1.05fr);gap:18px;align-items:stretch}
.desktop .col{display:flex;flex-direction:column;min-height:0}
.desktop .stack{flex:1;height:auto;min-height:0}
.desktop .left{grid-template-rows:minmax(345px,1fr) 88px 88px}
.desktop .middle{grid-template-rows:repeat(6,minmax(74px,1fr))}
.desktop .right{grid-template-rows:repeat(4,minmax(98px,1fr)) minmax(104px,1fr)}
.desktop .weather{padding:12px 14px}
.desktop .current{font-size:50px;line-height:1;margin:3px 0}
.desktop .bigicon{height:80px;width:92px}
.desktop .hourly{padding:8px 0}
.desktop .hourly div,.desktop .week>div{gap:4px}
.desktop .chart{height:72px}
.desktop .weather-source{font-size:11px}
.desktop .sub{color:#ffffffd1}
.desktop .on .sub{color:var(--onMuted)}
/* In a panel the custom element can have display:contents. Only the inner
   viewport has a reliable box. Narrow layouts flow without a scaled canvas. */
.jump{display:none}
#screen.compact{position:relative;width:100%;height:auto;min-height:100%;padding:12px 14px max(24px,env(safe-area-inset-bottom));background:none;overflow:visible}
.compact .top{display:none}
.compact header{height:auto;flex-wrap:wrap;gap:10px;padding:0 1px}
.compact .metas{gap:6px}
.compact .metas .chip:nth-child(3){display:flex}
.compact .title h1{font-size:24px}
.compact .title svg{width:26px}
#screen.compact .chip{font-size:12px;padding:0 10px;height:40px;justify-content:center}
.compact .chip svg{width:16px;height:16px}
.compact .jump{display:grid;position:sticky;top:4px;z-index:3;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;border-radius:16px;padding:3px;background:#201933be;margin:12px 0}
.compact .jump button{height:39px;font-weight:550;border-radius:14px;font-size:14px;color:white}
.compact .jump button:active{background:#ffffff36}
.compact h2{font-size:18px;margin-bottom:8px}
.compact main{gap:14px}
.compact .col{scroll-margin-top:10px}
.compact .ac .ctrl{gap:6px}
.compact .right .ac{padding:10px 12px}
.compact .tile,.compact .dim .tile{padding-left:10px;padding-right:10px;gap:7px}
.compact .curtain{padding:10px}
.compact .hourly{touch-action:pan-x pan-y}
.compact .hint{position:sticky;bottom:16px;display:table;margin:auto;left:auto;transform:none}
.compact .hint:empty{display:none}
.compact.portrait .right{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(3,109px)!important}
.compact.portrait .stack.left{grid-template-rows:380px 88px 88px}
.compact.portrait header{flex-wrap:nowrap}
.compact.portrait .side .round{display:none}
.compact.portrait .metas .chip:nth-child(4){display:none}
#screen.compact.portrait .chip{padding:0 8px}
.compact.portrait .energy svg:last-child{display:none}
.compact.portrait .title{white-space:nowrap}
.compact.portrait .jump{margin:8px 0}
.phone main{display:block}
.phone .col+.col{margin-top:20px}
.phone .metas{order:3;width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.phone .stack.left{grid-template-rows:365px 88px 88px;height:auto}
.phone .weatherhead{height:90px}
.phone .weather{padding:12px}
.phone .hourly{padding:8px 0}
.phone .hourly div{gap:4px}
.phone .rack .ctrl button{width:39px}
.phone .ac .ctrl button{font-size:14px}
#screen.small{padding-left:9px;padding-right:9px;--space:7px}
#screen.small .chip{padding:0 5px;gap:4px}
.small .sym{width:30px;height:30px}
.small .caption{font-size:13px}
.small .curtain .hdr,.small .rack .hdr{gap:5px}
.small .rack{padding-left:10px;padding-right:10px}
.small .current{font-size:45px}
.small .bigicon{width:82px}
.small .tile,.small .dim .tile{padding-left:7px;padding-right:7px;gap:5px}
.small .curtain{padding:7px}
@media(prefers-reduced-transparency:reduce){#screen.b{--tile:#252337;--glass:none}}
`;
const symbols={
ev:'<rect x="4" y="3" width="10" height="18" rx="2"/><path d="M7 6h4m-4 4h4m3 2h2c2 0 3 2 3 4v2h2V7l-3-3m-1 3h4"/>',
flame:'<path d="M12 2c2 5 1 7 4 10 2-3 3-4 3-4 5 7 2 14-7 14-8 0-11-8-5-14 0 5 2 5 3 4 1-3 2-7 2-10Z"/>',
home:'<path d="M2 11 12 2l10 9M5 10v10a1 1 0 0 0 1 1h4v-7h4v7h4a1 1 0 0 0 1-1V10" stroke-width="2.4"/>',
bulb:'<path d="M9 16c0-3-3.5-4.4-3.5-8a6.5 6.5 0 0 1 13 0c0 3.6-3.5 5-3.5 8ZM9.5 19h5M11 22h2"/>',
ceiling:'<path d="M3 6h18v2c0 3-2 5-5 5H8c-3 0-5-2-5-5ZM12 16v4M5 15l-2 3M19 15l2 3"/>',
lamp:'<path d="M12 2v6M3 15a9 7 0 0 1 18 0ZM9 16a3 3 0 1 0 6 0"/>',
desk:'<path d="M9 4h6l4 10H5ZM12 14v6M8 21h8M17 14v4"/>',
strip:'<rect x="2" y="7" width="20" height="7" rx="2"/><path d="M5 18v2m7-2v2m7-2v2M5 10h1m5 0h2m5 0h1"/>',
air:'<rect x="2" y="4" width="20" height="11" rx="3"/><path d="M5 12h14M16 8h2M7 17l-1 3m6-3v4m5-4 1 3"/>',
curtain:'<path d="M2 4h20M4 4v16h6c-2-5-2-7-2-7 2-1 3-6 3-9M20 4v16h-6c2-5 2-7 2-7-2-1-3-6-3-9M4 13h4m8 0h4"/>',
rack:'<path d="M2 4h20M5 4v4h14V4M12 13c0-2 2-1 2-3M12 13l-9 5v1h18v-1Z"/>',
fan:'<circle cx="12" cy="12" r="2"/><path d="M10 10C4 6 9 1 13 2q3 1 0 8M14 10c4-6 9-1 8 3q-1 3-8 0M14 14c6 4 1 9-3 8q-3-1 0-8M10 14c-4 6-9 1-8-3q1-3 8 0"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
battery:'<rect x="2" y="6" width="18" height="12" rx="3"/><path d="M22 11v2M5 9h11v6H5Z" fill="currentColor" stroke="none"/>',
ipad:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M10 19h4"/>',
chart:'<path d="M4 20V10m6 10V4m6 16v-7m5 7V7" stroke-width="3.4"/>',
chev:'<path d="m9 5 7 7-7 7" stroke-width="2.5"/>',dots:'<path d="M5 12h.1m6.9 0h.1m6.9 0h.1" stroke-width="3.5"/>',
wifi:'<path d="M2 8q10-8 20 0M5 12q7-6 14 0m-11 4q4-4 8 0m-4 3h.1" stroke-width="2.6"/>',
location:'<path d="m3 10 18-7-7 18-3-8Z" fill="currentColor"/>',
up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
power:'<path d="M12 2v9M7 5a9 9 0 1 0 10 0"/>',plus:'<path d="M5 12h14m-7-7v14"/>',minus:'<path d="M5 12h14"/>',
snow:'<path d="M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4M21 13l-4 2 1 4M6 19l1-4-4-2M18 5l-1 4 4 2"/>',
left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
};
const icon=(id,extra='')=>'<svg class="ico '+extra+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[id]+'</svg>';
const sym=id=>'<span class="sym">'+icon(id)+'</span>';
function wi(type,big=false){
 const cloud='<path d="M17 62C0 61 1 37 17 36C22 13 50 14 56 34C77 33 80 62 60 62Z" fill="url(#cloud)"/>';
 const sun='<circle cx="38" cy="36" r="22" fill="url(#sun)"/>';
 const rays=Array.from({length:10},(_,i)=>'<rect x="36" y="3" rx="2" width="4" height="7" fill="#ffcc56" transform="rotate('+i*36+' 38 36)"/>').join('');
 const moon='<path d="M50 9A29 29 0 1 0 68 52A29 29 0 0 1 50 9" fill="url(#moon)"/>';
 const rain='<path d="M19 55l-5 11m19-11-5 11m19-11-5 11m19-11-5 11" stroke="#59c8ff" stroke-width="6" stroke-linecap="round"/>';
 const mix='<g transform="translate(31 -1) scale(.68)">'+(type===2?moon:sun)+'</g>'+cloud;
 if(type===6) return '<svg class="'+(big?'bigicon':'wi')+'" viewBox="0 0 78 74"><g transform="translate(0 -12)">'+cloud+'</g><path d="M8 57h50M21 67h48" stroke="#deefff" stroke-width="5" stroke-linecap="round"/></svg>';
 if(type===7) return '<svg class="'+(big?'bigicon':'wi')+'" viewBox="0 0 78 74"><g transform="translate(0 -15)">'+cloud+'</g><path d="M39 37 26 55h10l-5 17 23-25H43l6-10" fill="#ffcf42"/></svg>';
 if(type===8) return '<svg class="'+(big?'bigicon':'wi')+'" viewBox="0 0 78 74"><g transform="translate(0 -13)">'+cloud+'</g><g fill="white"><circle cx="16" cy="60" r="5"/><circle cx="36" cy="66" r="5"/><circle cx="56" cy="60" r="5"/></g></svg>';
 return '<svg class="'+(big?'bigicon':'wi')+'" viewBox="0 0 78 74">'+([sun+rays,mix,mix,moon,cloud,'<g transform="translate(0 -13)">'+cloud+'</g>'+rain][type])+'</svg>'
}
function defs(){
const grad=(id,a,b)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0.35" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
return '<svg style="position:absolute;width:0;height:0"><defs>'+grad('sun','#fff29e','#ffa625')+grad('cloud','#fff','#cce3f8')+grad('moon','#fffde4','#ffdc85')+'</defs></svg>';
}

const fixtures=['ceiling','lamp','ceiling','desk','lamp','strip','ceiling','lamp','desk','strip','bulb','bulb'];
const types=['light','sensor','sensor','sensor','sensor','sensor','weather','cover','climate','climate',...fixtures.map(()=>'light'),'climate','climate','climate','climate','cover','cover'];
const words={sunny:'晴','clear-night':'晴夜',cloudy:'阴',partlycloudy:'多云',fog:'雾',rainy:'雨',pouring:'大雨','lightning-rainy':'雷雨',lightning:'雷电',hail:'冰雹',snowy:'雪','snowy-rainy':'雨夹雪'};
const esc=x=>String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const valid=Number.isFinite;
const deg=n=>valid(n)?Math.round(n)+'°':'—';
const pct=n=>valid(n)?Math.round(n)+'%':'—';
const week='日一二三四五六';
const modes={off:'已关闭',cool:'制冷',heat:'制热',dry:'除湿',fan_only:'送风',auto:'自动'};
function glyph(c,big=false){
 const t={sunny:0,partlycloudy:1,'clear-night':3,cloudy:4,rainy:5,pouring:5,fog:6,lightning:7,'lightning-rainy':7,hail:8,snowy:8,'snowy-rainy':8}[c];
 return typeof t==='number'?wi(t,big):'—';
}
function chart(rows){
 if(!rows.length)return '<div class="sub">暂无七天预报</div>';
 const vals=rows.flatMap(r=>[r.templow,r.temperature]).filter(valid);
 const lo=Math.min(...vals),hi=Math.max(...vals);
 let lines='',text='';
 ['temperature','templow'].forEach((k,j)=>{
   let prev=null;
   rows.forEach((r,i)=>{
    if(!valid(r[k])){prev=null;return}
    const x=i*40+20,y=20+(hi-r[k])*36/(hi-lo||1),color=j?'#91ddff':'#ffdc83';
    if(prev!==null)lines+=`<path d="M${x-40} ${prev} C${x-20} ${prev} ${x-20} ${y} ${x} ${y}" stroke="${color}" fill="none" stroke-width="2.5"/>`;
    lines+=`<circle cx="${x}" cy="${y}" r="3" fill="${color}"/>`;
    text+=`<label style="left:${x/2.8}%;top:${y+(j?13:-13)}px">${deg(r[k])}</label>`;
    prev=y;
   });
 });
 return '<div class="chartbox"><div class="week">'+rows.map((r,i)=>'<div>'+(i?'周'+week[new Date(r.datetime).getDay()]:'今天')+glyph(r.condition)+'</div>').join('')+'</div><div class="chart"><svg viewBox="0 0 280 76" preserveAspectRatio="none">'+lines+'</svg>'+text+'</div></div>';
}
function column(name,cls,s,meta=''){return '<section class="col"><h2>'+name+'<span class="meta">'+meta+'</span></h2><div class="stack '+cls+'">'+s+'</div></section>'}
function action(i,a){return 'data-i="'+i+'" data-act="'+a+'"'}
function btn(i,a,body,label,enabled=true,cls=''){
 return `<button class="${cls}" ${action(i,a)} aria-label="${esc(label)}" ${enabled?'':'disabled'}>${body}</button>`;
}
function slider(i,label,val,enabled){
 return `<div class="level"><i style="width:${val}%"></i></div><input class="slide" data-i="${i}" aria-label="${esc(label)}" type="range" min="0" max="100" value="${val}" ${enabled?'':'disabled'}>`;
}

class AssistLake extends HTMLElement{
 constructor(){
   super();this.attachShadow({mode:'open'}).innerHTML='<style>'+style+'</style><div id="view"><div id="screen" class="b"></div></div>';
   this.screen=this.shadowRoot.querySelector('#screen');
   this.view=this.screen.parentElement;
   this.daily=[];this.hourly=[];this.version=0;this.subs=[];this.pending=new Set();
   this.resize=()=>this.fitLakeViewport();
   this.observer=new ResizeObserver(this.resize);
   // HA can insert its toolbar after the panel has measured itself.
   this.visibility=new IntersectionObserver(this.resize,{threshold:[0,1]});
   this.screen.addEventListener("click",e=>{
     const jump=e.target.closest("button[data-jump]");
     if(jump){
       const col=this.screen.querySelectorAll(".col")[Number(jump.dataset.jump)];
       this.view.scrollTop=Math.max(0,col.getBoundingClientRect().top-this.view.getBoundingClientRect().top+this.view.scrollTop-jump.parentElement.offsetHeight-12);
       return;
     }
     const item=e.target.closest("button[data-act]");
     if(item)this.run(Number(item.dataset.i),item.dataset.act);
   });
   this.screen.addEventListener("input",e=>{
     if(!e.target.matches(".slide"))return;
     this.drag=true;
     e.target.previousElementSibling.firstChild.style.width=e.target.value+"%";
     e.target.parentElement.querySelector(".sub").textContent=e.target.value+"%";
   });
   this.screen.addEventListener("change",e=>{
     if(!e.target.matches(".slide"))return;
     this.drag=false;
     this.run(Number(e.target.dataset.i),"set",Number(e.target.value));
   });
   this.screen.addEventListener("pointerup",()=>{
     setTimeout(()=>{if(this.drag){this.drag=false;this.render()}},100);
   });
   this.screen.addEventListener("pointercancel",()=>{if(this.drag){this.drag=false;this.render()}});
   this.screen.addEventListener("contextmenu",e=>{
     const tile=e.target.closest("button[data-act='toggle']");
     if(tile){e.preventDefault();this.info(Number(tile.dataset.i))}
   });
 }
 setConfig(cfg){
   if(!Array.isArray(cfg.entities)||cfg.entities.length!==types.length||!types.every((t,i)=>typeof cfg.entities[i]==="string"&&cfg.entities[i].startsWith(t+".")))throw Error("首页设备配置不完整");
   this.stop();this.daily=[];this.hourly=[];this.cfg=cfg;this.start();this.render();
 }
 set hass(h){
   const prev=this.h;this.h=h;
   if(!this.cfg)return;
   if(prev?.connection!==h.connection){this.stop();this.start()}
   if(!prev||this.cfg.entities.some(id=>prev.states[id]!==h.states[id]))this.render();
 }
 connectedCallback(){
   this.visibility.observe(this.view);this.observer.observe(this.view);window.addEventListener("resize",this.resize);
   window.visualViewport?.addEventListener("resize",this.resize);
   this.timer=setInterval(()=>{this.clock();this.fitLakeViewport()},30000);
   this.start();this.render();this.fitLakeViewport();
 }
 disconnectedCallback(){
   this.visibility.disconnect();this.observer.disconnect();window.removeEventListener("resize",this.resize);
   window.visualViewport?.removeEventListener("resize",this.resize);
   clearInterval(this.timer);this.stop();
 }
 stop(){this.version++;this.active=false;this.subs.splice(0).forEach(fn=>fn())}
 start(){
   if(!this.isConnected||this.active||!this.h||!this.cfg)return;
   this.active=true;
   const ver=this.version;
   for(const kind of ['hourly','daily']){
     this.h.connection.subscribeMessage(msg=>{
       if(ver!==this.version)return;
       this[kind]=(msg.forecast||[]).slice(0,kind==='daily'?7:24);
       this.render();
     },{type:'weather/subscribe_forecast',forecast_type:kind,entity_id:this.cfg.entities[6]}).then(off=>{
       if(ver===this.version)this.subs.push(off);else off();
     }).catch(()=>{if(ver===this.version){this[kind]=[];this.render()}});
   }
 }
 // Lovelace assigns a string to the card layout property.
 fitLakeViewport(){
   const rect=this.view.getBoundingClientRect();
   const w=this.view.clientWidth;
   if(!w)return;
   const viewport=window.visualViewport;
   const height=viewport?.scale===1?viewport.height:window.innerHeight;
   const h=Math.max(180,Math.floor(height-Math.max(0,rect.top)));
   const finePointer=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
   const portrait=w>=740&&h>=885&&w/h<1.04;
   const compact=finePointer||(!portrait&&(w<940||h<560));
   this.view.style.height=h+'px';
   if(finePointer&&w>=940){
     this.screen.className='b desktop';
     this.screen.style.transform='none';
     this.screen.style.top='0';
     this.view.style.overflowY='auto';
     return;
   }
   if(compact){
     this.screen.className='b compact '+(w<640?'phone':'portrait')+(w<360?' small':'');
     this.screen.style.transform='none';
     this.screen.style.top='0';
     this.view.style.overflowY='auto';
     return;
   }
   const base=portrait?768:1024,bh=portrait?1024:768;
   const sx=w/base,sy=Math.max(.76*sx,Math.min(h/bh,1.12*sx));
   this.screen.className=portrait?'b portrait':'b';
   this.screen.style.transform='scale('+sx+','+sy+')';
   this.view.style.overflowY=bh*sy>h+1?'auto':'hidden';
   this.screen.style.top=Math.max(0,(h-bh*sy)/2)+'px';
 }
 state(i){return this.h.states[this.cfg.entities[i]]}
 attr(i){return this.state(i)?.attributes||{}}
 ok(i){return !!this.state(i)&&!['unavailable','unknown'].includes(this.state(i).state)}
 canDim(i){
   const modes=this.attr(i).supported_color_modes;
   return i>=10&&i<10+fixtures.length&&Array.isArray(modes)&&
     modes.some(mode=>['brightness','color_temp','hs','xy','rgb','rgbw','rgbww','white'].includes(mode));
 }
 allLightsOff(){return fixtures.every((_,i)=>this.state(i+10)?.state==='off')}
 name(i){return esc(this.cfg.labels?.[i]||this.attr(i).friendly_name||'设备')}
 battery(i){return this.ok(i)?pct(Number(this.state(i).state)):'—'}
 info(i){this.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:this.cfg.entities[i]}}))}
 async run(i,a,v){
   if(!this.cfg.entities[i])return;
   if(a==='info'){this.info(i);return}
   if(a==='energy'){
     if(/^\/[\w-]+\/[\w-]+$/.test(this.cfg.energy)){
       history.pushState(null,'',this.cfg.energy);
       window.dispatchEvent(new Event('location-changed'));
     }return;
   }
   if(!this.ok(i)||this.pending.has(i))return;
   const domain=types[i],attrs=this.attr(i),data={entity_id:this.cfg.entities[i]};
   let service;
   if(domain==='light'){
     if(a==='toggle'){
       const turnOn=i===0?this.allLightsOff():this.state(i).state!=='on';
       service=turnOn?'turn_on':'turn_off';
     }
     else if(a==='set'&&this.canDim(i)&&valid(v)&&v>=0&&v<=100){
       service=v?'turn_on':'turn_off';if(v)data.brightness_pct=v;
     }
   }else if(domain==='cover'){
     const cmd={open:[1,'open_cover'],close:[2,'close_cover'],stop:[8,'stop_cover'],set:[4,'set_cover_position']}[a];
     if(cmd&&(attrs.supported_features&cmd[0])){
       service=cmd[1];
       if(a==='set'){if(i!==7||!valid(v)||v<0||v>100)return;data.position=v}
     }
   }else if(domain==='climate'&&i>=22&&i<26){
     if(['cool','heat','off'].includes(a)&&attrs.hvac_modes?.includes(a)){
       service='set_hvac_mode';data.hvac_mode=a;
     }else if(['plus','minus'].includes(a)&&valid(attrs.temperature)&&this.state(i).state!=='off'){
       const next=attrs.temperature+(a==='plus'?1:-1)*(attrs.target_temp_step||1);
       if(!(next>=attrs.min_temp&&next<=attrs.max_temp))return;
       service='set_temperature';data.temperature=next;
     }
   }
   if(!service)return;
   this.pending.add(i);
   try{await this.h.callService(domain,service,data)}
   catch{const tip=this.screen.querySelector('.hint');tip.textContent='操作未确认，请检查设备状态';setTimeout(()=>tip.textContent='',3500)}
   finally{this.pending.delete(i);if(a==='set')this.render()}
 }
 clock(){
   const t=this.screen.querySelector('time');if(!t)return;
   const d=new Date();
   t.textContent=d.toTimeString().slice(0,5)+'　'+(d.getMonth()+1)+'月'+d.getDate()+'日　星期'+week[d.getDay()];
 }
 header(count){
   const door=this.ok(1)?esc(this.state(1).state):'未知';
   const chip=(i,id,label,warn=false)=>btn(i,'info',icon(id)+label,this.name(i),true,'chip'+(warn?' warn':''));
   return `<div class="top"><time></time><div class="grp">iPad　${this.battery(4)}${icon('battery','battery')}</div></div>
   <header><div class="title">${icon('home')}<h1>我的家</h1></div><div class="metas">
     ${btn(0,'toggle',icon("bulb")+count+" 组灯亮着",this.allLightsOff()?"开启全屋灯光":"关闭全屋灯光",this.ok(0),"chip")}
     ${chip(1,'lock','入户门'+door,['已开锁','门未关','门虚掩'].includes(door))}
     ${chip(2,'battery','门锁 '+this.battery(2)+' · '+this.battery(3),[2,3].some(i=>this.ok(i)&&Number(this.state(i).state)<20))}
     ${chip(4,'ipad','iPad '+this.battery(4))}
   </div><div class="side">${btn(5,'energy',icon('chart')+'能耗'+icon('chev'),'能耗',true,'chip energy')}${btn(0,'info',icon('dots'),'全屋灯光详情',true,'chip round')}</div></header>`;
 }
 weather(){
   const ok=this.ok(6),a=this.attr(6),c=this.state(6)?.state,d=this.daily[0];
   const now=ok?words[c]||'天气':'暂无数据';
   const head=`<div><div class="city">${esc(this.cfg.city)} ${icon('location')}</div><div class="tempdesc"><div class="current">${ok?deg(a.temperature):'—'}</div><span>${now}</span></div><div class="minmax">${ok&&d?'最高 '+deg(d.temperature)+'　最低 '+deg(d.templow):''}</div></div>${ok?glyph(c,true):''}`;
   const attribution=(a.weather_attributions||[]).map(s=>/^https:\/\/[a-z0-9./_-]+$/i.test(s)?`<a href="${esc(s)}" target="_blank" rel="noopener noreferrer">数据来源</a>`:esc(s)).join(' · ');
   const source=a.weather_source?`<div class="weather-source">${esc(a.weather_source)}${attribution?' · '+attribution:''}</div>`:'';
   const hours=this.hourly.map(r=>`<div>${new Date(r.datetime).getHours()}时${glyph(r.condition)}<b>${deg(r.temperature)}</b><small>${pct(r.precipitation_probability)}</small></div>`).join('');
   return '<div class="panel weather">'+btn(6,'info',head,'天气详情',true,'weatherhead')+(ok?'<div class="hourly" tabindex="0" aria-label="逐小时预报">'+(hours||'暂无逐小时预报')+'</div>'+chart(this.daily)+source:'<div>天气暂不可用</div>')+'</div>';
 }
 light(i){
   const on=this.state(i)?.state==='on',dim=this.canDim(i),ok=this.ok(i),level=on?this.attr(i).brightness:0;
   const v=valid(level)?Math.round(level/2.55):null;
   const text=!ok?'不可用':on?dim&&v!==null?'亮度 '+pct(v):'已开启':'已关闭';
   const name=this.name(i);
   return `<div class="panel ${on?'on ':''}${dim?'dim':''}">${btn(i,'toggle',sym(fixtures[i-10])+'<div class="caption">'+name+'<span class="sub">'+text+'</span></div>',name,ok,'tile')}${dim?slider(i,name+'亮度',v??0,ok):''}</div>`;
 }
 ac(i){
   const a=this.attr(i),ok=this.ok(i),state=this.state(i)?.state,active=ok&&state!=='off',name=this.name(i);
   const mode=modes[state]||'不可用';
   const head=`${sym('air')}<div class="grow caption">${name}<span class="sub">${ok&&valid(a.current_temperature)?'室温 '+deg(a.current_temperature)+' · ':''}${ok?mode:'不可用'}</span></div><span class="temp ${active?'':'off'}">${ok?active?deg(a.temperature):'关':'—'}</span>`;
   const controls=['off','cool','heat'].map((m,k)=>btn(i,m,k===0?'关':k===1?'制冷':'制热',k?modes[m]:'关闭',ok&&a.hvac_modes?.includes(m)===true,k?'hv'+(active&&m===state?' sel':''):'')).join('');
   return '<div class="panel ac '+(active?'active':'')+'">'+btn(i,'info',head,name,true,'hdr')+'<div class="ctrl">'+controls+btn(i,'minus',icon('minus'),'降温',active&&valid(a.temperature)&&a.temperature>a.min_temp)+btn(i,'plus',icon('plus'),'升温',active&&valid(a.temperature)&&a.temperature<a.max_temp)+'</div></div>';
 }
 cover(i){
   const rack=i===7,a=this.attr(i),ok=this.ok(i),pos=a.current_position;
   const text=ok?valid(pos)?rack?'高度 '+pct(pos):pos===0?'已关闭':'已开 '+pct(pos):'查看详情':'不可用';
   const controls='<div class="ctrl">'+['open','stop','close'].map((act,k)=>btn(i,act,icon((rack?['up','stop','down']:['left','stop','right'])[k]),['打开','停止','关闭'][k],ok&&!!(a.supported_features&[1,8,2][k]))).join('')+'</div>';
   const label=sym(rack?'rack':'curtain')+'<div class="caption">'+this.name(i)+'<span class="sub">'+text+'</span></div>';
   if(rack)return '<div class="panel rack"><div class="hdr">'+btn(i,'info',label,this.name(i),true,'hdr grow')+controls+'</div>'+slider(i,'晾衣机高度',pos||0,ok&&valid(pos)&&!!(a.supported_features&4))+'</div>';
   return '<div class="panel curtain">'+btn(i,'info',label,this.name(i),true,'hdr')+controls+'</div>';
 }
 bath(i){
   const active=this.ok(i)&&this.state(i).state!=='off';
   const label=!this.ok(i)?'不可用':active?this.attr(i).preset_mode||'已开启':'已关闭';
   return '<div class="panel '+(active?'onair':'')+'">'+btn(i,'info',sym('fan')+'<div class="caption">'+this.name(i)+'<span class="sub">'+esc(label)+'　›</span></div>',this.name(i)+'模式',true,'tile')+'</div>';
 }
 render(){
   if(!this.isConnected||!this.cfg||!this.h||this.drag)return;
   const offset=this.screen.querySelector('.hourly')?.scrollLeft||0;
   const count=fixtures.filter((_,i)=>this.state(i+10)?.state==='on').length;
   this.screen.innerHTML=defs()+this.header(count)+
    '<nav class="jump" aria-label="快速定位"><button data-jump="0">卫浴与天气</button><button data-jump="1">灯光</button><button data-jump="2">空调与窗帘</button></nav><main>'+
    column('卫浴与天气','left',this.weather()+this.cover(7)+'<div class="pair">'+this.bath(8)+this.bath(9)+'</div>')+
    column('全屋照明','middle',fixtures.map((_,i)=>this.light(i+10)).join(''),count+' / 12 开启')+
    column('空调与窗帘','right',[22,23,24,25].map(i=>this.ac(i)).join('')+'<div class="pair">'+this.cover(26)+this.cover(27)+'</div>')+
    '</main><div class="hint" role="status"></div>';
   this.clock();
   const row=this.screen.querySelector('.hourly');if(row&&offset)row.scrollLeft=offset;
 }
}
if(!customElements.get('assist-lake'))customElements.define('assist-lake',AssistLake);

// Energy uses the same lake surface and native HA statistics cards.
const energyStyle = `
#view{overflow-y:auto}
#screen.energy-screen{position:relative;width:100%;height:auto;min-height:100%;padding:17px 24px 24px;background:none;overflow:visible;transform:none}
.energy-screen header{height:auto;min-height:79px;gap:12px}
.energy-screen header h1{font-size:31px}
.energy-screen main{display:block}
.energy-screen .meters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-bottom:18px}
.energy-screen .meter{padding:16px;display:grid;gap:12px}
.energy-screen .meter .hdr{justify-content:space-between;flex-wrap:wrap;gap:6px}
.energy-screen .meter .caption{display:flex;align-items:center;gap:8px}
.energy-screen .meter .sym{width:34px;height:34px;color:var(--meter-color)}
.energy-screen .reading{font-size:32px;font-weight:570;letter-spacing:-1px;line-height:1.2}
.energy-screen .reading small{font-size:14px;letter-spacing:0;color:var(--sub);margin-left:5px}
.energy-screen .meter footer{color:var(--sub);font-size:14px}
.energy-screen .meter footer strong{color:white;font-weight:560}
.energy-screen .plots{display:grid;gap:14px}
.energy-screen .plot{padding:14px 16px;min-width:0;--primary-text-color:#fff;--secondary-text-color:#ffffffbb;--divider-color:#ffffff26;--card-background-color:transparent;--ha-card-background:transparent;--ha-card-border-width:0px;--ha-card-box-shadow:none;--ha-card-border-radius:0px}
.energy-screen .plot h2{margin:0 0 10px;padding:0;flex-wrap:wrap}
.energy-screen .totals{display:flex;flex-wrap:wrap;gap:6px 12px;color:var(--sub);font-size:12px;font-weight:500;margin-left:auto}
.energy-screen .totals b{color:white;font-weight:560}
.energy-screen .native{min-width:0;min-height:130px;color:var(--sub);display:grid;align-items:center}
.energy-screen .native>*{min-width:0}
.energy-screen hui-statistics-graph-card{display:block}
.energy-screen .notice{padding:24px;text-align:center}
#screen.energy-screen.energy-narrow{padding:12px 14px max(24px,env(safe-area-inset-bottom))}
.energy-screen.energy-narrow .top{display:none}
.energy-screen.energy-narrow header{min-height:60px}
.energy-screen.energy-narrow header h1{font-size:24px}
.energy-screen.energy-narrow .meters{grid-template-columns:1fr;gap:10px;margin-bottom:16px}
.energy-screen.energy-narrow .meter{padding:12px 14px;gap:8px;grid-template-columns:minmax(0,1fr) auto}
.energy-screen.energy-narrow .meter .hdr{grid-column:1/-1}
.energy-screen.energy-narrow .meter footer{align-self:center}
.energy-screen.energy-narrow .meter .reading{font-size:29px}
.energy-screen.energy-narrow .plot{padding:12px 10px}
.energy-screen.energy-narrow .plot h2{font-size:18px}
.energy-screen.energy-narrow .totals{width:100%;margin:0}
.energy-screen.energy-narrow .title svg{width:26px;height:26px}

/* Four compact meter cards; the original three-meter configuration remains supported. */
.energy-compact .meters{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:14px}
.energy-compact .meter{padding:11px 13px;gap:6px;display:flex;flex-direction:column;min-height:104px;justify-content:center}
.energy-compact .meter .caption{gap:7px;font-size:14px;letter-spacing:0}
.energy-compact .meter .sym{width:28px;height:28px}
.energy-compact .meter .sym svg{width:18px;height:18px}
.energy-compact .meter .reading{font-size:29px;line-height:1.06;white-space:nowrap}
.energy-compact .meter .reading small{margin-left:4px;font-size:13px}
.energy-compact .meter footer{display:grid;grid-template-columns:1fr 1fr;gap:8px;white-space:normal;align-self:auto;font-size:12px}
.energy-compact .meter footer div{min-width:0;display:flex;flex-direction:column;gap:2px}
.energy-compact .meter footer div+div{border-left:1px solid var(--line);padding-left:9px}
.energy-compact .meter footer strong{margin:0;font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}
.energy-compact .meter footer span{font-size:11px;white-space:nowrap}
.energy-compact .meter-date{font-size:12px;color:var(--sub)}
.energy-compact .reading-date{font-size:11px}
.energy-screen.energy-compact.energy-narrow .meters{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin-bottom:14px}
.energy-screen.energy-compact.energy-narrow .meter{padding:10px 12px;gap:5px;min-height:115px}
.energy-screen.energy-compact.energy-narrow .meter .reading{font-size:28px}
.energy-screen.energy-compact.energy-tiny .meter{padding:9px}
.energy-screen.energy-compact.energy-tiny .meter .reading{font-size:25px}
.energy-screen.energy-compact.energy-tiny .meter footer strong{font-size:13px}
`;
class AssistLakeEnergy extends HTMLElement {
 constructor(){
   super();
   this.attachShadow({mode:'open'}).innerHTML='<style>'+style+energyStyle+'</style><div id="view"><div id="screen" class="b energy-screen"></div></div>';
   this.view=this.shadowRoot.querySelector('#view');
   this.screen=this.shadowRoot.querySelector('#screen');
   this.resize=()=>{
     const height=window.visualViewport?.height||window.innerHeight;
     this.view.style.height=Math.max(180,Math.floor(height-Math.max(0,this.view.getBoundingClientRect().top)))+'px';
     this.screen.classList.toggle('energy-narrow',this.view.clientWidth<720);
     this.screen.classList.toggle('energy-tiny',this.view.clientWidth<350);
   };
   this.observer=new ResizeObserver(this.resize);
 }
 setConfig(config){
   if(!Array.isArray(config.meters)||![3,4].includes(config.meters.length)||!Array.isArray(config.plots)||config.plots.length!==2||!config.month_day||!/^\/[\w-]+\/[\w-]+$/.test(config.home))throw Error('能耗配置不完整');
   this.config=config;this.day=undefined;this.graphs=[];this.weeklyCache=new Map();this.generation=(this.generation||0)+1;
   this.compact=config.meters.length===4;
   this.screen.classList.toggle('energy-compact',this.compact);
   this.screen.innerHTML=`<div class="top"><time></time></div><header><div class="title">${icon('chart')}<h1>能耗</h1></div><button class="chip energy" aria-label="返回首页">${icon('home')}返回首页</button></header><main><section><h2>${this.compact?'最新能耗':'最新用电'}<span class="meta meter-date"></span></h2><div class="meters"></div></section><section class="plots"></section></main>`;
   this.screen.querySelector('button').onclick=()=>{
     history.pushState(null,'',this.config.home);
     window.dispatchEvent(new CustomEvent('location-changed'));
   };
   this.screen.querySelector('.plots').innerHTML=config.plots.map(plot=>`<section class="panel plot"><h2>${esc(plot.title)}<span class="totals"></span></h2><div class="native"></div></section>`).join('');
   this.clock();this.update();
 }
 set hass(hass){this.h=hass;this.update()}
 connectedCallback(){this.observer.observe(this.view);window.addEventListener('resize',this.resize);window.visualViewport?.addEventListener('resize',this.resize);this.timer=setInterval(()=>{this.clock();this.resize();this.update()},30000);this.resize();this.update()}
 disconnectedCallback(){this.observer.disconnect();window.removeEventListener('resize',this.resize);window.visualViewport?.removeEventListener('resize',this.resize);clearInterval(this.timer)}
 clock(){const date=new Date();const time=this.screen.querySelector('time');if(time)time.textContent=date.toTimeString().slice(0,5)+'　'+(date.getMonth()+1)+'月'+date.getDate()+'日　星期'+week[date.getDay()]}
 value(id){const state=this.h.states[id];return state&&state.state.trim()&&valid(Number(state.state))?esc(state.state):'—'}
 weekly(m,date){
   if(!m.statistic)return this.value(m.weekly);
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return '—';
   // These meter statistics are recorded at Beijing local day boundaries.
   const end=Date.parse(date+'T00:00:00+08:00')+86400000;
   if(!Number.isFinite(end))return '—';
   const cache=this.weeklyCache;
   let record=cache.get(m.statistic);
   if(!record||record.date!==date){
     record={date,value:'—',nextCheck:0};
     cache.set(m.statistic,record);
   }
   if(Date.now()<record.nextCheck||record.pending)return record.value;
   record.pending=true;
   this.h.callWS({
     type:'recorder/statistics_during_period',
     statistic_ids:[m.statistic],
     start_time:new Date(end-7*86400000).toISOString(),
     end_time:new Date(end).toISOString(),
     period:'day',types:['change']
   }).then(result=>{
     const rows=result[m.statistic]||[];
     const complete=rows.length===7&&rows.every((row,i)=>row.start===end-(7-i)*86400000&&Number.isFinite(row.change));
     record.value=complete?rows.reduce((sum,row)=>sum+row.change,0).toFixed(2):'—';
     record.nextCheck=Date.now()+(complete?600000:120000);
   }).catch(()=>{
     record.nextCheck=Date.now()+120000;
   }).finally(()=>{
     record.pending=false;
     if(cache===this.weeklyCache&&cache.get(m.statistic)===record&&this.isConnected)this.update();
   });
   return record.value;
 }
 update(){
   if(!this.config||!this.h)return;
   const dates=this.config.meters.map(m=>this.h.states[m.daily]?.attributes?.sample_date);
   const shared=this.compact&&dates.every(d=>d&&d===dates[0]);
   this.screen.querySelector('.meter-date').textContent=shared?'抄表 '+dates[0]:'';
   this.screen.querySelector('.meters').innerHTML=this.config.meters.map((m,i)=>{
     const date=dates[i]||'等待读数';
     if(!this.compact)return `<div class="panel meter" style="--meter-color:${esc(m.color)}"><div class="hdr"><div class="caption">${sym('chart')}${esc(m.name)}</div><span class="sub">${esc(date)}</span></div><div class="reading">${this.value(m.daily)}<small>度</small></div><footer>近 7 天　<strong>${this.value(m.weekly)}</strong> 度</footer></div>`;
     const unit=esc(m.unit||'度');
     const symbol=m.kind==='gas'?'flame':m.kind==='ev'?'ev':'home';
     return `<div class="panel meter" style="--meter-color:${esc(m.color)}"><div class="hdr"><div class="caption">${sym(symbol)}${esc(m.name)}</div></div><div class="reading">${this.value(m.daily)}<small>${unit}</small></div><footer><div><span>近 7 天</span><strong>${this.weekly(m,dates[i])}</strong></div><div><span>本月</span><strong>${this.value(m.monthly)}</strong></div></footer>${shared?'':'<span class="sub reading-date">'+esc(date)+'</span>'}</div>`;
   }).join('');
   const plots=this.screen.querySelectorAll('.plot');
   this.config.plots.forEach((plot,i)=>{
     plots[i].querySelector('.totals').innerHTML=plot.totals.map(id=>`<b>${esc(this.h.states[id]?.attributes?.display||'—')}</b>`).join('');
   });
   const day=Number(this.h.states[this.config.month_day]?.state);
   const next=Number.isInteger(day)&&day>=1&&day<=31?day:0;
   if(next!==this.day){this.day=next;this.renderGraphs()}
   this.graphs.forEach(graph=>graph.hass=this.h);
 }
 async renderGraphs(){
   const epoch=++this.generation;
   const slots=[...this.screen.querySelectorAll('.native')];
   this.graphs=[];
   slots.forEach(slot=>slot.innerHTML='<p class="notice">'+(this.day===1?'本月首日，等待首笔日用量。':this.day===0?'等待本月统计。':'正在加载本月统计…')+'</p>');
   if(this.day<2)return;
   try{
     const helpers=await window.loadCardHelpers();
     if(epoch!==this.generation)return;
     this.config.plots.forEach((plot,i)=>{
       const graph=helpers.createCardElement({...plot.graph,days_to_show:this.day-1-1/24});
       graph.hass=this.h;
       this.graphs.push(graph);
       slots[i].replaceChildren(graph);
     });
   }catch{
     if(epoch===this.generation)slots.forEach(slot=>slot.innerHTML='<p class="notice">本月统计暂不可用，请刷新重试。</p>');
   }
 }
 getCardSize(){return 8}
}
if(!customElements.get('assist-lake-energy'))customElements.define('assist-lake-energy',AssistLakeEnergy);

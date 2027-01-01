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
sofa:'<path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M3 11a2 2 0 0 1 2 2v4h14v-4a2 2 0 0 1 2-2M5 17v2m14-2v2"/>',
bed:'<path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 14h18M7 9V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/>',
book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5ZM20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5a2.5 2.5 0 0 0 2.5-2.5Z"/>',
coffee:'<path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9ZM16 10h2a3 3 0 0 1 0 6h-2M7 4c0 1.5 1 1.5 1 3M11 4c0 1.5 1 1.5 1 3"/>',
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

// Home v3.6.2 responsive multi-device stylesheet (isolated from AssistLakeEnergy).
const homeStyle = `
#view.v4-view{
  position:relative;z-index:1;height:auto;
  min-height:calc(100vh - var(--lake-top,0px) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));
  min-height:calc(100svh - var(--lake-top,0px) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));
  overflow:visible;overscroll-behavior-y:auto;
  background:linear-gradient(180deg,rgba(14,18,40,.52) 0%,rgba(14,18,40,.14) 30%,rgba(12,14,30,.40) 100%),#151931 url(/assist_router/lake.jpg?v=3.4.0) center/cover no-repeat;
}
#view.v4-view.v4-land-view{
  height:calc(100vh - var(--lake-top,0px) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));
  height:calc(100dvh - var(--lake-top,0px) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));
  min-height:180px;overflow-x:hidden;overflow-y:auto;overscroll-behavior-y:contain;
}
#screen.v4{
  position:relative;z-index:1;left:auto;top:auto;width:100%;max-width:1520px;
  height:auto;min-height:100%;margin:0 auto;transform:none;background:none;overflow:visible;
  display:flex;flex-direction:column;padding:10px 20px 12px;
  --tile:rgba(16,18,36,.58);--edge:inset 0 1px 0 rgba(255,255,255,.22),inset 0 0 0 1px rgba(255,255,255,.10);
  --shadow:0 8px 24px rgba(8,8,24,.22);--glass:blur(16px) saturate(132%);
  --chip:rgba(22,19,44,.52);--sub:rgba(255,255,255,.78);--muted:rgba(255,255,255,.58);
  --line:rgba(255,255,255,.12);--radius:19px;--gap:8px;--track:rgba(255,255,255,.22);
  --control:rgba(255,255,255,.12);--iconBg:rgba(255,255,255,.11);--on:#fff8f0f6;--onInk:#3c271d;--onMuted:#826553;
}
#screen.v4.v4-land{height:100%}
#screen.v4::before{display:none}
#screen.v4 #defs{display:contents}
#screen.v4 #hdr{flex-shrink:0;width:100%}
#screen.v4 #body{display:flex;flex-direction:column;flex:1;min-height:0;width:100%}
.v4 header{height:auto;min-height:46px;margin-bottom:9px;gap:10px;flex-shrink:0}
.v4 .h-left{display:flex;align-items:center;gap:10px;min-width:0;flex-wrap:wrap}
.v4 .title{gap:8px;text-shadow:0 2px 10px rgba(15,12,34,.35)}
.v4 .title svg{width:28px;height:28px}
.v4 h1{font-size:26px;font-weight:670;letter-spacing:-.8px}
.v4 .metas{gap:7px;flex-wrap:wrap}
.v4 .chip{height:35px;padding:0 12px;font-size:12.5px;font-weight:520;gap:6px;border-radius:999px}
.v4 .chip svg{width:16px;height:16px}
.v4 .chip.ok .ico{color:#77ecc6}
.v4 .chip.warn{background:rgba(122,42,46,.78);color:#ffe4be}
.v4 .chip.warn .ico{color:#ffbd78}
.v4 .h-right{display:flex;align-items:center;gap:9px;flex-shrink:0}
.v4 .energy{height:38px;padding:0 14px;font-size:13.5px;font-weight:620;box-shadow:0 4px 14px rgba(10,10,25,.24)}
.v4 .weather-pill{
  display:flex;align-items:center;gap:8px;height:40px;padding:3px 11px 3px 12px;
  border-radius:15px;background:rgba(28,24,48,.62);box-shadow:var(--edge);
  -webkit-backdrop-filter:var(--glass);backdrop-filter:var(--glass);text-align:left;white-space:nowrap;
}
.v4 .weather-pill .w-text{display:flex;flex-direction:column;gap:0}
.v4 .weather-pill strong{font-size:13.5px;font-weight:620;letter-spacing:-.2px}
.v4 .weather-pill small{font-size:10.5px;color:var(--sub)}
.v4 .weather-pill .wi,.v4 .weather-pill .bigicon{width:28px;height:28px}
.v4 .jump-bar{display:none}

.v4 main{flex:1;min-height:0;display:grid;grid-template-columns:minmax(372px,0.90fr) minmax(0,1.18fr);gap:14px;align-items:stretch}
.v4 .col{display:flex;flex-direction:column;gap:10px;min-width:0;min-height:0}
.v4 .sec-block{display:flex;flex-direction:column;min-width:0}
.v4 .sec-block.grow{flex:1;min-height:0}
.v4 .sec-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;padding:0 2px;min-height:24px;flex-shrink:0}
.v4 .sec-head h2{margin:0;padding:0;font-size:15.5px;font-weight:640;letter-spacing:-.3px;line-height:1.2}
.v4 .sec-head .meta{font-size:12px;color:rgba(255,255,255,.84);font-weight:500;margin-left:auto}
.v4 .sec-head .meta-link{display:inline-flex;align-items:center;gap:3px;height:26px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:580;color:#ffe4be;background:rgba(255,177,90,.16);box-shadow:inset 0 0 0 1px rgba(255,177,90,.28);margin-left:auto;white-space:nowrap}
.v4 .sec-head .meta-link svg{width:13px;height:13px;opacity:.9}
.v4 .seg{
  display:inline-flex;align-items:center;padding:2.5px;border-radius:999px;
  background:rgba(16,18,36,.58);box-shadow:var(--edge);-webkit-backdrop-filter:var(--glass);backdrop-filter:var(--glass);
}
.v4 .seg button{height:24px;padding:0 11px;border-radius:999px;font-size:12px;font-weight:560;color:rgba(255,255,255,.76);white-space:nowrap}
.v4 .seg button[aria-pressed="true"]{background:rgba(255,248,240,.94);color:#3c271d;font-weight:640;box-shadow:0 2px 8px rgba(0,0,0,.22)}

/* Climate Cards */
.v4 .room-list{display:grid;grid-template-rows:repeat(4,minmax(72px,1fr));gap:var(--gap);flex:1;min-height:0}
.v4 .room-card{padding:8px 13px;display:flex;flex-direction:column;justify-content:center;gap:5px}
.v4 .room-card.heating{background:linear-gradient(135deg,rgba(255,152,66,.20),rgba(16,18,36,.58) 58%);box-shadow:inset 0 1px 0 rgba(255,212,155,.32),inset 0 0 0 1px rgba(255,176,90,.24),var(--shadow)}
.v4 .room-card.ac-on{background:linear-gradient(135deg,rgba(98,198,255,.20),rgba(16,18,36,.58) 58%);box-shadow:inset 0 1px 0 rgba(168,225,255,.30),inset 0 0 0 1px rgba(108,200,255,.24),var(--shadow)}
.v4 .room-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.v4 .room-id{display:inline-flex;align-items:center;gap:7px;min-width:0;text-align:left}
.v4 .room-id .ico{width:17px;height:17px;color:#ffcf8e;opacity:.92}
.v4 .room-id strong{font-size:15px;font-weight:630;letter-spacing:-.2px;white-space:nowrap}
.v4 .room-badges{display:flex;align-items:center;gap:6px;flex-shrink:0}
.v4 .load-pill{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;border-radius:999px;font-size:11.5px;font-weight:560;background:rgba(255,255,255,.09);color:var(--sub);white-space:nowrap}
.v4 .load-pill .dot{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.45)}
.v4 .load-pill.on{background:rgba(255,152,66,.22);color:#ffd7a1;box-shadow:inset 0 0 0 1px rgba(255,176,90,.35)}
.v4 .load-pill.on .dot{background:#ffad48;box-shadow:0 0 8px #ffad48}
.v4 .ac-toggle{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 9px;border-radius:999px;font-size:11.5px;font-weight:540;background:rgba(255,255,255,.09);color:var(--sub);white-space:nowrap}
.v4 .ac-toggle.active{background:rgba(82,190,255,.24);color:#b7e9ff;box-shadow:inset 0 0 0 1px rgba(108,200,255,.35)}
.v4 .ac-toggle svg{width:13px;height:13px}
.v4 .ac-toggle .chev{transition:transform .18s ease;opacity:.75}
.v4 .ac-toggle[aria-expanded="true"] .chev{transform:rotate(180deg)}
.v4 .room-main{display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.v4 .room-temp{display:flex;align-items:baseline;gap:6px}
.v4 .room-temp .lbl{font-size:11.5px;color:var(--muted);font-weight:500}
.v4 .room-temp .val{font-size:25px;font-weight:600;letter-spacing:-1px;line-height:1}
.v4 .room-temp .val small{font-size:13.5px;font-weight:500;opacity:.82;margin-left:1px}
.v4 .floor-ctl{display:flex;align-items:center;gap:8px;flex-shrink:0}
.v4 .floor-ctl .lbl{font-size:11.5px;color:var(--sub);white-space:nowrap}
.v4 .stepper{display:inline-flex;align-items:center;gap:3px;padding:2.5px;border-radius:999px;background:rgba(255,255,255,.09);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.v4 .stepper button{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12);color:#fff}
.v4 .stepper button svg{width:14px;height:14px}
.v4 .stepper output{min-width:42px;text-align:center;font-size:15px;font-weight:640;color:#ffe2bc}
.v4 .ac-drawer{margin-top:4px;padding-top:9px;border-top:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.v4 .ac-modes{display:flex;align-items:center;gap:5px}
.v4 .ac-modes button{height:30px;padding:0 11px;border-radius:11px;font-size:12px;font-weight:560;background:rgba(255,255,255,.10);color:var(--sub)}
.v4 .ac-modes button.sel{background:#ffd28d;color:#2f1f10;font-weight:640}
.v4 .ac-modes button.sel.cool{background:#9ae0ff;color:#0e2538}
.v4 .ac-stepper{display:inline-flex;align-items:center;gap:4px}
.v4 .ac-stepper button{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.12)}
.v4 .ac-stepper button svg{width:14px;height:14px}
.v4 .ac-stepper span{min-width:38px;text-align:center;font-size:13.5px;font-weight:600}

/* Bath & Coffee (Left Bottom) */
.v4 .appliance-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--gap)}
.v4 .appliance-grid.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.v4 .app-tile{display:flex;flex-direction:column;justify-content:space-between;width:100%;height:128px;padding:11px;text-align:left}
.v4 .app-top{display:flex;align-items:center;justify-content:space-between;width:100%}
.v4 .app-top .badge-dot{font-size:11px;color:var(--muted)}
.v4 .app-body{display:flex;flex-direction:column;gap:2px;min-width:0}
.v4 .app-body .caption{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v4 .app-body .sub{font-size:11.5px;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:0}
.v4 .panel.on-bath{background:linear-gradient(145deg,rgba(98,196,255,.26),rgba(18,22,42,.66));box-shadow:inset 0 1px 0 rgba(175,228,255,.35),inset 0 0 0 1px rgba(108,200,255,.28),var(--shadow)}
.v4 .panel.on-bath .sym{background:rgba(120,210,255,.25);color:#9ee2ff}
.v4 .panel.on-coffee{background:var(--on);color:var(--onInk)}
.v4 .panel.on-coffee .sub{color:var(--onMuted)}
.v4 .panel.on-coffee .sym{background:#ffe9c2;color:#b96114}
.v4 .panel.on-coffee .badge-dot{color:#b96114;font-weight:620}

/* Lights 3x4 (Right Top) */
.v4 .light-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(4,minmax(72px,1fr));gap:var(--gap);flex:1;min-height:0}
.v4 .light-card{display:flex;flex-direction:column;position:relative}
.v4 .light-btn{display:flex;align-items:center;gap:8px;width:100%;height:100%;padding:8px 10px;text-align:left;min-width:0}
.v4 .light-card.dim .light-btn{height:calc(100% - 20px);padding-bottom:2px}
.v4 .sym{width:32px;height:32px}
.v4 .sym .ico{width:19px;height:19px}
.v4 .txt{min-width:0;flex:1}
.v4 .caption{font-size:13.5px;font-weight:600;line-height:1.25;letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v4 .sub{font-size:11.5px;margin-top:2px}
.v4 .light-card .level{left:11px;right:11px;bottom:9px;height:4.5px}
.v4 .light-card .slide{height:24px;padding:0 11px}

/* Curtains & Rack (Right Bottom) */
.v4 .curtain-stack{display:flex;flex-direction:column;gap:var(--gap)}
.v4 .rack-card{padding:8px 13px 15px;position:relative;display:flex;flex-direction:column;gap:4px;min-height:60px}
.v4 .rack-hdr{display:flex;align-items:center;justify-content:space-between;gap:10px}
.v4 .hdr-btn{display:flex;align-items:center;gap:8px;min-width:0;flex:1;text-align:left}
.v4 .rack-card .ctrl button{width:32px;height:30px;border-radius:10px}
.v4 .rack-card .level{position:absolute;bottom:7px;left:13px;right:13px;height:4px}
.v4 .rack-card .level i{background:var(--accent)}
.v4 .rack-card .slide{height:20px;padding:0 13px}
.v4 .curtain-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--gap)}
.v4 .curtain-card{padding:8px 11px;display:flex;align-items:center;justify-content:space-between;gap:7px;min-height:60px}
.v4 .curtain-card .sym{color:#ffcb87}
.v4 .curtain-card .ctrl button{width:29px;height:29px;border-radius:9px}
.v4 .ctrl button:before{inset:-3px -2px}

/* Weather Modal Dialog (preserved across hass updates) */
.v4 dialog.w-sheet{
  margin:auto;padding:16px;border:0;border-radius:24px;width:min(520px,calc(100vw - 24px));
  max-height:calc(100dvh - 36px);overflow:auto;
  background:rgba(22,20,40,.96);color:#fff;box-shadow:0 24px 64px rgba(0,0,0,.55),var(--edge);
  -webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);
}
.v4 dialog.w-sheet::backdrop{background:rgba(8,8,18,.62);backdrop-filter:blur(4px)}
.v4 .sheet-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.v4 .sheet-head h3{font-size:17px;font-weight:640;margin:0}
.v4 .sheet-close{height:32px;padding:0 13px;border-radius:999px;background:rgba(255,255,255,.14);font-size:13px}
.v4 .w-sheet .panel.weather{box-shadow:none;background:rgba(255,255,255,.05);padding:12px 14px}
.v4 .w-sheet .current{font-size:46px;margin:2px 0}
.v4 .w-sheet .bigicon{height:76px;width:86px}
.v4 .w-sheet .hourly{padding:9px 0}
.v4 .w-sheet .chart{height:72px}
.v4 .hint{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:30}

/* Container-responsive: iPad Portrait (640px - 959px) */
#screen.v4.v4-port{padding:12px 18px 20px}
.v4-port header{flex-wrap:wrap;gap:9px;min-height:auto;margin-bottom:10px}
.v4-port .h-left{display:contents}
.v4-port .title{order:1}
.v4-port .h-right{order:2;margin-left:auto}
.v4-port .metas{order:3;width:100%}
.v4-port main{grid-template-columns:1fr;gap:12px}
.v4-port .col{display:contents}
.v4-port .sec-lights{order:1}
.v4-port .sec-climate{order:2}
.v4-port .sec-curtains{order:3}
.v4-port .sec-appliances{order:4}
.v4-port .light-grid{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(4,72px)}
.v4-port .room-list{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:auto}
.v4-port .room-card{min-height:84px;padding:10px 12px}
.v4-port .room-temp .val{font-size:24px}
.v4-port .room-temp .lbl{display:none}
.v4-port .app-tile{height:88px;padding:10px 12px}

/* Container-responsive: iPhone / Narrow (< 640px) */
#screen.v4.v4-phone{padding:10px 12px max(24px,env(safe-area-inset-bottom));max-width:100%;overflow:visible}
.v4-phone #hdr,.v4-phone #body{overflow-x:clip}
.v4-phone .top{display:none}
.v4-phone header{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:8px;min-height:auto;margin-bottom:8px;width:100%}
.v4-phone .h-left{display:contents}
.v4-phone .title{grid-column:1;grid-row:1;min-width:0}
.v4-phone .title svg{width:23px;height:23px}
.v4-phone h1{font-size:22px}
.v4-phone .h-right{grid-column:2;grid-row:1;justify-self:end;gap:6px;min-width:0;max-width:100%}
.v4-phone .energy{height:34px;padding:0 10px;font-size:12.5px;flex-shrink:0}
.v4-phone .energy .chev-ico{display:none}
.v4-phone .weather-pill{height:34px;padding:3px 9px;border-radius:12px;gap:5px;min-width:0;max-width:100%}
.v4-phone .weather-pill .w-text{min-width:0}
.v4-phone .weather-pill small{display:none}
.v4-phone .weather-pill strong{font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.v4-phone .weather-pill .wi,.v4-phone .weather-pill .bigicon{width:22px;height:22px;flex-shrink:0}
.v4-phone .metas{grid-column:1 / -1;grid-row:2;width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.v4-phone .metas .chip{width:100%;min-width:0;height:33px;padding:0 9px;font-size:11.5px;justify-content:center;gap:4px}
.v4-phone .metas .chip:nth-child(3){grid-column:1 / -1}
.v4-phone .metas .chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.v4-phone .metas .chip svg{width:14px;height:14px}
.v4-phone .jump-bar{
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;width:100%;
  position:sticky;top:var(--sticky-top,6px);z-index:10;margin:2px 0 12px;padding:3px;
  border-radius:14px;background:rgba(20,17,40,.92);box-shadow:var(--edge),0 6px 18px rgba(0,0,0,.3);
  -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);
}
.v4-phone .jump-bar button{height:34px;border-radius:11px;font-size:12.5px;font-weight:580;color:rgba(255,255,255,.82);min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v4-phone .jump-bar button.active{background:rgba(255,248,240,.94);color:#3c271d;font-weight:650}
.v4-phone main{grid-template-columns:minmax(0,1fr);gap:16px;width:100%}
.v4-phone .col{display:contents}
.v4-phone .sec-lights{order:1;scroll-margin-top:calc(var(--sticky-top,6px) + 52px);min-width:0}
.v4-phone .sec-climate{order:2;scroll-margin-top:calc(var(--sticky-top,6px) + 52px);min-width:0}
.v4-phone .sec-curtains{order:3;scroll-margin-top:calc(var(--sticky-top,6px) + 52px);min-width:0}
.v4-phone .sec-appliances{order:4;scroll-margin-top:calc(var(--sticky-top,6px) + 52px);min-width:0}
.v4-phone .light-grid{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:none;width:100%}
.v4-phone .light-card{height:74px;min-width:0}
.v4-phone .light-btn{padding:9px 9px 2px;gap:7px}
.v4-phone .sym{width:30px;height:30px}
.v4-phone .sym .ico{width:18px;height:18px}
.v4-phone .caption{font-size:13px}
.v4-phone .light-card:not(.on) .slide{pointer-events:none}
.v4-phone .room-list{grid-template-columns:minmax(0,1fr);grid-template-rows:none;width:100%}
.v4-phone .room-card{padding:11px 12px;min-width:0}
.v4-phone .room-top{gap:6px}
.v4-phone .room-badges{gap:4px}
.v4-phone .load-pill,.v4-phone .ac-toggle{height:23px;padding:0 7px;font-size:11px}
.v4-phone .room-main{gap:8px}
.v4-phone .room-temp{flex-direction:column;align-items:flex-start;gap:2px}
.v4-phone .room-temp .val{font-size:25px}
.v4-phone .room-temp .lbl{font-size:10.5px}
.v4-phone .floor-ctl{gap:6px}
.v4-phone .floor-ctl .lbl{font-size:11px}
.v4-phone .stepper button{width:34px;height:34px}
.v4-phone .stepper output{min-width:40px;font-size:15px}
.v4-phone .curtain-pair{grid-template-columns:minmax(0,1fr)}
.v4-phone .curtain-card .ctrl button,.v4-phone .rack-card .ctrl button{width:36px;height:32px}
.v4-phone .appliance-grid{gap:7px}
.v4-phone .app-tile{height:100px;padding:9px}
.v4-phone .app-body .caption{font-size:12.5px}
.v4-phone .app-body .sub{font-size:10.5px}
.v4-tiny .floor-ctl .lbl{display:none}
.v4-tiny .appliance-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
@media(hover:hover) and (pointer:fine){
  .v4 .chip:hover{background:rgba(34,30,62,.70)}
  .v4 .energy:hover{background:#fff}
  .v4 .weather-pill:hover{background:rgba(40,34,66,.76)}
  .v4 .stepper button:hover:not(:disabled),.v4 .ctrl button:hover:not(:disabled),.v4 .ac-modes button:hover,.v4 .ac-toggle:hover{background:rgba(255,255,255,.22)}
}
@media(prefers-reduced-transparency:reduce){#screen.v4{--tile:#252337;--glass:none}}
`;

class AssistLake extends HTMLElement{
 constructor(){
   super();
   this.attachShadow({mode:'open'}).innerHTML='<style>'+style+homeStyle+'</style><div id="view" class="v4-view"><div id="screen" class="b v4 v4-land"><div id="defs" aria-hidden="true">'+defs()+'</div><div id="hdr"></div><nav class="jump-bar" aria-label="快速定位"><button type="button" class="active" data-jump="lights">照明 (<span class="j-cnt">0</span>)</button><button type="button" data-jump="climate">温控</button><button type="button" data-jump="curtains">设备与窗帘</button></nav><div id="body"></div><dialog class="w-sheet"></dialog><div class="hint" role="status"></div></div></div>';
   this.screen=this.shadowRoot.querySelector('#screen');
   this.hdrEl=this.shadowRoot.querySelector('#hdr');
   this.jumpBar=this.shadowRoot.querySelector('.jump-bar');
   this.jumpCnt=this.shadowRoot.querySelector('.j-cnt');
   this.jumpBtns=[...this.jumpBar.querySelectorAll('button[data-jump]')];
   this.bodyEl=this.shadowRoot.querySelector('#body');
   this.dialog=this.shadowRoot.querySelector('dialog.w-sheet');
   this.hintEl=this.shadowRoot.querySelector('.hint');
   this.view=this.screen.parentElement;
   this.daily=[];this.hourly=[];this.version=0;this.subs=[];this.pending=new Set();
   this.climateView='floor';this.expandedAc=new Set();this.activeJump='lights';this.watched=[];
   this._lastW=0;this._lakeTop=null;this._hdrHtml='';this._bodyHtml='';this._settleTimers=[];
   this.resize=()=>this.fitLakeViewport(false);
   this.onOrient=()=>{this._scheduleSettle()};
   this.observer=new ResizeObserver(this.resize);
   this.screen.addEventListener("click",e=>{
     const closeBtn=e.target.closest("button[data-close-sheet]");
     if(closeBtn){this.dialog.close();return}
     const jump=e.target.closest("button[data-jump]");
     if(jump){
       this.activeJump=jump.dataset.jump;
       this.syncJumpBar();
       const target=this.bodyEl.querySelector('.sec-'+this.activeJump);
       if(target){
         this.measureTop();
         const barH=this.jumpBar?.offsetHeight||40;
         const stickyTop=(this._lakeTop||0)+6;
         const dest=Math.max(0,Math.round(window.scrollY+target.getBoundingClientRect().top-stickyTop-barH-8));
         window.scrollTo({top:dest,behavior:'smooth'});
       }
       return;
     }
     const cv=e.target.closest("button[data-climate-view]");
     if(cv){
       this.climateView=cv.dataset.climateView;
       this.expandedAc=this.climateView==='ac'?new Set([0,1,2,3]):new Set();
       this.render();return;
     }
     const ex=e.target.closest("button[data-expand-ac]");
     if(ex){
       const k=Number(ex.dataset.expandAc);
       if(this.expandedAc.has(k))this.expandedAc.delete(k);else this.expandedAc.add(k);
       this.render();return;
     }
     const fl=e.target.closest("button[data-floor-idx]");
     if(fl){this.stepFloor(Number(fl.dataset.floorIdx),Number(fl.dataset.delta));return}
     const cof=e.target.closest("button[data-coffee]");
     if(cof){this.toggleCoffee();return}
     const eidBtn=e.target.closest("button[data-info-entity]");
     if(eidBtn){this.infoEntity(eidBtn.dataset.infoEntity);return}
     const item=e.target.closest("button[data-act]");
     if(item){
       if(item.dataset.act==='weather-modal'){this.openWeatherSheet();return}
       if(item.dataset.act==='lights-nav'){
         if(/^\/[\w-]+\/[\w-]+$/.test(this.cfg?.lights||'')){
           history.pushState(null,'',this.cfg.lights);
           window.dispatchEvent(new Event('location-changed'));
         }return;
       }
       this.run(Number(item.dataset.i),item.dataset.act);
     }
   });
   this.dialog.addEventListener("click",e=>{if(e.target===this.dialog)this.dialog.close()});
   this.screen.addEventListener("input",e=>{
     if(!e.target.matches(".slide"))return;
     this.drag=true;
     const val=Number(e.target.value);
     e.target.previousElementSibling.firstChild.style.width=val+"%";
     const sub=e.target.parentElement.querySelector(".sub");
     if(sub){
       const idx=Number(e.target.dataset.i);
       sub.textContent=idx===7?'高度 '+val+'%':val?'亮度 '+val+'%':'已关闭';
     }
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
     const cof=e.target.closest("button[data-coffee]");
     if(cof&&this.cfg?.coffee?.switch){e.preventDefault();this.infoEntity(this.cfg.coffee.switch);return}
     const tile=e.target.closest("button[data-act='toggle']");
     if(tile){e.preventDefault();this.info(Number(tile.dataset.i))}
   });
 }
 setConfig(cfg){
   if(!Array.isArray(cfg.entities)||cfg.entities.length!==types.length||!types.every((t,i)=>typeof cfg.entities[i]==="string"&&cfg.entities[i].startsWith(t+".")))throw Error("首页设备配置不完整");
   if(cfg.floor_heating!==undefined){
     if(!Array.isArray(cfg.floor_heating)||!cfg.floor_heating.every(r=>r&&typeof r.climate==='string'&&r.climate.startsWith('climate.')&&typeof r.target==='string'&&r.target.startsWith('number.')&&typeof r.load==='string'&&r.load.startsWith('binary_sensor.')))throw Error("地暖配置不完整");
   }
   if(cfg.coffee!==undefined){
     if(!cfg.coffee||typeof cfg.coffee.switch!=='string'||!cfg.coffee.switch.startsWith('switch.'))throw Error("咖啡机配置不完整");
   }
   this.stop();this.daily=[];this.hourly=[];this.cfg=cfg;
   const ids=[...cfg.entities];
   (cfg.floor_heating||[]).forEach(r=>ids.push(r.climate,r.target,r.load));
   if(cfg.coffee){
     ids.push(cfg.coffee.switch);
     if(cfg.coffee.power)ids.push(cfg.coffee.power);
     if(cfg.coffee.energy)ids.push(cfg.coffee.energy);
   }
   this.watched=[...new Set(ids)];
   this.start();this.render();
 }
 set hass(h){
   const prev=this.h;this.h=h;
   if(!this.cfg)return;
   if(prev?.connection!==h.connection){this.stop();this.start()}
   if(!prev||this.watched.some(id=>prev.states[id]!==h.states[id]))this.render();
 }
 connectedCallback(){
   this._lastW=0;
   this.observer.observe(this.view);
   window.addEventListener("resize",this.resize);
   window.addEventListener("orientationchange",this.onOrient);
   this.start();this.render();this.fitLakeViewport(true);this._scheduleSettle();
 }
 disconnectedCallback(){
   this.observer.disconnect();
   window.removeEventListener("resize",this.resize);
   window.removeEventListener("orientationchange",this.onOrient);
   this._clearSettle();
   this.stop();
 }
 _clearSettle(){
   this._settleTimers.splice(0).forEach(t=>t.type==='raf'?cancelAnimationFrame(t.id):clearTimeout(t.id));
 }
 _scheduleSettle(){
   this._clearSettle();
   this._settleTimers.push({type:'raf',id:requestAnimationFrame(()=>this.fitLakeViewport(true))});
   this._settleTimers.push({type:'to',id:setTimeout(()=>this.fitLakeViewport(true),300)});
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
 measureTop(){
   if(window.scrollY<0)return;
   const docTop=Math.max(0,Math.round(this.view.getBoundingClientRect().top+window.scrollY));
   if(docTop!==this._lakeTop){
     this._lakeTop=docTop;
     this.view.style.setProperty('--lake-top',docTop+'px');
     this.view.style.setProperty('--sticky-top',(docTop+6)+'px');
   }
 }
 syncJumpBar(){
   this.jumpBtns.forEach(b=>b.classList.toggle('active',b.dataset.jump===this.activeJump));
 }
 // Lovelace assigns a string to the card layout property.
 fitLakeViewport(forceTop=false){
   const w=Math.round(this.view.clientWidth);
   if(!w)return;
   const widthChanged=w!==this._lastW;
   if(!forceTop&&!widthChanged)return;
   this._lastW=w;
   const isLand=w>=960;
   let cls='b v4 ';
   if(isLand)cls+='v4-land';
   else if(w>=640)cls+='v4-port';
   else cls+='v4-phone'+(w<360?' v4-tiny':'');
   if(this.screen.className!==cls)this.screen.className=cls;
   this.view.classList.toggle('v4-land-view',isLand);
   this.measureTop();
 }
 entityState(id){return id?this.h?.states?.[id]:undefined}
 entityOk(id){const s=this.entityState(id);return !!s&&!['unavailable','unknown'].includes(s.state)}
 state(i){return this.entityState(this.cfg.entities[i])}
 attr(i){return this.state(i)?.attributes||{}}
 ok(i){return this.entityOk(this.cfg.entities[i])}
 canDim(i){
   const modes=this.attr(i).supported_color_modes;
   return i>=10&&i<10+fixtures.length&&Array.isArray(modes)&&
     modes.some(mode=>['brightness','color_temp','hs','xy','rgb','rgbw','rgbww','white'].includes(mode));
 }
 allLightsOff(){return fixtures.every((_,i)=>this.state(i+10)?.state==='off')}
 name(i){return esc(this.cfg.labels?.[i]||this.attr(i).friendly_name||'设备')}
 battery(i){return this.ok(i)?pct(Number(this.state(i).state)):'—'}
 infoEntity(id){if(id)this.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:id}}))}
 info(i){this.infoEntity(this.cfg.entities[i])}
 showHint(msg){
   this.hintEl.textContent=msg;
   clearTimeout(this._hintTimer);
   this._hintTimer=setTimeout(()=>{this.hintEl.textContent=''},3500);
 }
 async stepFloor(idx,delta){
   const r=(this.cfg.floor_heating||[])[idx];
   if(!r||!this.entityOk(r.target)||this.pending.has(r.target))return;
   const st=this.entityState(r.target),a=st.attributes||{};
   const cur=Number(st.state),step=Number(a.step)||1,min=Number(a.min??5),max=Number(a.max??90);
   if(!valid(cur))return;
   const next=Math.round((cur+delta*step)*10)/10;
   if(next<min||next>max)return;
   this.pending.add(r.target);
   try{await this.h.callService('number','set_value',{entity_id:r.target,value:next})}
   catch{this.showHint('地暖调温未确认，请检查设备状态')}
   finally{this.pending.delete(r.target)}
 }
 async toggleCoffee(){
   const id=this.cfg.coffee?.switch;
   if(!id||!this.entityOk(id)||this.pending.has(id))return;
   const service=this.entityState(id).state==='on'?'turn_off':'turn_on';
   this.pending.add(id);
   try{await this.h.callService('switch',service,{entity_id:id})}
   catch{this.showHint('咖啡机操作未确认，请检查设备状态')}
   finally{this.pending.delete(id)}
 }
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
     }else if(a==='set'&&this.canDim(i)&&valid(v)&&v>=0&&v<=100){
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
   catch{this.showHint('操作未确认，请检查设备状态')}
   finally{this.pending.delete(i);if(a==='set')this.render()}
 }
 clock(){
   const t=this.hdrEl?.querySelector('time');if(!t)return;
   const d=new Date();
   t.textContent=d.toTimeString().slice(0,5)+'　'+(d.getMonth()+1)+'月'+d.getDate()+'日　星期'+week[d.getDay()];
 }
 header(count){
   const door=this.ok(1)?esc(this.state(1).state):'未知';
   const doorWarn=['已开锁','门未关','门虚掩'].includes(door);
   const batWarn=[2,3].some(i=>this.ok(i)&&Number(this.state(i).state)<20);
   const okW=this.ok(6),aW=this.attr(6),cW=this.state(6)?.state,d0=this.daily[0];
   const wNow=okW?words[cW]||'天气':'暂无';
   const wSub=okW&&d0?'高 '+deg(d0.temperature)+' / 低 '+deg(d0.templow):'点击查看预报';
   return `<header>
     <div class="h-left">
       <div class="title">${icon('home')}<h1>我的家</h1></div>
       <div class="metas">
         ${btn(0,'toggle',icon('bulb')+'<span>'+count+' 组灯亮着</span>',this.allLightsOff()?'开启全屋灯光':'关闭全屋灯光',this.ok(0),'chip')}
         ${btn(1,'info',icon('lock')+'<span>入户门'+door+'</span>',this.name(1),true,'chip '+(doorWarn?'warn':'ok'))}
         ${btn(2,'info',icon('battery')+'<span>门锁 '+this.battery(2)+' · '+this.battery(3)+'</span>',this.name(2),true,'chip'+(batWarn?' warn':''))}
       </div>
     </div>
     <div class="h-right">
       ${btn(5,'energy',icon('chart')+'<span>能耗</span>'+icon('chev','chev-ico'),'能耗',true,'chip energy')}
       <button type="button" class="weather-pill" data-i="6" data-act="weather-modal" aria-label="展开天气预报">
         <div class="w-text"><strong>${esc(this.cfg.city||'天气')} ${okW?deg(aW.temperature):'—'} ${wNow}</strong><small>${wSub}</small></div>
         ${okW?glyph(cW):''}
       </button>
     </div>
   </header>`;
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
 openWeatherSheet(){
   this.dialog.innerHTML=`<div class="sheet-head"><h3>${esc(this.cfg.city||'天气')}预报</h3><button type="button" class="sheet-close" data-close-sheet>关闭</button></div>${this.weather()}`;
   if(!this.dialog.open)this.dialog.showModal();
 }
 roomCard(r,idx){
   const acIdx=Number.isInteger(r.ac_index)?r.ac_index:22+idx;
   const acOk=this.ok(acIdx),acSt=this.state(acIdx)?.state,acAttrs=this.attr(acIdx),acActive=acOk&&acSt!=='off';
   const cAttrs=this.entityState(r.climate)?.attributes||{};
   const roomTemp=valid(cAttrs.current_temperature)?cAttrs.current_temperature:(acOk&&valid(acAttrs.current_temperature)?acAttrs.current_temperature:null);
   const tOk=this.entityOk(r.target),tSt=this.entityState(r.target),tAttrs=tSt?.attributes||{};
   const tVal=tOk?Number(tSt.state):NaN,tMin=Number(tAttrs.min??5),tMax=Number(tAttrs.max??90);
   const lOk=this.entityOk(r.load),heating=lOk&&this.entityState(r.load).state==='on';
   const expanded=this.expandedAc.has(idx);
   const acLabel=!acOk?'空调·不可用':acActive?(modes[acSt]||'运行')+' '+deg(acAttrs.temperature):'空调·关';
   const cardCls=acActive?'ac-on':(heating?'heating':'');
   const roomIco=symbols[r.icon]?r.icon:(['sofa','bed','bed','book'][idx]||'home');
   const acDrawer=expanded?`<div class="ac-drawer">
     <div class="ac-modes">
       ${['off','cool','heat'].map((m,k)=>btn(acIdx,m,k===0?'关':k===1?'制冷':'制热',k?modes[m]:'关闭',acOk&&acAttrs.hvac_modes?.includes(m)===true,acActive&&m===acSt?'sel'+(m==='cool'?' cool':''):(!acActive&&m==='off'&&acOk?'sel':''))).join('')}
       ${btn(acIdx,'info',icon('dots'),this.name(acIdx)+'详情',true,'')}
     </div>
     <div class="ac-stepper">
       ${btn(acIdx,'minus',icon('minus'),'空调降温',acActive&&valid(acAttrs.temperature)&&acAttrs.temperature>acAttrs.min_temp)}
       <span>${acActive?deg(acAttrs.temperature):'—'}</span>
       ${btn(acIdx,'plus',icon('plus'),'空调升温',acActive&&valid(acAttrs.temperature)&&acAttrs.temperature<acAttrs.max_temp)}
     </div>
   </div>`:'';
   return `<div class="panel room-card ${cardCls}">
     <div class="room-top">
       <button type="button" class="room-id" data-info-entity="${esc(r.target)}" aria-label="${esc(r.name)}地暖设定详情">${icon(roomIco)}<strong>${esc(r.name)}</strong></button>
       <div class="room-badges">
         <span class="load-pill ${heating?'on':''}"><i class="dot"></i>${!lOk?'状态未知':heating?'地暖加热中':'地暖待机'}</span>
         <button type="button" class="ac-toggle ${acActive?'active':''}" data-expand-ac="${idx}" aria-expanded="${expanded}">${icon('air')}<span>${esc(acLabel)}</span>${icon('down','chev')}</button>
       </div>
     </div>
     <div class="room-main">
       <div class="room-temp">
         <span class="val">${roomTemp!==null?roomTemp.toFixed(1)+'<small>°C</small>':'—'}</span>
         <span class="lbl">当前室温</span>
       </div>
       <div class="floor-ctl">
         <span class="lbl">地暖</span>
         <div class="stepper" role="group" aria-label="${esc(r.name)}地暖温度">
           <button type="button" data-floor-idx="${idx}" data-delta="-1" aria-label="降低地暖温度" ${tOk&&valid(tVal)&&tVal>tMin?'':'disabled'}>${icon('minus')}</button>
           <output>${tOk&&valid(tVal)?Math.round(tVal)+'°':'—'}</output>
           <button type="button" data-floor-idx="${idx}" data-delta="1" aria-label="升高地暖温度" ${tOk&&valid(tVal)&&tVal<tMax?'':'disabled'}>${icon('plus')}</button>
         </div>
       </div>
     </div>
     ${acDrawer}
   </div>`;
 }
 legacyAc(i){
   const a=this.attr(i),ok=this.ok(i),state=this.state(i)?.state,active=ok&&state!=='off',name=this.name(i);
   return `<div class="panel room-card ${active?'ac-on':''}">
     <div class="room-top">
       ${btn(i,'info',icon('air')+'<strong>'+name+'</strong>',name,true,'room-id')}
       <span class="load-pill ${active?'on':''}">${ok?(modes[state]||state):'不可用'}</span>
     </div>
     <div class="ac-drawer" style="margin:0;padding:0;border:0">
       <div class="ac-modes">${['off','cool','heat'].map((m,k)=>btn(i,m,k===0?'关':k===1?'制冷':'制热',k?modes[m]:'关闭',ok&&a.hvac_modes?.includes(m)===true,active&&m===state?'sel'+(m==='cool'?' cool':''):'')).join('')}</div>
       <div class="ac-stepper">${btn(i,'minus',icon('minus'),'降温',active&&valid(a.temperature)&&a.temperature>a.min_temp)}<span>${active?deg(a.temperature):'—'}</span>${btn(i,'plus',icon('plus'),'升温',active&&valid(a.temperature)&&a.temperature<a.max_temp)}</div>
     </div>
   </div>`;
 }
 light(i){
   const on=this.state(i)?.state==='on',dim=this.canDim(i),ok=this.ok(i),level=on?this.attr(i).brightness:0;
   const v=valid(level)?Math.round(level/2.55):null;
   const text=!ok?'不可用':on?dim&&v!==null?'亮度 '+pct(v):'已开启':'已关闭';
   const name=this.name(i);
   return `<div class="panel light-card ${on?'on ':''}${dim?'dim':''}">${btn(i,'toggle',sym(fixtures[i-10])+'<div class="txt"><div class="caption">'+name+'</div><span class="sub">'+text+'</span></div>',name,ok,'light-btn')}${dim?slider(i,name+'亮度',v??0,ok):''}</div>`;
 }
 cover(i){
   const rack=i===7,a=this.attr(i),ok=this.ok(i),pos=a.current_position;
   const text=ok?valid(pos)?rack?'高度 '+pct(pos):pos===0?'已关闭':'已开 '+pct(pos):'查看详情':'不可用';
   const controls='<div class="ctrl">'+['open','stop','close'].map((act,k)=>btn(i,act,icon((rack?['up','stop','down']:['left','stop','right'])[k]),['打开','停止','关闭'][k],ok&&!!(a.supported_features&[1,8,2][k]))).join('')+'</div>';
   const label=sym(rack?'rack':'curtain')+'<div class="txt"><div class="caption">'+this.name(i)+'</div><span class="sub">'+text+'</span></div>';
   if(rack)return `<div class="panel rack-card"><div class="rack-hdr">${btn(i,'info',label,this.name(i),true,'hdr-btn')}${controls}</div>${slider(i,'晾衣机高度',pos||0,ok&&valid(pos)&&!!(a.supported_features&4))}</div>`;
   return `<div class="panel curtain-card">${btn(i,'info',label,this.name(i),true,'hdr-btn')}${controls}</div>`;
 }
 bathTile(i){
   const ok=this.ok(i),active=ok&&this.state(i).state!=='off';
   const label=!ok?'不可用':active?this.attr(i).preset_mode||'已开启':'已关闭';
   return `<div class="panel ${active?'on-bath':''}">${btn(i,'info',`<div class="app-top">${sym('fan')}<span class="badge-dot">模式 ›</span></div><div class="app-body"><div class="caption">${this.name(i)}</div><span class="sub">${esc(label)}</span></div>`,this.name(i)+'模式',true,'app-tile')}</div>`;
 }
 coffeeTile(){
   const c=this.cfg.coffee;
   if(!c)return '';
   const ok=this.entityOk(c.switch),on=ok&&this.entityState(c.switch).state==='on';
   const pNum=this.entityOk(c.power)?Number(this.entityState(c.power).state):NaN;
   const eNum=this.entityOk(c.energy)?Number(this.entityState(c.energy).state):NaN;
   const pTxt=valid(pNum)?Math.round(pNum)+' W':'—';
   const eTxt=valid(eNum)?' · '+eNum.toFixed(1)+' kWh':'';
   const name=esc(c.name||this.entityState(c.switch)?.attributes?.friendly_name||'咖啡机');
   return `<div class="panel ${on?'on-coffee':''}"><button type="button" class="app-tile" data-coffee="1" aria-pressed="${on}" ${ok?'':'disabled'}><div class="app-top">${sym('coffee')}<span class="badge-dot">${pTxt}</span></div><div class="app-body"><div class="caption">${name}</div><span class="sub">${!ok?'不可用':on?'已开启':'已关闭'}${eTxt}</span></div></button></div>`;
 }
 render(){
   if(!this.isConnected||!this.cfg||!this.h||this.drag)return;
   const hourlyOffset=this.dialog.querySelector('.hourly')?.scrollLeft||0;
   const count=fixtures.filter((_,i)=>this.state(i+10)?.state==='on').length;
   const hasFloor=Array.isArray(this.cfg.floor_heating)&&this.cfg.floor_heating.length>0;
   const hasCoffee=!!this.cfg.coffee;
   const cPower=hasCoffee&&this.entityOk(this.cfg.coffee.power)?Number(this.entityState(this.cfg.coffee.power).state):NaN;
   const cOn=hasCoffee&&this.entityState(this.cfg.coffee.switch)?.state==='on';
   const appMeta=hasCoffee?(cOn&&valid(cPower)?'咖啡机 '+Math.round(cPower)+'W':'3 台设备'):'2 台浴霸';
   const climateBody=hasFloor?this.cfg.floor_heating.map((r,idx)=>this.roomCard(r,idx)).join(''):[22,23,24,25].map(i=>this.legacyAc(i)).join('');
   const climateCtrl=hasFloor?`<div class="seg" role="group" aria-label="温控显示切换"><button type="button" data-climate-view="floor" aria-pressed="${this.climateView==='floor'}">地暖</button><button type="button" data-climate-view="ac" aria-pressed="${this.climateView==='ac'}">空调</button></div>`:'';

   const hdrHtml=this.header(count);
   if(this._hdrHtml!==hdrHtml){this._hdrHtml=hdrHtml;this.hdrEl.innerHTML=hdrHtml}
   const cntTxt=String(count);
   if(this.jumpCnt.textContent!==cntTxt)this.jumpCnt.textContent=cntTxt;
   this.syncJumpBar();
   const bodyHtml=`<main>
       <div class="col col-left">
         <section class="sec-block grow sec-climate" aria-label="全屋温控">
           <div class="sec-head"><h2>全屋温控</h2>${climateCtrl}</div>
           <div class="room-list">${climateBody}</div>
         </section>
         <section class="sec-block sec-appliances" aria-label="卫浴与电器">
           <div class="sec-head"><h2>${hasCoffee?'卫浴与电器':'卫浴'}</h2><span class="meta">${appMeta}</span></div>
           <div class="appliance-grid ${hasCoffee?'':'two'}">${this.bathTile(8)}${this.bathTile(9)}${this.coffeeTile()}</div>
         </section>
       </div>
       <div class="col col-right">
         <section class="sec-block grow sec-lights" aria-label="全屋照明">
           <div class="sec-head"><h2>全屋照明</h2>${/^\/[\w-]+\/[\w-]+$/.test(this.cfg.lights||'')?`<button type="button" class="meta-link" data-i="0" data-act="lights-nav" aria-label="打开全屋单灯控制">${count} / ${fixtures.length} 开启${icon('chev')}</button>`:`<span class="meta">${count} / ${fixtures.length} 开启</span>`}</div>
           <div class="light-grid">${fixtures.map((_,i)=>this.light(i+10)).join('')}</div>
         </section>
         <section class="sec-block sec-curtains" aria-label="窗帘与晾衣">
           <div class="sec-head"><h2>窗帘与晾衣</h2></div>
           <div class="curtain-stack">
             ${this.cover(7)}
             <div class="curtain-pair">${this.cover(26)}${this.cover(27)}</div>
           </div>
         </section>
       </div>
     </main>`;
   if(this._bodyHtml!==bodyHtml){this._bodyHtml=bodyHtml;this.bodyEl.innerHTML=bodyHtml}
   this.clock();
   if(this.dialog.open){
     this.dialog.innerHTML=`<div class="sheet-head"><h3>${esc(this.cfg.city||'天气')}预报</h3><button type="button" class="sheet-close" data-close-sheet>关闭</button></div>${this.weather()}`;
     const row=this.dialog.querySelector('.hourly');if(row&&hourlyOffset)row.scrollLeft=hourlyOffset;
   }
 }
}
if(!customElements.get('assist-lake'))customElements.define('assist-lake',AssistLake);

// Energy uses the same lake surface and daily HA statistics.
const energyStyle = `
#view{
  position:relative;z-index:1;height:auto;
  min-height:calc(100vh - var(--lake-top,0px) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));
  min-height:calc(100svh - var(--lake-top,0px) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));
  overflow:visible;overscroll-behavior-y:auto;
}
#screen.energy-screen{position:relative;width:100%;height:auto;min-height:100%;padding:17px 24px 24px;background:none;overflow:visible;transform:none}
.energy-screen header{height:auto;min-height:55px;gap:12px}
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
.energy-screen .plot{padding:10px 16px;min-width:0;--primary-text-color:#fff;--secondary-text-color:#ffffffbb;--divider-color:#ffffff26;--card-background-color:transparent;--ha-card-background:transparent;--ha-card-border-width:0px;--ha-card-box-shadow:none;--ha-card-border-radius:0px}
.energy-screen .plot h2{margin:0 0 10px;padding:0;flex-wrap:wrap}
.energy-screen .native{min-width:0;min-height:130px;color:var(--sub);display:grid;align-items:center}
.energy-screen .native>*{min-width:0}
.energy-screen .trend{position:relative;display:grid;grid-template-columns:32px 1fr;gap:7px;font-size:11px}
.energy-screen .scale{display:flex;flex-direction:column;justify-content:space-between;text-align:right;height:112px}
.energy-screen .days{display:flex;height:112px;background:linear-gradient(to bottom,var(--line) 1px,transparent 1px) 0 0/100% 25%;border-bottom:1px solid var(--line)}
.energy-screen .days button{flex:1;min-width:0;display:flex;align-items:end;justify-content:center;gap:2%;height:100%;position:relative}
.energy-screen .days button:is(:hover,:focus-visible,.selected){background:#ffffff18;border-radius:4px 4px 0 0}
.energy-screen .days i{width:26%;border-radius:3px 3px 0 0}
.energy-screen .days i:only-of-type{width:60%}
.energy-screen .days .missing{height:3px;background:#ffffff70}
.energy-screen .days small{position:absolute;top:100%;padding-top:5px;font-size:11px;white-space:nowrap}
.energy-screen .days button:first-child small{left:0}
.energy-screen .days button:last-child small{right:0}
.energy-screen .legend{display:flex;justify-content:center;flex-wrap:wrap;gap:4px 12px;margin-top:26px;font-size:12px;color:white}
.energy-screen .tip{position:absolute;z-index:2;top:50%;transform:translateY(-50%);pointer-events:none;background:rgba(19,21,42,.96);border:1px solid #ffffff38;border-radius:10px;padding:7px 10px;color:white;box-shadow:0 4px 14px #0003;font-size:12px;line-height:20px;white-space:nowrap}
.energy-screen .tip div{display:flex;align-items:center}
.energy-screen .tip strong{margin-left:auto;padding-left:12px}
.energy-screen .legend i,.energy-screen .tip i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px}
.energy-screen .notice{padding:24px;text-align:center}
#screen.energy-screen.energy-narrow{padding:12px 14px max(24px,env(safe-area-inset-bottom))}
.energy-screen.energy-narrow header{min-height:60px}
.energy-screen.energy-narrow header h1{font-size:24px}
.energy-screen.energy-narrow .meters{grid-template-columns:1fr;gap:10px;margin-bottom:16px}
.energy-screen.energy-narrow .meter{padding:12px 14px;gap:8px;grid-template-columns:minmax(0,1fr) auto}
.energy-screen.energy-narrow .meter .hdr{grid-column:1/-1}
.energy-screen.energy-narrow .meter footer{align-self:center}
.energy-screen.energy-narrow .meter .reading{font-size:29px}
.energy-screen.energy-narrow .plot{padding:12px 10px}
.energy-screen.energy-narrow .plot h2{font-size:18px}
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
   this._lastW=0;this._lakeTop=null;this._settleTimers=[];
   this.resize=(forceTop=false)=>{
     const w=Math.round(this.view.clientWidth);
     if(!w)return;
     if(!forceTop&&w===this._lastW)return;
     this._lastW=w;
     this.dismissTip();
     this.screen.classList.toggle('energy-narrow',w<720);
     this.screen.classList.toggle('energy-tiny',w<350);
     if(window.scrollY>=0){
       const docTop=Math.max(0,Math.round(this.view.getBoundingClientRect().top+window.scrollY));
       if(docTop!==this._lakeTop){
         this._lakeTop=docTop;
         this.view.style.setProperty('--lake-top',docTop+'px');
       }
     }
   };
   this.dismissTip=()=>this.screen.querySelectorAll('.tip:not([hidden])').forEach(tip=>{
     tip.hidden=true;
     tip.parentElement.querySelector('.selected')?.classList.remove('selected');
   });
   this.onWinResize=()=>this.resize(false);
   this.onOrient=()=>{this._scheduleSettle()};
   this.observer=new ResizeObserver(this.onWinResize);
 }
 _clearSettle(){
   this._settleTimers.splice(0).forEach(t=>t.type==='raf'?cancelAnimationFrame(t.id):clearTimeout(t.id));
 }
 _scheduleSettle(){
   this._clearSettle();
   this._settleTimers.push({type:'raf',id:requestAnimationFrame(()=>this.resize(true))});
   this._settleTimers.push({type:'to',id:setTimeout(()=>this.resize(true),300)});
 }
 setConfig(config){
   if(!Array.isArray(config.meters)||![3,4].includes(config.meters.length)||!Array.isArray(config.plots)||config.plots.length!==2||!config.month_day||!/^\/[\w-]+\/[\w-]+$/.test(config.home))throw Error('能耗配置不完整');
   this.config=config;this.rangeKey=null;this.weeklyCache=new Map();this.generation=(this.generation||0)+1;
   this.compact=config.meters.length===4;
   this.screen.classList.toggle('energy-compact',this.compact);
   this.screen.innerHTML=`<header><div class="title">${icon('chart')}<h1>能耗</h1></div><button class="chip energy" aria-label="返回首页">${icon('home')}返回首页</button></header><main><section><h2>${this.compact?'最新能耗':'最新用电'}<span class="meta meter-date"></span></h2><div class="meters"></div></section><section class="plots"></section></main>`;
   this.screen.querySelector('button').onclick=()=>{
     history.pushState(null,'',this.config.home);
     window.dispatchEvent(new CustomEvent('location-changed'));
   };
   this.screen.querySelector('.plots').innerHTML=config.plots.map(plot=>`<section class="panel plot"><h2>${esc(plot.title.replace(/\s*·\s*本月$/,''))} · 最近 30 天</h2><div class="native"></div></section>`).join('');
   this.update();
 }
 set hass(hass){this.h=hass;this.update()}
 connectedCallback(){document.addEventListener("pointerdown",this.dismissTip,true);this._lastW=0;this.observer.observe(this.view);window.addEventListener('resize',this.onWinResize);window.addEventListener('orientationchange',this.onOrient);this.timer=setInterval(()=>{this.update()},30000);this.resize(true);this._scheduleSettle();this.update()}
 disconnectedCallback(){document.removeEventListener("pointerdown",this.dismissTip,true);this.observer.disconnect();window.removeEventListener('resize',this.onWinResize);window.removeEventListener('orientationchange',this.onOrient);this._clearSettle();clearInterval(this.timer)}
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
   // Exclusive upper bound at midnight in Beijing, even on clients in another zone.
   const end=Math.floor((Date.now()+8*3600000)/86400000)*86400000-8*3600000;
   const key=[end,...dates].join('|');
   if(key!==this.rangeKey||Date.now()>=this.refreshAt){
     this.rangeKey=key;
     this.renderGraphs(end);
   }
 }
 async renderGraphs(end){
   const epoch=++this.generation;
   const slots=[...this.screen.querySelectorAll('.native')];
   const start=end-30*86400000;
   this.refreshAt=Infinity;
   for(const slot of slots)if(slot.dataset.end!==String(end)){
     slot.dataset.end=String(end);
     slot.innerHTML='<p class="notice">正在加载最近 30 天…</p>';
   }
   try{
     const series=this.config.plots.map(plot=>plot.graph.entities.map(e=>typeof e==='string'?{entity:e}:e));
     const result=await this.h.callWS({
       type:'recorder/statistics_during_period',period:'day',types:['change'],
       statistic_ids:series.flat().map(e=>e.entity),
       start_time:new Date(start).toISOString(),end_time:new Date(end).toISOString()
     });
     if(epoch!==this.generation)return;
     series.forEach((entities,i)=>this.drawTrend(slots[i],entities,result,start,i===0?'度':'m³'));
     this.refreshAt=Date.now()+600000;
   }catch{
     if(epoch!==this.generation)return;
     this.refreshAt=Date.now()+120000;
     slots.forEach(slot=>slot.innerHTML='<p class="notice">统计暂不可用，稍后自动重试。</p>');
   }
 }
 drawTrend(slot,entities,result,start,unit){
   const rows=entities.map(e=>new Map((result[e.entity]||[]).map(r=>[r.start,r.change])));
   const days=Array.from({length:30},(_,i)=>{
     const time=start+i*86400000;
     return {date:new Date(time+8*3600000).toISOString().slice(0,10),values:rows.map(row=>row.get(time))};
   });
   const peak=Math.max(1,...days.flatMap(d=>d.values).filter(valid));
   const max=4*Math.ceil(peak/4);
   const colors=entities.map(e=>esc(e.color||'#46B6F7'));
   const label=d=>d.date.slice(5).replace('-','/');
   const names=entities.map(e=>esc(e.name||e.entity));
   const value=v=>valid(v)?v.toFixed(2)+' '+esc(unit):'—';
   const buttons=days.map((d,i)=>{
     const text=d.values.map((v,j)=>names[j]+' '+value(v)).join('，');
     const bars=d.values.map((v,j)=>valid(v)?`<i style="background:${colors[j]};height:${100*v/max}%"></i>`:'<i class="missing"></i>').join('');
     return `<button aria-label="${d.date} ${text}">${bars}${i%6===0||i===29?'<small>'+label(d)+'</small>':''}</button>`;
   });
   const ticks=[4,3,2,1,0].map(n=>'<span>'+n*max/4+'</span>').join('');
   const keys=names.map((name,j)=>`<i style="background:${colors[j]}"></i>${name}`);
   slot.innerHTML=`<div><div class="trend"><div class="scale">${ticks}</div><div class="days">${buttons.join('')}</div><div class="tip" role="tooltip" hidden></div></div><div class="legend">${keys.map(k=>'<span>'+k+'</span>').join('')}</div></div>`;
   const tip=slot.querySelector('.tip');
   const trend=slot.querySelector('.trend');
   const position=button=>{
     const x=button.getBoundingClientRect().left-trend.getBoundingClientRect().left;
     const right=x+button.offsetWidth+6;
     const limit=trend.clientWidth-tip.offsetWidth;
     tip.style.left=Math.max(0,right<=limit?right:x-tip.offsetWidth-6)+'px';
   };
   slot.querySelectorAll('button').forEach((button,i)=>{
     const show=()=>{
       this.dismissTip();
       button.classList.add('selected');
       const d=days[i];
       tip.innerHTML=`<b>${label(d)}</b>`+d.values.map((v,j)=>`<div>${keys[j]}<strong>${value(v)}</strong></div>`).join('');
       tip.hidden=false;
       position(button);
     };
     button.onclick=button.onfocus=show;
     button.onpointerenter=e=>{if(e.pointerType==='mouse')show()};
     button.onkeydown=e=>{if(e.key==='Escape')this.dismissTip()};
   });
   trend.onpointerleave=e=>{if(e.pointerType==='mouse')this.dismissTip()};
 }
 getCardSize(){return 8}
}
if(!customElements.get('assist-lake-energy'))customElements.define('assist-lake-energy',AssistLakeEnergy);

// Per-room single-light dashboard (isolated from AssistLakeEnergy).
const lightsStyle = `
#view.l-view{
  position:relative;z-index:1;height:auto;
  min-height:calc(100vh - var(--lake-top,0px) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));
  min-height:calc(100svh - var(--lake-top,0px) - var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px)));
  overflow:visible;overscroll-behavior-y:auto;
  background:linear-gradient(180deg,rgba(14,18,40,.54) 0%,rgba(14,18,40,.18) 32%,rgba(12,14,30,.46) 100%),#151931 url(/assist_router/lake.jpg?v=3.4.0) center/cover no-repeat;
}
#screen.l-screen{
  position:relative;z-index:1;left:auto;top:auto;width:100%;max-width:1480px;
  height:auto;min-height:100%;margin:0 auto;transform:none;background:none;overflow:visible;
  padding:14px 20px max(26px,env(safe-area-inset-bottom));
  --tile:rgba(16,18,36,.58);--edge:inset 0 1px 0 rgba(255,255,255,.22),inset 0 0 0 1px rgba(255,255,255,.10);
  --shadow:0 8px 24px rgba(8,8,24,.22);--glass:blur(16px) saturate(132%);
  --sub:rgba(255,255,255,.76);--muted:rgba(255,255,255,.52);--track:rgba(255,255,255,.22);
  --on:#fff8f0f6;--onInk:#3c271d;--onMuted:#826553;--radius:18px;
}
#screen.l-screen::before{display:none}
.l-screen #hdr,.l-screen .l-sections{overflow-x:clip}
.l-screen header{height:auto;min-height:44px;margin-bottom:12px;gap:10px}
.l-title{display:flex;align-items:center;gap:9px;text-shadow:0 2px 10px rgba(15,12,34,.35);white-space:nowrap}
.l-title svg{width:27px;height:27px;color:#ffd08a}
.l-title h1{font-size:26px;font-weight:670;letter-spacing:-.7px;white-space:nowrap}
.l-count{height:25px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:600;background:rgba(255,177,90,.20);color:#ffdba5;box-shadow:inset 0 0 0 1px rgba(255,177,90,.32);display:inline-flex;align-items:center}
.l-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}
.l-btn{display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 13px;border-radius:999px;font-size:13px;font-weight:600;white-space:nowrap;background:rgba(22,19,44,.58);box-shadow:var(--edge);-webkit-backdrop-filter:var(--glass);backdrop-filter:var(--glass)}
.l-btn.home{background:var(--on);color:var(--onInk);box-shadow:0 4px 14px rgba(10,10,25,.24)}
.l-btn.home svg{color:#c9731e}
.l-btn.off-all{background:rgba(255,177,90,.18);color:#ffe0b2}
.l-btn svg{width:16px;height:16px}
.l-filter-wrap{position:sticky;top:var(--sticky-top,6px);z-index:12;margin:0 -2px 14px;padding:5px;border-radius:16px;background:rgba(19,17,38,.92);box-shadow:var(--edge),0 8px 22px rgba(0,0,0,.32);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.l-filters{display:flex;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:none}
.l-filters::-webkit-scrollbar{display:none}
.l-chip{display:inline-flex;align-items:center;gap:5px;height:33px;padding:0 12px;border-radius:11px;font-size:12.5px;font-weight:560;color:rgba(255,255,255,.82);white-space:nowrap;flex-shrink:0;background:rgba(255,255,255,.06)}
.l-chip .dot{width:6px;height:6px;border-radius:50%;background:#ffae42;box-shadow:0 0 7px #ffae42}
.l-chip [hidden]{display:none!important}
.l-chip .num{font-size:11px;opacity:.78}
.l-chip.active{background:var(--on);color:var(--onInk);font-weight:650}
.l-chip.active .num{opacity:.85;color:var(--onMuted)}
.l-chip.lit-tab{background:rgba(255,168,76,.16);color:#ffdfb0;box-shadow:inset 0 0 0 1px rgba(255,177,90,.28)}
.l-chip.lit-tab.active{background:#ffb15a;color:#2f1d0d;box-shadow:none}
.l-sections{display:flex;flex-direction:column;gap:16px}
.l-sec{display:flex;flex-direction:column;gap:8px}
.l-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px}
.l-head h2{margin:0;padding:0;font-size:15.5px;font-weight:640;line-height:1.25;display:flex;align-items:center;gap:7px}
.l-head .stat{font-size:12px;font-weight:500;color:var(--sub)}
.l-area-off{height:27px;padding:0 11px;border-radius:999px;font-size:11.5px;font-weight:580;background:rgba(255,177,90,.18);color:#ffe0b2;box-shadow:inset 0 0 0 1px rgba(255,177,90,.30)}
.l-area-off:disabled{background:rgba(255,255,255,.07);color:var(--muted);box-shadow:none}
.l-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}
.l-card{height:74px;position:relative;overflow:hidden}
.l-card.unavail{background:rgba(16,18,36,.34);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);border:1px dashed rgba(255,255,255,.16)}
.l-card.unavail .sym{opacity:.45}
.l-card.unavail .caption{opacity:.62}
.l-card.unavail .sub{color:rgba(255,255,255,.42)}
.l-tile{display:flex;align-items:center;gap:9px;width:100%;height:calc(100% - 18px);padding:9px 11px 0;text-align:left;min-width:0}
.l-card.no-dim .l-tile,.l-card.unavail .l-tile{height:100%;padding-bottom:9px}
.l-screen .sym{width:32px;height:32px}
.l-screen .sym .ico{width:19px;height:19px}
.l-txt{min-width:0;flex:1}
.l-screen .caption{font-size:13.5px;font-weight:600;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.l-screen .sub{font-size:11.5px;margin-top:2px}
.l-card .level{left:11px;right:11px;bottom:9px;height:4px}
.l-card .slide{height:24px;padding:0 11px}
.l-empty{padding:38px 20px;text-align:center;border-radius:20px;background:var(--tile);box-shadow:var(--edge);color:var(--sub);font-size:14px}
.l-empty strong{display:block;font-size:17px;color:#fff;margin-bottom:6px}
.l-screen .hint{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:30}
.l-tablet .l-grid{grid-template-columns:repeat(4,minmax(0,1fr))}
#screen.l-screen.l-phone{padding:11px 12px max(24px,env(safe-area-inset-bottom))}
.l-phone header{margin-bottom:10px}
.l-phone .l-title{gap:7px}
.l-phone .l-title h1{font-size:21px}
.l-phone .l-title svg{width:22px;height:22px}
.l-phone .l-count{display:none}
.l-phone .l-actions{gap:6px}
.l-phone .l-btn{height:34px;padding:0 10px;font-size:12.5px}
.l-phone .l-filter-wrap{padding:4px;margin:0 0 12px}
.l-phone .l-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;overflow:visible}
.l-phone .l-chip{height:31px;padding:0 4px;justify-content:center;font-size:12px;gap:3px;min-width:0}
.l-phone .l-chip .num{font-size:10.5px}
.l-phone .l-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.l-phone .l-card{height:72px}
.l-phone .l-card:not(.on) .slide{pointer-events:none}
.l-phone .l-tile{padding:8px 9px 0;gap:7px}
.l-phone .sym{width:29px;height:29px}
.l-phone .sym .ico{width:17px;height:17px}
.l-phone .caption{font-size:13px}
`;

class AssistLakeLights extends HTMLElement{
 constructor(){
   super();
   this.attachShadow({mode:'open'}).innerHTML='<style>'+style+lightsStyle+'</style><div id="view" class="l-view"><div id="screen" class="b l-screen"><div id="hdr"></div><div class="l-filter-wrap"><div class="l-filters"></div></div><div class="l-sections"></div><div class="hint" role="status"></div></div></div>';
   this.screen=this.shadowRoot.querySelector('#screen');
   this.hdrEl=this.shadowRoot.querySelector('#hdr');
   this.filtersEl=this.shadowRoot.querySelector('.l-filters');
   this.sectionsEl=this.shadowRoot.querySelector('.l-sections');
   this.hintEl=this.shadowRoot.querySelector('.hint');
   this.view=this.screen.parentElement;
   this.filter='all';this.pending=new Set();this.watched=[];this.chipMap=new Map();
   this._lastW=0;this._lakeTop=null;this._hdrHtml='';this._secHtml='';this._settleTimers=[];
   this.resize=()=>this.fitLakeViewport(false);
   this.onOrient=()=>{this._scheduleSettle()};
   this.observer=new ResizeObserver(this.resize);
   this.screen.addEventListener('click',e=>{
     const btn=e.target.closest('button');
     if(!btn)return;
     const d=btn.dataset;
     if(d.homeNav){
       if(/^\/[\w-]+\/[\w-]+$/.test(this.cfg?.home||'')){
         history.pushState(null,'',this.cfg.home);
         window.dispatchEvent(new Event('location-changed'));
       }return;
     }
     if(d.filter){this.filter=d.filter;this.render();return}
     if(d.areaOff){this.turnOffArea(d.areaOff);return}
     if(d.allOff){this.turnOffAll();return}
     if(d.eid){this.toggleLight(d.eid);return}
   });
   this.screen.addEventListener('input',e=>{
     if(!e.target.matches('.slide'))return;
     this.drag=true;
     const val=Number(e.target.value);
     e.target.previousElementSibling.firstChild.style.width=val+'%';
     const sub=e.target.parentElement.querySelector('.sub');
     if(sub)sub.textContent=val?'亮度 '+val+'%':'已关闭';
   });
   this.screen.addEventListener('change',e=>{
     if(!e.target.matches('.slide'))return;
     this.drag=false;
     this.setBrightness(e.target.dataset.eid,Number(e.target.value));
   });
   this.screen.addEventListener('pointerup',()=>{setTimeout(()=>{if(this.drag){this.drag=false;this.render()}},100)});
   this.screen.addEventListener('pointercancel',()=>{if(this.drag){this.drag=false;this.render()}});
   this.screen.addEventListener('contextmenu',e=>{
     const tile=e.target.closest('button[data-eid]');
     if(tile){e.preventDefault();this.dispatchEvent(new CustomEvent('hass-more-info',{bubbles:true,composed:true,detail:{entityId:tile.dataset.eid}}))}
   });
 }
 setConfig(cfg){
   if(!Array.isArray(cfg.areas)||!cfg.areas.length||!cfg.areas.every(a=>a&&typeof a.id==='string'&&typeof a.name==='string'&&Array.isArray(a.lights)&&a.lights.every(l=>l&&typeof l.entity==='string'&&l.entity.startsWith('light.'))))throw Error('单灯页面配置不完整');
   this.cfg=cfg;
   this.filter=cfg.default_filter==='lit'?'lit':'all';
   const ids=[];
   cfg.areas.forEach(a=>a.lights.forEach(l=>ids.push(l.entity)));
   this.watched=[...new Set(ids)];
   this._buildFilterChips();
   this.render();
 }
 _buildFilterChips(){
   this.chipMap.clear();
   const defs=[
     {id:'lit',name:'亮着',lit:true},
     {id:'all',name:'全部',lit:false},
     ...this.cfg.areas.map(a=>({id:a.id,name:a.name,lit:false}))
   ];
   this.filtersEl.innerHTML=defs.map(d=>`<button type="button" class="l-chip${d.lit?' lit-tab':''}" data-filter="${esc(d.id)}"><i class="dot" hidden></i><span class="lbl">${esc(d.name)}</span><span class="num"></span></button>`).join('');
   this.filtersEl.querySelectorAll('button[data-filter]').forEach(btn=>{
     this.chipMap.set(btn.dataset.filter,{
       btn,
       dot:btn.querySelector('.dot'),
       num:btn.querySelector('.num')
     });
   });
 }
 _syncFilterChips(total,totalOn){
   const sync=(id,cnt,showDot,showNum)=>{
     const rec=this.chipMap.get(id);
     if(!rec)return;
     rec.btn.classList.toggle('active',this.filter===id);
     rec.dot.hidden=!showDot;
     const txt=showNum?String(cnt):'';
     if(rec.num.textContent!==txt)rec.num.textContent=txt;
     rec.num.hidden=!showNum;
   };
   sync('lit',totalOn,totalOn>0,true);
   sync('all',total,false,true);
   this.cfg.areas.forEach(a=>{
     const on=a.lights.filter(l=>this.st(l.entity)?.state==='on').length;
     sync(a.id,on,on>0,on>0);
   });
 }
 set hass(h){
   const prev=this.h;this.h=h;
   if(!this.cfg)return;
   if(!prev||this.watched.some(id=>prev.states[id]!==h.states[id]))this.render();
 }
 connectedCallback(){
   this._lastW=0;
   this.observer.observe(this.view);
   window.addEventListener('resize',this.resize);
   window.addEventListener('orientationchange',this.onOrient);
   this.fitLakeViewport(true);this._scheduleSettle();this.render();
 }
 disconnectedCallback(){
   this.observer.disconnect();
   window.removeEventListener('resize',this.resize);
   window.removeEventListener('orientationchange',this.onOrient);
   this._clearSettle();
 }
 _clearSettle(){
   this._settleTimers.splice(0).forEach(t=>t.type==='raf'?cancelAnimationFrame(t.id):clearTimeout(t.id));
 }
 _scheduleSettle(){
   this._clearSettle();
   this._settleTimers.push({type:'raf',id:requestAnimationFrame(()=>this.fitLakeViewport(true))});
   this._settleTimers.push({type:'to',id:setTimeout(()=>this.fitLakeViewport(true),300)});
 }
 fitLakeViewport(forceTop=false){
   const w=Math.round(this.view.clientWidth);
   if(!w)return;
   const widthChanged=w!==this._lastW;
   if(!forceTop&&!widthChanged)return;
   this._lastW=w;
   let cls='b l-screen';
   if(w<640)cls+=' l-phone';
   else if(w<1200)cls+=' l-tablet';
   if(this.screen.className!==cls)this.screen.className=cls;
   if(window.scrollY>=0){
     const docTop=Math.max(0,Math.round(this.view.getBoundingClientRect().top+window.scrollY));
     if(docTop!==this._lakeTop){
       this._lakeTop=docTop;
       this.view.style.setProperty('--lake-top',docTop+'px');
       this.view.style.setProperty('--sticky-top',(docTop+6)+'px');
     }
   }
 }
 st(id){return this.h?.states?.[id]}
 ok(id){const s=this.st(id);return !!s&&!['unavailable','unknown'].includes(s.state)}
 canDim(id){
   const m=this.st(id)?.attributes?.supported_color_modes;
   return Array.isArray(m)&&m.some(x=>['brightness','color_temp','hs','xy','rgb','rgbw','rgbww','white'].includes(x));
 }
 showHint(msg){
   this.hintEl.textContent=msg;clearTimeout(this._ht);
   this._ht=setTimeout(()=>{this.hintEl.textContent=''},3500);
 }
 async toggleLight(id){
   if(!this.ok(id)||this.pending.has(id))return;
   const service=this.st(id).state==='on'?'turn_off':'turn_on';
   this.pending.add(id);
   try{await this.h.callService('light',service,{entity_id:id})}
   catch{this.showHint('操作未确认，请检查灯具状态')}
   finally{this.pending.delete(id)}
 }
 async setBrightness(id,val){
   if(!this.ok(id)||!this.canDim(id)||!valid(val)||val<0||val>100||this.pending.has(id))return;
   const service=val?'turn_on':'turn_off';
   const data={entity_id:id};if(val)data.brightness_pct=val;
   this.pending.add(id);
   try{await this.h.callService('light',service,data)}
   catch{this.showHint('调光未确认，请检查灯具状态')}
   finally{this.pending.delete(id);this.render()}
 }
 async turnOffIds(ids){
   const targets=ids.filter(id=>this.st(id)?.state==='on');
   if(!targets.length||this.pending.has('__batch'))return;
   this.pending.add('__batch');
   try{await this.h.callService('light','turn_off',{entity_id:targets})}
   catch{this.showHint('批量关灯未确认，请检查灯具状态')}
   finally{this.pending.delete('__batch')}
 }
 turnOffArea(areaId){
   const a=this.cfg.areas.find(x=>x.id===areaId);
   if(a)this.turnOffIds(a.lights.map(l=>l.entity));
 }
 turnOffAll(){this.turnOffIds(this.watched)}
 render(){
   if(!this.isConnected||!this.cfg||!this.h||this.drag)return;
   const total=this.watched.length;
   const totalOn=this.watched.filter(id=>this.st(id)?.state==='on').length;
   this._syncFilterChips(total,totalOn);
   const visible=this.cfg.areas
     .filter(a=>this.filter==='all'||this.filter==='lit'||a.id===this.filter)
     .map(a=>({...a,items:a.lights.filter(l=>this.filter!=='lit'||this.st(l.entity)?.state==='on')}))
     .filter(a=>a.items.length>0);
   const body=visible.length?visible.map(a=>{
     const onCnt=a.lights.filter(l=>this.st(l.entity)?.state==='on').length;
     const cards=a.items.map(l=>{
       const s=this.st(l.entity),ok=this.ok(l.entity),on=ok&&s.state==='on',dim=ok&&this.canDim(l.entity);
       const br=on?s.attributes?.brightness:0,v=valid(br)?Math.round(br/2.55):null;
       const name=esc(l.name||s?.attributes?.friendly_name||l.entity);
       const ico=symbols[l.icon]?l.icon:'bulb';
       const sub=!ok?'已断电 / 离线':on?dim&&v!==null?'亮度 '+pct(v):'已开启':'已关闭';
       return `<div class="panel l-card ${on?'on ':''}${!ok?'unavail ':''}${!dim?'no-dim':''}">
         <button type="button" class="l-tile" data-eid="${esc(l.entity)}" aria-pressed="${on}" ${ok?'':'disabled'}>
           ${sym(ico)}<div class="l-txt"><div class="caption">${name}</div><span class="sub">${sub}</span></div>
         </button>
         ${dim?`<div class="level"><i style="width:${on?(v??100):0}%"></i></div><input class="slide" type="range" min="0" max="100" value="${on?(v??100):0}" data-eid="${esc(l.entity)}" aria-label="${name}亮度">`:''}
       </div>`;
     }).join('');
     return `<section class="l-sec"><div class="l-head"><h2>${esc(a.full_name||a.name)} <span class="stat">${onCnt} / ${a.lights.length} 亮着</span></h2><button type="button" class="l-area-off" data-area-off="${esc(a.id)}" ${onCnt?'':'disabled'}>本区全关</button></div><div class="l-grid">${cards}</div></section>`;
   }).join(''):`<div class="l-empty"><strong>全屋单灯已全部关闭</strong>当前没有亮着的灯，点上方「全部」或区域标签可随时开启。</div>`;
   const hdrHtml=`<header>
       <div class="l-title">${icon('bulb')}<h1>全屋单灯</h1><span class="l-count">${totalOn} 盏亮着</span></div>
       <div class="l-actions">
         ${totalOn?`<button type="button" class="l-btn off-all" data-all-off="1">${icon('power')}全关</button>`:''}
         ${/^\/[\w-]+\/[\w-]+$/.test(this.cfg.home||'')?`<button type="button" class="l-btn home" data-home-nav="1">${icon('home')}返回首页</button>`:''}
       </div>
     </header>`;
   if(this._hdrHtml!==hdrHtml){this._hdrHtml=hdrHtml;this.hdrEl.innerHTML=hdrHtml}
   if(this._secHtml!==body){this._secHtml=body;this.sectionsEl.innerHTML=body}
 }
 getCardSize(){return 8}
}
if(!customElements.get('assist-lake-lights'))customElements.define('assist-lake-lights',AssistLakeLights);

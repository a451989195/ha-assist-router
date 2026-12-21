// Open-Meteo via Home Assistant. No browser-side weather service or credentials.
const labels = {sunny:"晴","clear-night":"晴夜",partlycloudy:"多云",cloudy:"阴",fog:"雾",rainy:"雨",pouring:"大雨",snowy:"雪","snowy-rainy":"雨夹雪",hail:"冰雹",lightning:"雷电","lightning-rainy":"雷雨",windy:"大风","windy-variant":"多云有风"};
const number = value => Number.isFinite(value) ? Math.round(value)+"°" : "—";
const safe = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function icon(c){
  const sun='<circle cx="12" cy="12" r="6" fill="#ffda74"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" stroke="#ffda74" stroke-width="1.7" stroke-linecap="round"/>';
  const moon='<path fill="#fff3cb" d="M17 3A10 10 0 1 0 21 17A10 10 0 0 1 17 3"/>';
  const cloud='<path fill="#eff8ff" d="M6 17a4.6 4.6 0 0 1 0-9A6.5 6.5 0 0 1 18.4 9a4 4 0 1 1 0 8Z"/>';
  let content=cloud;
  if(c==="sunny")content=sun;
  else if(c==="clear-night")content=moon;
  else if(c==="partlycloudy")content='<g transform="translate(0 -1) scale(.72)">'+sun+'</g><g transform="translate(2 5) scale(.9)">'+cloud+'</g>';
  else if(c==="fog")content+='<path stroke="#cbdbea" stroke-width="1.5" d="M2 20h16m-11 3h15"/>';
  else if(c?.includes("lightning"))content+='<path fill="#ffda74" d="M12 13h4l-3 4h3l-7 7 2-5H8Z"/>';
  else if(c?.includes("snow")||c==="hail")content+='<circle fill="white" cx="8" cy="21" r="1.5"/><circle fill="white" cx="16" cy="21" r="1.5"/>';
  else if(c==="rainy"||c==="pouring")content+='<path stroke="#7ae4ff" stroke-width="2" stroke-linecap="round" d="M7 19l-1 3m6-3-1 3m6-3-1 3"/>';
  return '<svg aria-label="'+(labels[c]||"天气")+'" viewBox="0 0 24 24">'+content+'</svg>';
}

function scene(state){
  const night=state==="clear-night";
  const wet=/rain|pour|lightning|snow/.test(state);
  const mist=state==="fog"||state==="cloudy";
  const stars=Array.from({length:26},(_,i)=>'<circle cx="'+(i*89%368)+'" cy="'+(i*29%78)+'" r="'+(.45+i%4*.22)+'" fill="white" opacity=".68"/>').join("");
  return `<svg class="scene" viewBox="0 0 360 138" preserveAspectRatio="none" aria-hidden="true">
  <defs><radialGradient id="halo"><stop stop-color="#fff8da" stop-opacity=".88"/><stop offset="1" stop-color="#ffe9bb" stop-opacity="0"/></radialGradient>
  <linearGradient id="haze" x2="0" y2="1"><stop stop-color="#d9eafa" stop-opacity=".44"/><stop offset="1" stop-color="#c7d8f3" stop-opacity="0"/></linearGradient></defs>
  ${night?stars:""}
  ${wet||mist?"":'<circle cx="285" cy="44" r="70" fill="url(#halo)" opacity=".7"/>'}
  <g class="vapor" fill="url(#haze)"><path d="M90 85Q130 66 188 66T260 62Q296 39 345 58L410 52V97H90Z"/><path d="M170 58Q193 47 231 51T310 40T430 43V75H170Z"/></g>
  <path fill="#475c89" opacity=".62" d="M0 99Q65 79 99 95T195 87L239 68 258 74 269 70 285 79 302 72 333 60 360 65V138H0Z"/>
  <path fill="#304975" d="M0 87L36 73 61 84 73 81 128 105 172 99 217 109 238 105 268 85 280 87 319 68 331 73 360 58V138H0Z"/>
  <path fill="#142f56" d="M0 90L48 99 65 95 95 102 117 100 160 115 230 112 262 102 284 103 314 93 343 80 360 85V138H0Z"/>
  <path fill="#0f294b" d="M0 107Q79 104 125 118T242 117L300 110 360 99V139H0Z"/>
  ${wet?'<path class="rain" d="'+Array.from({length:25},(_,i)=>'M'+(i*83%370)+' '+(i*27%101)+'l-3 8').join("")+'" stroke="#e0faff" opacity=".4"/>':""}</svg>
  ${wet||mist?"":'<i class="orb"></i>'}`;
}

const css=`
:host{display:block;min-width:0;width:100%;color:white;font:14px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;font-variant-numeric:tabular-nums}
*{box-sizing:border-box}ha-card{display:block;position:relative;overflow:hidden;border:0;border-radius:18px;background:linear-gradient(160deg,#284e79,#112e52 62%,#112944);color:#fff;padding:0 8px 8px;isolation:isolate}
.sky{position:absolute;inset:0 0 auto;height:138px;background:linear-gradient(165deg,#1860af,#60b7eb 49%,#ffcf99 85%);pointer-events:none}
.sky:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#08254588,transparent 78%),linear-gradient(0deg,#193855,transparent 24%)}
.clear-night{background:linear-gradient(164deg,#121e4d,#465391 54%,#c68d9f)}
.cloudy,.fog,.rainy,.pouring,.snowy,.lightning-rainy{background:linear-gradient(155deg,#364e6b,#82a2b9 57%,#bbcacd)}
.scene{width:100%;height:100%}.orb{position:absolute;top:24px;right:16%;width:40px;height:40px;border-radius:50%;background:#fff2ac;box-shadow:0 0 22px #ffe296}.clear-night .orb{background:#fff9e2;box-shadow:0 0 18px #fff8e5aa;width:32px;height:32px}
.vapor{animation:float 36s ease-in-out infinite alternate}.rain{animation:drop 2s linear infinite}
@keyframes float{to{transform:translateX(-38px)}}@keyframes drop{from{transform:translate(2px,-9px);opacity:0}50%{opacity:.5}to{transform:translate(-4px,10px);opacity:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
button{cursor:pointer;font:inherit;color:inherit;border:none;background:none;text-align:left;padding:0}button:focus-visible,.hours:focus-visible{outline:2px solid white;outline-offset:-3px}
.hero{display:block;position:relative;width:100%;padding:10px 9px;height:102px;text-shadow:0 1px 4px #10295455}
.title{display:flex;align-items:center;gap:8px;font-weight:600;font-size:17px}.title small{font-size:12px;color:#eef6ff;font-weight:400}
.now{display:flex;align-items:center;gap:13px;height:63px}.now b{font-size:49px;font-weight:300;letter-spacing:-2px}.details{font-size:13px;line-height:1.7}.details strong{display:block;font-size:16px;font-weight:500}
.glass{position:relative;background:linear-gradient(145deg,#ffffff20,#ffffff0c);border:1px solid #ffffff23;border-radius:13px;overflow:hidden}
.hours{display:flex;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;padding:7px 0;-webkit-overflow-scrolling:touch}.hours::-webkit-scrollbar{display:none}
.cell{display:flex;flex-direction:column;align-items:center;gap:4px;flex:0 0 14.28571%;min-width:43px;font-size:13px;scroll-snap-align:start}
.cell svg{width:21px;height:21px}.cell small{font-size:12px;color:#e1edff}.cell b{font-weight:500}.cell em{color:#98e6ff;font-size:11px;font-style:normal}
.week{margin-top:6px;padding:7px 0 4px}.legend{display:flex;align-items:center;font-size:12px;padding:0 11px 6px;gap:10px;color:#deebfa}.legend span:first-child{margin-right:auto;font-weight:500;color:white}.key:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#ffd78c;margin-right:4px}.low:before{background:#80dbff}
.days{display:flex}.days .cell{min-width:0;gap:2px}.plot{height:73px;position:relative}.plot svg{width:100%;height:100%}.plot span{position:absolute;transform:translate(-50%,-50%);font-size:12px;color:#fff}.empty{padding:12px;color:#d8eaff;font-size:13px}.tiny .hero{height:95px}.tiny .now b{font-size:42px}.tiny .hours .cell{flex-basis:16.6667%}
`;

function chart(rows){
  const temps=rows.flatMap(r=>[r.temperature,r.templow]).filter(Number.isFinite);
  const lo=Math.min(...temps),hi=Math.max(...temps);
  let paths="",texts="";
  for(const [key,color,delta] of [["temperature","#ffd78c",-14],["templow","#80dbff",14]]){
    let last=null;
    rows.forEach((r,i)=>{
      const v=r[key];if(!Number.isFinite(v)){last=null;return;}
      const x=(i+.5)*50,y=20+33*(hi-v)/(hi-lo||1);
      if(last)paths+=`<path d="M${last.x} ${last.y} C${x-25} ${last.y},${x-25} ${y},${x} ${y}" fill="none" stroke="${color}" stroke-width="2"/>`;
      paths+=`<circle cx="${x}" cy="${y}" r="3" fill="${color}"/>`;
      texts+=`<span style="left:${x/3.5}%;top:${y+delta}px">${number(v)}</span>`;
      last={x,y};
    });
  }
  return `<div class="plot"><svg viewBox="0 0 350 73" preserveAspectRatio="none">${paths}</svg>${texts}</div>`;
}

class AssistSky extends HTMLElement{
  constructor(){
    super();this.attachShadow({mode:"open"});this.off=[];this.version=0;
    this.size=new ResizeObserver(([e])=>this.shadowRoot.querySelector("ha-card")?.classList.toggle("tiny",e.contentRect.width<315));
  }
  setConfig(c){
    if(!c.entity?.startsWith("weather."))throw Error("请选择天气实体");
    this.stop();this.config=c;this.daily=[];this.hourly=[];this.render();this.start();
  }
  getCardSize(){return 7;}
  getGridOptions(){return {columns:12,rows:"auto",min_columns:8};}
  set hass(h){
    const previous=this._hass;this._hass=h;
    if(!this.config)return;
    if(previous?.connection!==h.connection){this.stop();this.start();}
    if(previous?.states[this.config.entity]!==h.states[this.config.entity])this.render();
  }
  connectedCallback(){this.size.observe(this);this.start();}
  disconnectedCallback(){this.size.disconnect();this.stop();}
  stop(){this.version++;this.active=false;this.off.splice(0).forEach(fn=>fn());}
  start(){
    if(!this.isConnected||this.active||!this.config||!this._hass)return;
    this.active=true;
    const id=this.version;
    for(const type of ["daily","hourly"]){
      this._hass.connection.subscribeMessage(msg=>{
        if(this.version!==id)return;
        this[type]=(msg.forecast||[]).slice(0,type==="daily"?7:24);
        this.render();
      },{type:"weather/subscribe_forecast",forecast_type:type,entity_id:this.config.entity})
      .then(unsub=>{if(this.version===id)this.off.push(unsub);else unsub();})
      .catch(()=>{if(this.version===id){this[type]=[];this.render();}});
    }
  }
  render(){
    const el=this.shadowRoot;
    const entity=this._hass?.states[this.config.entity],c=entity?.state;
    const ok=entity&&c!=="unavailable"&&c!=="unknown";
    const source=entity?.attributes.weather_source;
    const attribution=(entity?.attributes.weather_attributions||[]).map(s=>/^https:\/\/[a-z0-9./_-]+$/i.test(s)?`<a href="${safe(s)}" target="_blank" rel="noopener noreferrer" style="color:inherit">数据来源</a>`:safe(s)).join(' · ');
    const city=safe(this.config.city||entity?.attributes.friendly_name?.replace(/^Open-Meteo\s*/,"")||"天气");
    const first=ok&&this.daily[0];
    const date=first?new Date(first.datetime):null;
    const days=["日","一","二","三","四","五","六"];
    const caption=date?`${date.getMonth()+1}月${date.getDate()}日 · 周${days[date.getDay()]}`:"";
    const state=Object.hasOwn(labels,c)?c:"cloudy";
    const scroll=el.querySelector(".hours")?.scrollLeft||0;
    el.innerHTML=`<style>${css}</style><ha-card class="${this.clientWidth<315?"tiny":""}">
      <div class="sky ${state}">${scene(state)}</div>
      <button class="hero" aria-label="查看天气详情"><div class="title">${city}<small>${caption}</small></div>
      <div class="now"><b>${ok?number(entity.attributes.temperature):"—"}</b><div class="details"><strong>${ok?labels[state]:"天气暂不可用"}</strong>${first?"最高 "+number(first.temperature)+"　最低 "+number(first.templow):""}</div></div></button>
      ${ok?`<div class="glass hours" tabindex="0" aria-label="未来24小时，左右滑动查看降水概率与温度">${this.hourly.map(r=>`<div class="cell"><small>${new Date(r.datetime).getHours()}时</small>${icon(r.condition)}<b>${number(r.temperature)}</b><em>${Number.isFinite(r.precipitation_probability)?r.precipitation_probability+"%":"—"}</em></div>`).join("")||'<div class="empty">暂无逐小时预报</div>'}</div>
      <div class="glass week"><div class="legend"><span>七日预报</span><span class="key">最高</span><span class="key low">最低</span></div>
      <div class="days">${this.daily.map((r,i)=>`<div class="cell"><small>${i?"周"+days[new Date(r.datetime).getDay()]:"今天"}</small>${icon(r.condition)}</div>`).join("")}</div>
      ${this.daily.length?chart(this.daily):'<div class="empty">暂无逐日预报</div>'}</div>`:""}
      ${ok&&source?`<div style="font-size:11px;text-align:right;padding:0 12px 6px">${safe(source)}${attribution?' · '+attribution:''}</div>`:""}
      </ha-card>`;
    if(scroll&&el.querySelector(".hours"))el.querySelector(".hours").scrollLeft=scroll;
    el.querySelector("button").onclick=()=>this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this.config.entity},bubbles:true,composed:true}));
  }
}
if(!customElements.get("assist-sky"))customElements.define("assist-sky",AssistSky);

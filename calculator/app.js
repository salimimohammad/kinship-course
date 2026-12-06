{
"use strict";
const $ = id => document.getElementById(id);
const KS = globalThis.KinSummary, KINS = KS.KINS;
const COL = {ggm:"#b48ac9",gm:"#8a52a6",m:"#5b2a6e",s:"#1f6f8b",os:"#1f6f8b",ys:"#3f97b5",a:"#2c8f7a",oa:"#2c8f7a",ya:"#5db3a0",c:"#6f86c9",coa:"#6f86c9",cya:"#9aaee0",d:"#e39b00",gd:"#c9781a",ggd:"#a35a12",n:"#c0503a",nos:"#c0503a",nys:"#de7d66"};
const GROUP = {os:"s",ys:"s",oa:"a",ya:"a",nos:"n",nys:"n",coa:"c",cya:"c"};
const ORDER_M = ["ggm","gm","m","a","s","c","d","n","gd","ggd"];
const ORDER_U = ["ggm","gm","m","oa","ya","os","ys","coa","cya","d","nos","nys","gd","ggd"];
const L1 = {ggm:"مادرِ مادربزرگ",gm:"مادربزرگ",m:"مادر",d:"دختر",gd:"نوه‌ی دختری",ggd:"نتیجه‌ی دختری",s:"خواهر",os:"خواهر بزرگ‌تر",ys:"خواهر کوچک‌تر",n:"خواهرزاده",nos:"خواهرزاده (از خواهر بزرگ‌تر)",nys:"خواهرزاده (از خواهر کوچک‌تر)",a:"خاله",oa:"خاله‌ی بزرگ‌تر از مادر",ya:"خاله‌ی کوچک‌تر از مادر",c:"دخترخاله",coa:"دخترخاله (از خاله‌ی بزرگ‌تر)",cya:"دخترخاله (از خاله‌ی کوچک‌تر)"};
const OY = {o:" (بزرگ‌تر)",y:" (کوچک‌تر)"};
const L2b = {ggm:["پدربزرگ و مادربزرگِ والدین","مادربزرگِ والدین","پدربزرگِ والدین"],gm:["پدربزرگ و مادربزرگ","مادربزرگ","پدربزرگ"],m:["والدین","مادر","پدر"],d:["فرزند","دختر","پسر"],gd:["نوه","نوه (دختر)","نوه (پسر)"],ggd:["نتیجه","نتیجه (دختر)","نتیجه (پسر)"],
  s:["خواهر و برادر","خواهر","برادر"],a:["عمو، عمه، خاله و دایی","عمه و خاله","عمو و دایی"],c:["فرزندِ عمو، عمه، خاله و دایی","دخترعمو، دخترعمه، دخترخاله، دختردایی","پسرعمو، پسرعمه، پسرخاله، پسردایی"],n:["برادرزاده و خواهرزاده","برادرزاده و خواهرزاده (دختر)","برادرزاده و خواهرزاده (پسر)"]};
const T1 = {os:["خواهر","بزرگ‌تر"],ys:["خواهر","کوچک‌تر"],oa:["خاله","بزرگ‌تر"],ya:["خاله","کوچک‌تر"],coa:["دخترِ خاله","بزرگ‌تر"],cya:["دخترِ خاله","کوچک‌تر"],nos:["دخترِ خواهر","بزرگ‌تر"],nys:["دخترِ خواهر","کوچک‌تر"]};
const T2 = {ggm:["والدینِ","پدربزرگ‌ها"],gm:["پدربزرگ و","مادربزرگ"],m:["والدین"],d:["فرزند"],gd:["نوه"],ggd:["نتیجه"],s:["خواهر و","برادر"],a:["عمو، عمه،","خاله، دایی"],c:["عموزاده و","خاله‌زاده"],n:["برادرزاده و","خواهرزاده"]};
const T2s = {f:{ggm:["مادربزرگِ","والدین"],gm:["مادربزرگ"],m:["مادر"],d:["دختر"],gd:["نوه (دختر)"],ggd:["نتیجه (دختر)"],s:["خواهر"],a:["عمه و","خاله"],c:["دخترعمو،","دخترخاله..."],n:["دخترِ خواهر","و برادر"]},
             m:{ggm:["پدربزرگِ","والدین"],gm:["پدربزرگ"],m:["پدر"],d:["پسر"],gd:["نوه (پسر)"],ggd:["نتیجه (پسر)"],s:["برادر"],a:["عمو و","دایی"],c:["پسرعمو،","پسرخاله..."],n:["پسرِ خواهر","و برادر"]}};
const U2 = {all:{s:"خواهر/برادر",a:"عمو/خاله",c:"عموزاده",n:"برادرزاده"},f:{s:"خواهر",a:"عمه/خاله",c:"دخترعمو/خاله",n:"دختر خواهر/برادر"},m:{s:"برادر",a:"عمو/دایی",c:"پسرعمو/خاله",n:"پسر خواهر/برادر"}};
const CAUSE_DEMO = ["بیماری قلبی‌-عروقی","سرطان","حوادث و سایر علل"];
const fmt = (v,d=3) => v==null||!isFinite(v) ? "—" : v.toLocaleString("fa-IR",{maximumFractionDigits:d,minimumFractionDigits:d});
const fa = v => Number(v).toLocaleString("fa-IR",{useGrouping:false});
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sum = a => { let s=0; for(const v of a) s+=v; return s; };
const num = v => { if(v==null) return NaN; if(typeof v==="number") return v; const s=String(v).trim().replace(/[۰-۹]/g,c=>"۰۱۲۳۴۵۶۷۸۹".indexOf(c)).replace(/[٠-٩]/g,c=>"٠١٢٣٤٥٦٧٨٩".indexOf(c)).replace(/[٫,]/g,"."); if(s==="") return NaN; return Number(s.replace(/\+$/,"")); };
const ageNum = v => num(typeof v==="string"?String(v).split(/[-–_ ]/)[0]:v);
function msg(t,cls){const m=$("msg");m.textContent=t;m.className="msg "+(cls||"");}
const busy = on => { $("busy").hidden=!on; };

// ---------------- state ----------------
const ST = {kind:"simple", sex:"one", time:"fixed", cod:false};
let wb=null, MAP=null, data=null, res=null, resS=null, scen=null, agg=null, aggS=null, rules=[], hidden=new Set(), SAMPLES={};
const isMS = () => ST.kind==="ms", two = () => ST.sex==="two", tv = () => ST.time==="tv", codOn = () => !isMS()&&ST.cod;

function syncUI(){
  document.querySelectorAll(".seg button").forEach(b=>{ b.setAttribute("aria-pressed", ST[b.dataset.k]===b.dataset.v); });
  $("cod").checked=ST.cod; $("cod").disabled=isMS();
  document.querySelectorAll(".if-two").forEach(e=>e.hidden=!two());
  document.querySelectorAll(".if-one").forEach(e=>e.hidden=two());
  document.querySelectorAll(".if-tv").forEach(e=>e.hidden=!tv());
  document.querySelectorAll(".if-ms").forEach(e=>e.hidden=!isMS());
  $("tvScen").hidden=!tv(); $("tvScenNote").hidden=!tv();
  $("msSampleBox").hidden=!isMS()||!!wb;
  $("yearBox").hidden=!(data&&!tv()&&data.years&&data.years.length>1);
  $("sample").hidden=!wb;
  $("modelNote").textContent = isMS()?(two()||tv()?"این حالت همان تابع kin_multi_stage_time_variant_2sex در DemoKin است.":"این حالت همان تابع kin_multi_stage در DemoKin است."):"";
  renderPresets();
}

// ---------------- samples ----------------
async function loadJSON(p){ if(!SAMPLES[p]){ const r=await fetch(p); if(!r.ok) throw new Error("load"); SAMPLES[p]=await r.json(); } return SAMPLES[p]; }
function demoCOD(years,n){ // synthetic cause shares (clearly labelled as such in the UI)
  const one=Array.from({length:n},(_,a)=>[Math.exp(0.1*(a-80)), 0.35*Math.exp(0.06*(a-70))+0.002, 0.0008+0.003*Math.exp(-(((a-22)/8)**2))+(a<1?0.004:0)]);
  const H=[0,1,2].map(c=>one.map(r=>r[c]));
  const Hm=H.map((r,c)=>r.map(v=>v*[1.3,1.2,2.5][c]));
  return {names:CAUSE_DEMO.slice(), f:years.map(()=>H), m:years.map(()=>Hm)};
}
async function sampleData(){
  if(isMS()){ const p=$("msSample").value==="parity"?"samples/svk_parity.json":"samples/marital_demo.json"; const m=await loadJSON(p), mar=!!m.synthetic;
    const base={D:m.D,F:m.F,U:m.U}, male=mar?{D:m.D.map(r=>r.map(v=>Math.max(0,1-(1-v)*1.25))),F:m.F.map(r=>r.map(v=>v*0.95)),U:m.U}:base, sx=two()?[base,male]:[base];
    let years=[null], R=[sx];
    if(tv()){ years=[]; R=[]; for(let y=1995;y<=2020;y++){ years.push(y); if(!mar){ R.push(sx); continue; } const t=y-1995, fm=1.3-0.024*t, dv=0.6+0.05*t, ff=1.35-0.02*t;
      R.push(sx.map(o=>({D:o.D,F:o.F.map(r=>r.map(v=>v*ff)),U:o.U.map(M=>{const N=M.map(r=>r.slice()); N[1][0]=Math.min(0.5,N[1][0]*fm); N[0][0]=1-N[1][0]; N[2][1]=Math.min(0.3,N[2][1]*dv); N[1][1]=1-N[2][1]-N[3][1]; return N;})}))); } }
    const note=mar?"داده‌ی نمونه: وضع زناشویی؛ ساختگی و فقط برای آزمایش ابزار (بر پایه‌ی نرخ‌های سوئد ۲۰۱۵)"+(two()?"؛ مرگ‌ومیر مردان ۲۵٪ بیشتر فرض شده":"")+(tv()?"؛ روند ساختگی ۱۹۹۵ تا ۲۰۲۰: ازدواج کمتر، طلاق بیشتر، باروری کمتر":"")+"."
      :"داده‌ی نمونه: تعداد فرزند زنان اسلواکی (داده‌ی واقعی همراه DemoKin)؛ گزینه‌ی تعداد فرزند فعال است"+(two()?"؛ نرخ مردان برابر زنان گرفته شده":"")+(tv()?"؛ نرخ‌ها در همه‌ی سال‌ها یکسان (فقط برای نمایش)":"")+".";
    return {ms:true,states:m.states,years,R,parity:!!m.parity,note}; }
  let d;
  if(two()&&!tv()){ const f=await loadJSON("samples/fra.json"); d={years:[2012],pf:[f.pf],pm:[f.pm],ff:[f.ff],fm:[f.fm],note:"داده‌ی نمونه: فرانسه، زن و مرد (همراه DemoKin)."}; }
  else { const s=await loadJSON("samples/swe.json"); d={years:s.years.slice(),pf:s.px,pm:s.px,ff:s.fx,fm:s.fx,note:two()?"داده‌ی نمونه: سوئد ۱۹۰۰ تا ۲۰۱۸ (همراه DemoKin)؛ نرخ مردان برابر زنان گرفته شده.":"داده‌ی نمونه: زنان سوئد ۱۹۰۰ تا ۲۰۱۸ (همراه DemoKin)."}; }
  if(codOn()){ d.H=demoCOD(d.years,d.pf[0].length); d.note+=" علت‌های مرگ نمونه ساختگی‌اند."; }
  return d;
}

// ---------------- files ----------------
function readFile(file){
  if(/\.(accdb|mdb)$/i.test(file.name)){msg("فایل اکسس مستقیم خوانده نمی‌شود؛ از راهنمای پایین صفحه خروجی اکسل بگیرید.","err");return;}
  if(typeof XLSX==="undefined"){msg("کتابخانه‌ی خواندن اکسل بارگذاری نشد؛ اتصال اینترنت را بررسی کنید.","err");return;}
  const r=new FileReader();
  r.onload=e=>{try{const u8=new Uint8Array(e.target.result);
    if(/\.(csv|txt)$/i.test(file.name)){let t;try{t=new TextDecoder("utf-8",{fatal:true}).decode(u8);}catch(_){t=new TextDecoder("windows-1256").decode(u8);}wb=XLSX.read(t.replace(/^﻿/,""),{type:"string"});}
    else wb=XLSX.read(u8,{type:"array"});
    wb.cache={}; wb.fname=file.name; MAP=null; $("srcNote").textContent="فایل شما: "+file.name; guessMap(); renderMap(); build();
  }catch(err){msg("فایل خوانده نشد: "+err.message,"err");}};
  r.readAsArrayBuffer(file);
}
function sheet(i){ i=+i; if(!wb.cache[i]){ const a=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[i]],{header:1,raw:true,blankrows:false}); const head=(a[0]||[]).map((h,j)=>h==null||h===""?"ستون "+(j+1):String(h)); wb.cache[i]={head,H:head.map(h=>h.trim().toLowerCase()),rows:a.slice(1)}; } return wb.cache[i]; }
const RE = {age:/^(age|x|سن|گروه|سال سن)/, year:/^(year|yr|سال|period|time)$/, sex:/^(sex|gender|جنس)/, state:/(state|stage|status|marital|marst|mstat|parity|وضع|حالت|تاهل|تأهل|زناشویی)/, from:/^(from|از)/, to:/^(to|به)/, prob:/(prob|احتمال|rate|نرخ|p$)/,
  mort:/(^p$|^q$|^l$|^p[fm]?$|^q[fm]?$|^l[fm]?$|px|qx|lx|surv|death|mort|بقا|مرگ|بازمان|فوت)/, fert:/(^f$|^f[fm]$|fx|asfr|fert|بارور|موالید)/,
  male:/(^|[^a-z])(m|male|males|men)([^a-z]|$)|^pm|^qm|^lm|^fm|مرد|پسر/, female:/^pf|^qf|^lf|^ff|female|women|زن|دختر/};
const findCol=(H,re,ex=[])=>H.findIndex((h,i)=>!ex.includes(i)&&re.test(h));
const stateCol=(H,ex=[])=>H.findIndex((h,i)=>!ex.includes(i)&&RE.state.test(h)&&!RE.mort.test(h)&&!RE.fert.test(h)&&!/( به |_to_| to |→|->)/.test(h));
function isYearHead(h){ const v=num(h); return Number.isInteger(v)&&v>1700&&v<2300; }
function guessSimpleCols(si){
  const {H}=sheet(si), age=Math.max(0,findCol(H,RE.age)), year=findCol(H,RE.year,[age]);
  const used=[age,year];
  const morts=H.map((_,i)=>i).filter(i=>!used.includes(i)&&RE.mort.test(H[i])&&!/^f/.test(H[i]));
  const ferts=H.map((_,i)=>i).filter(i=>!used.includes(i)&&!morts.includes(i)&&RE.fert.test(H[i]));
  const pick=(l,sx)=>l.find(i=>sx==="m"?RE.male.test(H[i]):!RE.male.test(H[i]));
  const free=H.map((_,i)=>i).filter(i=>!used.includes(i));
  return {age, year, mf:pick(morts,"f")??free[0]??0, mm:pick(morts,"m")??-1, ff:pick(ferts,"f")??free[1]??0, fm:pick(ferts,"m")??-1};
}
function guessMap(){
  const S=wb.SheetNames.map((_,i)=>sheet(i)), good=S.map((s,i)=>s.rows.length>=3?i:-1).filter(i=>i>=0);
  if(isMS()){
    const L=good.find(i=>stateCol(S[i].H)>=0&&findCol(S[i].H,RE.from)<0);
    if(L!=null){
      const A=L, B=good.find(i=>findCol(S[i].H,RE.from)>=0)??good.find(i=>i!==A)??A;
      const a=S[A].H, b=S[B].H, ag=Math.max(0,findCol(a,RE.age)), st=Math.max(0,stateCol(a,[ag]));
      const yr=findCol(a,RE.year,[ag,st]), sx=findCol(a,RE.sex,[ag,st,yr]), mo=findCol(a,RE.mort,[ag,st,yr,sx]), fe=findCol(a,RE.fert,[ag,st,yr,sx,mo]);
      const bag=Math.max(0,findCol(b,RE.age)), fr=Math.max(0,findCol(b,RE.from,[bag])), to=Math.max(0,findCol(b,RE.to,[bag,fr])), pr=findCol(b,RE.prob,[bag,fr,to]);
      MAP={fmt:"long",names:{},A,age:ag,state:st,mort:mo<0?2:mo,fert:fe<0?3:fe,B,bage:bag,from:fr,to,prob:pr<0?3:pr,newborn:null,parity:false,year:yr,sex:sx,byear:findCol(b,RE.year,[bag,fr,to]),bsex:findCol(b,RE.sex,[bag,fr,to])};
      guessUnits(S[A].rows,MAP.mort,MAP.fert,a);
    } else {
      const A=good.find(i=>!/(trans|گذار)/i.test(wb.SheetNames[i]))??good[0]??0, a=S[A].H;
      const ag=Math.max(0,findCol(a,RE.age)), yr=findCol(a,RE.year,[ag]), sx=findCol(a,RE.sex,[ag,yr]);
      const states=wideStates(S[A].head,[ag,yr,sx]);
      const B=good.find(i=>/(trans|گذار)/i.test(wb.SheetNames[i]))??good.find(i=>i!==A)??A, b=S[B].H;
      const bag=Math.max(0,findCol(b,RE.age)), byr=findCol(b,RE.year,[bag]), bsx=findCol(b,RE.sex,[bag,byr]);
      const used=B===A?states.flatMap(o=>[o.mort,o.fert]):[];
      MAP={fmt:"wide",A,age:ag,year:yr,sex:sx,states,B,bage:bag,byear:byr,bsex:bsx,trans:wideTrans(S[B].head,[bag,byr,bsx,...used],states.map(o=>o.name)),newborn:null,parity:false};
      if(states.length){ guessUnits(S[A].rows,states[0].mort,states.find(o=>o.fert>=0)?.fert??-1,a); }
    }
    return;
  }
  // simple
  let fmt="single", si=good[0]??0;
  const ly=good.find(i=>findCol(S[i].H,RE.year)>=0);
  const wide=good.filter(i=>S[i].head.slice(1).filter(isYearHead).length>=2);
  if(ly!=null){fmt="long";si=ly;} else if(wide.length){fmt="wide";}
  const c=guessSimpleCols(si);
  const wname=(re,sx)=>wide.find(i=>re.test(wb.SheetNames[i].toLowerCase())&&(sx==null||(sx==="m"?RE.male.test(wb.SheetNames[i].toLowerCase()):!RE.male.test(wb.SheetNames[i].toLowerCase()))));
  const W={mf:wname(RE.mort,"f")??wide[0]??0, mm:wname(RE.mort,"m")??-1, ff:wname(RE.fert,"f")??wide[1]??wide[0]??0, fm:wname(RE.fert,"m")??-1};
  MAP={fmt,sheet:si,...c,W};
  // cause-of-death sheet
  const cs=good.find(i=>/(cause|cod|علت)/i.test(wb.SheetNames[i]))??si; MAP.cod=guessCod(cs);
  if(fmt!=="wide") guessUnits(S[si].rows,MAP.mf,MAP.ff,S[si].H);
  else { const w=sheet(W.mf); $("mType").value=/(^q|qx|death|مرگ|فوت)/.test(wb.SheetNames[W.mf].toLowerCase())?"qx":/(^l|lx)/.test(wb.SheetNames[W.mf].toLowerCase())?"lx":"px"; let t=0; const fs=sheet(W.ff); for(const r of fs.rows) {const v=num(r[1]); if(!isNaN(v)) t+=v;} $("fUnit").value=t>40?"1000":"1"; void w; }
}
const stripHead=h=>String(h).replace(/(px|qx|lx|fx|asfr|survival|surv|death|mortality|mort|fertility|fert|rate|prob)/gi," ").replace(/احتمال|بقای|بقا|مرگ‌ومیر|مرگ و میر|مرگ|باروری|نرخ|فوت/g," ").replace(/[_\-.:()\[\]]/g," ").replace(/\s+/g," ").trim();
function wideStates(head,ex){
  const m=new Map();
  head.forEach((h,i)=>{ if(ex.includes(i)) return; const L=String(h).toLowerCase(), isF=RE.fert.test(L), isM=!isF&&RE.mort.test(L); if(!isF&&!isM) return;
    const k=stripHead(h)||String(h); if(!m.has(k)) m.set(k,{name:k,mort:-1,fert:-1}); m.get(k)[isF?"fert":"mort"]=i; });
  return [...m.values()].filter(o=>o.mort>=0);
}
function wideTrans(head,ex,names){
  const out=[];
  head.forEach((h,i)=>{ if(ex.includes(i)||!names.length) return; const L=String(h).toLowerCase();
    let hits=names.map(n=>({n,p:L.indexOf(n.toLowerCase()),e:0})).filter(o=>o.p>=0); hits.forEach(o=>o.e=o.p+o.n.length);
    hits=hits.filter(o=>!hits.some(q=>q!==o&&q.p<=o.p&&q.e>=o.e&&q.n.length>o.n.length)).sort((x,y)=>x.p-y.p);
    if(hits.length>=2&&hits[0].n!==hits[1].n) out.push({col:i,from:hits[0].n,to:hits[1].n}); });
  return out;
}
function guessCod(si){
  const {H}=sheet(si), age=Math.max(0,findCol(H,RE.age)), year=findCol(H,RE.year,[age]), sex=findCol(H,RE.sex,[age,year]);
  const sk=MAP&&MAP.sheet===si?[MAP.age,MAP.year,MAP.mf,MAP.mm,MAP.ff,MAP.fm]:[];
  const causes=H.map((_,i)=>i).filter(i=>![age,year,sex,...sk].includes(i)&&!RE.mort.test(H[i])&&!RE.fert.test(H[i]));
  return {sheet:si,age,year,sex,causes};
}
function guessUnits(rows,mi,fi,H){
  const h=H[mi]||""; $("mType").value=/(^q|qx|death|مرگ|فوت)/.test(h)?"qx":/(^l|lx|بازمان)/.test(h)?"lx":"px";
  let t=0, yrs=new Set(); for(const r of rows){const v=num(r[fi]); if(!isNaN(v)) t+=v;}
  const y=MAP&&MAP.year>=0?MAP.year:-1; if(y>=0) for(const r of rows) yrs.add(r[y]);
  $("fUnit").value=/هزار|1000/.test(H[fi]||"")||t/Math.max(1,yrs.size)>40?"1000":"1";
}

// ---------------- mapping UI ----------------
function renderMap(){
  if(!wb){ $("mapCard").hidden=true; return; } $("mapCard").hidden=false;
  const shOpts=(v,none)=>(none?`<option value="-1" ${v<0?"selected":""}>ندارم؛ مثل زنان در نظر بگیر</option>`:"")+wb.SheetNames.map((n,i)=>`<option value="${i}" ${+v===i?"selected":""}>${esc(n)}</option>`).join("");
  const colOpts=(si,v,none)=>(none?`<option value="-1" ${v<0?"selected":""}>${esc(none)}</option>`:"")+sheet(si).head.map((h,i)=>`<option value="${i}" ${+v===i?"selected":""}>${esc(h)}</option>`).join("");
  const sel=(key,label,opts)=>`<label class="f" for="mp_${key.replace(/\./g,"_")}">${label}</label><select id="mp_${key.replace(/\./g,"_")}" data-m="${key}">${opts}</select>`;
  let h="";
  if(isMS()){
    h+=sel("fmt","شکل داده",[["long","بلند: یک ستون «وضع» دارد (هر ردیف یک سن و یک وضع)"],["wide","پهن: برای هر وضع ستون جدا (هر ردیف یک سن)"]].map(([v,l])=>`<option value="${v}" ${MAP.fmt===v?"selected":""}>${l}</option>`).join(""));
    if(MAP.fmt!=="wide"){
      h+=`<div class="sub"><h4>نرخ‌ها به تفکیک سن و وضع</h4>`+sel("A","برگه",shOpts(MAP.A))+sel("year","ستون سال",colOpts(MAP.A,MAP.year,"ندارد؛ فقط یک سال"))+sel("sex","ستون جنس",colOpts(MAP.A,MAP.sex,"ندارد؛ برای زن و مرد یکسان"))+sel("age","ستون سن",colOpts(MAP.A,MAP.age))+sel("state","ستون وضع",colOpts(MAP.A,MAP.state))+sel("mort","ستون مرگ‌ومیر یا بقا",colOpts(MAP.A,MAP.mort))+sel("fert","ستون باروری",colOpts(MAP.A,MAP.fert))+`</div>`;
      const codes=msCodes();
      h+=`<div class="sub"><h4>وضع‌هایی که در ستون «وضع» پیدا شد</h4><p class="small mut" style="margin:2px 0 6px">برای هر مقدارِ داده یک اسم بگذارید (مثلاً ۲ → متأهل) و مشخص کنید نوزادان در کدام وضع به دنیا می‌آیند.</p>`
        +codes.map(c=>`<div class="strow"><span class="code" title="مقدار در داده">${esc(c)}</span><span class="arrow">←</span><input type="text" data-name="${esc(c)}" value="${esc(dispName(c))}" aria-label="اسم وضع ${esc(c)}"><label class="nb"><input type="radio" name="nb" data-nb="${esc(c)}" ${dispName(c)===MAP.newborn?"checked":""}> نوزاد</label></div>`).join("")+`</div>`;
      h+=`<div class="sub"><h4>احتمال گذار بین وضع‌ها (به شرط زنده ماندن)</h4>`+sel("B","برگه",shOpts(MAP.B))+sel("byear","ستون سال",colOpts(MAP.B,MAP.byear,"ندارد؛ برای همه‌ی سال‌ها یکسان"))+sel("bsex","ستون جنس",colOpts(MAP.B,MAP.bsex,"ندارد؛ برای زن و مرد یکسان"))+sel("bage","ستون سن",colOpts(MAP.B,MAP.bage))+sel("from","ستون «از وضع»",colOpts(MAP.B,MAP.from))+sel("to","ستون «به وضع»",colOpts(MAP.B,MAP.to))+sel("prob","ستون احتمال",colOpts(MAP.B,MAP.prob))+`</div>`;
    } else {
      const names=MAP.states.map(o=>o.name), stOpts=v=>names.map(n=>`<option ${n===v?"selected":""}>${esc(n)}</option>`).join("");
      h+=`<div class="sub"><h4>نرخ‌ها: برای هر وضع یک ستون</h4>`+sel("A","برگه",shOpts(MAP.A))+sel("year","ستون سال",colOpts(MAP.A,MAP.year,"ندارد؛ فقط یک سال"))+sel("sex","ستون جنس",colOpts(MAP.A,MAP.sex,"ندارد؛ برای زن و مرد یکسان"))+sel("age","ستون سن",colOpts(MAP.A,MAP.age))
        +`<p class="small mut" style="margin:10px 0 6px">هر وضع: اسم، ستون مرگ‌ومیرش و ستون باروری‌اش. نوزادان در وضعی که «نوزاد» دارد به دنیا می‌آیند.</p>`
        +MAP.states.map((o,i)=>`<div class="wrow"><input type="text" data-ws="${i}" data-f="name" value="${esc(o.name)}" aria-label="اسم وضع" placeholder="اسم وضع"><button type="button" class="del" data-wsdel="${i}" aria-label="حذف وضع">×</button>
          <select data-ws="${i}" data-f="mort" aria-label="ستون مرگ‌ومیر">${colOpts(MAP.A,o.mort,"ستون مرگ‌ومیر را انتخاب کنید")}</select><select data-ws="${i}" data-f="fert" aria-label="ستون باروری">${colOpts(MAP.A,o.fert,"باروری ندارد (صفر)")}</select>
          <label class="nb"><input type="radio" name="nb" data-nbw="${i}" ${o.name===MAP.newborn?"checked":""}> نوزاد</label></div>`).join("")
        +`<button type="button" class="btn ghost" data-act="addState" style="min-height:38px;margin-top:4px">افزودن وضع</button></div>`;
      h+=`<div class="sub"><h4>گذارها: برای هر گذار یک ستون</h4>`+sel("B","برگه",shOpts(MAP.B))+sel("byear","ستون سال",colOpts(MAP.B,MAP.byear,"ندارد؛ برای همه‌ی سال‌ها یکسان"))+sel("bsex","ستون جنس",colOpts(MAP.B,MAP.bsex,"ندارد؛ برای زن و مرد یکسان"))+sel("bage","ستون سن",colOpts(MAP.B,MAP.bage))
        +`<p class="small mut" style="margin:10px 0 6px">هر گذار: ستون احتمال، و این‌که از کدام وضع به کدام وضع است.</p>`
        +MAP.trans.map((o,i)=>`<div class="wrow"><select data-wt="${i}" data-f="col" aria-label="ستون احتمال گذار">${colOpts(MAP.B,o.col)}</select><button type="button" class="del" data-wtdel="${i}" aria-label="حذف گذار">×</button>
          <select data-wt="${i}" data-f="from" aria-label="از وضع">${stOpts(o.from)}</select><select data-wt="${i}" data-f="to" aria-label="به وضع">${stOpts(o.to)}</select><span class="small mut">از ← به</span></div>`).join("")
        +`<button type="button" class="btn ghost" data-act="addTrans" style="min-height:38px;margin-top:4px">افزودن گذار</button></div>`;
    }
    h+=`<div class="sub"><label class="chk"><input type="checkbox" data-m="parity" ${MAP.parity?"checked":""}> وضع‌ها «تعداد فرزند» هستند (مادرِ بدون فرزند حذف شود)</label></div>`;
  } else {
    h+=sel("fmt","شکل داده",[["single","یک سال (هر ستون یک نرخ)"],["long","چند سال، بلند (ستون سال دارد)"],["wide","چند سال، پهن (هر برگه یک نرخ؛ ستون‌ها سال)"]].map(([v,l])=>`<option value="${v}" ${MAP.fmt===v?"selected":""}>${l}</option>`).join(""));
    if(MAP.fmt==="wide"){
      h+=sel("W.mf",two()?"برگه‌ی مرگ‌ومیر یا بقای زنان":"برگه‌ی مرگ‌ومیر یا بقا",shOpts(MAP.W.mf))+(two()?sel("W.mm","برگه‌ی مرگ‌ومیر مردان",shOpts(MAP.W.mm,1)):"")+sel("W.ff",two()?"برگه‌ی باروری زنان":"برگه‌ی باروری",shOpts(MAP.W.ff))+(two()?sel("W.fm","برگه‌ی باروری مردان",shOpts(MAP.W.fm,1)):"");
    } else {
      h+=sel("sheet","برگه",shOpts(MAP.sheet))+(MAP.fmt==="long"?sel("year","ستون سال",colOpts(MAP.sheet,MAP.year)):"")+sel("age","ستون سن",colOpts(MAP.sheet,MAP.age))
        +sel("mf",two()?"ستون مرگ‌ومیر یا بقای زنان":"ستون مرگ‌ومیر یا بقا",colOpts(MAP.sheet,MAP.mf))+(two()?sel("mm","ستون مرگ‌ومیر مردان",colOpts(MAP.sheet,MAP.mm,"ندارم؛ مثل زنان در نظر بگیر")):"")
        +sel("ff",two()?"ستون باروری زنان":"ستون نرخ باروری ویژه‌ی سنی",colOpts(MAP.sheet,MAP.ff))+(two()?sel("fm","ستون باروری مردان",colOpts(MAP.sheet,MAP.fm,"ندارم؛ مثل زنان در نظر بگیر")):"");
    }
    if(codOn()){ const C=MAP.cod;
      h+=`<div class="sub"><h4>علت مرگ</h4>`+sel("cod.sheet","برگه",shOpts(C.sheet))+sel("cod.age","ستون سن",colOpts(C.sheet,C.age))+sel("cod.year","ستون سال",colOpts(C.sheet,C.year,"ندارد؛ برای همه‌ی سال‌ها یکسان"))+sel("cod.sex","ستون جنس",colOpts(C.sheet,C.sex,"ندارد؛ برای زن و مرد یکسان"))
        +`<p class="small" style="margin:10px 0 2px"><b>ستون‌های علت مرگ</b> (هر ستون یک علت):</p><div class="chks">`+sheet(C.sheet).head.map((hh,i)=>`<label class="chk"><input type="checkbox" data-cause="${i}" ${C.causes.includes(i)?"checked":""}> ${esc(hh)}</label>`).join("")+`</div></div>`;
    }
  }
  $("mapBody").innerHTML=h;
}
$("mapBody").addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b||!MAP) return;
  if(b.dataset.act==="addState"){ MAP.states.push({name:"وضع "+(MAP.states.length+1),mort:-1,fert:-1}); }
  else if(b.dataset.act==="addTrans"){ const n=MAP.states.map(o=>o.name); MAP.trans.push({col:0,from:n[0]??"",to:n[1]??n[0]??""}); }
  else if(b.dataset.wsdel!=null){ const o=MAP.states.splice(+b.dataset.wsdel,1)[0]; MAP.trans=MAP.trans.filter(q=>q.from!==o.name&&q.to!==o.name); }
  else if(b.dataset.wtdel!=null){ MAP.trans.splice(+b.dataset.wtdel,1); }
  else return;
  renderMap(); build();
});
function guessMSFmt(v,A,B){
  const a=sheet(A).H, b=sheet(B).H;
  if(v==="wide"){ const ag=Math.max(0,findCol(a,RE.age)), yr=findCol(a,RE.year,[ag]), sx=findCol(a,RE.sex,[ag,yr]), states=wideStates(sheet(A).head,[ag,yr,sx]);
    const bag=Math.max(0,findCol(b,RE.age)), byr=findCol(b,RE.year,[bag]), bsx=findCol(b,RE.sex,[bag,byr]), used=B===A?states.flatMap(o=>[o.mort,o.fert]):[];
    Object.assign(MAP,{fmt:"wide",age:ag,year:yr,sex:sx,states,bage:bag,byear:byr,bsex:bsx,trans:wideTrans(sheet(B).head,[bag,byr,bsx,...used],states.map(o=>o.name)),newborn:null}); }
  else { const ag=Math.max(0,findCol(a,RE.age)), st=Math.max(0,stateCol(a,[ag])), yr=findCol(a,RE.year,[ag,st]), sx=findCol(a,RE.sex,[ag,st,yr]), mo=findCol(a,RE.mort,[ag,st,yr,sx]), fe=findCol(a,RE.fert,[ag,st,yr,sx,mo]);
    const bag=Math.max(0,findCol(b,RE.age)), fr=Math.max(0,findCol(b,RE.from,[bag])), to=Math.max(0,findCol(b,RE.to,[bag,fr])), pr=findCol(b,RE.prob,[bag,fr,to]);
    Object.assign(MAP,{fmt:"long",names:{},age:ag,state:st,year:yr,sex:sx,mort:mo<0?0:mo,fert:fe<0?0:fe,bage:bag,from:fr,to,prob:pr<0?0:pr,byear:findCol(b,RE.year,[bag,fr,to]),bsex:findCol(b,RE.sex,[bag,fr,to]),newborn:null}); }
}
$("mapBody").addEventListener("change",e=>{
  const t=e.target;
  if(t.dataset.cause!=null){ const i=+t.dataset.cause, C=MAP.cod; C.causes=t.checked?[...new Set([...C.causes,i])].sort((a,b)=>a-b):C.causes.filter(x=>x!==i); build(); return; }
  if(t.dataset.name!=null){ const c=t.dataset.name, old=dispName(c), v=t.value.trim()||c; MAP.names[c]=v; if(MAP.newborn===old) MAP.newborn=v; renderMap(); build(); return; }
  if(t.dataset.nb!=null){ MAP.newborn=dispName(t.dataset.nb); build(); return; }
  if(t.dataset.nbw!=null){ MAP.newborn=MAP.states[+t.dataset.nbw].name; build(); return; }
  if(t.dataset.ws!=null){ const o=MAP.states[+t.dataset.ws], f=t.dataset.f;
    if(f==="name"){ const old=o.name, v=t.value.trim(); o.name=v; MAP.trans.forEach(q=>{ if(q.from===old) q.from=v; if(q.to===old) q.to=v; }); if(MAP.newborn===old) MAP.newborn=v; }
    else o[f]=+t.value; renderMap(); build(); return; }
  if(t.dataset.wt!=null){ const o=MAP.trans[+t.dataset.wt], f=t.dataset.f; o[f]=f==="col"?+t.value:t.value; build(); return; }
  const k=t.dataset.m; if(!k) return;
  const v=t.type==="checkbox"?t.checked:(k==="fmt"||k==="newborn"?t.value:+t.value);
  if(k.includes(".")){ const [a,b]=k.split("."); MAP[a][b]=v; if(k==="cod.sheet") MAP.cod=guessCod(v); }
  else { MAP[k]=v;
    if(k==="sheet"){ Object.assign(MAP,guessSimpleCols(v)); }
    if(!isMS()&&k==="fmt"&&v==="long"&&MAP.year<0){ MAP.year=Math.max(0,findCol(sheet(MAP.sheet).H,RE.year)); }
    if((k==="A"||k==="B")&&MAP.fmt==="wide"){ guessMSFmt("wide",MAP.A,MAP.B); }
    else if(k==="A"){ const a=sheet(v).H; MAP.age=Math.max(0,findCol(a,RE.age)); MAP.state=Math.max(0,stateCol(a)); MAP.year=findCol(a,RE.year); MAP.sex=findCol(a,RE.sex); MAP.newborn=null; }
    else if(k==="B"){ const b=sheet(v).H; MAP.bage=Math.max(0,findCol(b,RE.age)); MAP.from=Math.max(0,findCol(b,RE.from)); MAP.to=Math.max(0,findCol(b,RE.to)); MAP.byear=findCol(b,RE.year); MAP.bsex=findCol(b,RE.sex); }
    if(k==="state"){ MAP.newborn=null; MAP.names={}; }
    if(k==="fmt"&&isMS()){ const keepA=MAP.A, keepB=MAP.B; guessMSFmt(v,keepA,keepB); }
  }
  renderMap(); build();
});

// ---------------- building data from the file ----------------
const DE = s => { throw new Error(s); };
function yearFromRec(rec, label){
  const mt=$("mType").value, fu=+$("fUnit").value, maxA=Math.max(50,Math.min(120,+$("maxAge").value||100));
  rec=rec.filter(r=>!isNaN(r.x)).sort((a,b)=>a.x-b.x);
  if(rec.length<3) DE(`${label}ستون سن عدد معتبری ندارد. ستون درست را انتخاب کنید.`);
  for(const r of rec){ if(isNaN(r.mm)) r.mm=r.mf; r.ff=isNaN(r.ff)?0:r.ff/fu; r.fm=isNaN(r.fm)?r.ff:r.fm/fu; }
  for(const s of ["mf","mm"]){
    const ps="p"+s[1], bad=rec.find(r=>isNaN(r[s])); if(bad) DE(`${label}مقدار مرگ‌ومیر ${s==="mm"?"مردان ":""}در سن ${bad.x} خالی یا نامعتبر است.`);
    if(mt==="qx") rec.forEach(r=>r[ps]=1-r[s]); else if(mt==="lx") rec.forEach((r,i)=>r[ps]=i<rec.length-1&&r[s]>0?rec[i+1][s]/r[s]:0); else rec.forEach(r=>r[ps]=r[s]);
    const yg=rec.filter(r=>r.x<40); if(yg.length&&sum(yg.map(r=>r[ps]))/yg.length<0.5) DE(`${label}احتمال بقای سنین جوان خیلی کم درآمد؛ احتمالاً ستون مرگ‌ومیر «احتمال مرگ (qx)» است. در «پیش‌فرض‌ها» نوع ستون را عوض کنید.`);
    const b2=rec.find(r=>r[ps]<0||r[ps]>1); if(b2) DE(`${label}احتمال بقای سن ${b2.x} بیرون از بازه‌ی صفر تا یک است. نوع ستون مرگ‌ومیر را بررسی کنید.`);
  }
  const steps=rec.slice(1).map((r,i)=>r.x-rec[i].x), at=$("ageType").value;
  const grouped=at==="grouped"||(at==="auto"&&steps.some(s=>s>1));
  if(rec[0].x!==0) DE(`${label}سن (یا گروه سنی) اول باید صفر باشد.`);
  if(!grouped&&steps.some(s=>s!==1)) DE(`${label}سن‌ها باید یکی‌یکی جلو بروند.`);
  const B={pf:[],pm:[],ff:[],fm:[],grouped};
  rec.forEach((r,i)=>{const last=i===rec.length-1, w=!last?rec[i+1].x-r.x:(grouped?Math.max(1,maxA+1-r.x):1);
    for(let k=0;k<w;k++){B.pf.push(!last?Math.pow(r.pf,1/w):r.pf);B.pm.push(!last?Math.pow(r.pm,1/w):r.pm);B.ff.push(r.ff);B.fm.push(r.fm);}});
  for(const k of ["pf","pm","ff","fm"]) if(B[k].length>maxA+1) B[k]=B[k].slice(0,maxA+1);
  return B;
}
function buildSimple(){
  const per=new Map(), add=(y,x,k,v)=>{ if(!per.has(y)) per.set(y,new Map()); const m=per.get(y); if(!m.has(x)) m.set(x,{x,mf:NaN,mm:NaN,ff:NaN,fm:NaN}); m.get(x)[k]=v; };
  if(MAP.fmt==="wide"){
    for(const k of ["mf","mm","ff","fm"]){ const si=MAP.W[k]; if(si<0) continue; const S=sheet(si);
      S.head.forEach((h,j)=>{ if(j===0||!isYearHead(h)) return; const y=num(h); for(const r of S.rows){ const x=ageNum(r[0]); if(!isNaN(x)) add(y,x,k,num(r[j])); } }); }
  } else { const S=sheet(MAP.sheet), c=MAP;
    for(const r of S.rows){ const y=MAP.fmt==="long"?num(r[c.year]):0, x=ageNum(r[c.age]); if(isNaN(x)||isNaN(y)) continue;
      add(y,x,"mf",num(r[c.mf])); add(y,x,"ff",num(r[c.ff])); if(two()){ if(c.mm>=0) add(y,x,"mm",num(r[c.mm])); if(c.fm>=0) add(y,x,"fm",num(r[c.fm])); } } }
  let years=[...per.keys()].sort((a,b)=>a-b); if(!years.length) DE("داده‌ای پیدا نشد. برگه و ستون‌ها را بررسی کنید.");
  const Y=years.map(y=>yearFromRec([...per.get(y).values()], years.length>1?`سال ${y}: `:""));
  const n=Y[0].pf.length; if(Y.some(b=>b.pf.length!==n)) DE("تعداد سن‌ها در همه‌ی سال‌ها باید یکی باشد.");
  let D={years:MAP.fmt==="single"?[null]:years, pf:Y.map(b=>b.pf), pm:Y.map(b=>b.pm), ff:Y.map(b=>b.ff), fm:Y.map(b=>b.fm), grouped:Y[0].grouped, interp:false};
  if(MAP.fmt!=="single"&&years.length>1&&years.slice(1).some((y,i)=>y-years[i]!==1)) D=interpYears(D);
  if(codOn()) D.H=buildCOD(D, n);
  return D;
}
function interpYears(D){
  const ys=D.years, out={years:[],pf:[],pm:[],ff:[],fm:[],grouped:D.grouped,interp:true};
  for(let y=ys[0];y<=ys[ys.length-1];y++){ let i=ys.findIndex(v=>v>=y); const j=Math.max(0,i-1);
    const w=ys[i]===y?1:(y-ys[j])/(ys[i]-ys[j]), a=ys[i]===y?i:j, b=i;
    out.years.push(y); for(const k of ["pf","pm","ff","fm"]) out[k].push(D[k][a].map((v,x)=>v*(1-w)+D[k][b][x]*w)); }
  return out;
}
function buildCOD(D,n){
  const C=MAP.cod; if(!C||!C.causes.length) DE("برای علت مرگ دست‌کم یک ستون علت انتخاب کنید.");
  const S=sheet(C.sheet), names=C.causes.map(i=>S.head[i]);
  const recs=[]; for(const r of S.rows){ const x=ageNum(r[C.age]); if(isNaN(x)) continue;
    const y=C.year>=0?num(r[C.year]):null, sx=C.sex>=0?String(r[C.sex]??"").trim().toLowerCase():"";
    const sex=!sx?"b":/^(f|female|w|woman|women|زن|زنان|2)$/.test(sx)?"f":/^(m|male|man|men|مرد|مردان|1)$/.test(sx)?"m":"b";
    recs.push({x,y,sex,v:C.causes.map(i=>Math.max(0,num(r[i])||0))}); }
  if(!recs.length) DE("در برگه‌ی علت مرگ داده‌ای پیدا نشد.");
  const cyears=[...new Set(recs.map(r=>r.y))];
  const mk=(year,sex)=>{ const yy=year==null||cyears[0]==null?cyears[0]:cyears.reduce((b,v)=>Math.abs(v-year)<Math.abs(b-year)?v:b,cyears[0]);
    let rs=recs.filter(r=>r.y===yy&&(r.sex===sex||r.sex==="b")); if(!rs.length) rs=recs.filter(r=>r.y===yy); rs.sort((a,b)=>a.x-b.x);
    return names.map((_,c)=>Array.from({length:n},(_,i)=>{ let r=rs[0]; for(const q of rs) if(q.x<=i) r=q; return r.v[c]; })); };
  return {names, f:D.years.map(y=>mk(y,"f")), m:D.years.map(y=>mk(y,"m"))};
}
const dispName=c=>(MAP&&MAP.names&&MAP.names[c])||c;
function msCodes(){
  if(!wb||!MAP||MAP.fmt==="wide") return [];
  const S=sheet(MAP.A), seen=[]; for(const r of S.rows){ const v=r[MAP.state]; if(v==null||v==="") continue; const t=String(v).trim(); if(!seen.includes(t)) seen.push(t); }
  return seen;
}
const sexOf=v=>{ const t=String(v??"").trim().toLowerCase(); return /^(f|female|females|w|woman|women|زن|زنان|2)$/.test(t)?"f":/^(m|male|males|man|men|مرد|مردان|1)$/.test(t)?"m":null; };
function expandMS(byAge,T,s,order,label){
  const ages=[...byAge.keys()].sort((a,b)=>a-b); if(ages[0]!==0) DE(`${label}سن اول باید صفر باشد.`);
  for(const x of ages){ const o=byAge.get(x), k=o.q.findIndex(v=>isNaN(v)); if(k>=0) DE(`${label}مرگ‌ومیر وضع «${order[k]}» در سن ${x} نیامده است.`); if(o.q.some(v=>v<0||v>1)) DE(`${label}احتمال مرگ سن ${x} بیرون از صفر و یک است.`); }
  const steps=ages.slice(1).map((a,i)=>a-ages[i]), grouped=steps.some(v=>v>1), maxA=Math.max(50,Math.min(120,+$("maxAge").value||100)), tks=[...T.keys()].sort((a,b)=>b-a);
  const D=[],F=[],U=[];
  ages.forEach((x,ai)=>{ const last=ai===ages.length-1, w=!last?ages[ai+1]-x:(grouped?Math.max(1,maxA+1-x):1), o=byAge.get(x);
    const tk=tks.find(a=>a<=x), tr=tk!=null?T.get(tk):[];
    for(let k=0;k<w;k++){
      D.push(o.q.map(q=>Math.pow(1-q,1/w))); F.push(o.f.slice());
      const M=Array.from({length:s},()=>new Array(s).fill(0));
      for(const [fr,to,p] of tr) M[to][fr]+=p/w;
      for(let j=0;j<s;j++){ let off=0; for(let i=0;i<s;i++) if(i!==j) off+=M[i][j]; if(off>1){ for(let i=0;i<s;i++) if(i!==j) M[i][j]/=off; off=1; } M[j][j]=1-off; }
      U.push(M);
    } });
  return {D:D.slice(0,maxA+1),F:F.slice(0,maxA+1),U:U.slice(0,maxA+1),grouped};
}
function buildMS(){
  const wide=MAP.fmt==="wide";
  let names;
  if(wide){ names=MAP.states.map(o=>o.name.trim()); if(names.length<2) DE("دست‌کم دو وضع تعریف کنید (در کادر «داده‌ی فایل را معرفی کنید»، «افزودن وضع»)."); if(names.some(n=>!n)) DE("هر وضع باید اسم داشته باشد."); const bad=MAP.states.find(o=>o.mort<0); if(bad) DE(`ستون مرگ‌ومیر وضع «${bad.name}» را انتخاب کنید.`); }
  else { const codes=msCodes(); if(codes.length<2) DE("در ستون وضع دست‌کم دو وضع لازم است."); names=codes.map(dispName); }
  const dup=names.find((n,i)=>names.indexOf(n)!==i); if(dup) DE(`اسم وضع «${dup}» دو بار آمده؛ اسم‌ها باید جدا باشند.`);
  if(!MAP.newborn||!names.includes(MAP.newborn)) MAP.newborn=names.find(v=>/(never|single|مجرد|هرگز|^0$|بدون)/i.test(v))??names[0];
  const order=[MAP.newborn,...names.filter(v=>v!==MAP.newborn)], s=order.length, idx=new Map(order.map((v,i)=>[v,i]));
  const mt=$("mType").value, fu=+$("fUnit").value, A=sheet(MAP.A), B=sheet(MAP.B);
  if(mt==="lx") DE("در مدل چندحالته ستون مرگ‌ومیر باید px یا qx باشد.");
  const RA=new Map(), TB=new Map();
  const cell=(key,x)=>{ if(!RA.has(key)) RA.set(key,new Map()); const m=RA.get(key); if(!m.has(x)) m.set(x,{q:new Array(s).fill(NaN),f:new Array(s).fill(0)}); return m.get(x); };
  const put=(o,j,mv,fv)=>{ o.q[j]=mt==="qx"?mv:1-mv; o.f[j]=isNaN(fv)?0:fv/fu; };
  for(const r of A.rows){ const x=ageNum(r[MAP.age]), y=MAP.year>=0?num(r[MAP.year]):0, sx=MAP.sex>=0?sexOf(r[MAP.sex]):"b"; if(isNaN(x)||isNaN(y)||!sx) continue;
    if(wide){ const o=cell(y+"|"+sx,x); MAP.states.forEach(st=>{ put(o,idx.get(st.name.trim()),num(r[st.mort]),st.fert>=0?num(r[st.fert]):NaN); }); }
    else { const j=idx.get(dispName(String(r[MAP.state]??"").trim())); if(j==null) continue; put(cell(y+"|"+sx,x),j,num(r[MAP.mort]),num(r[MAP.fert])); } }
  const addT=(y,sx,x,fr,to,p)=>{ if(isNaN(x)||fr==null||to==null||isNaN(p)||fr===to||isNaN(y)||!sx) return; const key=y+"|"+sx; if(!TB.has(key)) TB.set(key,new Map()); const m=TB.get(key); if(!m.has(x)) m.set(x,[]); m.get(x).push([fr,to,p]); };
  for(const r of B.rows){ const x=ageNum(r[MAP.bage]), y=MAP.byear>=0?num(r[MAP.byear]):0, sx=MAP.bsex>=0?sexOf(r[MAP.bsex]):"b";
    if(wide) MAP.trans.forEach(t=>addT(y,sx,x,idx.get(t.from),idx.get(t.to),num(r[t.col])));
    else addT(y,sx,x,idx.get(dispName(String(r[MAP.from]??"").trim())),idx.get(dispName(String(r[MAP.to]??"").trim())),num(r[MAP.prob])); }
  if(!RA.size) DE("در برگه‌ی نرخ‌ها داده‌ای پیدا نشد. برگه و ستون‌ها را بررسی کنید.");
  const years=[...new Set([...RA.keys()].map(k=>+k.split("|")[0]))].sort((a,b)=>a-b), tyears=[...new Set([...TB.keys()].map(k=>+k.split("|")[0]))];
  const getRA=(y,sx)=>RA.get(y+"|"+sx)||RA.get(y+"|b")||(sx==="m"?RA.get(y+"|f"):null);
  const getTB=(y,sx)=>{ if(!tyears.length) return new Map(); const yy=tyears.reduce((b2,v)=>Math.abs(v-y)<Math.abs(b2-y)?v:b2,tyears[0]); return TB.get(yy+"|"+sx)||TB.get(yy+"|b")||(sx==="m"?TB.get(yy+"|f"):null)||new Map(); };
  const sexes=two()?["f","m"]:["f"]; let maleSame=false, grouped=false;
  const R=years.map(y=>sexes.map(sx=>{ const ra=getRA(y,sx); if(!ra) DE(`نرخ‌های ${years.length>1?"سال "+y+" ":""}برای زنان پیدا نشد.`);
    if(sx==="m"&&!RA.has(y+"|m")) maleSame=true; const o=expandMS(ra,getTB(y,sx),s,order,years.length>1?`سال ${y}${sx==="m"?"، مردان":""}: `:""); grouped=grouped||o.grouped; return o; }));
  const n=R[0][0].D.length; if(R.some(r=>r.some(o=>o.D.length!==n))) DE("تعداد سن‌ها در همه‌ی سال‌ها و هر دو جنس باید یکی باشد.");
  let D={ms:true,states:order,years:MAP.year>=0?years:[null],R,parity:!!MAP.parity,grouped,maleSame,interp:false};
  if(MAP.year>=0&&years.length>1&&years.slice(1).some((y,i)=>y-years[i]!==1)){ const ys=D.years, out=[], oy=[];
    for(let y=ys[0];y<=ys[ys.length-1];y++){ const i=ys.findIndex(v=>v>=y), j=Math.max(0,i-1), w=ys[i]===y?1:(y-ys[j])/(ys[i]-ys[j]), a=ys[i]===y?i:j;
      const L=(p,q)=>p*(1-w)+q*w; oy.push(y); out.push(R[a].map((o,x)=>({D:o.D.map((r,k)=>r.map((v,c)=>L(v,R[i][x].D[k][c]))),F:o.F.map((r,k)=>r.map((v,c)=>L(v,R[i][x].F[k][c]))),U:o.U.map((M,k)=>M.map((r,c)=>r.map((v,e)=>L(v,R[i][x].U[k][c][e]))))}))); }
    D={...D,years:oy,R:out,interp:true}; }
  return D;
}

// ---------------- build / compute pipeline ----------------
let buildTok=0;
async function build(){
  const tok=++buildTok;
  try{
    let D;
    if(wb){ D=isMS()?buildMS():buildSimple(); if(isMS()&&!$("mapBody").querySelector("input[name=nb]:checked")) renderMap(); }
    else { D=await sampleData(); if(tok!==buildTok) return; $("srcNote").textContent=D.note; }
    data=D;
    let note="";
    if(D.ms){ const t=D.years.length; note=`${fa(D.R[0][0].D.length)} سن و ${fa(D.states.length)} وضع${t>1?` و ${fa(t)} سال (${fa(D.years[0])} تا ${fa(D.years[t-1])})`:""} خوانده شد${D.grouped?" (از گروه‌های سنی به تک‌سنی تبدیل شد؛ تقریبی)":""}${D.interp?"؛ سال‌های میانی به‌طور خطی پر شد":""}. نوزادان در وضع «${D.states[0]}» به دنیا می‌آیند.${D.maleSame&&two()?" نرخ‌های مردان در فایل نبود و برابر زنان گرفته شد.":""}${tv()&&t<2?" برای مدل متغیر در زمان دست‌کم دو سال داده لازم است؛ ستون سال را مشخص کنید.":""}`; }
    else { const t=D.years.length; note=`${fa(D.pf[0].length)} سن${t>1?` و ${fa(t)} سال (${fa(D.years[0])} تا ${fa(D.years[t-1])})`:""} آماده است${D.grouped?"؛ گروه‌های سنی به تک‌سنی تبدیل شد":""}${D.interp?"؛ سال‌های میانی به‌طور خطی پر شد":""}.`;
      if(wb){ const tf=sum(D.ff[D.ff.length-1]); if(tf>15) note+=" باروری کل خیلی بزرگ است؛ شاید واحد «به ازای هزار نفر» باشد."; }
      if(tv()&&t<2) note+=" برای مدل متغیر در زمان دست‌کم دو سال داده لازم است.";
      if(D.H) note+=` علت‌های مرگ: ${D.H.names.map(String).join("، ")}.`; }
    msg(wb?note:"", wb?"ok":"");
    setupYears(); syncUI(); renderRules(); await computeBase();
  }catch(e){ if(tok===buildTok){ msg(e.message==="load"?"داده‌ی نمونه بارگذاری نشد.":e.message,"err"); } }
}
function setupYears(){
  if(!data) return;
  const ys=data.years, last=ys[ys.length-1];
  $("tiYear").innerHTML=ys.map((y,i)=>`<option value="${i}">${y==null?"—":fa(y)}</option>`).join("");
  $("tiYear").value=String(ys.indexOf(2015)>=0?ys.indexOf(2015):ys.length-1);
  if(tv()&&ys.length>1){ const h=+$("horizon").value; if(!h||h<last||h>last+150) $("horizon").value=last; $("horizon").min=last; const s=+$("scStart").value; if(!s||s<ys[0]||s>+$("horizon").value) $("scStart").value=last+1>+$("horizon").value?ys[0]:last+1;
    $("tvScenNote").textContent=`داده از ${fa(ys[0])} تا ${fa(last)} است. برای پیش‌بینی، «ادامه‌ی محاسبه تا سال» را بیشتر از ${fa(last)} بگذارید؛ نرخ‌های ${fa(last)} تکرار می‌شوند و قاعده‌ها از «سال اعمال» به بعد اثر می‌کنند.`; }
}
function extend(D){
  if(!tv()) return D; const last=D.years[D.years.length-1], h=Math.min(last+150,Math.max(last,+$("horizon").value||last));
  if(h===last||last==null) return D;
  if(D.ms){ const E={...D,years:D.years.slice(),R:D.R.slice()}; for(let y=last+1;y<=h;y++){ E.years.push(y); E.R.push(D.R[D.R.length-1]); } return E; } const E={...D,years:D.years.slice(),pf:D.pf.slice(),pm:D.pm.slice(),ff:D.ff.slice(),fm:D.fm.slice()};
  if(D.H) E.H={names:D.H.names,f:D.H.f.slice(),m:D.H.m.slice()};
  for(let y=last+1;y<=h;y++){ E.years.push(y); for(const k of ["pf","pm","ff","fm"]) E[k].push(D[k][D[k].length-1]); if(E.H){E.H.f.push(D.H.f[D.H.f.length-1]);E.H.m.push(D.H.m[D.H.m.length-1]);} }
  return E;
}
const bfv = () => !two()&&$("femOnly").checked?1:1/(1+(+$("srb").value||1.04));
function run(D){
  const H=D.H&&codOn()?D.H:null, sf=two()?$("sexFocal").value:"f";
  if(D.ms){ if(!tv()) return KS.runMS2({twoSex:two(),R:[D.R[+$("tiYear").value||0]],birthFemale:bfv(),parity:D.parity,sexFocal:sf});
    if(D.years.length<2) throw new Error("tvyears");
    return KS.runMS2({twoSex:two(),R:D.R,years:D.years,birthFemale:bfv(),parity:D.parity,sexFocal:sf}); }
  if(!tv()){ const t=+$("tiYear").value||0;
    if(D.ff[t].every(v=>!v)) throw new Error("stable");
    return KS.runTI({twoSex:two(),pf:D.pf[t],pm:D.pm[t],ff:D.ff[t],fm:D.fm[t],birthFemale:bfv(),sexFocal:sf,H:H?[H.f[t],H.m[t]]:null}); }
  if(D.years.length<2) throw new Error("tvyears");
  return KS.runTV({twoSex:two(),pf:D.pf,pm:D.pm,ff:D.ff,fm:D.fm,years:D.years,birthFemale:bfv(),sexFocal:sf,H:H?D.years.map((_,t)=>[H.f[t],H.m[t]]):null});
}
const ERR = e => e.message==="stable"?"با این نرخ‌ها جمعیت پایدار ساخته نمی‌شود (مثلاً همه‌ی نرخ‌های باروری صفرند). ستون‌ها و واحدها را بررسی کنید.":e.message==="tvyears"?"برای مدل متغیر در زمان دست‌کم دو سال داده لازم است؛ «ثابت در زمان» را انتخاب کنید یا داده‌ی چندساله بدهید.":"خطا در محاسبه: "+e.message;
let baseData=null;
async function computeBase(){
  if(!data) return; busy(true); await new Promise(r=>setTimeout(r,20));
  try{ baseData=extend(data); res=run(baseData); }catch(e){ res=null; msg(ERR(e),"err"); busy(false); clearOut(); return; }
  setupView(); await computeScen(true);
}
async function computeScen(already){
  if(!res) return; if(!already){ busy(true); await new Promise(r=>setTimeout(r,20)); }
  resS=null; scen=null;
  if(rules.length){ try{ scen=applyRules(baseData); resS=run(scen); }catch(e){ $("scInfo").textContent="این سناریو قابل محاسبه نیست: "+(e.message==="stable"?"جمعیت پایدار ساخته نمی‌شود (مثلاً باروری صفر شده).":e.message); } }
  infoLine(); aggAll(); renderLegend(); renderAll(); busy(false);
}
function clearOut(){ ["tbody","thead","codBody","stBody","legend"].forEach(id=>$(id).innerHTML=""); ["treeSvg","curveSvg","trendSvg"].forEach(id=>$(id).innerHTML=""); }

// ---------------- indicators ----------------
function e0(p){let l=1,e=0;for(let x=0;x<p.length;x++){const l1=l*p[x];if(x<p.length-1)e+=(l+l1)/2;else e+=p[x]<1?l*(0.5+p[x]/(1-p[x])):l*0.5;l=l1;}return e;}
const mac=f=>{const s=sum(f);return s>0?sum(f.map((v,x)=>v*(x+0.5)))/s:NaN;};
function infoLine(){
  if(!baseData||baseData.ms){ $("scInfo").innerHTML=resS?"<b>سناریو</b> روی نرخ‌ها اعمال شد؛ مقایسه را در جدول‌ها و نمودارها ببینید.":""; return; }
  const t=tv()?Math.max(0,baseData.years.indexOf(+$("viewYear").value)):(+$("tiYear").value||0);
  const yl=tv()?` (سال ${fa(baseData.years[t])})`:"";
  const ind=B=>`باروری کل ${fmt(sum(B.ff[t]),2)}${two()?" (مردان "+fmt(sum(B.fm[t]),2)+")":""}، میانگین سن فرزندآوری ${fmt(mac(B.ff[t]),1)}، امید زندگی ${two()?"زنان "+fmt(e0(B.pf[t]),1)+"، مردان "+fmt(e0(B.pm[t]),1):fmt(e0(B.pf[t]),1)}`;
  $("scInfo").innerHTML=`<b>پایه${yl}:</b> ${ind(baseData)}`+(resS?`<br><b>سناریو${yl}:</b> ${ind(scen)}`:"");
}

// ---------------- scenario rules ----------------
function targets(){
  if(isMS()&&data&&data.ms){ const S=data.states, o=[["F:all","باروری همه‌ی وضع‌ها"]]; S.forEach((s,j)=>o.push([`F:${j}`,`باروری وضع «${s}»`])); o.push(["Q:all","مرگ‌ومیر همه‌ی وضع‌ها"]); S.forEach((s,j)=>o.push([`Q:${j}`,`مرگ‌ومیر وضع «${s}»`]));
    S.forEach((a,j)=>S.forEach((b,i)=>{ if(i!==j) o.push([`T:${i}:${j}`,`گذار از «${a}» به «${b}»`]); })); return o; }
  const o=two()?[["fb","باروری هر دو جنس"],["ff","باروری زنان"],["fm","باروری مردان"],["qb","مرگ‌ومیر هر دو جنس"],["qf","مرگ‌ومیر زنان"],["qm","مرگ‌ومیر مردان"]]:[["fb","باروری"],["qb","مرگ‌ومیر"]];
  if(codOn()&&data&&data.H) data.H.names.forEach((nm,c)=>o.push([`c:${c}`,`مرگ از علت «${nm}»`]));
  return o;
}
const kindOf = t => t[0]==="f"?"f":t[0]==="q"?"q":t[0]==="c"?"c":t[0];
const OPS={f:[["pct","تغییر درصدی"],["set","مقدار ثابت"],["tfr","رساندن باروری کل به"],["shift","جابه‌جایی سنی"]],q:[["pct","تغییر درصدی"],["set","مقدار ثابت"],["e0","رساندن امید زندگی به"]],c:[["pct","تغییر درصدی خطر مرگ"]],F:[["pct","تغییر درصدی"],["set","مقدار ثابت"]],Q:[["pct","تغییر درصدی احتمال مرگ"],["set","احتمال مرگ ثابت"]],T:[["pct","تغییر درصدی"],["set","مقدار ثابت"]]};
const HINT={pct:"درصد؛ منفی یعنی کاهش (مثلاً ‎-30)",setf:"نرخ به ازای هر نفر (مثلاً 0.05)",setq:"احتمال مرگ بین ۰ و ۱",setF:"نرخ به ازای هر نفر",setQ:"احتمال مرگ بین ۰ و ۱",setT:"احتمال سالانه بین ۰ و ۱",tfr:"فرزند (کل منحنی؛ بازه‌ی سنی اثری ندارد)",shift:"سال؛ مثبت یعنی دیرتر (کل منحنی)",e0:"سال؛ احتمال مرگِ بازه‌ی سنی تغییر می‌کند",pctc:"درصد؛ ‎-100 یعنی حذف کامل این علت"};
const RANGE={f:[15,49],F:[15,49],q:[0,100],Q:[0,100],c:[0,100],T:[15,60]};
const newRule=(t,op,from,to,v)=>{const k=kindOf(t),r=RANGE[k]||[0,100];return {t,op,from:from??r[0],to:to??r[1],v};};
function renderRules(){
  const T=targets(), keys=T.map(x=>x[0]);
  rules=rules.filter(r=>keys.includes(r.t)||(!two()&&/^[fq][fm]$/.test(r.t)&&(r.t=r.t[0]+"b")));
  $("rules").innerHTML=rules.map((r,i)=>{const k=kindOf(r.t), ops=OPS[k], noRange=r.op==="tfr"||r.op==="shift", h=r.op==="set"?HINT["set"+k]:k==="c"?HINT.pctc:HINT[r.op];
    return `<div class="rule" data-i="${i}"><div class="r1">
      <div><label for="rt${i}">چه چیزی</label><select id="rt${i}" data-f="t">${T.map(([v,l])=>`<option value="${v}" ${v===r.t?"selected":""}>${esc(l)}</option>`).join("")}</select></div>
      <div><label for="ro${i}">چطور</label><select id="ro${i}" data-f="op">${ops.map(([v,l])=>`<option value="${v}" ${v===r.op?"selected":""}>${l}</option>`).join("")}</select></div>
      <div><label>&nbsp;</label><button type="button" class="del" data-del="${i}" aria-label="حذف قاعده">×</button></div></div>
      <div class="r2"><div><label for="rf${i}">از سن</label><input id="rf${i}" type="number" data-f="from" value="${r.from}" min="0" max="120" ${noRange?"disabled":""}></div>
      <div><label for="rto${i}">تا سن</label><input id="rto${i}" type="number" data-f="to" value="${r.to}" min="0" max="120" ${noRange?"disabled":""}></div>
      <div><label for="rv${i}">مقدار</label><input id="rv${i}" type="number" step="any" data-f="v" value="${r.v}"></div></div>
      ${isMS()&&two()?`<div class="r2" style="grid-template-columns:1fr"><div><label for="rs${i}">جنس</label><select id="rs${i}" data-f="sx">${[["b","هر دو جنس"],["f","زنان"],["m","مردان"]].map(([v,l])=>`<option value="${v}" ${(r.sx||"b")===v?"selected":""}>${l}</option>`).join("")}</select></div></div>`:""}
      <div class="hint">${h}</div></div>`;}).join("");
}
function renderPresets(){
  let P;
  if(isMS()) P=[["mar","ازدواج ۲۰ تا ۲۹ ساله‌ها ۳۰٪ کمتر"],["div","طلاق دو برابر"],["fmar","باروری متأهل‌ها ۲۰٪ کمتر"],["fall","باروری همه ۲۰٪ کمتر"]];
  else { P=[["tfr","باروری کل ۱٫۲"],["young","باروری ۲۰ تا ۲۹ ساله‌ها ۳۰٪ کمتر"],["late","فرزندآوری ۳ سال دیرتر"],["old","مرگ ۶۵+ ساله‌ها ۲۰٪ کمتر"],["e0","امید زندگی ۸۵ سال"]]; if(codOn()) P.push(["cdel","حذف کامل علت اول"],["chalf","علت سوم نصف"]); }
  $("presets").innerHTML=P.map(([k,l])=>`<button type="button" data-p="${k}">${l}</button>`).join("");
}
function presetRule(k){
  const S=data&&data.ms?data.states:[], fi=re=>S.findIndex(s=>re.test(s));
  switch(k){
    case "tfr": return newRule("fb","tfr",null,null,1.2); case "young": return newRule("fb","pct",20,29,-30); case "late": return newRule("fb","shift",null,null,3);
    case "old": return newRule("qb","pct",65,100,-20); case "e0": return newRule("qb","e0",0,100,85);
    case "cdel": return newRule("c:0","pct",0,100,-100); case "chalf": return newRule(`c:${Math.min(2,(data.H?data.H.names.length:1)-1)}`,"pct",0,100,-50);
    case "mar": { const a=Math.max(0,fi(/(هرگز|مجرد|never|single)/i)), b=fi(/(متأهل|متاهل|married)/i); return b>=0?newRule(`T:${b}:${a}`,"pct",20,29,-30):newRule(`T:1:0`,"pct",20,29,-30); }
    case "div": { const a=fi(/(متأهل|متاهل|married)/i), b=fi(/(مطلقه|طلاق|divorc)/i); return a>=0&&b>=0?newRule(`T:${b}:${a}`,"pct",15,100,100):null; }
    case "fmar": { const a=fi(/(متأهل|متاهل|married)/i); return a>=0?newRule(`F:${a}`,"pct",15,49,-20):null; }
    case "fall": return newRule("F:all","pct",15,49,-20);
  }
}
function applyRules(B){
  if(B.ms){
    const s=B.states.length, T=B.R.length, A=B.R[0][0].D.length, start=tv()?+$("scStart").value||B.years[0]:-Infinity, R={...B,R:B.R.slice()};
    const tset=tv()?[...Array(T).keys()].filter(t=>B.years[t]>=start):[+$("tiYear").value||0];
    for(const t of tset){ R.R[t]=B.R[t].map(o=>({D:o.D.map(r=>r.slice()),F:o.F.map(r=>r.slice()),U:o.U.map(M=>M.map(r=>r.slice()))}));
      for(const r of rules){ const v=+r.v; if(!isFinite(v)) continue; const a0=Math.max(0,Math.min(A-1,Math.round(Math.min(r.from,r.to)))), a1=Math.max(0,Math.min(A-1,Math.round(Math.max(r.from,r.to))));
        const p=r.t.split(":"), js=p[1]==="all"?[...Array(s).keys()]:[+p[1]], xs=two()&&r.sx&&r.sx!=="b"?[r.sx==="f"?0:1]:[...R.R[t].keys()];
        for(const xi of xs){ const o=R.R[t][xi];
          for(let a=a0;a<=a1;a++){
            if(p[0]==="F") for(const j of js) o.F[a][j]=Math.max(0,r.op==="set"?v:o.F[a][j]*(1+v/100));
            else if(p[0]==="Q") for(const j of js){ const q=1-o.D[a][j], q2=Math.max(0,Math.min(1,r.op==="set"?v:q*(1+v/100))); o.D[a][j]=1-q2; }
            else if(p[0]==="T"){ const i=+p[1], j=+p[2], M=o.U[a]; M[i][j]=Math.max(0,r.op==="set"?v:M[i][j]*(1+v/100));
              let off=0; for(let k=0;k<s;k++) if(k!==j) off+=M[k][j]; if(off>1){ for(let k=0;k<s;k++) if(k!==j) M[k][j]/=off; off=1; } M[j][j]=1-off; }
          } } } }
    return R;
  }
  const T=B.years.length, n=B.pf[0].length, start=tv()?+$("scStart").value||B.years[0]:-Infinity;
  const R={...B,pf:B.pf.slice(),pm:B.pm.slice(),ff:B.ff.slice(),fm:B.fm.slice()}; if(B.H) R.H={names:B.H.names,f:B.H.f.slice(),m:B.H.m.slice()};
  const tset=tv()?[...Array(T).keys()].filter(t=>B.years[t]>=start):[+$("tiYear").value||0];
  for(const t of tset){
    const Y={ff:R.ff[t].slice(),fm:R.fm[t].slice(),qf:R.pf[t].map(v=>1-v),qm:R.pm[t].map(v=>1-v)}; let Hf=R.H?R.H.f[t].map(a=>a.slice()):null, Hm=R.H?R.H.m[t].map(a=>a.slice()):null;
    for(const r of rules){ const v=+r.v; if(!isFinite(v)) continue;
      const a=Math.max(0,Math.min(n-1,Math.round(Math.min(r.from,r.to)))), b=Math.max(0,Math.min(n-1,Math.round(Math.max(r.from,r.to))));
      if(r.t.startsWith("c:")){ const c=+r.t.slice(2);
        for(const [qk,H] of [["qf",Hf],["qm",Hm]]){ if(!H) continue; const q=Y[qk];
          for(let x=a;x<=b;x++){ const tot=H.reduce((s2,h)=>s2+h[x],0), p=1-q[x]; if(!(p>0)||!(tot>0)) continue; const mu=-Math.log(p), mc=mu*H[c][x]/tot, mc2=mc*Math.max(0,1+v/100), mu2=mu-mc+mc2;
            for(let k=0;k<H.length;k++) H[k][x]=k===c?mc2:mu*H[k][x]/tot; q[x]=1-Math.exp(-mu2); } }
        continue; }
      const kind=r.t[0], sexes=(!two()||r.t[1]==="b")?["f","m"]:[r.t[1]];
      const k0=kind==="f"&&r.op==="tfr"?(sum(Y[r.t==="fm"?"fm":"ff"])>0?v/sum(Y[r.t==="fm"?"fm":"ff"]):0):null;
      for(const s of sexes){ const key=kind+s, arr=Y[key];
        if(r.op==="pct") for(let x=a;x<=b;x++) arr[x]*=1+v/100;
        else if(r.op==="set") for(let x=a;x<=b;x++) arr[x]=v;
        else if(r.op==="tfr") for(let x=0;x<n;x++) arr[x]*=k0;
        else if(r.op==="shift"){const o=arr.slice();for(let x=0;x<n;x++){const src=x-v,i=Math.floor(src),w=src-i;arr[x]=(i>=0&&i<n?o[i]:0)*(1-w)+(i+1>=0&&i+1<n?o[i+1]:0)*w;}}
        else if(r.op==="e0"){const o=arr.slice(),at=c=>e0(o.map((q,x)=>1-(x>=a&&x<=b?Math.min(1,q*c):q)));
          let lo=0,hi=1; while(at(hi)>v&&hi<1e6) hi*=2; for(let it=0;it<80;it++){const mid=(lo+hi)/2;if(at(mid)>v)lo=mid;else hi=mid;} const c=(lo+hi)/2; for(let x=a;x<=b;x++) arr[x]=Math.min(1,o[x]*c);}
        for(let x=0;x<n;x++) arr[x]=kind==="q"?Math.max(0,Math.min(1,arr[x])):Math.max(0,arr[x]); }
    }
    R.ff[t]=Y.ff; R.fm[t]=Y.fm; R.pf[t]=Y.qf.map(q=>1-q); R.pm[t]=Y.qm.map(q=>1-q); if(R.H){R.H.f[t]=Hf;R.H.m[t]=Hm;}
  }
  return R;
}

// ---------------- views & aggregation ----------------
function setupView(){
  const n=res.n, A=$("age"); A.max=n-1; if(+A.value>n-1) A.value=Math.min(35,n-1);
  if(isMS()){ const S=data.states; const cur=$("stateKin").value; $("stateKin").innerHTML=`<option value="all">همه</option>`+S.map((s,j)=>`<option value="${j}">${esc(s)}</option>`).join(""); if(cur&&[...$("stateKin").options].some(o=>o.value===cur)) $("stateKin").value=cur; }
  if(tv()&&res.years){ const ys=res.years, last=data.years[data.years.length-1], cv=+$("viewYear").value, cc=+$("viewCohort").value;
    $("viewYear").innerHTML=ys.map(y=>`<option value="${y}">${fa(y)}</option>`).join(""); $("viewYear").value=ys.includes(cv)?cv:last;
    const c0=ys[0]-(n-1), c1=ys[ys.length-1]; let o=""; for(let c=c1;c>=c0;c--) o+=`<option value="${c}">${fa(c)}</option>`; $("viewCohort").innerHTML=o; $("viewCohort").value=cc>=c0&&cc<=c1?cc:Math.max(c0,last-35); }
  $("viewYear").hidden=$("viewMode").value!=="period"; $("viewCohort").hidden=$("viewMode").value!=="cohort";
}
function getter(R){
  if(!R.years||!tv()) return ()=>R.S[0];
  if($("viewMode").value==="period"){ const i=R.years.indexOf(+$("viewYear").value); return ()=>R.S[Math.max(0,i)]; }
  const c=+$("viewCohort").value; return x=>{ const i=R.years.indexOf(c+x); return i>=0?R.S[i]:null; };
}
function sexIdx(R){
  if(R.multistate){ const s=R.states, v=$("stateKin").value, js=!v||v==="all"?[...Array(s).keys()]:[+v], xs=R.nSex===2?{all:[0,1],f:[0],m:[1]}[$("sexKin").value]:[0]; return xs.flatMap(x=>js.map(j=>x*s+j)); }
  if(R.nS===1) return [0]; const v=$("sexKin").value; return v==="all"?[0,1]:v==="f"?[0]:[1];
}
const groupsOf = () => { const g={}, merge=$("merge").checked; for(const k of KINS){ const gg=merge&&GROUP[k]?GROUP[k]:k; (g[gg]=g[gg]||[]).push(k); } return g; };
function aggregate(R){
  const get=getter(R), sx=sexIdx(R), G=groupsOf(), out={}, n=R.n;
  for(const g in G){ const arr=[]; let cum=0,cumA=0,cumC=null;
    for(let x=0;x<n;x++){ const S=get(x); if(!S){ arr.push(null); continue; }
      let L=0,LA=0,LA2=0,D=0,ok=true,DC=null;
      for(const k of G[g]){ const o=S[k]; for(const s of sx){ L+=o.L[s][x]; LA+=o.LA[s][x]; LA2+=o.LA2[s][x]; const d=o.D[s][x]; if(isNaN(d)) ok=false; else D+=d;
        if(o.DC&&o.DC.length){ const dc=o.DC[s]; DC=DC||new Array(dc.length).fill(0); dc.forEach((a,c)=>{DC[c]+=a[x];}); } } }
      if(ok){ cum+=D; cumA+=D*x; if(DC){ cumC=cumC||new Array(DC.length).fill(0); DC.forEach((v,c)=>cumC[c]+=v); } }
      const mn=L>0?LA/L:NaN;
      arr.push({L,mean:mn,sd:L>0?Math.sqrt(Math.max(0,LA2/L-mn*mn)):NaN,D:ok?D:null,cum:ok?cum:null,lost:ok?(cum>0?cumA/cum:NaN):null,DCc:ok&&cumC?cumC.slice():null}); }
    out[g]=arr; }
  return out;
}
function aggAll(){ agg=aggregate(res); aggS=resS?aggregate(resS):null; }
const order=()=>$("merge").checked?ORDER_M:ORDER_U;
const scOn=()=>!!aggS;
function lab(k){ if(!two()) return L1[k]; const g=GROUP[k]||k, i={all:0,f:1,m:2}[$("sexKin").value]; return L2b[g][i]+(GROUP[k]?OY[k[0]==="c"||k[0]==="n"?k[1]:k[0]]:""); }

// ---------------- render ----------------
function renderLegend(){ $("legend").innerHTML=order().map(k=>`<label><input type="checkbox" data-k="${k}" ${hidden.has(k)?"":"checked"} style="accent-color:${COL[k]}"><i style="background:${COL[k]}"></i>${esc(lab(k))}</label>`).join(""); }
function whenText(){ if(!tv()) return ""; return $("viewMode").value==="period"?` در سال ${fa($("viewYear").value)}`:` (نسل متولد ${fa($("viewCohort").value)})`; }
function renderAll(){
  if(!res) return;
  const x=+$("age").value, sf=two()?$("sexFocal").value:"f";
  $("ageBig").textContent=fa(x); $("ageT").textContent=fa(x)+" سالگی"+whenText(); $("whenT").textContent=whenText();
  $("who").textContent=sf==="m"?"خویشاوندان یک مرد":"خویشاوندان یک زن";
  const model=isMS()?`مدل چندحالته، ${two()?"دوجنسی":"یک‌جنسی (خط زنانه)"}، ${tv()?"متغیر در زمان":"ثابت در زمان"}.`:`مدل ${two()?"دوجنسی":"یک‌جنسی (خط زنانه)"}، ${tv()?"متغیر در زمان":"ثابت در زمان (جمعیت پایدار)"}${codOn()?"، با علت مرگ":""}.`;
  const outside=tv()&&$("viewMode").value==="cohort"&&agg[order()[0]][x]==null;
  $("treeNote").textContent=(outside?"برای این سن، سالِ متناظر بیرون از بازه‌ی داده است. ":"")+(scOn()?"درخت نتیجه‌ی سناریو را نشان می‌دهد؛ حلقه‌ی خط‌چین اندازه‌ی حالت پایه است. ":"اندازه‌ی هر دایره = تعداد مورد انتظار خویشاوند زنده. ")+model;
  $("curveTitle").textContent=tv()&&$("viewMode").value==="cohort"?`خویشاوندان زنده در طول عمر نسل ${fa($("viewCohort").value)}`:tv()?`خویشاوندان زنده بر حسب سن، در سال ${fa($("viewYear").value)}`:"تعداد خویشاوندان زنده در طول عمر";
  $("curveNote").textContent=(scOn()?"خط پر = حالت پایه، خط‌چین = سناریو. ":"")+"خط عمودی سن انتخاب‌شده است. روی نام‌ها بزنید تا خط پنهان یا آشکار شود.";
  drawTree(); drawCurve(); drawTrend(); renderTable(); renderCOD(); renderStates(); renderFocal();
}
const dot=k=>`<i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${COL[k]};margin-left:6px"></i>`;
function renderTable(){
  const x=+$("age").value, S=scOn();
  $("thead").innerHTML=S?"<tr><th>خویشاوند</th><th>زنده (پایه)</th><th>زنده (سناریو)</th><th>تفاوت</th><th>درصد تغییر</th><th>میانگین سن (پایه)</th><th>میانگین سن (سناریو)</th><th>فوت تجمعی (سناریو)</th></tr>"
    :"<tr><th>خویشاوند</th><th>تعداد زنده</th><th>میانگین سن</th><th>انحراف معیار سن</th><th>فوت در این سال</th><th>فوت تجمعی تا این سن</th><th>میانگین سن فرد هنگام از دست دادن</th></tr>";
  $("tbody").innerHTML=order().map(k=>{const r=agg[k][x]; if(!r) return `<tr><td>${dot(k)}${esc(lab(k))}</td><td colspan="${S?7:6}" class="mut">داده ندارد</td></tr>`;
    if(S){const q=aggS[k][x],d0=q.L-r.L,d=Math.abs(d0)<0.0005?0:d0,pc=r.L>0.0005?100*d0/r.L:NaN;
      return `<tr><td>${dot(k)}${esc(lab(k))}</td><td class="n">${fmt(r.L)}</td><td class="n">${fmt(q.L)}</td><td class="n">${d>0?"+":""}${fmt(d)}</td><td class="n">${isNaN(pc)?"—":(pc>0?"+":"")+fmt(pc,1)+"٪"}</td><td class="n">${fmt(r.mean,1)}</td><td class="n">${fmt(q.mean,1)}</td><td class="n">${fmt(q.cum)}</td></tr>`;}
    return `<tr><td>${dot(k)}${esc(lab(k))}</td><td class="n">${fmt(r.L)}</td><td class="n">${fmt(r.mean,1)}</td><td class="n">${fmt(r.sd,1)}</td><td class="n">${fmt(r.D,4)}</td><td class="n">${fmt(r.cum)}</td><td class="n">${fmt(r.lost,1)}</td></tr>`;}).join("");
}
function renderCOD(){
  const on=codOn()&&baseData&&baseData.H; $("codBox").hidden=!on; if(!on) return;
  const x=+$("age").value, A=scOn()?aggS:agg, names=(scen&&scen.H?scen.H:baseData.H).names;
  $("codNote").textContent=`تعداد تجمعی خویشاوندانی که از تولد فرد مرجع تا ${fa(x)} سالگی از هر علت فوت کرده‌اند${scOn()?" (نتیجه‌ی سناریو)":""}.`;
  $("codHead").innerHTML="<tr><th>خویشاوند</th>"+names.map(nm=>`<th>${esc(nm)}</th>`).join("")+"<th>جمع</th></tr>";
  $("codBody").innerHTML=order().map(k=>{const r=A[k][x]; return `<tr><td>${dot(k)}${esc(lab(k))}</td>`+(r&&r.DCc?r.DCc.map(v=>`<td class="n">${fmt(v)}</td>`).join("")+`<td class="n">${fmt(sum(r.DCc))}</td>`:`<td colspan="${names.length+1}" class="mut">—</td>`)+"</tr>";}).join("");
}
const sexList = R => R.nSex===2?{all:[0,1],f:[0],m:[1]}[$("sexKin").value]:[0];
function renderStates(){
  const on=isMS()&&res&&res.multistate; $("stBox").hidden=!on; if(!on) return;
  const x=+$("age").value, R=scOn()?resS:res, S=getter(R)(x), G=groupsOf(), st=data.states, s=R.states, xs=sexList(R);
  $("stNote").textContent=`تعداد خویشاوندان زنده‌ی فرد مرجع در ${fa(x)} سالگی${whenText()}، به تفکیک وضع خود آن خویشاوند${scOn()?" (نتیجه‌ی سناریو)":""}.`;
  $("stHead").innerHTML="<tr><th>خویشاوند</th>"+st.map(v=>`<th>${esc(v)}</th>`).join("")+"<th>جمع</th></tr>";
  $("stBody").innerHTML=order().map(g=>{ if(!S) return `<tr><td>${dot(g)}${esc(lab(g))}</td><td colspan="${st.length+1}" class="mut">داده ندارد</td></tr>`;
    const v=st.map((_,j)=>G[g].reduce((a,k)=>a+xs.reduce((u,xi)=>u+S[k].L[xi*s+j][x],0),0)); return `<tr><td>${dot(g)}${esc(lab(g))}</td>`+v.map(a=>`<td class="n">${fmt(a)}</td>`).join("")+`<td class="n">${fmt(sum(v))}</td></tr>`; }).join("");
}
function renderFocal(){
  if(!isMS()||!res||!res.multistate){ $("fdist").innerHTML=""; return; }
  const x=+$("age").value, st=data.states, s=res.states;
  const dist=R=>{ const S=getter(R)(x); if(!S) return null; return st.map((_,j)=>{ let t=0; for(let xi=0;xi<R.nSex;xi++) t+=S.focal.L[xi*s+j][x]; return t; }); };
  const pb=dist(res), ps=resS?dist(resS):null; if(!pb){ $("fdist").innerHTML='<p class="small mut">داده ندارد.</p>'; return; }
  const tb=sum(pb)||1, ts=ps?sum(ps)||1:1;
  $("fdist").innerHTML=st.map((v0,j)=>{ const v=(ps?ps[j]/ts:pb[j]/tb)*100; return `<div><span>${esc(v0)}</span><b style="width:${Math.max(0.5,v)}%"></b><span class="n" style="direction:ltr;text-align:left">${fmt(v,1)}٪${ps?` <span class="mut">(پایه ${fmt(pb[j]/tb*100,1)}٪)</span>`:""}</span></div>`; }).join("");
}
const tree=$("treeSvg");
function treeLab(k){
  if(!two()) return T1[k]||[L1[k]];
  const g=GROUP[k]||k, sk=$("sexKin").value;
  return GROUP[k]?[U2[sk][g],k[0]==="o"||k[1]==="o"?"بزرگ‌تر":"کوچک‌تر"]:(sk==="all"?T2:T2s[sk])[g];
}
function drawTree(){
  if(!res||!agg) return;
  const W=tree.clientWidth,H=tree.clientHeight,x=+$("age").value,merge=$("merge").checked,narrow=W<520,S=scOn(), A=S?aggS:agg;
  const XF=merge?{ggm:.5,gm:.5,m:.5,focal:.5,d:.5,gd:.5,ggd:.5,a:.82,c:.82,s:.18,n:.18}:{ggm:.5,gm:.5,m:.5,focal:.5,d:.5,gd:.5,ggd:.5,oa:.9,ya:.72,coa:.9,cya:.72,os:.28,ys:.1,nos:.28,nys:.1};
  const GEN={ggm:0,gm:1,m:2,a:2,oa:2,ya:2,focal:3,s:3,os:3,ys:3,c:3,coa:3,cya:3,d:4,n:4,nos:4,nys:4,gd:5,ggd:6};
  const rowH=H/7, maxR=merge&&!two()?Math.min(rowH*0.27,30):Math.min(rowH*0.2,22);
  const vals=[...Object.keys(agg).map(k=>agg[k][x]?agg[k][x].L:0),...(S?Object.keys(aggS).map(k=>aggS[k][x]?aggS[k][x].L:0):[])], vmax=Math.max(1,...vals);
  const rad=v=>Math.max(3,maxR*Math.sqrt(v/vmax));
  let s=""; const pos={}; for(const k in XF) pos[k]=[W*XF[k], rowH*GEN[k]+maxR+6];
  const ln=(a,b)=>pos[a]&&pos[b]?`<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="var(--line)" stroke-width="2"/>`:"";
  const Sx=merge?["s"]:["os","ys"],Aa=merge?["a"]:["oa","ya"],C=merge?["c"]:["coa","cya"],N=merge?["n"]:["nos","nys"];
  s+=ln("ggm","gm")+ln("gm","m")+ln("m","focal")+ln("focal","d")+ln("d","gd")+ln("gd","ggd");
  Aa.forEach(a=>{s+=ln("gm",a);}); Sx.forEach(k=>{s+=ln("m",k);}); C.forEach((k,i)=>{s+=ln(Aa[merge?0:i],k);}); N.forEach((k,i)=>{s+=ln(Sx[merge?0:i],k);});
  for(const k in pos){
    const [cx,cy]=pos[k];
    if(k==="focal"){s+=`<circle cx="${cx}" cy="${cy}" r="${maxR*0.6}" fill="var(--acc)"/><text x="${cx}" y="${cy+5}" text-anchor="middle" font-size="14" font-weight="800" fill="#1d1424">${fa(x)}</text><text x="${cx}" y="${cy+maxR*0.6+18}" text-anchor="middle" font-size="13" fill="var(--ink)">فرد مرجع</text>`;continue;}
    const r0=A[k][x], v=r0?r0.L:NaN, lines=treeLab(k), fs=narrow&&!merge?11:13;
    if(r0) s+=`<circle cx="${cx}" cy="${cy}" r="${rad(v)}" fill="${COL[k]}" fill-opacity="${v<0.005?0.2:0.9}"/>`;
    if(S&&agg[k][x]) s+=`<circle cx="${cx}" cy="${cy}" r="${rad(agg[k][x].L)}" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    lines.forEach((t,i)=>{s+=`<text x="${cx}" y="${cy+maxR+15+i*(fs+3)}" text-anchor="middle" font-size="${fs}" fill="${i?"var(--mut)":"var(--ink)"}">${esc(t)}</text>`;});
    s+=`<text x="${cx}" y="${cy+maxR+17+lines.length*(fs+3)}" text-anchor="middle" font-size="14" font-weight="800" fill="${COL[k]}">${fmt(v,2)}</text>`;
  }
  tree.innerHTML=s;
}
function lineChart(svg,xs,series,opt){
  const W=svg.clientWidth,H=svg.clientHeight,narrow=W<520,m={l:narrow?34:46,r:narrow?10:20,t:12,b:34};
  const vals=series.flatMap(s=>s.v.filter(v=>v!=null&&isFinite(v))), ymax=Math.max(0.5,...vals);
  const x0=xs[0],x1=xs[xs.length-1], X=a=>m.l+(W-m.l-m.r)*(a-x0)/Math.max(1,x1-x0), Y=v=>H-m.b-(H-m.t-m.b)*v/ymax;
  let s=`<g direction="ltr">`;
  [0,ymax/4,ymax/2,3*ymax/4,ymax].forEach(v=>{s+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l-6}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mut)">${v.toFixed(ymax<2?2:1)}</text>`;});
  const span=x1-x0, step=[1,2,5,10,20,25,50,100].find(st=>span/st<=(narrow?5:11))||100;
  for(let a=Math.ceil(x0/step)*step;a<=x1;a+=step) s+=`<text x="${X(a)}" y="${H-m.b+18}" text-anchor="middle" font-size="12" fill="var(--mut)">${a}</text>`;
  s+=`<text x="${(m.l+W-m.r)/2}" y="${H-2}" text-anchor="middle" font-size="12" fill="var(--mut)">${opt.xlab}</text>`;
  if(opt.mark!=null) s+=`<line x1="${X(opt.mark)}" x2="${X(opt.mark)}" y1="${m.t}" y2="${H-m.b}" stroke="var(--acc)" stroke-width="2" stroke-dasharray="4 4"/>`;
  if(opt.band!=null&&opt.band<x1) s+=`<rect x="${X(opt.band)}" y="${m.t}" width="${X(x1)-X(opt.band)}" height="${H-m.t-m.b}" fill="var(--acc)" opacity="0.08"/>`;
  for(const se of series){ let d="",pen=false; se.v.forEach((v,i)=>{ if(v==null||!isFinite(v)){pen=false;return;} d+=(pen?"L":"M")+X(xs[i]).toFixed(1)+","+Y(v).toFixed(1); pen=true; });
    if(d) s+=`<path d="${d}" fill="none" stroke="${se.c}" stroke-width="2.5"${se.dash?' stroke-dasharray="6 4"':""}/>`; }
  svg.innerHTML=s+"</g>";
}
function drawCurve(){
  if(!res||!agg) return;
  const ks=order().filter(k=>!hidden.has(k)), xs=[...Array(res.n).keys()], ser=[];
  for(const k of ks){ ser.push({c:COL[k],v:agg[k].map(r=>r?r.L:null)}); if(scOn()) ser.push({c:COL[k],dash:true,v:aggS[k].map(r=>r?r.L:null)}); }
  lineChart($("curveSvg"),xs,ser,{xlab:"سن فرد مرجع",mark:+$("age").value});
}
function drawTrend(){
  if(!tv()||!res||!res.years){ return; }
  const a=+$("age").value, ys=res.years, ks=order().filter(k=>!hidden.has(k)), G=groupsOf(), ser=[];
  const series=(R,k)=>{ const sx=sexIdx(R); return R.S.map(S=>G[k].reduce((t,kk)=>t+sx.reduce((u,s)=>u+S[kk].L[s][a],0),0)); };
  for(const k of ks){ ser.push({c:COL[k],v:series(res,k)}); if(resS) ser.push({c:COL[k],dash:true,v:series(resS,k)}); }
  const last=data.years[data.years.length-1];
  $("trendTitle").textContent=`روند تعداد خویشاوندان زنده‌ی افراد ${fa(a)} ساله در طول زمان`;
  $("trendNote").textContent=(resS?"خط پر = پایه، خط‌چین = سناریو. ":"")+"خط عمودی سال انتخاب‌شده است"+(ys[ys.length-1]>last?`؛ ناحیه‌ی رنگی سال‌های بعد از ${fa(last)} است که نرخ‌هایش تکرار یا با سناریو تغییر داده شده.`:".");
  lineChart($("trendSvg"),ys,ser,{xlab:"سال",mark:$("viewMode").value==="period"?+$("viewYear").value:null,band:ys[ys.length-1]>last?last:null});
}
const roT=new ResizeObserver(()=>drawTree()); roT.observe(tree);
const roC=new ResizeObserver(()=>drawCurve()); roC.observe($("curveSvg"));
const roR=new ResizeObserver(()=>drawTrend()); roR.observe($("trendSvg"));

// ---------------- copy ----------------
function hdr(){ return "model\tview\tsex_focal\tkin_filter\tkin\tkin_fa\tage_focal\tcount_living\tmean_age\tsd_age\tcount_dead\tcount_cum_dead\tmean_age_lost"+(scOn()?"\tcount_living_scenario\tmean_age_scenario\tcount_cum_dead_scenario":""); }
function line(k,x){ const r=agg[k][x]; if(!r) return null;
  const model=(isMS()?"multistate_":"")+(two()?"2sex":"1sex")+(tv()?"_time_variant":"")+(codOn()?"_cod":""), view=tv()?($("viewMode").value==="period"?"year "+$("viewYear").value:"cohort "+$("viewCohort").value):"stable";
  const filt=(isMS()?($("stateKin").value==="all"?"all":data.states[+$("stateKin").value])+"/":"")+(two()?$("sexKin").value:"f");
  let a=[model,view,two()?$("sexFocal").value:"f",filt,k,lab(k),x,r.L,r.mean,r.sd,r.D??"",r.cum??"",r.lost??""]; if(scOn()){const q=aggS[k][x]; a=a.concat(q?[q.L,q.mean,q.cum??""]:["","",""]);} return a.join("\t"); }
function download(t,name){ try{ const blob=new Blob(["\uFEFF"+t.replace(/\t/g,",")],{type:"text/csv;charset=utf-8"}), u=URL.createObjectURL(blob), el=document.createElement("a"); el.href=u; el.download=name; document.body.appendChild(el); el.click(); el.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000); $("copyMsg").textContent="فایل CSV دانلود شد؛ با اکسل باز می‌شود."; }catch(e){ $("copyMsg").textContent="دانلود انجام نشد؛ از دکمه‌ی کپی استفاده کنید."; } }
async function copy(t,label){try{await navigator.clipboard.writeText(t);$("copyMsg").textContent=label+" کپی شد؛ در اکسل Ctrl+V بزنید.";}catch(e){$("copyMsg").textContent="مرورگر اجازه‌ی کپی نداد.";}}
$("copyAge").addEventListener("click",()=>{const x=+$("age").value;copy([hdr()].concat(order().map(k=>line(k,x)).filter(Boolean)).join("\n"),"جدول این سن");});
if($("dlAll")){ if(window.top!==window.self) $("dlAll").hidden=true; $("dlAll").addEventListener("click",()=>{const o=[hdr()];for(const k of order())for(let x=0;x<res.n;x++){const l=line(k,x);if(l)o.push(l.split("\t").map(v=>/[",]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v).join("\t"));}download(o.join("\n"),"kin_summary.csv");}); }
$("copyAll").addEventListener("click",()=>{const o=[hdr()];for(const k of order())for(let x=0;x<res.n;x++){const l=line(k,x);if(l)o.push(l);}copy(o.join("\n"),"خلاصه‌ی همه‌ی سنین");});

// ---------------- events ----------------
document.querySelectorAll(".seg button").forEach(b=>b.addEventListener("click",()=>{
  const k=b.dataset.k,v=b.dataset.v; if(ST[k]===v) return; const prevKind=ST.kind; ST[k]=v;
  if(k==="kind"){ rules=[]; if(wb){ if(prevKind!==v){ guessMap(); } } }
  if(wb&&k!=="kind"&&MAP&&!isMS()&&!MAP.cod) MAP.cod=guessCod(MAP.sheet);
  hidden.clear(); syncUI(); if(wb) renderMap(); build(); }));
$("cod").addEventListener("change",e=>{ ST.cod=e.target.checked; if(wb&&MAP&&!MAP.cod) MAP.cod=guessCod(MAP.sheet); syncUI(); if(wb) renderMap(); build(); });
const drop=$("drop");
drop.addEventListener("click",()=>$("file").click());
drop.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("file").click();}});
drop.addEventListener("dragover",e=>{e.preventDefault();drop.classList.add("on");});
drop.addEventListener("dragleave",()=>drop.classList.remove("on"));
drop.addEventListener("drop",e=>{e.preventDefault();drop.classList.remove("on");if(e.dataTransfer.files[0])readFile(e.dataTransfer.files[0]);});
$("file").addEventListener("change",e=>{if(e.target.files[0])readFile(e.target.files[0]);e.target.value="";});
$("sample").addEventListener("click",()=>{ wb=null; MAP=null; $("mapCard").hidden=true; $("mType").value="px"; $("fUnit").value="1"; $("ageType").value="auto"; msg(""); syncUI(); build(); });
$("msSample").addEventListener("change",()=>{ rules=[]; build(); });
["mType","fUnit","ageType","maxAge"].forEach(id=>$(id).addEventListener("change",()=>build()));
["srb","femOnly","sexFocal","tiYear","horizon"].forEach(id=>$(id).addEventListener("change",()=>computeBase()));
$("scStart").addEventListener("change",()=>computeScen());
["merge","sexKin","stateKin"].forEach(id=>$(id).addEventListener("change",()=>{ hidden.clear(); aggAll(); renderLegend(); renderAll(); }));
["viewMode","viewYear","viewCohort"].forEach(id=>$(id).addEventListener("change",()=>{ $("viewYear").hidden=$("viewMode").value!=="period"; $("viewCohort").hidden=$("viewMode").value!=="cohort"; aggAll(); infoLine(); renderAll(); }));
$("age").addEventListener("input",()=>renderAll());
$("legend").addEventListener("change",e=>{const k=e.target.dataset.k;if(!k)return;e.target.checked?hidden.delete(k):hidden.add(k);drawCurve();drawTrend();});
let rT=null;
$("rules").addEventListener("input",e=>{const box=e.target.closest(".rule"),f=e.target.dataset.f;if(!box||!f)return;const r=rules[+box.dataset.i];
  if(f==="sx"){ r.sx=e.target.value; computeScen(); return; }
  if(f==="t"||f==="op"){ const pk=kindOf(r.t); r[f]=e.target.value; const k=kindOf(r.t); if(f==="t"&&!OPS[k].some(([v])=>v===r.op)) r.op="pct"; if(f==="t"&&k!==pk){ const rg=RANGE[k]||[0,100]; r.from=rg[0]; r.to=rg[1]; } renderRules(); computeScen(); return; }
  r[f]=e.target.value===""?NaN:+e.target.value; clearTimeout(rT); rT=setTimeout(()=>computeScen(),tv()?400:150);});
$("rules").addEventListener("click",e=>{const d=e.target.dataset.del;if(d==null)return;rules.splice(+d,1);renderRules();computeScen();});
$("addRule").addEventListener("click",()=>{ const t=targets()[0][0]; rules.push(newRule(t,"pct",null,null,-20)); renderRules(); computeScen(); });
$("clearRules").addEventListener("click",()=>{rules=[];renderRules();computeScen();});
$("presets").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return; const r=presetRule(b.dataset.p); if(!r){ $("scInfo").textContent="این قاعده‌ی آماده با وضع‌های داده‌ی شما جور نیست؛ از «افزودن قاعده» استفاده کنید."; return; } rules.push(r);renderRules();computeScen();});

syncUI(); build();
}

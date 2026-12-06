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
let data=null, res=null, resS=null, scen=null, agg=null, aggS=null, rules=[], hidden=new Set(), SAMPLES={};
const isMS = () => ST.kind==="ms", two = () => ST.sex==="two", tv = () => ST.time==="tv", codOn = () => !isMS()&&ST.cod;

function syncUI(){
  document.querySelectorAll(".seg button").forEach(b=>{ b.setAttribute("aria-pressed", ST[b.dataset.k]===b.dataset.v); });
  $("cod").checked=ST.cod; $("cod").disabled=isMS();
  document.querySelectorAll(".if-two").forEach(e=>e.hidden=!two());
  document.querySelectorAll(".if-one").forEach(e=>e.hidden=two());
  document.querySelectorAll(".if-tv").forEach(e=>e.hidden=!tv());
  document.querySelectorAll(".if-ms").forEach(e=>e.hidden=!isMS());
  $("tvScen").hidden=!tv(); $("tvScenNote").hidden=!tv();
  $("msSampleBox").hidden=!isMS()||usingUser;
  $("yearBox").hidden=!(data&&!tv()&&data.years&&data.years.length>1);
  $("sample").hidden=!hasFiles(); if(window.top!==window.self){ $("tplBtn").disabled=true; $("tplNote").textContent="در این پیش‌نمایش دانلود ممکن نیست؛ در سایت اصلی کار می‌کند."; }
  $("modelNote").textContent = isMS()?(two()||tv()?"این حالت همان تابع kin_multi_stage_time_variant_2sex در DemoKin است.":"این حالت همان تابع kin_multi_stage در DemoKin است."):"";
  renderPresets();
  $("chip-model").textContent=(isMS()?"چندحالته":"ساده")+" · "+(two()?"دوجنسی":"یک‌جنسی")+" · "+(tv()?"متغیر":"ثابت");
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
const FILES=[];
function sheet(f,i){ const F=FILES[f]; i=+i||0; if(!F.cache[i]){ const a=XLSX.utils.sheet_to_json(F.wb.Sheets[F.wb.SheetNames[i]],{header:1,raw:true,blankrows:false}); const head=(a[0]||[]).map((h,j)=>h==null||h===""?"ستون "+(j+1):String(h)); F.cache[i]={head,H:head.map(h=>h.trim().toLowerCase()),rows:a.slice(1)}; } return F.cache[i]; }
const sheetsOf = f => FILES[f].wb.SheetNames.map((_,i)=>i);
function readFile(file){ return new Promise((ok,bad)=>{
  if(/\.(accdb|mdb)$/i.test(file.name)) return bad(new Error("فایل اکسس مستقیم خوانده نمی‌شود؛ در اکسس از زبانه‌ی External Data خروجی Excel بگیرید و آن را بدهید."));
  if(typeof XLSX==="undefined") return bad(new Error("کتابخانه‌ی خواندن اکسل بارگذاری نشد."));
  const r=new FileReader();
  r.onload=e=>{ try{ const u8=new Uint8Array(e.target.result); let wb;
    if(/\.(csv|txt)$/i.test(file.name)){ let t; try{t=new TextDecoder("utf-8",{fatal:true}).decode(u8);}catch(_){t=new TextDecoder("windows-1256").decode(u8);} wb=XLSX.read(t.replace(/^﻿/,""),{type:"string"}); }
    else wb=XLSX.read(u8,{type:"array"});
    FILES.push({name:file.name,wb,cache:{}}); ok(FILES.length-1); }catch(err){ bad(new Error("فایل خوانده نشد: "+err.message)); } };
  r.onerror=()=>bad(new Error("فایل خوانده نشد.")); r.readAsArrayBuffer(file); }); }
const RE = {age:/^(age|x|سن|گروه|سال سن)/, year:/^(year|yr|سال|period|time)$/, sex:/^(sex|gender|جنس)/, state:/(state|stage|status|marital|marst|mstat|parity|وضع|حالت|تاهل|تأهل|زناشویی)/, from:/^(from|از)/, to:/^(to|به)/, prob:/(prob|احتمال|rate|نرخ|p$)/,
  mort:/(^p$|^q$|^l$|^p[fm]?$|^q[fm]?$|^l[fm]?$|px|qx|lx|surv|death|mort|بقا|مرگ|بازمان|فوت)/, fert:/(^f$|^f[fm]$|fx|asfr|fert|بارور|موالید)/,
  male:/(^|[^a-z])(m|male|males|men)([^a-z]|$)|^pm|^qm|^lm|^fm|مرد|پسر/, cause:/(cause|cod|علت)/i, trans:/(trans|گذار)/i};
const findCol=(H,re,ex=[])=>H.findIndex((h,i)=>!ex.includes(i)&&re.test(h));
const stateCol=(H,ex=[])=>H.findIndex((h,i)=>!ex.includes(i)&&RE.state.test(h)&&!RE.mort.test(h)&&!RE.fert.test(h)&&!/( به |_to_| to |→|->)/.test(h));
function isYearHead(h){ const v=num(h); return Number.isInteger(v)&&v>1700&&v<2300; }
const isM = h => RE.mort.test(h)&&!RE.fert.test(h), isF = h => RE.fert.test(h), isMale = h => RE.male.test(h);
const mtypeOf = h => /(^q|qx|death|مرگ|فوت)/.test(h)?"qx":/(^l|lx|بازمان)/.test(h)?"lx":"px";
const sexOf=v=>{ const t=String(v??"").trim().toLowerCase(); return /^(f|female|females|w|woman|women|زن|زنان|2)$/.test(t)?"f":/^(m|male|males|man|men|مرد|مردان|1)$/.test(t)?"m":null; };
const DE = s => { throw new Error(s); };

// ---------------- what each model needs ----------------
let STATES={names:["هرگز ازدواج‌نکرده","متأهل","مطلقه","بیوه"],newborn:0,parity:false};
const PRESET_STATES={marital:{names:["هرگز ازدواج‌نکرده","متأهل","مطلقه","بیوه"],parity:false},parity:{names:["بدون فرزند","یک فرزند","دو فرزند","سه فرزند","چهار فرزند","پنج فرزند و بیشتر"],parity:true}};
const by = () => "سن"+(two()?"، جنس":"")+(tv()?" و سال":"");
function slotDefs(){
  if(isMS()) return [
    {k:"mort",t:"مرگ‌ومیر هر وضع",need:`احتمال مرگ (qx) یا بقا (px) برای هر وضع، به تفکیک ${by()}`},
    {k:"fert",t:"باروری هر وضع",need:`نرخ باروری ویژه‌ی سنی برای هر وضع، به تفکیک ${by()}`},
    {k:"trans",t:"گذار بین وضع‌ها",need:`احتمال رفتن از یک وضع به وضع دیگر در یک سال (مثلاً ازدواج، طلاق، بیوگی)، به تفکیک ${by()}`}];
  const sx=two()?"زنان و مردان (مردان اختیاری؛ اگر نباشد مثل زنان)":"زنان", yr=tv()?"سن و سال (دست‌کم دو سال)":"سن";
  return [
    {k:"mort",t:"مرگ‌ومیر",need:`احتمال مرگ (qx)، بقا (px) یا بازماندگان (lx) ${sx}، به تفکیک ${yr}`},
    {k:"fert",t:"باروری",need:`نرخ باروری ویژه‌ی سنی ${sx}، به تفکیک ${yr}`},
    ...(codOn()?[{k:"cod",t:"علت مرگ",need:"برای هر علت یک ستون (تعداد مرگ، نرخ یا سهم آن علت) به تفکیک سن؛ سال و جنس اختیاری"}]:[])];
}
const SL={};
const slot = k => { const key=(isMS()?"ms:":"s:")+k; return SL[key]||(SL[key]={file:-1}); };
const hasFiles = () => FILES.length>0;

// ---------------- guessing which column is which ----------------
function bestSheet(f,score){ let b=0,bs=-1; for(const i of sheetsOf(f)){ const S=sheet(f,i); if(S.rows.length<2) continue; const v=score(S,FILES[f].wb.SheetNames[i].toLowerCase()); if(v>bs){bs=v;b=i;} } return {i:b,score:bs}; }
function codeMap(codes){ const N=STATES.names, out={};
  codes.forEach((c,ci)=>{ const t=String(c).toLowerCase(); let j=N.findIndex(n=>n.toLowerCase()===t); if(j<0) j=N.findIndex(n=>t.includes(n.toLowerCase())||n.toLowerCase().includes(t)); if(j<0&&codes.length===N.length) j=ci; out[c]=j; });
  return out; }
function codesOf(f,si,col){ const S=sheet(f,si), seen=[]; for(const r of S.rows){ const v=r[col]; if(v==null||v==="") continue; const t=String(v).trim(); if(!seen.includes(t)) seen.push(t); } return seen.sort((a,b)=>(+a)-(+b)||a.localeCompare(b)); }
function guessSlot(k,f,fs,ff){
  const pickS=(sc)=>fs!=null?{i:+fs}:bestSheet(f,sc);
  const S0={file:f}, N=STATES.names;
  if(!isMS()&&(k==="mort"||k==="fert")){
    const test=k==="mort"?isM:isF;
    const {i}=pickS((S,n)=>S.H.filter(test).length*3+(test(n)?5:0)+(S.head.slice(1).filter(isYearHead).length>=2&&test(n)?5:0)-(k==="mort"&&isF(n)?6:0)-(k==="fert"&&isM(n)?6:0));
    const S=sheet(f,i), years=ff?ff==="years":S.head.slice(1).filter(isYearHead).length>=2;
    if(years){ const nm=FILES[f].wb.SheetNames; const male=sheetsOf(f).find(j=>j!==i&&isMale(nm[j].toLowerCase())&&test(nm[j].toLowerCase()));
      return {S:{...S0,sheet:i,fmt:"years",age:0,year:-1,sexc:-1,f:-1,m:-1,sheetM:male??-1,mtype:mtypeOf(nm[i].toLowerCase()),unit:1},ok:test(nm[i].toLowerCase())}; }
    const age=Math.max(0,findCol(S.H,RE.age)), year=findCol(S.H,RE.year,[age]);
    const cand=S.H.map((h,j)=>j).filter(j=>j!==age&&j!==year&&test(S.H[j]));
    const fc=cand.find(j=>!isMale(S.H[j])), mc=cand.find(j=>isMale(S.H[j]));
    const o={...S0,sheet:i,fmt:"rows",age,year,sexc:-1,f:fc??-1,m:mc??-1,sheetM:-1,mtype:fc!=null?mtypeOf(S.H[fc]):"qx",unit:1};
    if(k==="fert"&&fc!=null){ let t=0,ys=new Set(); for(const r of S.rows){ const v=num(r[fc]); if(!isNaN(v)) t+=v; if(year>=0) ys.add(r[year]); } if(/هزار|1000/.test(S.head[fc])||t/Math.max(1,ys.size)>40) o.unit=1000; }
    return {S:o,ok:fc!=null};
  }
  if(k==="cod"){
    const {i}=pickS((S,n)=>(RE.cause.test(n)?10:0)+S.H.filter(h=>!isM(h)&&!isF(h)&&!RE.age.test(h)&&!RE.year.test(h)&&!RE.sex.test(h)).length);
    const S=sheet(f,i), age=Math.max(0,findCol(S.H,RE.age)), year=findCol(S.H,RE.year,[age]), sexc=findCol(S.H,RE.sex,[age,year]);
    const causes=S.H.map((h,j)=>j).filter(j=>![age,year,sexc].includes(j)&&!isM(S.H[j])&&!isF(S.H[j]));
    return {S:{...S0,sheet:i,age,year,sexc,causes},ok:RE.cause.test(FILES[f].wb.SheetNames[i])&&causes.length>0};
  }
  if(k==="mort"||k==="fert"){ // multistate rates
    const test=k==="mort"?isM:isF, nameHit=h=>N.some(n=>h.includes(n.toLowerCase()));
    const {i}=pickS((S,n)=>(test(n)?6:0)+(stateCol(S.H)>=0?3:0)+S.H.filter(h=>test(h)&&nameHit(h)).length*2+S.H.filter(test).length);
    const S=sheet(f,i), age=Math.max(0,findCol(S.H,RE.age)), year=findCol(S.H,RE.year,[age]), sexc=findCol(S.H,RE.sex,[age,year]), sc=stateCol(S.H,[age,year,sexc]);
    const sheetHas=test(FILES[f].wb.SheetNames[i].toLowerCase());
    if(ff?ff==="long":sc>=0){ const v=S.H.findIndex((h,j)=>![age,year,sexc,sc].includes(j)&&test(h)); const codes=codesOf(f,i,Math.max(0,sc));
      return {S:{...S0,sheet:i,fmt:"long",age,year,sexc,scol:Math.max(0,sc),vcol:v,codes:codeMap(codes),mtype:v>=0?mtypeOf(S.H[v]):"qx",unit:1},ok:v>=0}; }
    const cols=N.map(n=>{ const L=n.toLowerCase(); let j=S.H.findIndex((h,c)=>![age,year,sexc].includes(c)&&h.includes(L)&&test(h)); if(j<0&&sheetHas) j=S.H.findIndex((h,c)=>![age,year,sexc].includes(c)&&h.includes(L)&&!(k==="mort"?isF(h):isM(h))); return j; });
    const any=cols.find(c=>c>=0); return {S:{...S0,sheet:i,fmt:"wide",age,year,sexc,cols,mtype:any!=null?mtypeOf(S.H[any]):"qx",unit:1},ok:cols.some(c=>c>=0)};
  }
  if(k==="trans"){
    const {i}=pickS((S,n)=>(RE.trans.test(n)?8:0)+(findCol(S.H,RE.from)>=0?6:0)+wideTrans(S.head,[],N).length*2);
    const S=sheet(f,i), age=Math.max(0,findCol(S.H,RE.age)), year=findCol(S.H,RE.year,[age]), sexc=findCol(S.H,RE.sex,[age,year]);
    const fc=findCol(S.H,RE.from,[age,year,sexc]);
    if(ff?ff==="long":fc>=0){ const tc=findCol(S.H,RE.to,[age,year,sexc,fc]), pc=findCol(S.H,RE.prob,[age,year,sexc,fc,tc]); const codes=[...new Set([...codesOf(f,i,Math.max(0,fc)),...(tc>=0?codesOf(f,i,tc):[])])];
      return {S:{...S0,sheet:i,fmt:"long",age,year,sexc,fcol:Math.max(0,fc),tcol:tc,pcol:pc,codes:codeMap(codes)},ok:tc>=0&&pc>=0}; }
    const tr=wideTrans(S.head,[age,year,sexc],N).map(t=>({col:t.col,from:N.indexOf(t.from),to:N.indexOf(t.to)}));
    return {S:{...S0,sheet:i,fmt:"wide",age,year,sexc,trans:tr},ok:tr.length>0};
  }
  return {S:S0,ok:false};
}
function wideTrans(head,ex,names){
  const out=[];
  head.forEach((h,i)=>{ if(ex.includes(i)||!names.length) return; const L=String(h).toLowerCase();
    let hits=names.map(n=>({n,p:L.indexOf(n.toLowerCase()),e:0})).filter(o=>o.p>=0); hits.forEach(o=>o.e=o.p+o.n.length);
    hits=hits.filter(o=>!hits.some(q=>q!==o&&q.p<=o.p&&q.e>=o.e&&q.n.length>o.n.length)).sort((x,y)=>x.p-y.p);
    if(hits.length>=2&&hits[0].n!==hits[1].n) out.push({col:i,from:hits[0].n,to:hits[1].n}); });
  return out;
}

// ---------------- the data card ----------------
function renderNeeds(){
  const defs=slotDefs(), model=isMS()?`چندحالته، ${two()?"دوجنسی":"یک‌جنسی"}، ${tv()?"متغیر در زمان":"ثابت در زمان"}`:`${two()?"دوجنسی":"یک‌جنسی"}، ${tv()?"متغیر در زمان":"ثابت در زمان"}${codOn()?"، با علت مرگ":""}`;
  const html=`<p><b>مدل شما: ${model}.</b> این مدل به این داده‌ها نیاز دارد:</p><ol>`
    +(isMS()?`<li><b>نام وضع‌ها</b> (الان ${fa(STATES.names.length)} وضع؛ در سربرگ «وارد کردن داده» می‌نویسید)</li>`:"")
    +defs.map(d=>`<li><b>${d.t}:</b> ${d.need}</li>`).join("")+`</ol><p class="small mut">همه را می‌توانید در یک فایل با چند برگه (Sheet) بدهید یا در چند فایل جدا. اکسل، CSV یا خروجی اکسل از اکسس قبول است.</p>`;
  $("needs").innerHTML=html; $("needs2").innerHTML=html;
}
function renderStatesBox(){
  if(!isMS()){ $("statesBox").innerHTML=""; return; }
  const N=STATES.names;
  $("statesBox").innerHTML=`<div class="slot"><div class="shead"><b>نام وضع‌ها — الان ${fa(N.length)} وضع</b><span class="badge ${N.length>=2&&N.every(n=>n.trim())?"ok":"no"}">${N.length>=2&&N.every(n=>n.trim())?"✓":"✗"}</span></div>
    <p class="small mut" style="margin:0 0 6px">وضع‌ها را به همان ترتیبی که در داده‌تان هست بنویسید. نوزادان در وضعی به دنیا می‌آیند که «نوزاد» دارد.</p>
    <p class="small" style="margin:4px 0 2px">پر کردن سریع با یک الگوی آماده (بعد می‌توانید اسم‌ها را عوض یا وضعی را حذف کنید):</p><div class="presets" style="margin:2px 0 8px"><button type="button" data-sp="marital">الگوی وضع زناشویی: هرگز ازدواج‌نکرده، متأهل، مطلقه، بیوه</button><button type="button" data-sp="parity">الگوی تعداد فرزند: بدون فرزند تا پنج و بیشتر</button></div>
    ${N.map((n,i)=>`<div class="strow"><span class="code">${fa(i+1)}</span><input type="text" data-st="${i}" value="${esc(n)}" aria-label="نام وضع ${i+1}"><label class="nb"><input type="radio" name="nbs" data-nbs="${i}" ${STATES.newborn===i?"checked":""}> نوزاد</label><button type="button" class="del" data-stdel="${i}" aria-label="حذف وضع" ${N.length<=2?'disabled title="دست‌کم دو وضع لازم است"':""}>×</button></div>`).join("")}
    <button type="button" class="btn ghost" data-stadd="1" style="min-height:38px;margin-top:4px">افزودن وضع</button>
    <label class="chk"><input type="checkbox" data-stpar="1" ${STATES.parity?"checked":""}> وضع‌ها «تعداد فرزند» هستند (مادرِ بدون فرزند حذف شود)</label></div>`;
}
let SLOTSTAT={};
function renderSlots(){
  const defs=slotDefs(), fopts=v=>`<option value="-1" ${v<0?"selected":""}>— هنوز فایلی انتخاب نشده —</option>`+FILES.map((F,i)=>`<option value="${i}" ${+v===i?"selected":""}>${esc(F.name)}</option>`).join("");
  const N=STATES.names;
  $("slots").innerHTML=defs.map(d=>{ const S=slot(d.k), st=SLOTSTAT[d.k]||{};
    let h=`<div class="slot" data-slot="${d.k}"><div class="shead"><b>${d.t}</b><span class="badge ${st.ok?"ok":"no"}">${st.ok?"✓ آماده":"✗ کامل نیست"}</span></div><p class="small mut" style="margin:0 0 6px">${d.need}</p>
      <div class="frow"><select data-f="file" aria-label="فایل ${d.t}">${fopts(S.file)}</select><label class="btn ghost upl">بارگذاری فایل<input type="file" data-up="${d.k}" accept=".xlsx,.xls,.csv,.txt,.ods" hidden></label></div>`;
    if(S.file>=0&&FILES[S.file]){ const f=S.file, sh=FILES[f].wb.SheetNames, sOpts=(v,none)=>(none?`<option value="-1" ${v<0?"selected":""}>${none}</option>`:"")+sh.map((n,i)=>`<option value="${i}" ${+v===i?"selected":""}>${esc(n)}</option>`).join("");
      const S1=sheet(f,S.sheet), cOpts=(v,none)=>(none?`<option value="-1" ${v<0?"selected":""}>${esc(none)}</option>`:"")+S1.head.map((n,i)=>`<option value="${i}" ${+v===i?"selected":""}>${esc(n)}</option>`).join("");
      const q=(key,label,opts)=>`<label class="f">${label}<select data-f="${key}">${opts}</select></label>`;
      const fmtSel=opts=>q("fmt","داده‌تان چه شکلی است؟",opts.map(([v,l])=>`<option value="${v}" ${S.fmt===v?"selected":""}>${l}</option>`).join(""));
      if(sh.length>1) h+=q("sheet","کدام برگه (Sheet)؟",sOpts(S.sheet));
      if(!isMS()&&(d.k==="mort"||d.k==="fert")){
        const who=d.k==="mort"?"مرگ‌ومیر":"باروری";
        h+=fmtSel([["rows","هر ردیف یک سن است (ستون‌ها: سن، نرخ‌ها"+(tv()?"، سال":"")+")"],["years","ستون‌ها سال‌ها هستند (هر برگه یک نرخ)"]]);
        if(S.fmt==="years"){ h+=q("age","ستون سن",cOpts(S.age)); if(two()) h+=q("sheetM",`برگه‌ی ${who} مردان`,sOpts(S.sheetM,"ندارم؛ مثل زنان")); }
        else { if(tv()||S.year>=0) h+=q("year","ستون سال",cOpts(S.year,"ندارد؛ فقط یک سال")); h+=q("age","ستون سن",cOpts(S.age))+q("f",`ستون ${who} ${two()?"زنان":""}`,cOpts(S.f,"انتخاب کنید")); if(two()) h+=q("m",`ستون ${who} مردان`,cOpts(S.m,"ندارم؛ مثل زنان")); }
        if(d.k==="mort") h+=q("mtype","این عددها چیست؟",[["qx","احتمال مرگ (qx)"],["px","احتمال بقا (px)"],["lx","بازماندگان جدول عمر (lx)"]].map(([v,l])=>`<option value="${v}" ${S.mtype===v?"selected":""}>${l}</option>`).join(""));
        else h+=q("unit","واحد",[["1","به ازای هر نفر (مثلاً 0.085)"],["1000","به ازای هزار نفر (مثلاً 85)"]].map(([v,l])=>`<option value="${v}" ${+S.unit===+v?"selected":""}>${l}</option>`).join(""));
      } else if(d.k==="cod"){
        h+=q("age","ستون سن",cOpts(S.age))+q("year","ستون سال",cOpts(S.year,"ندارد"))+q("sexc","ستون جنس",cOpts(S.sexc,"ندارد"));
        h+=`<p class="small" style="margin:8px 0 2px"><b>کدام ستون‌ها علت مرگ‌اند؟</b></p><div class="chks">`+S1.head.map((n,i)=>`<label class="chk"><input type="checkbox" data-cause="${i}" ${S.causes.includes(i)?"checked":""}> ${esc(n)}</label>`).join("")+`</div>`;
      } else if(d.k==="mort"||d.k==="fert"){
        const who=d.k==="mort"?"مرگ‌ومیر":"باروری";
        h+=fmtSel([["wide","برای هر وضع یک ستون جدا"],["long","یک ستون «وضع» دارد (هر ردیف یک سن و یک وضع)"]]);
        h+=q("age","ستون سن",cOpts(S.age))+(tv()||S.year>=0?q("year","ستون سال",cOpts(S.year,"ندارد؛ فقط یک سال")):"")+(two()||S.sexc>=0?q("sexc","ستون جنس",cOpts(S.sexc,"ندارد؛ زن و مرد یکسان")):"");
        if(S.fmt==="wide") h+=`<p class="small" style="margin:8px 0 2px"><b>ستون ${who} هر وضع:</b></p>`+N.map((n,j)=>q("col:"+j,esc(n),cOpts((S.cols||[])[j]??-1,d.k==="fert"?"ندارد (صفر)":"انتخاب کنید"))).join("");
        else { h+=q("scol","ستون وضع",cOpts(S.scol))+q("vcol",`ستون ${who}`,cOpts(S.vcol,"انتخاب کنید"));
          const codes=S.scol>=0?codesOf(f,S.sheet,S.scol):[];
          h+=`<p class="small" style="margin:8px 0 2px"><b>هر مقدارِ ستون وضع کدام وضع است؟</b></p>`+codes.map(c=>`<label class="f">«${esc(c)}» یعنی<select data-code="${esc(c)}">${`<option value="-1">نادیده بگیر</option>`+N.map((n,j)=>`<option value="${j}" ${S.codes&&S.codes[c]===j?"selected":""}>${esc(n)}</option>`).join("")}</select></label>`).join(""); }
        if(d.k==="mort") h+=q("mtype","این عددها چیست؟",[["qx","احتمال مرگ (qx)"],["px","احتمال بقا (px)"]].map(([v,l])=>`<option value="${v}" ${S.mtype===v?"selected":""}>${l}</option>`).join(""));
        else h+=q("unit","واحد",[["1","به ازای هر نفر"],["1000","به ازای هزار نفر"]].map(([v,l])=>`<option value="${v}" ${+S.unit===+v?"selected":""}>${l}</option>`).join(""));
      } else if(d.k==="trans"){
        h+=fmtSel([["wide","برای هر گذار یک ستون جدا (مثلاً «مجرد به متأهل»)"],["long","ستون‌های «از وضع» و «به وضع» و «احتمال» دارد"]]);
        h+=q("age","ستون سن",cOpts(S.age))+(tv()||S.year>=0?q("year","ستون سال",cOpts(S.year,"ندارد؛ برای همه‌ی سال‌ها یکسان")):"")+(two()||S.sexc>=0?q("sexc","ستون جنس",cOpts(S.sexc,"ندارد؛ زن و مرد یکسان")):"");
        const stO=v=>N.map((n,j)=>`<option value="${j}" ${+v===j?"selected":""}>${esc(n)}</option>`).join("");
        if(S.fmt==="wide"){ h+=`<p class="small" style="margin:8px 0 2px"><b>هر گذار:</b> ستونش، و از کدام وضع به کدام وضع.</p>`+(S.trans||[]).map((t,i)=>`<div class="wrow"><select data-tr="${i}" data-g="col" aria-label="ستون گذار">${cOpts(t.col)}</select><button type="button" class="del" data-trdel="${i}" aria-label="حذف گذار">×</button><label class="f">از<select data-tr="${i}" data-g="from">${stO(t.from)}</select></label><label class="f">به<select data-tr="${i}" data-g="to">${stO(t.to)}</select></label></div>`).join("")+`<button type="button" class="btn ghost" data-tradd="1" style="min-height:38px;margin-top:4px">افزودن گذار</button>`; }
        else { h+=q("fcol","ستون «از وضع»",cOpts(S.fcol,"انتخاب کنید"))+q("tcol","ستون «به وضع»",cOpts(S.tcol,"انتخاب کنید"))+q("pcol","ستون احتمال",cOpts(S.pcol,"انتخاب کنید"));
          const codes=[...new Set([...(S.fcol>=0?codesOf(f,S.sheet,S.fcol):[]),...(S.tcol>=0?codesOf(f,S.sheet,S.tcol):[])])];
          h+=`<p class="small" style="margin:8px 0 2px"><b>هر مقدار کدام وضع است؟</b></p>`+codes.map(c=>`<label class="f">«${esc(c)}» یعنی<select data-code="${esc(c)}">${`<option value="-1">نادیده بگیر</option>`+N.map((n,j)=>`<option value="${j}" ${S.codes&&S.codes[c]===j?"selected":""}>${esc(n)}</option>`).join("")}</select></label>`).join(""); }
      }
    }
    if(st.msg) h+=`<p class="smsg ${st.ok?"ok":"err"}">${esc(st.msg)}</p>`;
    return h+`</div>`; }).join("");
}
function renderChecklist(){
  const defs=slotDefs(), items=[];
  setTimeout(()=>{ const c=$("chip-data"); c.textContent=usingUser?"✓ داده‌ی شما":"داده‌ی نمونه"; c.className="tchip "+(usingUser?"ok":""); },0);
  if(isMS()){ const N=STATES.names, ok=N.length>=2&&N.every(n=>n.trim())&&new Set(N.map(n=>n.trim())).size===N.length; items.push([ok,"نام وضع‌ها"]); }
  for(const d of defs){ const st=SLOTSTAT[d.k]||{}; items.push([!!st.ok,d.t]); }
  const all=items.every(i=>i[0]);
  $("checklist").innerHTML=`<p style="margin:0 0 4px"><b>${all?"همه‌ی داده‌ها آماده است؛ نتیجه‌ها با داده‌ی شماست.":hasFiles()?"هنوز کامل نیست؛ تا کامل شود نتیجه‌ها با داده‌ی نمونه نشان داده می‌شود.":"هنوز داده‌ای نداده‌اید؛ نتیجه‌ها با داده‌ی نمونه است."}</b></p>`+items.map(([ok,t])=>`<span class="ci ${ok?"ok":"no"}">${ok?"✓":"✗"} ${t}</span>`).join("");
}

// ---------------- reading each dataset ----------------
const maxAgeV = () => Math.max(50,Math.min(120,+$("maxAge").value||100));
function parseSimpleRates(k){ // -> Map "year|sex" -> Map(age -> value)
  const S=slot(k); if(S.file<0||!FILES[S.file]) DE("فایلی انتخاب نشده است.");
  const out=new Map(), put=(y,sx,x,v)=>{ if(isNaN(x)||isNaN(v)) return; const key=y+"|"+sx; if(!out.has(key)) out.set(key,new Map()); out.get(key).set(x,v); };
  if(S.fmt==="years"){ for(const [si,sx] of [[S.sheet,"f"],...(two()&&S.sheetM>=0?[[S.sheetM,"m"]]:[])]){ const T=sheet(S.file,si);
      T.head.forEach((h,j)=>{ if(!isYearHead(h)) return; const y=num(h); for(const r of T.rows) put(y,sx,ageNum(r[S.age]),num(r[j])); }); } }
  else { if(S.f<0) DE("ستون "+(k==="mort"?"مرگ‌ومیر":"باروری")+" را انتخاب کنید."); const T=sheet(S.file,S.sheet);
    for(const r of T.rows){ const y=S.year>=0?num(r[S.year]):0, x=ageNum(r[S.age]); if(isNaN(y)) continue; put(y,"f",x,num(r[S.f])); if(two()&&S.m>=0) put(y,"m",x,num(r[S.m])); } }
  if(!out.size) DE("در این برگه عددی پیدا نشد؛ ستون‌ها را بررسی کنید.");
  return out;
}
const yearsOf = M => [...new Set([...M.keys()].map(k=>+k.split("|")[0]))].sort((a,b)=>a-b);
const nearest = (ys,y) => ys.reduce((b,v)=>Math.abs(v-y)<Math.abs(b-y)?v:b,ys[0]);
function yearFromRec(rec,label,mt,fu){
  const maxA=maxAgeV();
  rec=rec.filter(r=>!isNaN(r.x)).sort((a,b)=>a.x-b.x);
  if(rec.length<3) DE(`${label}ستون سن عدد معتبری ندارد.`);
  for(const r of rec){ if(isNaN(r.mm)) r.mm=r.mf; r.ff=isNaN(r.ff)?0:r.ff/fu; r.fm=isNaN(r.fm)?r.ff:r.fm/fu; }
  for(const s of ["mf","mm"]){
    const ps="p"+s[1], bad=rec.find(r=>isNaN(r[s])); if(bad) DE(`${label}مرگ‌ومیر ${s==="mm"?"مردان ":""}در سن ${bad.x} خالی است.`);
    if(mt==="qx") rec.forEach(r=>r[ps]=1-r[s]); else if(mt==="lx") rec.forEach((r,i)=>r[ps]=i<rec.length-1&&r[s]>0?rec[i+1][s]/r[s]:0); else rec.forEach(r=>r[ps]=r[s]);
    const yg=rec.filter(r=>r.x<40); if(yg.length&&sum(yg.map(r=>r[ps]))/yg.length<0.5) DE(`${label}احتمال بقای سنین جوان خیلی کم درآمد؛ «این عددها چیست؟» را روی «احتمال مرگ (qx)» بگذارید.`);
    const b2=rec.find(r=>r[ps]<0||r[ps]>1); if(b2) DE(`${label}عدد سن ${b2.x} بیرون از صفر و یک است؛ «این عددها چیست؟» را بررسی کنید.`);
  }
  const steps=rec.slice(1).map((r,i)=>r.x-rec[i].x), at=$("ageType").value, grouped=at==="grouped"||(at==="auto"&&steps.some(s=>s>1));
  if(rec[0].x!==0) DE(`${label}سن (یا گروه سنی) اول باید صفر باشد.`);
  if(!grouped&&steps.some(s=>s!==1)) DE(`${label}سن‌ها باید یکی‌یکی جلو بروند.`);
  const B={pf:[],pm:[],ff:[],fm:[],grouped};
  rec.forEach((r,i)=>{const last=i===rec.length-1, w=!last?rec[i+1].x-r.x:(grouped?Math.max(1,maxA+1-r.x):1);
    for(let k=0;k<w;k++){B.pf.push(!last?Math.pow(r.pf,1/w):r.pf);B.pm.push(!last?Math.pow(r.pm,1/w):r.pm);B.ff.push(r.ff);B.fm.push(r.fm);}});
  for(const k of ["pf","pm","ff","fm"]) if(B[k].length>maxA+1) B[k]=B[k].slice(0,maxA+1);
  return B;
}
function interpYears(D){
  const ys=D.years, out={years:[],pf:[],pm:[],ff:[],fm:[],grouped:D.grouped,interp:true};
  for(let y=ys[0];y<=ys[ys.length-1];y++){ let i=ys.findIndex(v=>v>=y); const j=Math.max(0,i-1);
    const w=ys[i]===y?1:(y-ys[j])/(ys[i]-ys[j]), a=ys[i]===y?i:j, b=i;
    out.years.push(y); for(const k of ["pf","pm","ff","fm"]) out[k].push(D[k][a].map((v,x)=>v*(1-w)+D[k][b][x]*w)); }
  return out;
}
function buildSimpleUser(errs){
  let M=null,F=null;
  try{ M=parseSimpleRates("mort"); }catch(e){ errs.mort=e.message; }
  try{ F=parseSimpleRates("fert"); }catch(e){ errs.fert=e.message; }
  if(!M||!F) return null;
  const SM=slot("mort"), SF=slot("fert"), my=yearsOf(M), fy=yearsOf(F), single=SM.fmt!=="years"&&SM.year<0;
  let Y;
  try{ Y=my.map(y=>{ const fyy=nearest(fy,y), mf=M.get(y+"|f")||M.get(y+"|m"), mm=M.get(y+"|m"), ffm=F.get(fyy+"|f"), fmm=F.get(fyy+"|m");
      if(!mf) DE(`مرگ‌ومیر زنان${single?"":" سال "+y} پیدا نشد.`); if(!ffm) DE("باروری زنان پیدا نشد.");
      const rec=[...mf.keys()].map(x=>({x,mf:mf.get(x),mm:mm?mm.get(x)??NaN:NaN,ff:ffm.get(x)??NaN,fm:fmm?fmm.get(x)??NaN:NaN}));
      return yearFromRec(rec,my.length>1?`سال ${y}: `:"",SM.mtype,+SF.unit||1); }); }
  catch(e){ errs.mort=e.message; return null; }
  const n=Y[0].pf.length; if(Y.some(b=>b.pf.length!==n)){ errs.mort="تعداد سن‌ها در همه‌ی سال‌ها باید یکی باشد."; return null; }
  let D={years:single?[null]:my,pf:Y.map(b=>b.pf),pm:Y.map(b=>b.pm),ff:Y.map(b=>b.ff),fm:Y.map(b=>b.fm),grouped:Y[0].grouped,interp:false,maleSameM:two()&&!yearsOf(M).some(y=>M.has(y+"|m")),maleSameF:two()&&!fy.some(y=>F.has(y+"|m"))};
  if(!single&&my.length>1&&my.slice(1).some((y,i)=>y-my[i]!==1)) D={...D,...interpYears(D)};
  if(tv()&&D.years.length<2){ errs.mort="برای مدل متغیر در زمان دست‌کم دو سال داده لازم است؛ ستون سال را مشخص کنید."; return null; }
  if(codOn()){ try{ D.H=buildCOD(D,n); }catch(e){ errs.cod=e.message; return null; } }
  return D;
}
function buildCOD(D,n){
  const C=slot("cod"); if(C.file<0||!FILES[C.file]) DE("فایلی انتخاب نشده است."); if(!C.causes||!C.causes.length) DE("دست‌کم یک ستون علت مرگ را تیک بزنید.");
  const S=sheet(C.file,C.sheet), names=C.causes.map(i=>S.head[i]);
  const recs=[]; for(const r of S.rows){ const x=ageNum(r[C.age]); if(isNaN(x)) continue;
    const y=C.year>=0?num(r[C.year]):null, sx=C.sexc>=0?(sexOf(r[C.sexc])||"b"):"b";
    recs.push({x,y,sex:sx,v:C.causes.map(i=>Math.max(0,num(r[i])||0))}); }
  if(!recs.length) DE("در این برگه داده‌ای پیدا نشد.");
  const cyears=[...new Set(recs.map(r=>r.y))];
  const mk=(year,sex)=>{ const yy=year==null||cyears[0]==null?cyears[0]:nearest(cyears,year);
    let rs=recs.filter(r=>r.y===yy&&(r.sex===sex||r.sex==="b")); if(!rs.length) rs=recs.filter(r=>r.y===yy); rs.sort((a,b)=>a.x-b.x);
    return names.map((_,c)=>Array.from({length:n},(_,i)=>{ let r=rs[0]; for(const q of rs) if(q.x<=i) r=q; return r.v[c]; })); };
  return {names, f:D.years.map(y=>mk(y,"f")), m:D.years.map(y=>mk(y,"m"))};
}
function expandMS(byAge,T,s,order,label){
  const ages=[...byAge.keys()].sort((a,b)=>a-b); if(ages[0]!==0) DE(`${label}سن اول باید صفر باشد.`);
  for(const x of ages){ const o=byAge.get(x), k=o.q.findIndex(v=>isNaN(v)); if(k>=0) DE(`${label}مرگ‌ومیر وضع «${order[k]}» در سن ${x} نیامده است.`); if(o.q.some(v=>v<0||v>1)) DE(`${label}احتمال مرگ سن ${x} بیرون از صفر و یک است.`); }
  const steps=ages.slice(1).map((a,i)=>a-ages[i]), grouped=steps.some(v=>v>1), maxA=maxAgeV(), tks=[...T.keys()].sort((a,b)=>b-a);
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
function parseMSRates(k){ // -> Map "year|sex" -> Map(age -> array per state index)
  const S=slot(k), N=STATES.names; if(S.file<0||!FILES[S.file]) DE("فایلی انتخاب نشده است.");
  const T=sheet(S.file,S.sheet), out=new Map(), fill=k==="mort"?NaN:0;
  const cell=(key,x)=>{ if(!out.has(key)) out.set(key,new Map()); const m=out.get(key); if(!m.has(x)) m.set(x,new Array(N.length).fill(fill)); return m.get(x); };
  if(S.fmt==="wide"){ if(k==="mort"){ const miss=N.findIndex((_,j)=>((S.cols||[])[j]??-1)<0); if(miss>=0) DE(`ستون مرگ‌ومیر وضع «${N[miss]}» را انتخاب کنید.`); } }
  else { if(S.scol<0) DE("ستون وضع را انتخاب کنید."); if(S.vcol<0) DE("ستون عددها را انتخاب کنید."); }
  for(const r of T.rows){ const x=ageNum(r[S.age]), y=S.year>=0?num(r[S.year]):0, sx=S.sexc>=0?sexOf(r[S.sexc]):"b"; if(isNaN(x)||isNaN(y)||!sx) continue;
    if(S.fmt==="wide"){ const o=cell(y+"|"+sx,x); N.forEach((_,j)=>{ const c=(S.cols||[])[j]??-1; if(c>=0){ const v=num(r[c]); if(!isNaN(v)) o[j]=v; } }); }
    else { const j=S.codes?S.codes[String(r[S.scol]??"").trim()]:-1; if(j==null||j<0) continue; const v=num(r[S.vcol]); if(!isNaN(v)) cell(y+"|"+sx,x)[j]=v; } }
  if(!out.size) DE("در این برگه عددی پیدا نشد؛ ستون‌ها را بررسی کنید.");
  return out;
}
function parseTrans(){
  const S=slot("trans"); if(S.file<0||!FILES[S.file]) DE("فایلی انتخاب نشده است.");
  const T=sheet(S.file,S.sheet), out=new Map();
  const add=(y,sx,x,fr,to,p)=>{ if(isNaN(x)||fr==null||to==null||fr<0||to<0||isNaN(p)||fr===to||isNaN(y)||!sx) return; const key=y+"|"+sx; if(!out.has(key)) out.set(key,new Map()); const m=out.get(key); if(!m.has(x)) m.set(x,[]); m.get(x).push([fr,to,p]); };
  if(S.fmt==="wide"){ if(!(S.trans||[]).length) DE("دست‌کم یک گذار تعریف کنید (دکمه‌ی «افزودن گذار»)."); }
  else if(S.fcol<0||S.tcol<0||S.pcol<0) DE("ستون‌های «از وضع»، «به وضع» و «احتمال» را انتخاب کنید.");
  for(const r of T.rows){ const x=ageNum(r[S.age]), y=S.year>=0?num(r[S.year]):0, sx=S.sexc>=0?sexOf(r[S.sexc]):"b";
    if(S.fmt==="wide") S.trans.forEach(t=>add(y,sx,x,+t.from,+t.to,num(r[t.col])));
    else add(y,sx,x,S.codes[String(r[S.fcol]??"").trim()],S.codes[String(r[S.tcol]??"").trim()],num(r[S.pcol])); }
  if(!out.size) DE("هیچ احتمال گذاری خوانده نشد؛ ستون‌ها و وضع‌ها را بررسی کنید.");
  return out;
}
function buildMSUser(errs){
  const N=STATES.names.map(n=>n.trim());
  if(N.length<2||N.some(n=>!n)||new Set(N).size!==N.length){ errs.states="دست‌کم دو وضع با اسم‌های جدا لازم است."; return null; }
  let QM=null,FM=null,TM=null;
  try{ QM=parseMSRates("mort"); }catch(e){ errs.mort=e.message; }
  try{ FM=parseMSRates("fert"); }catch(e){ errs.fert=e.message; }
  try{ TM=parseTrans(); }catch(e){ errs.trans=e.message; }
  if(!QM||!FM||!TM) return null;
  const nb=Math.min(STATES.newborn,N.length-1), perm=[nb,...N.map((_,j)=>j).filter(j=>j!==nb)], order=perm.map(j=>N[j]), inv=new Map(perm.map((j,i)=>[j,i])), s=N.length;
  const SM=slot("mort"), SF=slot("fert"), mt=SM.mtype, fu=+SF.unit||1;
  const years=yearsOf(QM), fyears=yearsOf(FM), tyears=yearsOf(TM), sexes=two()?["f","m"]:["f"];
  const pick=(M,ys,y,sx)=>{ const yy=nearest(ys,y); return M.get(yy+"|"+sx)||M.get(yy+"|b")||(sx==="m"?(M.get(yy+"|f")):null); };
  let maleSame=false, grouped=false, R;
  try{ R=years.map(y=>sexes.map(sx=>{
      const q=pick(QM,years,y,sx), f=pick(FM,fyears,y,sx), t=pick(TM,tyears,y,sx)||new Map(); if(!q) DE(`مرگ‌ومیر ${years.length>1?"سال "+y+" ":""}پیدا نشد.`);
      if(sx==="m"&&!QM.has(nearest(years,y)+"|m")) maleSame=true;
      const byAge=new Map(); for(const [x,arr] of q){ const fa2=f?f.get(x):null, o={q:new Array(s),f:new Array(s).fill(0)};
        arr.forEach((v,j)=>{ const i=inv.get(j); o.q[i]=mt==="qx"?v:1-v; o.f[i]=fa2?(fa2[j]||0)/fu:0; }); byAge.set(x,o); }
      const T2=new Map(); for(const [x,l] of t) T2.set(x,l.map(([a,b,p])=>[inv.get(a),inv.get(b),p]));
      const o=expandMS(byAge,T2,s,order,years.length>1?`سال ${y}${sx==="m"?"، مردان":""}: `:""); grouped=grouped||o.grouped; return o; })); }
  catch(e){ errs.mort=e.message; return null; }
  const single=SM.year<0; let D={ms:true,states:order,years:single?[null]:years,R,parity:STATES.parity,grouped,maleSame,interp:false};
  if(!single&&years.length>1&&years.slice(1).some((y,i)=>y-years[i]!==1)){ const ys=D.years, out=[], oy=[];
    for(let y=ys[0];y<=ys[ys.length-1];y++){ const i=ys.findIndex(v=>v>=y), j=Math.max(0,i-1), w=ys[i]===y?1:(y-ys[j])/(ys[i]-ys[j]), a=ys[i]===y?i:j;
      const L=(p,q)=>p*(1-w)+q*w; oy.push(y); out.push(R[a].map((o,x)=>({D:o.D.map((r,k)=>r.map((v,c)=>L(v,R[i][x].D[k][c]))),F:o.F.map((r,k)=>r.map((v,c)=>L(v,R[i][x].F[k][c]))),U:o.U.map((M,k)=>M.map((r,c)=>r.map((v,e)=>L(v,R[i][x].U[k][c][e]))))}))); }
    D={...D,years:oy,R:out,interp:true}; }
  if(tv()&&D.years.length<2){ errs.mort="برای مدل متغیر در زمان دست‌کم دو سال داده لازم است؛ ستون سال را مشخص کنید."; return null; }
  return D;
}

// ---------------- template file ----------------
async function downloadTemplate(){
  try{
    const D=await sampleData(), wb=XLSX.utils.book_new(), r6=v=>Math.round(v*1e6)/1e6;
    const yIdx=tv()?D.years.slice(-3).map(y=>D.years.indexOf(y)):[D.years.length>1?Math.max(0,D.years.indexOf(2015)):0];
    const sx=two()?[["زن",0],["مرد",1]]:[["زن",0]];
    if(D.ms){ const N=D.states, n=D.R[0][0].D.length, hd=p=>[...(tv()?["سال"]:[]),...(two()?["جنس"]:[]),"سن",...N.map(s=>p+" "+s)];
      const rows=(fn,p)=>{ const a=[hd(p)]; for(const t of yIdx) for(const [sl,si] of sx) for(let x=0;x<n;x++) a.push([...(tv()?[D.years[t]]:[]),...(two()?[sl]:[]),x,...N.map((_,j)=>r6(fn(D.R[t][si],x,j)))]); return a; };
      XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows((o,x,j)=>1-o.D[x][j],"qx")),"مرگ‌ومیر");
      XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows((o,x,j)=>o.F[x][j],"باروری")),"باروری");
      const pairs=[]; const U0=D.R[yIdx[0]][0].U; for(let j=0;j<N.length;j++) for(let i=0;i<N.length;i++) if(i!==j&&U0.some(M=>M[i][j]>0)) pairs.push([j,i]);
      const tr=[[...(tv()?["سال"]:[]),...(two()?["جنس"]:[]),"سن",...pairs.map(([j,i])=>N[j]+" به "+N[i])]];
      for(const t of yIdx) for(const [sl,si] of sx) for(let x=0;x<n;x++) tr.push([...(tv()?[D.years[t]]:[]),...(two()?[sl]:[]),x,...pairs.map(([j,i])=>r6(D.R[t][si].U[x][i][j]))]);
      XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(tr),"گذارها"); }
    else { const n=D.pf[0].length, hd=(p)=>[...(tv()?["سال"]:[]),"سن",p+" زنان",...(two()?[p+" مردان"]:[])];
      const m=[hd("qx")], f=[hd("باروری")];
      for(const t of yIdx) for(let x=0;x<n;x++){ const y=tv()?[D.years[t]]:[]; m.push([...y,x,r6(1-D.pf[t][x]),...(two()?[r6(1-D.pm[t][x])]:[])]); f.push([...y,x,r6(D.ff[t][x]),...(two()?[r6(D.fm[t][x])]:[])]); }
      XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(m),"مرگ‌ومیر"); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(f),"باروری");
      if(codOn()&&D.H){ const c=[["سن",...D.H.names]]; for(let x=0;x<n;x++) c.push([x,...D.H.names.map((_,k)=>r6(D.H.f[0][k][x]*1000))]); XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(c),"علت مرگ"); } }
    const name="kin_template_"+(isMS()?"multistate_":"")+(two()?"2sex":"1sex")+(tv()?"_time_variant":"")+(codOn()?"_cod":"")+".xlsx";
    XLSX.writeFile(wb,name); $("tplNote").textContent="فایل نمونه دانلود شد. عددهای خودتان را جای عددهای نمونه بگذارید و همان را بارگذاری کنید.";
  }catch(e){ $("tplNote").textContent="فایل نمونه ساخته نشد: "+e.message; }
}

// ---------------- build / compute pipeline ----------------
let buildTok=0, usingUser=false;
async function build(){
  const tok=++buildTok;
  try{
    SLOTSTAT={}; let D=null; const errs={}; for(const d of slotDefs()) SLOTSTAT[d.k]={ok:false,msg:""};
    if(hasFiles()){ D=isMS()?buildMSUser(errs):buildSimpleUser(errs);
      for(const d of slotDefs()){ const S=slot(d.k); SLOTSTAT[d.k]=errs[d.k]?{ok:false,msg:errs[d.k]}:{ok:S.file>=0,msg:""}; }
      if(errs.states) msg(errs.states,"err");
      if(D){ const t=D.years.length, n=D.ms?D.R[0][0].D.length:D.pf[0].length;
        SLOTSTAT.mort.msg=`${fa(n)} سن${t>1?` و ${fa(t)} سال (${fa(D.years[0])} تا ${fa(D.years[t-1])})`:""}${D.grouped?"؛ گروه‌های سنی به تک‌سنی تبدیل شد (تقریبی)":""}${D.interp?"؛ سال‌های میانی خطی پر شد":""}${(D.maleSameM||D.maleSame)&&two()?"؛ مردان مثل زنان":""}`;
        if(!D.ms){ const tf=sum(D.ff[D.ff.length-1]); SLOTSTAT.fert.msg=`باروری کل ${fmt(tf,2)}${tf>15?" — خیلی بزرگ است؛ شاید واحد «به ازای هزار نفر» باشد":""}${D.maleSameF?"؛ مردان مثل زنان":""}`; if(tf>15) SLOTSTAT.fert.ok=false; }
        else SLOTSTAT.trans.msg=`نوزادان در وضع «${D.states[0]}» به دنیا می‌آیند.`;
        if(D.H) SLOTSTAT.cod.msg="علت‌ها: "+D.H.names.join("، "); } }
    usingUser=!!D&&slotDefs().every(d=>SLOTSTAT[d.k]&&SLOTSTAT[d.k].ok);
    if(!usingUser){ D=await sampleData(); if(tok!==buildTok) return; }
    $("srcNote").textContent=usingUser?"نتیجه‌ها با داده‌ی شما محاسبه شده است.":D.note;
    data=D;
    renderNeeds(); renderStatesBox(); renderSlots(); renderChecklist(); if(!errs.states) msg("");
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
  { const c=$("chip-scen"); if(c) c.textContent=rules.length?fa(rules.length)+" قاعده":"بدون سناریو"; }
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
  const k=b.dataset.k,v=b.dataset.v; if(ST[k]===v) return; ST[k]=v; if(k==="kind") rules=[];
  hidden.clear(); syncUI(); autoAssign(); build(); }));
$("cod").addEventListener("change",e=>{ ST.cod=e.target.checked; syncUI(); autoAssign(); build(); });
function autoAssign(){ for(const d of slotDefs()){ const S=slot(d.k); if(S.file>=0) continue; for(let f=FILES.length-1;f>=0;f--){ const g=guessSlot(d.k,f); if(g.ok){ Object.assign(S,g.S); break; } } } }
async function upload(k,file){
  try{ const idx=await readFile(file); const S=slot(k); for(const key in S) delete S[key]; Object.assign(S,guessSlot(k,idx).S);
    for(const d of slotDefs()){ if(d.k===k) continue; const T=slot(d.k); if(T.file>=0) continue; const g=guessSlot(d.k,idx); if(g.ok) Object.assign(T,g.S); }
    build(); }
  catch(err){ SLOTSTAT[k]={ok:false,msg:err.message}; renderSlots(); }
}
$("slots").addEventListener("change",e=>{
  const t=e.target, box=t.closest(".slot"); if(!box) return; const k=box.dataset.slot, S=slot(k);
  if(t.dataset.up!=null){ const f=t.files[0]; t.value=""; if(f) upload(k,f); return; }
  if(t.dataset.cause!=null){ const i=+t.dataset.cause; S.causes=t.checked?[...new Set([...(S.causes||[]),i])].sort((a,b)=>a-b):(S.causes||[]).filter(x=>x!==i); build(); return; }
  if(t.dataset.code!=null){ S.codes=S.codes||{}; S.codes[t.dataset.code]=+t.value; build(); return; }
  if(t.dataset.tr!=null){ S.trans[+t.dataset.tr][t.dataset.g]=+t.value; build(); return; }
  const f=t.dataset.f; if(!f) return;
  if(f==="file"){ const v=+t.value; for(const key in S) delete S[key]; if(v<0) S.file=-1; else Object.assign(S,guessSlot(k,v).S); build(); return; }
  if(f==="sheet"){ const g=guessSlot(k,S.file,+t.value); for(const key in S) delete S[key]; Object.assign(S,g.S); build(); return; }
  if(f==="fmt"){ const g=guessSlot(k,S.file,S.sheet,t.value); const keep={mtype:S.mtype,unit:S.unit}; for(const key in S) delete S[key]; Object.assign(S,g.S); if(keep.mtype) S.mtype=keep.mtype; if(keep.unit) S.unit=keep.unit; build(); return; }
  if(f.startsWith("col:")){ S.cols=S.cols||[]; S.cols[+f.slice(4)]=+t.value; build(); return; }
  if(f==="scol"){ S.scol=+t.value; S.codes=codeMap(codesOf(S.file,S.sheet,S.scol)); build(); return; }
  if(f==="fcol"||f==="tcol"){ S[f]=+t.value; S.codes=codeMap([...new Set([...(S.fcol>=0?codesOf(S.file,S.sheet,S.fcol):[]),...(S.tcol>=0?codesOf(S.file,S.sheet,S.tcol):[])])]); build(); return; }
  S[f]=f==="mtype"?t.value:+t.value; build();
});
$("slots").addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b) return; const box=b.closest(".slot"); if(!box) return; const S=slot(box.dataset.slot);
  if(b.dataset.tradd){ const N=STATES.names; (S.trans=S.trans||[]).push({col:0,from:0,to:Math.min(1,N.length-1)}); build(); }
  else if(b.dataset.trdel!=null){ S.trans.splice(+b.dataset.trdel,1); build(); }
});
function msSlots(){ return ["mort","fert","trans"].map(k=>SL["ms:"+k]).filter(Boolean); }
$("statesBox").addEventListener("change",e=>{
  const t=e.target;
  if(t.dataset.st!=null){ STATES.names[+t.dataset.st]=t.value.trim()||("وضع "+(+t.dataset.st+1));
    const found=S=>S.fmt==="wide"?(S.cols?S.cols.filter(c=>c>=0).length:(S.trans||[]).length):-1;
    for(const k of ["mort","fert","trans"]){ const S=SL["ms:"+k]; if(!S||S.file<0||S.fmt!=="wide") continue; const g=guessSlot(k,S.file,S.sheet,"wide"); if(found(g.S)>found(S)){ const keep={mtype:S.mtype,unit:S.unit}; for(const key in S) delete S[key]; Object.assign(S,g.S,keep.mtype?{mtype:keep.mtype}:{},keep.unit?{unit:keep.unit}:{}); } }
    build(); return; }
  if(t.dataset.nbs!=null){ STATES.newborn=+t.dataset.nbs; build(); return; }
  if(t.dataset.stpar){ STATES.parity=t.checked; build(); return; }
});
$("statesBox").addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b) return;
  if(b.dataset.sp){ const P=PRESET_STATES[b.dataset.sp]; STATES={names:P.names.slice(),newborn:0,parity:P.parity}; for(const k of ["mort","fert","trans"]){ const S=SL["ms:"+k]; if(S&&S.file>=0){ const g=guessSlot(k,S.file,S.sheet); for(const key in S) delete S[key]; Object.assign(S,g.S); } } build(); return; }
  if(b.dataset.stadd){ STATES.names.push("وضع "+(STATES.names.length+1)); for(const S of msSlots()) if(S.cols) S.cols.push(-1); build(); return; }
  if(b.dataset.stdel!=null){ const j=+b.dataset.stdel; if(STATES.names.length<=2) return; STATES.names.splice(j,1); if(STATES.newborn>=STATES.names.length||STATES.newborn===j) STATES.newborn=0; else if(STATES.newborn>j) STATES.newborn--;
    for(const S of msSlots()){ if(S.cols) S.cols.splice(j,1); if(S.codes) for(const c in S.codes){ const v=S.codes[c]; S.codes[c]=v===j?-1:v>j?v-1:v; } if(S.trans) S.trans=S.trans.filter(t2=>t2.from!==j&&t2.to!==j).map(t2=>({...t2,from:t2.from>j?t2.from-1:t2.from,to:t2.to>j?t2.to-1:t2.to})); }
    build(); }
});
$("tplBtn").addEventListener("click",()=>downloadTemplate());
$("sample").addEventListener("click",()=>{ FILES.length=0; for(const k in SL) delete SL[k]; msg(""); syncUI(); build(); });
$("msSample").addEventListener("change",()=>{ rules=[]; build(); });
["ageType","maxAge"].forEach(id=>$(id).addEventListener("change",()=>build()));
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

const TABS=["model","data","scenario","output"];
function showTab(t,scroll){ if(!TABS.includes(t)) t="model";
  document.querySelectorAll("[role=tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===t));
  document.querySelectorAll(".panel").forEach(p=>p.hidden=p.dataset.panel!==t);
  try{ if(location.hash!=="#"+t) history.replaceState(null,"","#"+t); }catch(e){}
  if(scroll){ const y=document.querySelector(".tabs").getBoundingClientRect().top+window.scrollY; if(window.scrollY>y) window.scrollTo({top:y,behavior:"auto"}); }
  if(t==="output") requestAnimationFrame(()=>{ drawTree(); drawCurve(); drawTrend(); }); }
document.querySelectorAll("[role=tab]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab,true)));
document.querySelector(".tabs").addEventListener("keydown",e=>{ if(!["ArrowLeft","ArrowRight"].includes(e.key)) return; const cur=TABS.indexOf(document.querySelector("[role=tab][aria-selected=true]").dataset.tab); const nx=(cur+(e.key==="ArrowLeft"?1:-1)+4)%4; showTab(TABS[nx]); document.querySelector(`[role=tab][data-tab=${TABS[nx]}]`).focus(); });
document.addEventListener("click",e=>{ const g=e.target.closest("[data-go]"); if(g) showTab(g.dataset.go,true); });
window.addEventListener("hashchange",()=>showTab(location.hash.slice(1)));
showTab(location.hash.slice(1)||"model");
syncUI(); build();
}

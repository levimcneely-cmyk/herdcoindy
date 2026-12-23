// Race engine and season logic. No page code in here, so it can be tested on its own.
if(typeof require!=="undefined"&&typeof TEAMS==="undefined")Object.assign(globalThis,require("./data.js"));
const rnd=()=>Math.random(),gs=(s=1)=>s*(rnd()+rnd()+rnd()+rnd()-2)*1.73,ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[Math.floor(rnd()*a.length)],cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const A=["clm","hil","spr","tt","cob","rec"],AN=["Climb","Hills","Sprint","Time trial","Cobbles","Endurance"];
const TYPES={C:"Climber",P:"Puncheur",S:"Sprinter",K:"Classics",T:"Time trialist",R:"Rouleur"};
const ARC={C:[0,-3,-32,-6,-38,0],P:[-4,0,-6,-7,-14,-2],S:[-38,-12,0,-13,-6,-8],K:[-16,-1,-2,-2,0,-1],T:[-16,-6,-14,0,-6,-3],R:[-10,-2,-6,-1,-2,1]};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const scores=a=>({C:.72*a[0]+.13*a[3]+.15*a[5],P:.74*a[1]+.13*a[0]+.13*a[2],S:.93*a[2]+.07*a[1],K:.66*a[4]+.2*a[1]+.14*a[2],T:.9*a[3]+.1*a[5]-2});
function ovr(r){const s=Object.values(scores(r.a)).sort((x,y)=>y-x);return Math.round(s[0]*.93+s[1]*.07+.8)}
function typ(r){const s=scores(r.a);return Object.keys(s).reduce((b,k)=>s[k]>s[b]?k:b,"C")}
const surname=n=>{const p=n.split(" ");let i=p.findIndex((w,j)=>j>0&&/^(van|de|del|di|den)$/i.test(w));return i>0?p.slice(i).join(" "):p.length>2&&/^[A-Z]\.$/.test(p[1])?p.slice(2).join(" "):p.length>2&&!/Halland|Koller|Strand|Lund|Harold|Pablo|Felipe|José|Manuel|Juan|Guillermo|Ramiro/.test(n)?p.slice(1).join(" "):p[p.length-1]};
// Riders who share a surname get a first initial, so name tags are never ambiguous.
let dupKey="",dups=new Set();
const last=n=>{const s=surname(n);if(!G||!G.r.length)return s;const k=[G.cid,G.yr,G.r.length,G.nid].join();if(k!==dupKey){dupKey=k;const seen=new Set();dups=new Set();G.r.forEach(r=>{const x=surname(r.n);if(seen.has(x))dups.add(x);seen.add(x)})}return dups.has(s)?n[0]+". "+s:s};
// ---------- career ----------
let G=null;
const setG=g=>{G=g};
function mk(id,name,nat,age,a,tm){return{id,n:name,nat,age,a,pot:0,tm,fat:0,form:gs(1.1),yrs:ri(1,3),plan:{},w:0,pts:0,wins:0,hist:[]}}
// Room to grow by age. Riders improve through 28, hold until 32, then decline. Growth is harder near the top.
const GROW=28,ROOM=[[20,7,14],[22,5,11],[24,3,9],[26,1,6],[28,0,4]];
const potFor=(r,o)=>{const x=ROOM.find(q=>r.age<=q[0]);return x?Math.min(98,Math.max(o,Math.round(o+ri(x[1],x[2])*Math.min(1,Math.max(.2,(101-o)/20))))):o};
const PER=8/RACES.length;const yearly=age=>age<=GROW?.3:0,perRace=age=>(age<=24?.07:age<=GROW?.05:0)*PER,fade=age=>age>=33?(age-32)*.4:0;
const wage=r=>+(.12*Math.exp((ovr(r)-66)*.127)).toFixed(2);
function value(r){const o=ovr(r),up=Math.max(0,r.pot-o);const v=.12*Math.exp((o+up*.55-66)*.127)*2.4*(r.age<24?1.15:r.age<30?1:r.age<33?.7:r.age<36?.4:.18);return Math.max(.05,+v.toFixed(2))}
function fake(tm,age,lo,hi){const nat=pick(Object.keys(JR)),[f,l]=JR[nat].map((s,i)=>i?s.replace(/\bDe /g,"De_").split(" ").map(x=>x.replace("_"," ")):s.split(" "));let nm,k=0;do{nm=pick(f)+" "+pick(l)}while(G.r.some(r=>r.n===nm)&&k++<20);const t=pick("CCPPSKTR"),L=ri(lo,hi),a=ARC[t].map(d=>cl(Math.round(L+d+gs(2)),35,97));return Object.assign(mk(G.nid++,nm,nat,age,a,tm),{neo:1})}
function newCareer(ti,diff=1){
  G={v:1,gv:3,diff,dom:0,nat:"USA",rb:0,cid:Date.now(),yr:1989,ti,gm:"velo89",ev:0,wk:0,nid:1,r:[],cash:0,conf:60,race:null,news:[],offers:[],log:[],pal:[],ac:{lvl:1,j:[]},tp:TEAMS.map(()=>0),over:0,seas:[]};
  const add=(line,tm)=>{const[n,nat,age,x]=line.split(";");let a;if(/^[A-Z]\d\d$/.test(x)){const L=+x.slice(1),h=hash(n);a=ARC[x[0]].map((d,i)=>cl(L+d+(d?((h>>(i*3))%7)-3:0),32,99))}else a=x.split(" ").map(Number);const r=mk(G.nid++,n,nat,+age+1,a,tm);r.pot=potFor(r,ovr(r));r.w=wage(r);G.r.push(r)};
  TEAMS.forEach((t,i)=>{t[4].split("\n").forEach(l=>add(l,i));while(G.r.filter(r=>r.tm===i).length<15){const r=fake(i,ri(20,23),66,73);r.pot=potFor(r,ovr(r));r.w=wage(r);G.r.push(r)}});
  POOL.split("\n").forEach(l=>add(l,-1));
  G.cash=+(4+bill(ti)*.12).toFixed(1);G.inc=+(bill(ti)*1.02+1).toFixed(1);
  for(let i=0;i<5;i++)G.ac.j.push(junior());
  aiPlans();G.r.filter(r=>r.tm===ti).forEach(r=>r.plan={});autoPlan();setGoals();
  note(`Welcome to ${TEAMS[ti][1]}. Set your race plan, then head to Strada Bianca.`);
}
function junior(){const r=fake(-2,ri(17,19),56,66);r.pot=cl(Math.round(76+gs(6.5)),66,97);if(rnd()<.06)r.pot=ri(90,97);r.scout=cl(r.pot+ri(-4,4),60,98);r.train=typ(r);return r}
// The Worlds: riders race for their country, so a rider's side is his nation there and his team everywhere else.
const wcOf=()=>WC[(G?G.yr-1989:0)%WC.length],raceOf=id=>RACES.find(x=>x.id===id),nS=id=>GT[id].split("|").length;
Object.defineProperties(raceOf("wc"),{suit:{get:()=>wcOf().suit},km:{get:()=>wcOf().km},segs:{get:()=>wcOf().segs}});
const NK=Object.keys(NATS);let showNat=false;const setNat=v=>{showNat=v};
const inWC=()=>showNat||!!(G.race&&G.race.id==="wc"),sd=r=>inWC()?100+NK.indexOf(r.nat):r.tm,mySide=()=>inWC()?100+NK.indexOf(myNat()):G.ti,isMe=r=>sd(r)===mySide();
const kit=t=>t>=100?[NK[t-100],...(NATS[NK[t-100]]||["Other","#cfcad8","#8b8498"])]:TEAMS[t];
const natPool=n=>G.r.filter(r=>r.nat===n),coachable=()=>NK.filter(n=>natPool(n).length>=6),myNat=()=>{const n=G.nat||"USA";return natPool(n).length>=6?n:coachable()[0]};
const pool=id=>id==="wc"?natPool(myNat()):mine();
const mine=()=>G.r.filter(r=>r.tm===G.ti),R=id=>G.r.find(r=>r.id===id),bill=t=>+G.r.reduce((s,r)=>s+(r.tm===t?r.w:0),0).toFixed(2);
const note=(t)=>{G.news.unshift({t,y:G.yr,e:G.ev});G.news.length=Math.min(G.news.length,30)};
function suit(r,race){const a=r.a,s=scores(a);if(race.gt)return Math.max(s.C+.5,s.S*.975,s.P*.965,s.K*.92,s.T*.95);return race.suit==="s"?.45*a[1]+.35*a[4]+.2*a[0]:race.suit==="f"?.86*a[2]+.14*a[1]:race.suit==="k"?.68*a[4]+.2*a[1]+.12*a[2]:race.suit==="p"?.8*a[1]+.2*a[0]:race.suit==="c"?.5*a[1]+.5*a[0]:.62*a[1]+.38*a[2]}
function aiPlans(){for(const r of G.r){r.skip={};if(ovr(r)>=80){const x=rnd();r.skip[x<.5?"giro":x<.88?"vuelta":"tour"]=1;if(r.age>32&&rnd()<.5)r.skip.vuelta=1;if(rnd()<.5)r.skip.pn=1;if(rnd()<.35)r.skip.sb=1}}}
function lineup(t,race){return G.r.filter(r=>r.tm===t).map(r=>[r,suit(r,race)-r.fat*.2-(r.skip&&r.skip[race.id]?45:0)]).sort((a,b)=>b[1]-a[1]).slice(0,race.size).map(x=>x[0])}
// planner: plan[raceId] = 1 ride, 2 lead
function autoPlan(only){for(const race of RACES){if(only&&race.id!==only)continue;const m=pool(race.id);const load=r=>race.id==="wc"?r.fat*.12:Object.keys(r.plan).reduce((s,k)=>s+(k===race.id?0:raceOf(k).mini?4:raceOf(k).gt?12:1.5),0);m.forEach(r=>delete r.plan[race.id]);const s=m.map(r=>[r,suit(r,race)-load(r)*.9]).sort((a,b)=>b[1]-a[1]).slice(0,race.size);s.forEach(([r],i)=>r.plan[race.id]=1);const L=s.map(x=>x[0]).sort((a,b)=>(race.gt?scores(b.a).C-scores(a.a).C:suit(b,race)-suit(a,race)))[0];if(L)L.plan[race.id]=2}}
// how tired a rider will be when each planned race starts
function forecast(r){let f=r.fat;const o={};for(let i=G.ev;i<RACES.length;i++){const c=RACES[i];if(i>G.ev)f*=Math.pow(.89,c.wk);o[c.id]=Math.round(f);if(r.plan[c.id]||(i===G.ev&&G.race&&G.race.ent.includes(r.id))){const on=i===G.ev&&G.race,st=on?G.race.st:0;if(c.gt)f*=Math.pow(restKeep(r),RESTS[c.id].filter(x=>x>st).length);f=cl(f+(c.gt?(r.plan[c.id]===2?1.8:2.2)*(on&&saving(r.id)?.42:1)*(nS(c.id)-st):9)*(1.42-r.a[5]/140),0,100)}}return o}
const tired=f=>f<12?"Fresh":f<25?"Good":f<40?"Tired":"Exhausted";
const planned=id=>pool(id).filter(r=>r.plan[id]);
function setGoals(){const rank=TEAMS.map((_,i)=>[i,G.r.filter(r=>r.tm===i).map(ovr).sort((a,b)=>b-a).slice(0,8).reduce((a,b)=>a+b,0)]).sort((a,b)=>b[1]-a[1]).findIndex(x=>x[0]===G.ti)+1;G.rk0=rank;
  const dom=G.dom||0,T=Math.max(0,(rank<=4?2:rank<=13?1:0)+(rank>4&&dom>=1?1:0));
  G.goals=T===2&&dom>=3?[["mon",2,"Win 2 Monuments"],["gcw",1,"Win a Grand Tour"],["rank",1,"Finish 1st in the team ranking"]]:T===2&&dom>=1?[["mon",dom>1?2:1,dom>1?"Win 2 Monuments":"Win a Monument"],["gcw",1,"Win a Grand Tour"],["rank",3,"Finish top 3 in the team ranking"]]:T===2?[["mon",1,"Win a Monument"],["gc3",1,"Put a rider on a Grand Tour podium"],["rank",5,"Finish top 5 in the team ranking"]]:T===1?[["st",2,"Win 2 Grand Tour stages"],["gc10",1,"Top 10 overall in a Grand Tour"],["rank",cl(rank-1-dom,6,12),`Finish top ${cl(rank-1-dom,6,12)} in the team ranking`]]:[["st",1,"Win a Grand Tour stage"],["m10",1,"Top 10 in a Monument"],["rank",Math.min(20,rank),`Finish top ${Math.min(20,rank)} in the team ranking`]];G.gp={gcw:0,mon:0,gc3:0,gc10:0,st:0,m10:0}}
const ranking=()=>G.tp.map((p,i)=>({i,p})).sort((a,b)=>b.p-a.p),myRank=()=>ranking().findIndex(x=>x.i===G.ti)+1;
const goalDone=g=>g[0]==="rank"?myRank()<=g[1]&&G.tp[G.ti]>0:G.gp[g[0]]>=g[1];
// ---------- stages ----------
function gtStages(id){return GT[id].split("|").map((s,i)=>{const m=s.match(/^(.*)>(.*) ([\d.]+) (\w)$/);return{i,from:m[1],to:m[2],km:+m[3],k:m[4],gt:id}})}
const KN={f:"Flat",h:"Hilly",u:"Uphill finish",m:"Mountains",i:"Time trial",t:"Team time trial",x:"Monument"};
const isKey=s=>"muit".includes(s.k);
// What each team does best, from the riders it brought
function styleOf(rs){const m=k=>Math.max(...rs.map(r=>r.a[k])),c=rs.map(r=>r.a[0]).sort((a,b)=>b-a);return{climb:c[0]>=92&&(c[2]||0)>=82,sprint:m(2)>=92,cob:m(4)>=93,raid:!(c[0]>=92)&&m(2)<92}}
// The rivals to watch on a stage, and what to expect from them
function watchList(st){const g=G.race,race=RACES[G.ev],al=g.ent.filter(i=>!g.out.includes(i)).map(R).filter(r=>!isMe(r)),v=r=>{const a=r.a;return(race.gt?(st.k==="f"?a[2]:"it".includes(st.k)?a[3]:st.k==="h"?.5*a[1]+.35*a[2]+.15*a[0]:st.k==="u"?.6*a[1]+.4*a[0]:a[0]):suit(r,race))+r.form*.8-r.fat*.17};
  const S=segsOf(st),cb=S.filter(q=>q.k==="cob"||q.k==="grav").length>3,by={};al.forEach(r=>{(by[sd(r)]=by[sd(r)]||[]).push(r)});const seen={};
  return al.sort((a,b)=>v(b)-v(a)).filter(r=>!seen[sd(r)]&&(seen[sd(r)]=1)).slice(0,3).map(r=>{const y=styleOf(by[sd(r)]),k=st.k;return{id:r.id,why:"it".includes(k)?"One of the fastest against the clock.":cb&&r.a[4]>=93?"Attacks early on the rough roads. Be near the front.":("mu".includes(k)||race.suit==="c")&&y.climb?"His team sets a hard pace on the climbs. Save helpers for the end.":(k==="f"||race.suit==="f")&&y.sprint?"His team chases every break to set up the sprint.":y.raid?"His team likes to send riders up the road.":r.a[2]>=84?"Strong finisher. Don't take him to the line.":r.a[0]>=90?"Can ride away on any climb. Follow him when he goes.":"In the kind of shape to win this."}})}
function segsOf(st){
  if(st.segs)return st.segs.map(s=>({k:s[0],h:s[1],n:s[2]}));
  let q=hash(st.from+st.to);const R0=()=>((q=(q*1103515245+12345)&0x7fffffff)>>8)/8388608;const S=Array.from({length:20},()=>({k:"flat",h:0,n:""}));const put=(i,k,h)=>S[i]={k,h,n:""};
  if(st.k==="f"){put(4+Math.floor(R0()*4),"hill",.3);put(10+Math.floor(R0()*4),"hill",.35)}
  if(st.k==="h"||st.k==="u"){for(const i of[3,6,9,12,14])if(R0()<.8)put(i,"hill",.5+R0()*.4);put(16,"hill",.9+R0()*.3);if(st.k==="h")put(R0()<.5?17:18,"hill",.9+R0()*.35);else{put(18,"climb",1);put(19,"climb",1.1);S[19].n=st.to}}
  if(st.k==="m"){const c=[3,8+Math.floor(R0()*2),12+Math.floor(R0()*2)];c.forEach((i,j)=>{put(i,"climb",.8+R0()*.4);put(i+1,"climb",.9+R0()*.4);put(i+2,"desc",0)});for(const i of[17,18,19]){put(i,"climb",1.25+R0()*.3);S[i].n=st.to}}
  return S}
// Where jersey points are won: one sprint, and the top of every climb, graded by how hard it is.
const SPT=[20,17,15,13,11,10,9,8,7,6,5,4,3,2,1],KPT={HC:[20,15,12,10,8,6,4,2],1:[10,8,6,4,2,1],2:[5,3,2,1],3:[2,1],4:[1]};
function pointsOn(st){const o={};if(!st.gt||"it".includes(st.k))return o;const S=segsOf(st);let sum=0,steep=0;
  S.forEach((q,i)=>{if(!q.h){sum=steep=0;return}sum+=q.h;if(q.k==="climb")steep=1;if(i<19&&S[i+1].h)return;const c=steep?(sum>=3.4?"HC":sum>=2.05?1:2):sum>=1.05?2:sum>=.7?3:4;o[i]={k:"km",c,p:KPT[c]}});
  const free=S.map((q,i)=>i).filter(i=>i>=5&&i<=13&&!S[i].h);if(free.length)o[free[hash(st.to+st.from)%free.length]]={k:"pt",c:"S",p:SPT};return o}
const onOffer=st=>{const v=Object.values(pointsOn(st)),t=k=>v.filter(x=>x.k===k);return{spr:t("pt").length,climbs:t("km").length,kom:t("km").reduce((a,x)=>a+x.p[0],0)}};
const finOf=st=>st.k==="m"?"climb":st.k==="u"?"hill":"flat";
const BASE={flat:a=>.5*a[3]+.3*a[5]+.2*a[4],desc:a=>.5*a[3]+.5*a[5],hill:a=>.76*a[1]+.24*a[0],climb:a=>.92*a[0]+.08*a[5],cob:a=>.8*a[4]+.2*a[3],grav:a=>.4*a[1]+.35*a[4]+.25*a[0]};
const fmt=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=String(s%60).padStart(2,"0");return h?`${h}:${String(m).padStart(2,"0")}:${x}`:`${m}:${x}`};
const START={flat:190,hill:235,climb:330,desc:135,cob:215,grav:225};
// ---------- road race. Yields {seg} for each part and {ask} when the manager has a call to make ----------
function*road(st,entries,o){
  const segs=segsOf(st),N=20,my=o.my,gt=st.gt,lateSel=(()=>{let i=N-1;while(i>0&&!segs[i].h)i--;return i})();
  const rec={road:1,att:[]};const P=entries.map(e=>{const luck=gs(1.5);return{luck,r:e.r,tm:e.tm,adj:e.r.form*.8+luck-e.r.fat*.17+(e.boost||0)+(e.gel||0)+(e.tm===o.my?0:o.edge||0)-(o.rest&&o.rest.includes(e.r.id)?6:0),rest:o.rest&&o.rest.includes(e.r.id)?1:0,t:0,e:100,brk:0,lead:e.lead,gc:e.gc||0,att:0,save:0,work:0,sc:0,kom:0,isp:0}});
  const pw=(x,k)=>BASE[k](x.r.a)+x.adj-(100-x.e)*.12;
  const M=P.filter(x=>x.tm===my),fin=finOf(st);
  const finS=x=>{const a=x.r.a;return(fin==="flat"?a[2]:fin==="hill"?.6*a[1]+.4*a[2]:.85*a[0]+.15*a[1])+x.adj-(100-x.e)*.05};
  const dayS=x=>{const a=x.r.a;if(gt)return st.k==="f"?a[2]:st.k==="h"?.5*a[1]+.35*a[2]+.15*a[0]:st.k==="u"?.6*a[1]+.4*a[0]:a[0];return suit(x.r,o.race)};
  const L=M.find(x=>x.r.id===o.leader)||[...M].sort((a,b)=>dayS(b)-dayS(a))[0];
  const best=[...M].sort((a,b)=>dayS(b)+b.adj*.5-dayS(a)-a.adj*.5)[0];
  const boss=M.find(x=>x.r.id===o.gcLeader),PT=pointsOn(st),hunt=o.hunt||{},hk=M.find(x=>x.r.id===hunt.km&&!x.rest),hs=M.find(x=>x.r.id===hunt.pt&&!x.rest),komAll=onOffer(st).kom,topOf=k=>new Set(Object.entries((o.cls||{})[k]||{}).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,k==="km"?5:8).map(x=>+x[0])),topK=topOf("km"),topS=topOf("pt");rec.hunt=[];let hAsk=0;
  const sty={};P.forEach(x=>{(sty[x.tm]=sty[x.tm]||[]).push(x)});for(const t in sty)sty[t]=styleOf(sty[t].map(x=>x.r));const tn=t=>t>=100?kit(t)[1]:SHORT[TEAMS[t][0]];let ctl=0;
  const chasers=()=>[...new Set(P.filter(x=>x.tm!==my&&!x.brk&&x.r.a[2]>=92).map(x=>x.tm))];
  // points so far in the race plus today
  const tot=(x,k)=>((o.cls||{})[k]||{})[x.r.id]+(k==="km"?x.kom:x.isp)||0,standing=(H,k)=>{const b=P.filter(x=>x!==H).reduce((a,x)=>tot(x,k)>tot(a,k)?x:a,P.find(x=>x!==H)),d=tot(H,k)-tot(b,k);return d>0?`He leads that jersey race by ${d}.`:d===0?"He is level at the top.":`He is ${-d} behind ${nm(b)}.`};
  const give=(i,order)=>{const q=PT[i],k=q.k,lead0=P.reduce((a,x)=>tot(x,k)>tot(a,k)?x:a,P[0]),had=tot(lead0,k)>0;order.slice(0,q.p.length).forEach((x,j)=>{if(k==="km")x.kom+=q.p[j];else x.isp+=q.p[j]});const H=k==="km"?hk:hs,j=H?order.indexOf(H):-1,got=j>=0&&q.p[j]||0,ld=P.reduce((a,x)=>tot(x,k)>tot(a,k)?x:a,P[0]);
    if(H)rec.hunt.push({k,got,max:q.p[0],v:q.v,id:H.r.id});rec.pts={k,c:q.c,top:order.slice(0,3).map((x,n)=>[x.r.id,q.p[n]||0]).filter(x=>x[1]),h:H?H.r.id:0,got,now:H&&ld===H&&(lead0!==H||!had)?1:0};
    say(k==="pt"?`${nm(order[0])} wins the sprint for ${q.p[0]} points.`:`${nm(order[0])} is first over the ${q.c==="HC"?"HC":"category "+q.c} climb.`);if(got&&order[0]!==H)say(`${nm(H)} picks up ${got}.`)};
rec.L=L.r.id;rec.form=L.r.form;rec.luck=L.luck;rec.fat=L.r.fat;rec.exp=[...P].sort((a,b)=>dayS(b)+b.adj-b.luck-dayS(a)-a.adj+a.luck).indexOf(L)+1;const nm=x=>last(x.r.n);let log=[];const say=t=>log.push(t);
  const helpers=(n,g)=>M.filter(x=>x!==L&&x!==best&&x!==boss&&!x.brk&&!x.rest&&(g==null||Math.abs(x.t-g)<8)).sort((a,b)=>b.e-a.e).slice(0,n);
  const few=(n,need,t)=>n>=need?t:n?`Only ${n} helper${n>1?"s":""} free, so it will help less`:"No helpers free, so it won't do much";let resid=st.k==="f"?ri(-130,-10):st.k==="x"?ri(-190,-20):st.k==="h"||st.k==="u"?ri(-150,260):ri(-170,420),maxGap=st.k==="f"?ri(130,230):ri(220,560),pace=0,shield=0,brkOn=0,caught=0,event=rnd()<.45?ri(4,13):-1;
  const goBreak=(xs)=>{const c=P.filter(x=>x.tm!==my&&!x.lead&&(!gt||x.gc>(st.i>4?300:0)||st.i<2)).map(x=>[x,x.r.a[1]*.35+x.r.a[3]*.25+(st.k==="m"?x.r.a[0]*.6:0)+gs(9)-x.r.fat*.35+(topK.has(x.r.id)&&komAll>=10?18:0)+(sty[x.tm].raid?7:0)-(st.k==="f"&&x.r.a[2]>84?30:0)]).sort((a,b)=>b[1]-a[1]);const n=ri(3,st.k==="f"?5:8);const used={};const br=[];for(const[x]of c){if(br.length>=n)break;if((used[x.tm]||0)>0)continue;used[x.tm]=1;br.push(x)}xs.forEach(x=>br.push(x));br.forEach(x=>{x.brk=1;x.t-=20});brkOn=1;if(gt){const g=Math.min(...br.map(x=>x.gc));if(g<240&&st.i>4){resid-=160;maxGap=Math.min(maxGap,130)}}if(st.k==="f"||st.k==="x"){const n=chasers().length;resid+=40-20*Math.min(4,n)}say(`${br.length} riders go clear: ${br.slice(0,3).map(nm).join(", ")}${br.length>3?" and others":""}.`);return br};
  const front=()=>Math.min(...P.map(x=>x.t)),bun=()=>{const m={};P.forEach(x=>{if(!x.brk)m[x.t]=(m[x.t]||0)+1});const ks=Object.keys(m).map(Number).sort((a,b)=>a-b);let b=ks[0];for(const k of ks)if(k<b+240&&m[k]>m[b]*1.6&&!segs.slice(12).some(s=>0))b=k;return b};
  const snap=(i)=>{const f=front(),g={};P.forEach(x=>{const k=Math.round(x.t-f);(g[k]=g[k]||[]).push(x)});const gr=Object.keys(g).map(Number).sort((a,b)=>a-b).map(k=>({gap:k,n:g[k].length,ids:(()=>{const o=[...g[k]].sort((a,b)=>dayS(b)+b.adj-dayS(a)-a.adj),t=o.slice(0,12);if(g[k].includes(L)&&!t.includes(L))t[11]=L;return t.map(x=>x.r.id)})(),mine:g[k].filter(x=>x.tm===my).map(x=>x.r.id),top:[...g[k]].sort((a,b)=>dayS(b)-dayS(a)).slice(0,4).map(nm),brk:g[k].every(x=>x.brk)}));const l=log,atk=rec.atk||[];log=[];rec.atk=[];const pts=rec.pts||null;rec.pts=null;return{atk,pts,i,k:segs[i]?segs[i].k:"flat",name:segs[i]?segs[i].n:"",gr,lead:{id:L.r.id,e:Math.round(L.e),gap:Math.round(L.t-f)},best:{id:best.r.id,e:Math.round(best.e),gap:Math.round(best.t-f)},my:M.map(x=>({id:x.r.id,e:Math.round(x.e),gap:Math.round(x.t-f),brk:x.brk})),log:l}};
  const settle=()=>{const s=[...P].sort((a,b)=>a.t-b.t);let g=s[0].t;for(const x of s){if(x.t-g<=6)x.t=g;else g=x.t}const b=bun();P.forEach(x=>{if(x.brk&&x.t>=b-1){x.brk=0;x.t=Math.max(x.t,b)}});if(brkOn&&!caught&&!P.some(x=>x.brk)){caught=1;rec.caught=rec.now;say("The break is caught.")}};
  const ask=(t,x,opts,def,who)=>({ask:{t,x,opts,def,who:who?who.r.id:0}});
  let asked={};
  for(let i=0;i<N;i++){
    const s=segs[i],p=i/(N-1);rec.now=i;
    // --- calls ---
    if(i===1){const c=M.filter(x=>x!==L&&(x!==best||x===hk)&&x!==boss).sort((a,b)=>(b.r.a[1]*.5+b.r.a[3]*.2+(st.k==="m"?b.r.a[0]*.6:0)+(b===hk&&komAll>=4?300:0)+b.adj-b.rest*60-(ovr(b.r)>=90?15:0))-(a.r.a[1]*.5+a.r.a[3]*.2+(st.k==="m"?a.r.a[0]*.6:0)+(a===hk&&komAll>=4?300:0)+a.adj-a.rest*60-(ovr(a.r)>=90?15:0))).slice(0,2);
      const v=yield ask("The break is going",`A move is forming at the front. Do you want someone in it?`,[[`Send ${nm(c[0])}`,c[0]===hk&&komAll>=4?`First shot at up to ${komAll} mountain points`:"A shot at the win, and rivals have to chase"],[`Send ${nm(c[0])} and ${nm(c[1])}`,"More firepower, less help for your leader"],["Let them go","Everyone stays fresh around your leader"]],st.k==="f"&&!(c[0]===hk&&komAll>=4)?2:0);const sent=v===0?[c[0]]:v===1?c:[];rec.sent=sent.map(x=>x.r.id);goBreak(sent)}
    const f0=front(),b0=bun(),gap=b0-f0,brk=P.filter(x=>x.brk),myB=brk.filter(x=>x.tm===my);
    if(i===event){const sel=rnd();
      if(sel<.4&&s.k==="flat"&&!L.brk){const h=helpers(3,L.t);const v=yield ask("Crosswinds","The road turns into an open plain and the wind is up. The bunch could split.",[["Go to the front and push",few(h.length,3,"Costs three helpers a lot, could drop rivals")],[`Shelter ${nm(L)} near the front`,few(h.length,1,"Costs one helper, mostly safe")],["Stay where you are","Free, but risky"]],1);const push=v===0;if(push)h.forEach(x=>x.e-=14);if(v===1&&h[0])h[0].e-=8;const ch=push?.4+.4*h.length/3:.4;if(rnd()<ch){let n=0;P.forEach(x=>{if(x.brk||Math.abs(x.t-L.t)>8&&x.tm===my)return;const safe=x.tm===my?(push?.55+.4*h.length/3:x===L?(v===1&&h[0]?.9:.55):.55):x.lead?.68:.42;if(rnd()>safe){x.t+=ri(22,45);n++}});rec.ev={k:"wind",v,split:n,ok:L.t<=b0+8};say(`Echelons! ${n} riders are caught behind.`)}else{rec.ev={k:"wind",v,split:0,ok:1};say("The wind drops. No splits.")}}
      else if(!L.brk){const h=helpers(3,L.t),v=yield ask(`${nm(L)} has a puncture`,"The team car is there, but the bunch is not waiting.",[["Three helpers drop back",few(h.length,3,"Fast return, tired helpers")],["One helper waits",few(h.length,1,"A slower chase back on")],[`${nm(L)} chases alone`,"Helpers stay fresh, your leader pays"]],0);if(v===0){h.forEach(x=>x.e-=9);L.e-=2;L.t+=rnd()<.4+.15*h.length?0:20}else if(v===1){if(h[0])h[0].e-=12;L.e-=6;L.t+=rnd()<(h[0]?.6:.4)?0:25}else{L.e-=12;L.t+=rnd()<.4?0:40}rec.ev={k:"flat",v,ok:L.t<=b0+5,by:Math.round(L.t-b0)};say(L.t>b0+5?`${nm(L)} is still ${Math.round(L.t-b0)} seconds behind the bunch.`:`${nm(L)} is back in the bunch.`)}}
    if(i===9&&brk.length&&!asked.mid){asked.mid=1;
      if(myB.length){const x=myB[0];const v=yield ask(`${nm(x)} is in the break`,`${brk.length} riders are up the road, as much as ${fmt(gap)} ahead. How hard should he work?`,[["Drive the break","Best chance of staying away, burns energy"],["Share the work","Balanced"],["Sit on","Saves legs, but the gap will suffer"]],1,x);rec.work=v;if(v===0){resid+=45;x.e-=9}if(v===2){resid-=30;x.e+=7}}
      else{const nh=helpers(4,L.t).length,v=yield ask("Do we chase?",`${brk.length} riders are up the road, as much as ${fmt(gap)} ahead. None of them are yours.${chasers().length&&(st.k==="f"||st.k==="x")?` ${chasers().slice(0,2).map(tn).join(" and ")} ${chasers().length>1?"are":"is"} already chasing.`:""}`,[["Put two on the front",few(nh,2,"Brings the break back, tires two helpers")],["Let other teams work","Free, but no guarantee"],["Ride hard with four",few(nh,4,"Almost certain catch, nobody left for the finish")]],st.k==="f"||st.k==="x"?0:1);rec.chase=v;rec.chGap=gap;if(v===0){resid-=30*Math.min(2,nh);helpers(2,L.t).forEach(x=>x.e-=15)}if(v===2){resid-=35*nh;helpers(4,L.t).forEach(x=>x.e-=22)}}}
    if(!asked.pos&&i>=13&&s.h>=.7&&!L.brk&&L.t<b0+20){asked.pos=1;const h=helpers(3,L.t),where=s.n||(s.k==="cob"?"the cobbles":s.k==="grav"?"the gravel":"the climb");
      const v=yield ask(`${where.replace(/^the/,"The")} is coming`,`${nm(L)} has ${Math.round(L.e)}% energy. ${h.length||"No"} helper${h.length===1?" is":"s are"} with him.`,[["Set a hard pace",few(h.length,3,"Thins the group, helpers are finished after")],[`Lead ${nm(L)} in at the front`,few(h.length,1,"Saves his energy for later")],["Stay hidden","Let others do the damage"]],1);rec.pos=v;if(v===0){pace=h.length&&h.length+1;h.forEach(x=>x.e-=26)}if(v===1){shield=h.length?4:0;h.slice(0,2).forEach(x=>x.e-=14)}}
    const lateSelective=s.h>=.7&&i>=lateSel-2&&i<=lateSel;
    let myAtt=0,follow=0;
    if(lateSelective&&!asked["l"+i]&&(i===lateSel||i===lateSel-2||!segs[lateSel-2].h)){asked["l"+i]=1;const A1=myB.length&&gap>25?myB[0]:(L.t<=b0+25?L:null);
      if(A1){const g=P.filter(x=>Math.abs(x.t-A1.t)<7),riv=g.filter(x=>x!==A1&&x.tm!==my).sort((a,b)=>pw(b,s.k)-pw(a,s.k)),better=riv.filter(x=>pw(x,s.k)>pw(A1,s.k)).length,look=better===0?"looks like the strongest here":better<3?`looks strong, only ${riv.slice(0,better).map(nm).join(" and ")} seem${better>1?"":"s"} better`:better<9?"is hanging in there":"is suffering";
        const v=yield ask(i===lateSel?"Last chance to split it":"The race is on",`${nm(A1)} ${look}. ${Math.round(A1.e)}% energy, ${g.length} in the group.`,[["Attack now","Big gap if he has the legs, trouble if not"],[`Follow ${riv[0]?nm(riv[0]):"the wheels"}`,"Goes with the best rival move"],["Ride his own pace","Steady effort, avoids blowing up"]],better<3?0:better<8?1:2,A1);rec.att.push({i,v,id:A1.r.id,x:A1,g:g.filter(x=>x!==A1),n:g.length});if(v===0)myAtt=A1;if(v===1)follow=A1;if(v===2)A1.save=1}
      else if(!asked.drop){asked.drop=1;const h=helpers(3,L.t),v=yield ask(`${nm(L)} is dropped`,`He is ${fmt(L.t-f0)} behind the front with ${Math.round(L.e)}% energy.`,[["Everyone waits for him",few(h.length,3,"Limits the damage")],["Leave him to ride tempo","He saves something for another day"]],gt?0:1);rec.drop={v,by:Math.round(L.t-f0),i};if(v===0){L.t-=cl((L.t-b0)*.35,0,40)*h.length/3;h.forEach(x=>x.e-=12)}}}
    // jersey points at the end of this part of the course
    if(PT[i]&&i<N-1){const q=PT[i],H=q.k==="km"?hk:hs;q.v=null;if(H){const ahead=P.filter(x=>x.t<H.t-3).length,bestP=q.p[ahead]||0;if(bestP>=(q.k==="km"?4:3)&&H.e>12&&hAsk<4){hAsk++;const h=helpers(1,H.t).filter(x=>x!==H),kom=q.k==="km";
      q.v=yield ask(kom?`${q.c==="HC"?"HC":"Category "+q.c} climb ahead`:"Intermediate sprint ahead",`${nm(H)} can take up to ${bestP} ${kom?"mountain":"sprint"} points. ${standing(H,q.k)} ${Math.round(H.e)}% energy.`,[[kom?"Attack for the points":"Sprint for it","Costs him about 8% energy"],[kom?"Pace him to the top":"Lead him out",few(h.length,1,"Best chance, and a helper does most of the work")],["Let them go","Saves his legs for later"]],h.length?1:0,H);
      if(q.v===0){H.e-=8;H.hb=6}else if(q.v===1){H.e-=h.length?4:6;H.hb=h.length?9:4;h.forEach(x=>x.e-=12)}else H.hb=-25}}}
    // --- racing ---
    const groups={};P.forEach(x=>{(groups[x.t]=groups[x.t]||[]).push(x)});const keys=Object.keys(groups).map(Number).sort((a,b)=>a-b);let bunchD=0,brkD=null;const upd=[];
    for(const k of keys){const g=groups[k];
      if(s.h){const ps=g.map(x=>pw(x,s.k)).sort((a,b)=>b-a);const isB=g.every(x=>x.brk);const slack=isB?6:(1-p)**1.15*30+(i>=lateSel-2?2.2:5)-(g.some(x=>x===L)?pace:0);let push=0;if(!isB&&s.k==="climb"&&p>.55&&k-f0<90&&g.length>12){const T=Object.keys(sty).filter(t=>+t!==my&&sty[t].climb).map(t=>[t,g.filter(x=>x.tm==t)]).filter(x=>x[1].length>=3).sort((a,b)=>b[1].length-a[1].length)[0];if(T){push=2.6;[...T[1]].sort((a,b)=>pw(a,"climb")-pw(b,"climb")).slice(0,2).forEach(x=>x.e-=5);if(!ctl++)say(`${tn(+T[0])} ${+T[0]>=100?"takes":"take"} over and lift the pace.`.replace("takes over and lift","takes over and lifts"))}}
        const top=ps[Math.min(ps.length-1,ps.length>8?3:ps.length>3?1:0)];const Lg=Math.min(top,96)-Math.max(0,slack-push);const c=s.h*1.55;
        // attacks
        const at=[];if(i>=lateSel-2&&p>.65&&g.length>1){g.forEach(x=>{if(x.tm!==my&&pw(x,s.k)>=ps[Math.min(4,ps.length-1)]&&x.e>30&&rnd()<(i===lateSel?.42:.24))at.push(x)})}if((s.k==="cob"||s.k==="grav")&&i>=lateSel-7&&i<lateSel-2&&g.length>4&&k-f0<60)g.forEach(x=>{if(x.tm!==my&&x.lead&&x.r.a[4]>=93&&pw(x,s.k)>=ps[Math.min(5,ps.length-1)]&&rnd()<.16)at.push(x)});if(myAtt&&myAtt.t===k)at.push(myAtt);
        let mv=null;if(at.length){at.sort((a,b)=>pw(b,s.k)-pw(a,s.k));mv=at.find(x=>x===myAtt)||at[0];at.length=Math.min(at.length,3);if(!at.includes(mv))at.push(mv);at.forEach(x=>{x.att=4.5;x.e-=5});if(k-f0<120)rec.atk=[...(rec.atk||[]),mv.r.id];if(k-f0<120)say(`${nm(mv)} attacks${s.n?" on "+s.n:""}!`)}
        const amax=at.length?Math.max(...at.map(x=>pw(x,s.k)+4.5)):0;
        g.forEach(x=>{let q=pw(x,s.k)+(x.save?1.2:0)+(shield&&x===L?1.2:0),v;if(x.att){v=Math.max(Math.min(q+x.att,99),Math.min(q,Lg));if(q+x.att<Lg)x.e-=7;x.att=0}else if(at.length&&(x===follow||x.tm!==my&&x.lead&&rnd()<.45)&&q>=amax-(x===follow?6.5:5)){v=Math.max(Lg,Math.min(amax-.3,q+4));x.e-=4}else v=Math.min(q,Lg);x.save=0;
          x.d=START[s.k]+cl((88-v)*c,-30,80);x.e-=s.h*2.3*(1.35-x.r.a[5]/200)*(shield&&x===L?.6:1)*(x.brk?1.25:1)*(x.lead?.9:1)});
      }else{const n=g.length,iB=g.some(x=>x.brk),tt=g.map(x=>pw(x,"flat")).sort((a,b)=>b-a).slice(0,4).reduce((a,b,_,z)=>a+b/z.length,0),v=70+Math.min(12,3.2*Math.log(n))+(tt-78)*.3+(iB?4:0);g.forEach(x=>{x.d=START[s.k]+(84-v)*(s.k==="desc"?.55:1.15);x.e-=(n<12?1.7:.75)*(x.brk?1.3:1)*(1.35-x.r.a[5]/200)})}
    }
    // bunch controls the break on easier roads
    if(brkOn&&!caught&&brk.length&&!s.h&&i>1){const bt=Math.min(...brk.map(x=>x.t+x.d)),q=(i+1)/N,des=q<.35?maxGap*q/.35:maxGap*(1-(q-.35)/.65)+resid*(q-.35)/.65,want=cl(des,-20,600),now=b0+(P.find(x=>!x.brk&&x.t===b0)||P[0]).d-bt,ch=cl((want-now)*.7,-75,75);P.forEach(x=>{if(!x.brk&&x.t<=b0+1)x.d+=ch})}
    P.forEach(x=>x.t+=x.d);
    if(!s.h&&p<.8){const b=bun();P.forEach(x=>{if(!x.brk&&x.t>b&&x.t-b<150)x.t=b+(x.t-b)*.55})}
    else if(!s.h){const b=bun();P.forEach(x=>{if(x.t>b&&x.t-b<14)x.t=b})}
    P.forEach(x=>{x.t=Math.round(x.t);x.e=cl(x.e,3,100)});
    if(pace)pace--;if(shield)shield--;settle();
    if(PT[i]&&i<N-1){const k=PT[i].k,w=x=>k==="km"?pw(x,"climb")*.6+(x.brk||topK.has(x.r.id)?7:-4):x.r.a[2]*.7+x.adj+(x.brk?3:x.lead||topS.has(x.r.id)?6:-9);P.forEach(x=>x.ps=w(x)+(x.hb||0)+gs(3.2));give(i,[...P].sort((a,b)=>a.t-b.t||b.ps-a.ps))}P.forEach(x=>x.hb=0);
    if(!gt&&rnd()<.05||gt&&rnd()<.03){const x=pick(P);if(x.t<=bun()+20){x.t+=ri(20,90);x.e-=8;say(`${nm(x)} crashes, but gets back up.`)}}
    for(const a of rec.att)if(a.x){const q=a.g.map(x=>x.t-a.x.t).sort((x,y)=>x-y);a.left=q.filter(d=>d>5).length;a.lost=q.filter(d=>d<-5).length;a.gap=q.length?Math.round(q[Math.floor(q.length/2)]):0;a.worst=q.length?Math.round(-q[0]):0;delete a.x;delete a.g}
    yield{seg:snap(i)};
  }
  // --- finish ---
  const f=front(),fg=P.filter(x=>x.t===f),me=fg.filter(x=>x.tm===my).sort((a,b)=>finS(b)-finS(a))[0];let bonus={},sure={};
  if(me&&fg.length>1){const h=M.filter(x=>x!==me&&x.t===f&&x.e>12).sort((a,b)=>b.r.a[2]-a.r.a[2]),top=fg.filter(x=>x!==me).sort((a,b)=>finS(b)-finS(a));
    const v=yield ask("Final kilometer",`${nm(me)} is in a group of ${fg.length} with ${top.slice(0,2).map(nm).join(" and ")}.`,[[h.length>1&&fin==="flat"?`Full lead-out, ${h.length} helpers`:"Sit on the best wheel","The reliable choice"],["Launch early","Surprise them, or get swallowed"],["Wait until the last moment","Wins big or gets boxed in"]],0,me);
    rec.fin={v,id:me.r.id,n:fg.length,h:h.length};if(v===0)bonus[me.r.id]=Math.min(4,h.length)*(fin==="flat"?.65:.25)+.3;if(v===1)bonus[me.r.id]=rnd()<.4?6:-6;if(v===2)bonus[me.r.id]=rnd()<.52?4.5:-4.5}
  P.forEach(x=>{const own=P.filter(y=>y.tm===x.tm&&y!==x&&y.t===x.t).length;x.sc=finS(x)+gs(fin==="climb"?2:2.9)+(x.tm===my?bonus[x.r.id]||0:x.lead||x.r.a[2]>85?Math.min(3,own)*.8:0)-(x!==best&&x!==L&&x!==me&&x.tm===my||0?2:0)});
  const ord=[...P].sort((a,b)=>a.t-b.t||b.sc-a.sc);let g0=-1,j=0;const base=ord[0].t;ord.forEach(x=>{if(x.t!==g0){g0=x.t;j=0}x.ft=x.t+(fin==="climb"?Math.min(24,Math.round(j*1.3)):fin==="hill"?Math.min(8,Math.round(j*.4)):0);j++});
  if(PT[N-1])give(N-1,ord);let mx=0;ord.forEach(x=>{mx=x.ft=Math.max(mx,x.ft)});
  const real=st.km*(st.k==="m"?97:st.k==="f"?80:87);
  const out=ord.map((x,i)=>({id:x.r.id,tm:x.tm,gap:x.ft-base,time:real+x.ft-base,e:x.e,kom:x.kom,isp:x.isp}));out.rec=rec;return out;
}
// ---------- time trials ----------
function*tt(st,entries,o){
  const my=o.my,team=st.k==="t",M=entries.filter(e=>e.r.tm===my),pwt=e=>.88*e.r.a[3]+.06*e.r.a[5]+.06*e.r.a[0]+e.r.form*.7-e.r.fat*.13+(e.gel||0)+(e.r.tm===o.my?0:o.edge||0)-(o.rest.includes(e.r.id)?8:0);
  const E=entries.map(e=>({e,p:pwt(e)+gs(1.6)})),me=M.find(e=>e.r.id===o.leader)||[...M].sort((a,b)=>pwt(b)-pwt(a))[0],star=[...M].sort((a,b)=>pwt(b)-pwt(a))[0],A1=team?me:(o.gcLeader&&!o.rest.includes(o.gcLeader)&&M.find(e=>e.r.id===o.gcLeader))||(o.rest.length?me:star);
  let adj=0,en=100,crack=0;const calls=[];const pace=p=>st.km*(66+(99-p)*(team?.3:.36)),nm=e=>last(e.r.n);
  const val=()=>team?null:E.find(x=>x.e===A1).p;
  const teamP=t=>E.filter(x=>x.e.r.tm===t).map(x=>x.p).sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b/5,0);
  const bestP=team?Math.max(...TEAMS.map((_,t)=>t===my?0:teamP(t))):Math.max(...E.filter(x=>x.e!==A1).map(x=>x.p));
  for(let c=0;c<3;c++){
    const cur=(team?teamP(my):val())+adj,diff=(pace(cur)-pace(bestP))*c/3;
    const v=yield{ask:{t:c===0?(team?"Team time trial":`${nm(A1)} rolls down the ramp`):c===1?"First time check":"Second time check",x:(c?`${diff<0?`Fastest so far by ${Math.abs(diff).toFixed(0)} seconds`:`${diff.toFixed(0)} seconds down on the best time`}. `:"")+`${en}% energy left.`,opts:[["Go hard",c===2?"Empty the tank":"Gains time now, may crack later"],["Steady effort","Even pacing"],["Hold back",c===2?"Safe finish":"Saves energy for the end"]],def:c===2?0:1}};
    calls.push(v);if(v===0){en-=c===2?34:42;adj+=1.1}else if(v===1)en-=31;else{en-=20;adj-=.8}
    if(en<0){adj-=2.6;en=0;crack=1}
    for(let q=0;q<4;q++)yield{seg:{i:c*4+q,k:"flat",tt:1,name:"",gr:[{gap:0,n:team?8:1,ids:team?M.map(e=>e.r.id):[A1.r.id],mine:[A1.r.id],top:[nm(A1)]}],lead:{id:A1.r.id,e:cl(en,3,100),gap:0},best:{id:A1.r.id,e:en,gap:0},my:[{id:A1.r.id,e:cl(en,3,100),gap:0}],diff:(pace((team?teamP(my):val())+adj)-pace(bestP))*(c*4+q+1)/12,log:[]}};
  }
  if(en>25)adj-=.5;
  const out=E.map(x=>{const p=team?teamP(x.e.r.tm)+(x.e.r.tm===my?adj:0):x.p+(x.e===A1?adj:0);return{id:x.e.r.id,tm:x.e.r.tm,time:Math.round(pace(p)+(team&&x.p<p-9?25:0)),e:55,kom:0,s:p+x.p/100}}).sort((a,b)=>a.time-b.time||b.s-a.s);
  const b=out[0].time;out.forEach(x=>x.gap=x.time-b);out.rec={tt:1,team,L:A1.r.id,fat:A1.r.fat,crack,left:en,calls};return out;
}
// ---------- running a race inside the career ----------
function startRace(){
  const race=RACES[G.ev],ent=[];
  if(race.id==="wc"){const me=myNat();coachable().filter(n=>n!==me).map(n=>natPool(n).map(r=>[r,suit(r,race)-r.fat*.2]).sort((a,b)=>b[1]-a[1]).slice(0,race.size)).sort((a,b)=>b[0][1]-a[0][1]).slice(0,19).forEach(l=>l.forEach(x=>ent.push(x[0].id)))}
  else TEAMS.forEach((_,t)=>{if(t!==G.ti)lineup(t,race).forEach(r=>ent.push(r.id))});
  let m=planned(race.id);if(m.length<race.size){const more=pool(race.id).filter(r=>!m.includes(r)).sort((a,b)=>suit(b,race)-b.fat*.2-suit(a,race)+a.fat*.2).slice(0,race.size-m.length);more.forEach(r=>r.plan[race.id]=1);m=m.concat(more)}m=m.slice(0,race.size);
  if(!m.some(r=>r.plan[race.id]===2)){const b=[...m].sort((a,b)=>race.gt?scores(b.a).C-scores(a.a).C:suit(b,race)-suit(a,race))[0];if(b)b.plan[race.id]=2}
  m.forEach(r=>ent.push(r.id));
  G.race={id:race.id,ent,st:0,gc:{},pt:{},km:{},out:[],last:null,res:[],team0:race.id==="wc"?{}:TEAMS.map((_,t)=>{const l=ent.map(R).filter(r=>r.tm===t);return race.gt?l.sort((a,b)=>scores(b.a).C-scores(a.a).C)[0].id:l.sort((a,b)=>suit(b,race)-suit(a,race))[0].id})};
  if(race.id==="wc"){G.race.team0={};ent.map(R).sort((a,b)=>suit(b,race)-b.fat*.17-suit(a,race)+a.fat*.17).forEach(r=>{if(G.race.team0[sd(r)]==null)G.race.team0[sd(r)]=r.id})}
  const L=m.find(r=>r.plan[race.id]===2);G.race.team0[mySide()]=L.id;G.race.f0=L.fat;ent.forEach(i=>{G.race.gc[i]=0;G.race.pt[i]=0;G.race.km[i]=0});
}
// Rest days, by the number of stages already ridden. Saved riders stay on Save until changed.
const RESTS={pn:[],giro:[3,9,15],tour:[9,15],vuelta:[9,15]},restKeep=r=>.92-.1*r.a[5]/100;
// who chases each jersey: 0 means nobody
function hunters(){const g=G.race,a=g.ent.filter(i=>!g.out.includes(i)).map(R).filter(r=>r.tm===G.ti),t0=g.team0[G.ti];g.hunt=g.hunt||{};
  if(g.hunt.pt==null){const b=[...a].sort((x,y)=>y.a[2]+y.a[1]*.2-x.a[2]-x.a[1]*.2)[0];g.hunt.pt=b&&b.a[2]>=78&&b.id!==t0?b.id:0}
  if(g.hunt.km==null){const v=r=>.5*r.a[0]+.4*r.a[1]+.1*r.a[5],b=a.filter(r=>r.id!==t0&&r.id!==g.hunt.pt).sort((x,y)=>v(y)-v(x))[0];g.hunt.km=b?b.id:0}
  const ok=i=>a.some(r=>r.id===i)?i:0;return{pt:ok(g.hunt.pt),km:ok(g.hunt.km)}}
const finPts=(st,i)=>st.k==="t"?0:(PJ[i]||0)*(st.k==="f"?2:st.k==="h"?1.5:1);
const table=k=>{const g=G.race;return g.ent.filter(i=>!g.out.includes(i)&&g[k][i]>0).sort((a,b)=>g[k][b]-g[k][a]).map(i=>[i,Math.round(g[k][i])])};
const saving=id=>(G.race.sv||[]).includes(id);
const curStage=()=>{const race=RACES[G.ev];return race.gt?gtStages(race.id)[G.race.st]:{i:0,from:race.n,to:"",km:race.km,k:"x",segs:race.segs}};
function entries(st){const g=G.race,race=RACES[G.ev],alive=g.ent.filter(i=>!g.out.includes(i)),mn=Math.min(...alive.map(i=>g.gc[i]));
  const nl=mine().filter(r=>Object.values(r.plan).includes(2)).length;
  return alive.map(id=>{const r=R(id),ld=g.team0[sd(r)]===id;let stageLead=ld;if(race.gt&&!ld){const best=alive.map(R).filter(x=>x.tm===r.tm);const sc=x=>st.k==="f"?x.a[2]:st.k==="h"?.5*x.a[1]+.35*x.a[2]+.15*x.a[0]:0;if((st.k==="f"||st.k==="h")&&best.every(x=>sc(x)<=sc(r)))stageLead=true}
    const lc=isMe(r)?Object.values(r.plan).filter(x=>x===2).length:2;return{r,tm:sd(r),lead:stageLead,gc:g.gc[id]-mn,boost:ld?(isMe(r)?2.4/Math.sqrt(Math.max(1,lc)):1.7):0}})}
function dayPick(st){const g=G.race,race=RACES[G.ev],t0=g.team0[mySide()];if(!race.gt||!"fh".includes(st.k)&&!g.out.includes(t0)&&!saving(t0))return t0;const sc=r=>(st.k==="f"?r.a[2]:st.k==="h"?.5*r.a[1]+.35*r.a[2]+.15*r.a[0]:st.k==="i"?r.a[3]:r.a[0])-r.fat*.17;return g.ent.filter(i=>!g.out.includes(i)).map(R).filter(r=>r.tm===G.ti).sort((a,b)=>saving(a.id)-saving(b.id)||sc(b)-sc(a))[0].id}
function stageGen(st,leader){leader=leader||dayPick(st);G.race.rest=(G.race.sv||[]).filter(i=>i!==leader);const race=RACES[G.ev],o={my:mySide(),edge:EDGE(),leader,race,gcLeader:G.race.team0[mySide()],hunt:race.gt?hunters():null,cls:{pt:G.race.pt,km:G.race.km},rest:G.race.rest||[]},ents=entries(st);if(G.race.gel){const x=ents.find(q=>q.r.id===leader);if(x)x.gel=ITEMS.gel.boost}return("it".includes(st.k)?tt:road)(st,ents,o)}
// Rivals get stronger on Hard, and a little stronger each time you dominate a season
const EDGE=()=>[-1,1,4][G.diff??1]+Math.min(4,G.dom||0)*[.15,.6,.7][G.diff??1];
function quick(gen){let r=gen.next();while(!r.done)r=gen.next(r.value.ask?r.value.ask.def:undefined);return r.value}
const PM=[800,640,520,440,360,280,240,200,160,135],PG=[1300,1040,880,720,580,460,380,340,300,260],PS=[210,150,110,90,70],PJ=[25,20,16,13,11,9,7,5,3,1];
const effort=e=>cl(1.9-e/65,.5,1.75);
const award=(id,p)=>{const r=R(id);r.pts+=p;G.tp[r.tm]+=p};
// ---------- recap: built from what happened, never guessed ----------
const KMS=(st,i)=>Math.max(1,Math.round(st.km*(1-(i+1)/20)));
function recapStage(st,res){
  const g=G.race,race=RACES[G.ev],my=mySide(),c=res.rec;if(!c)return null;
  const good=[],bad=[],ok=(w,t)=>good.push([w,t]),no=(w,t)=>bad.push([w,t]),nm=id=>last(R(id).n),pos=id=>res.findIndex(x=>x.id===id)+1,at=id=>res[pos(id)-1],L=c.L,lp=pos(L),lr=at(L);
  const mb=res.findIndex(x=>x.tm===my)+1,mid=res[mb-1].id,won=res[0].tm===my,cost=c.fat*.17;
  if(c.tt){const rk=c.team?[...new Set(res.map(x=>x.tm))].indexOf(my)+1:lp,who=c.team?"The team":nm(L),of=c.team?"teams":"riders";
    if(rk===1)ok(9,`${who} set the fastest time of the day.`);else if(rk<=(c.team?6:15))ok(6,`${who} finished ${P0(rk)} of ${c.team?23:res.length} ${of}, ${fmt(lr.gap)} off the best time.`);else no(6,`${who} gave up ${fmt(lr.gap)} and finished ${P0(rk)}.`);
    if(c.crack)no(8,`The pacing was too hot. ${who} ran out of energy before the line and slowed down.`);else if(c.left>25)no(7,`${who} crossed the line with ${Math.round(c.left)}% energy left. There was room to push harder.`);else ok(4,`The pacing was right. ${who} used nearly everything without cracking.`);
    if(!c.team&&cost>=3)no(5,`${nm(L)} started with ${Math.round(c.fat)} fatigue, which slowed him down.`);
    return fin(good,bad,won)}
  // result against expectation
  if(won)ok(10,`${nm(res[0].id)} won it.`);else if(mb<=3)ok(8,`${nm(mid)} finished on the podium in ${P0(mb)}.`);else if(mb<=10)ok(5,`${nm(mid)} came home ${P0(mb)}.`);
  if(!won){if(lp<=c.exp-4&&lp<=40)ok(6,`${nm(L)} beat expectations: ${P0(lp)}, when his ratings and legs suggested about ${P0(c.exp)}.`);else if(lp>=c.exp+8&&!(st.gt&&st.k==="f"&&lr.gap===0))no(6,`${nm(L)} finished ${P0(lp)}. His ratings and legs suggested about ${P0(c.exp)}.`)}
  if(mid!==L&&!(c.sent||[]).includes(mid)&&lp-mb>=5&&mb<=20)no(5,`${nm(mid)} finished ${lp-mb} places ahead of ${nm(L)}. He may have been the better leader today.`);
  // break
  if(c.sent&&c.sent.length){const b=c.sent.reduce((x,y)=>pos(y)<pos(x)?y:x);if(c.caught==null&&pos(b)<=10)ok(8,`Sending ${nm(b)} up the road paid off. The break stayed clear and he took ${P0(pos(b))}.`);else if(c.caught!=null&&c.work!==0)no(3,`${c.sent.map(nm).join(" and ")} spent energy in a break that was caught with about ${KMS(st,c.caught)} km left.`);
    if(c.work===0&&c.caught!=null)no(4,`Driving the break burned ${nm(c.sent[0])}'s legs, and it was still caught with about ${KMS(st,c.caught)} km left.`)}
  else if(c.chase!=null){if(c.caught!=null)c.chase===1?ok(5,`Leaving the chase to other teams worked. The break came back and your helpers saved energy.`):ok(5,`Your chase worked. A ${fmt(c.chGap)} gap was closed with about ${KMS(st,c.caught)} km left.`);else if(!won)c.chase===1?no(7,`Nobody else closed the gap to the break. Putting two riders on the front might have changed that.`):no(5,`The team chased, but the break still wasn't caught. Those helpers paid for nothing.`)}
  // jersey points
  if(race.gt){for(const k of["pt","km"]){const w=k==="pt"?"sprint":"mountain",h=(c.hunt||[]).filter(x=>x.k===k),got=h.reduce((a,x)=>a+x.got,0),id=h[0]&&h[0].id,of=h.reduce((a,x)=>a+x.max,0);
    const hold=f=>{const a=g.ent.filter(i=>!g.out.includes(i)).reduce((b,i)=>f(i)>f(b)?i:b,g.ent[0]);return f(a)>0?a:0},add={};res.forEach((x,i)=>add[x.id]=k==="km"?x.kom:Math.round(finPts(st,i))+(x.isp||0));const h0=hold(i=>g[k][i]),h1=hold(i=>g[k][i]+(add[i]||0)),J=k==="pt"?"points":"mountains",me=i=>i&&R(i).tm===my;
    if(me(h1)&&h1!==h0)ok(9,`${nm(h1)} takes over the ${J} jersey.`);else if(me(h0)&&!me(h1))no(8,`${nm(h0)} lost the ${J} jersey to ${nm(h1)}.`);
    if(got>=(k==="km"?5:8))ok(5,`${nm(id)} collected ${got} of the ${of} ${w} points out on the course.`);else if(h.some(x=>x.v===0||x.v===1)&&!got)no(4,`${nm(id)} went for the ${w} points and came away with nothing.`)}}
  // incidents
  if(c.ev){const e=c.ev;if(e.k==="wind"){if(e.split)e.ok?ok(6,`${nm(L)} was on the right side when the crosswinds split the bunch and caught ${e.split} riders out.`):no(8,`${nm(L)} was caught behind in the crosswinds.${e.v===2?" Sheltering him near the front would have made that less likely.":""}`);else if(e.v===0)no(3,"Three helpers pushed hard in the crosswinds, but the bunch never split.")}
    else e.ok?ok(4,`${nm(L)} got back to the bunch after his puncture.`):no(7,`The puncture left ${nm(L)} ${e.by} seconds behind the bunch.${e.v>0?" Sending three helpers back is the surest way to return.":""}`)}
  // late moves
  for(const a of c.att){const w=st.k==="m"||st.k==="u"?"climb":"section";if(a.v===0){if(a.left>=Math.max(1,(a.n-1)*.5))ok(8,`${nm(a.id)}'s attack ${KMS(st,a.i-1)} km out worked. It dropped ${a.left<a.n-1?`${a.left} of the ${a.n-1} riders with him`:a.n===2?"the only rider with him":a.n===3?"both riders with him":`all ${a.n-1} riders with him`}.`);else if(a.lost>0)no(8,`${nm(a.id)}'s attack ${KMS(st,a.i-1)} km out backfired. ${a.lost} rider${a.lost>1?"s":""} got away from him on that ${w}.`);else no(4,`${nm(a.id)}'s attack ${KMS(st,a.i-1)} km out didn't shake off enough of the group.`)}
    else if(a.v===1){if(a.lost===0&&a.left>0)ok(5,`${nm(a.id)} followed the right wheel and stayed with the best on that ${w}.`);else if(a.lost>0)no(5,`${nm(a.id)} couldn't hold the wheels ${KMS(st,a.i-1)} km out and lost ${a.worst} seconds.`)}
    else if(a.lost>0&&a.worst>5)no(5,`${nm(a.id)} rode his own pace ${KMS(st,a.i-1)} km out while ${a.lost} rider${a.lost>1?"s":""} went up the road.`)}
  if(c.drop)no(7,`${nm(L)} was dropped with about ${KMS(st,c.drop.i-1)} km to go, ${fmt(c.drop.by)} behind the front.`);
  if(c.fin){const f=c.fin,q=pos(f.id);if(f.v===1)q===1?ok(9,`Launching early caught everyone out.`):q>3?no(6,`${nm(f.id)} launched early and faded to ${P0(q)}.`):ok(5,`Launching early got ${nm(f.id)} ${P0(q)}.`);else if(f.v===2)q===1?ok(9,`Waiting until the last moment was perfect timing.`):q>5&&f.n>8&&no(5,`${nm(f.id)} waited for the sprint and ended up ${P0(q)}.`);else if(f.h===0&&q>3&&finOf(st)==="flat"&&f.n>8)no(5,`${nm(f.id)} had no helpers left for the sprint.`);else if(f.h>1&&q<=3&&finOf(st)==="flat")ok(6,`The lead-out delivered. ${f.h} helpers were still there for ${nm(f.id)}.`)}
  // legs
  if(cost>=3)no(7,`${nm(L)} started with ${Math.round(c.fat)} fatigue. That cost him about ${Math.round(cost)} rating points all day.`);
  if(c.form>=1.5)ok(3,`${nm(L)} arrived in top form.`);else if(c.form<=-1.5)no(5,`${nm(L)} was in poor form. Set his training to Build form before a race he leads.`);
  if(c.luck>1.8)ok(3,`${nm(L)} had one of his better days.`);else if(c.luck<-1.8)no(4,`${nm(L)} simply had an off day. No call would have fixed that.`);
  if(!won&&lp>1&&lr.e>68&&lr.gap>15&&st.k!=="f")no(4,`${nm(L)} finished with ${Math.round(lr.e)}% energy. He could have spent more of it.`);
  if(!race.gt){const ins=g.ent.map(R).filter(isMe),sc=r=>suit(r,race)-r.fat*.17,w=ins.reduce((a,b)=>sc(b)<sc(a)?b:a),h=pool(race.id).filter(r=>!g.ent.includes(r.id)).sort((a,b)=>sc(b)-sc(a))[0];if(h&&sc(h)-sc(w)>4)no(5,`${last(h.n)} stayed home with a match of ${Math.round(suit(h,race))}, while ${last(w.n)} rode with ${Math.round(suit(w,race))}.`)}
  return fin(good,bad,won)}
const P0=n=>`${n}${ord(n)}`;
function fin(good,bad,won,gt){const t=a=>a.sort((x,y)=>y[0]-x[0]).slice(0,3).map(x=>x[1][0].toUpperCase()+x[1].slice(1));const o={g:t(good),b:t(bad)};if(!o.g.length)o.g=[gt?"Not much this time. The team got through three weeks and learned the route.":"Not much today, but nothing went badly wrong either."];if(!o.b.length)o.b=[won?"Nothing worth changing.":"No obvious mistakes. The riders ahead were stronger."];return o}
function recapGT(sum,t){
  const g=G.race,race=RACES[G.ev],my=G.ti,L=g.team0[my],good=[],bad=[],ok=(w,x)=>good.push([w,x]),no=(w,x)=>bad.push([w,x]),nm=id=>last(R(id).n),lp=t.findIndex(x=>x[0]===L)+1,W=t[0][0];
  if(lp===1)ok(10,`${nm(L)} won the whole thing.`);else if(lp&&lp<=3)ok(9,`${nm(L)} finished ${P0(lp)} overall.`);else if(lp&&lp<=10)ok(7,`${nm(L)} made the top 10 in ${P0(lp)}.`);else if(!lp)no(10,`${nm(L)} crashed out of the race.`);
  if(sum.sw)ok(8,`You won ${sum.sw} stage${sum.sw>1?"s":""}.`);else no(4,"No stage wins. Picking a fast sprinter or a climber with freedom to attack gives you more chances.");
  const J={pt:"points",km:"mountains",yg:"young rider"};for(const k in J)if(R(sum.j[k]).tm===my)ok(7,`${nm(sum.j[k])} took the ${J[k]} jersey.`);
  const S=(g.sg||[]).filter(x=>x.g[L]!=null&&x.g[W]!=null);
  if(lp>1&&W!==L&&S.length>=nS(race.id)*.7){const by={};let worst=null;S.forEach(x=>{const d=x.g[L]-x.g[W],k="it".includes(x.k)?"time trials":"mu".includes(x.k)?"mountain and uphill stages":"flat and hilly stages";by[k]=(by[k]||0)+d;if(!worst||d>worst.d)worst={d,st:x.st}});const e=Object.entries(by).sort((a,b)=>b[1]-a[1]);
    if(e[0][1]>20)no(8,`${nm(L)} lost ${fmt(e[0][1])} to ${nm(W)} on the ${e[0][0]}, more than anywhere else.`);if(worst.d>45)no(7,`Stage ${worst.st+1} hurt most, with ${fmt(worst.d)} lost to ${nm(W)}.`);const b=e[e.length-1];if(b[1]<-5)ok(6,`${nm(L)} took ${fmt(-b[1])} out of ${nm(W)} on the ${b[0]}.`)}
  const hu=hunters();for(const k of["pt","km"]){const T=table(k),i=T.findIndex(x=>x[0]===hu[k]);if(i>0&&i<4)no(5,`${nm(hu[k])} finished ${P0(i+1)} in the ${J[k]} race, ${T[0][1]-T[i][1]} points short.`)}
  if(g.f0!=null&&g.f0>=18)no(8,`${nm(L)} started the race with ${Math.round(g.f0)} fatigue. A lighter schedule beforehand would have helped.`);
  const out=g.out.map(R).filter(r=>r.tm===my&&r.id!==L);if(out.length)no(5,`You lost ${out.map(r=>last(r.n)).join(", ")} to crashes.`);
  const o=fin(good,bad,lp===1,race.mini?0:1),nx=RACES[G.ev+1];
  if(nx&&nx.id!=="wc"){const f=Math.pow(.89,nx.wk),worn=mine().filter(r=>r.plan[nx.id]&&r.fat*f>=25).sort((a,b)=>b.fat-a.fat);o.n=worn.length?`${worn.slice(0,3).map(r=>last(r.n)).join(", ")}${worn.length>3?` and ${worn.length-3} more`:""} will start ${nx.n} tired. Check that lineup before you race.`:`Your ${nx.n} lineup should be rested in time.`}
  return o}
function finishStage(st,res){
  const rc=res.rc=recapStage(st,res);
  const g=G.race,race=RACES[G.ev],my=mySide(),N=res.length;let prize=0;
  res.forEach((x,i)=>{const r=R(x.id),h=race.gt?(st.k==="m"?3.9:"it".includes(st.k)?2:3):11;r.fat=cl(r.fat+h*(1.42-r.a[5]/140)*effort(x.e)*(g.rest&&g.rest.includes(x.id)?.45:1),0,100);
    if(race.gt){g.gc[x.id]+=x.time-("it".includes(st.k)?0:[10,6,4][i]||0);g.pt[x.id]+=Math.round(finPts(st,i))+(x.isp||0);g.km[x.id]+=x.kom;if(st.k!=="t"&&i<5)award(x.id,race.mini?Math.round(PS[i]*.4):PS[i]);else if(st.k==="t"&&i<40)award(x.id,race.mini?(i<7?10:2):i<8?25:5)}else if(i<10)award(x.id,PM[i])});
  const w=R(res[0].id),mb=res.findIndex(x=>x.tm===my),mr=R(res[mb].id);
  if(race.gt){w.wins++;if(w.tm===my&&st.k!=="t"){if(!race.mini)G.gp.st++;prize+=race.mini?.06:.12;w.hist.push(`${G.yr} ${race.s} stage ${g.st+1}`)}else if(w.tm===my){if(!race.mini)G.gp.st++;prize+=.08}
    g.res.push({i:g.st,w:st.k==="t"?-1-w.tm:w.id,b:mr.id,p:mb+1});
    const drop=res.filter(()=>rnd()<.0035).map(x=>x.id);drop.forEach(id=>{const r=R(id);if(r.tm===my&&rnd()<.5)return;g.out.push(id);if(r.tm===my||ovr(r)>88)note(`${r.n} has left the ${race.s} after a crash.`)});
  }
  if(race.gt){const o={};g.team0.forEach(i=>{const x=res.find(y=>y.id===i);if(x)o[i]=x.gap});(g.sg=g.sg||[]).push({st:g.st,k:st.k,g:o})}
  g.last={rc,st:g.st,k:st.k,from:st.from,to:st.to,top:res.slice(0,10).map(x=>[x.id,x.gap]),mine:res.map((x,i)=>[x.id,x.gap,i+1]).filter(x=>isMe(R(x[0]))).slice(0,8)};
  g.rest=[];g.gel=0;G.cash=+(G.cash+prize).toFixed(2);
  if(race.gt){const j=jerseys();g.jd=g.jd||{pt:0,km:0};for(const k of["pt","km"])if(j[k]&&R(j[k]).tm===my){g.jd[k]++;G.cash=+(G.cash+.02).toFixed(2)}g.st++;g.day=null;if(RESTS[race.id].includes(g.st)){g.day={n:RESTS[race.id].indexOf(g.st)+1,l:[]};g.ent.forEach(i=>{const r=R(i),f=r.fat;r.fat*=restKeep(r);if(r.tm===my&&!g.out.includes(i))g.day.l.push([i,Math.round(f),Math.round(r.fat)])})}if(g.st>=nS(race.id))endRace()}else endRace(res,rc);
}
const myWins=()=>G.race.res.filter(x=>x.w>=0?R(x.w).tm===G.ti:-1-x.w===G.ti).map(x=>[x.i,x.w>=0?x.w:0]);
function gcTable(){const g=G.race;const a=g.ent.filter(i=>!g.out.includes(i)).sort((x,y)=>g.gc[x]-g.gc[y]);const b=g.gc[a[0]];return a.map(i=>[i,g.gc[i]-b])}
function jerseys(){const g=G.race,a=g.ent.filter(i=>!g.out.includes(i)),gc=gcTable(),mx=o=>{const b=a.reduce((b,i)=>o[i]>o[b]?i:b,a[0]);return o[b]>0?b:0};return{gc:gc[0][0],pt:mx(g.pt),km:mx(g.km),yg:(gc.find(x=>R(x[0]).age<=25)||gc[0])[0]}}
function endRace(res,rc){
  const g=G.race,race=RACES[G.ev],my=mySide();let prize=0,sum={id:race.id,y:G.yr};
  if(race.gt){const t=gcTable(),mul=race.mini?.38:race.id==="tour"?1:.85,j=jerseys();t.slice(0,10).forEach((x,i)=>award(x[0],Math.round(PG[i]*mul)));award(j.pt,Math.round(210*mul));award(j.km,Math.round(210*mul));award(j.yg,Math.round(100*mul));const b=t.findIndex(x=>R(x[0]).tm===my);sum.top=t.slice(0,10);sum.b=[t[b][0],b+1];sum.j=j;if(race.mini)prize+=b<3?[.6,.35,.2][b]:0;else{if(b===0)G.gp.gcw++;if(b<3){G.gp.gc3++;prize+=[2.5,1.4,.8][b]}if(b<10){G.gp.gc10++;prize+=.3}}for(const k of["pt","km","yg"])if(R(j[k]).tm===my){prize+=(k==="yg"?.25:.6)*(race.mini?.2:1);G.conf=cl(G.conf+(k==="yg"||race.mini?1:4),0,100)}sum.wl=myWins();sum.sw=sum.wl.length;sum.rc=recapGT(sum,t)}
  else{const b=res.findIndex(x=>x.tm===my);sum.top=res.slice(0,10).map(x=>[x.id,x.gap]);sum.b=[res[b].id,b+1];sum.rc=rc;if(race.mon){if(b===0){G.gp.mon++;prize+=1.1}if(b<10){G.gp.m10++;prize+=.2}}else if(b===0)prize+=race.id==="wc"?1:.5;if(race.id==="wc")G.rb=res[0].id;}
  const w=R(sum.top[0][0]);w.wins++;w.hist.push(`${G.yr} ${race.n}`);G.pal.push({y:G.yr,id:race.id,w:w.n,t:kit(sd(w))[1],me:isMe(w)?1:0});
  sum.prize=+prize.toFixed(1);const exp=G.rk0<=4?3:G.rk0<=13?9:16;{const v=cl((exp-sum.b[1])*(sum.b[1]<exp?1.1:.35),-7,12)*(race.mon||race.gt&&!race.mini?1:.5);G.conf=cl(G.conf+(race.id==="wc"?Math.max(0,v):v>0?v*(G.conf>70?.4:.8):v*(G.rk0>13?.6:1.15))+(sum.sw||0)*(race.mini?.4:.8)*(G.conf>70?.5:1),0,100)}
  G.cash=+(G.cash+prize+G.inc/RACES.length-bill(G.ti)/RACES.length).toFixed(2);G.log.push(sum);
  note(isMe(w)?`${w.n} wins ${race.n} for ${race.id==="wc"?NATS[myNat()][0]:"us"}!`:`${w.n} wins ${race.n}. Our best was ${R(sum.b[0]).n} in ${sum.b[1]}${ord(sum.b[1])}.`);
  const raced=new Set(g.ent);G.race=null;G.ev++;G.done=sum;
  const nx=RACES[G.ev],wk=nx?nx.wk:0;G.r.forEach(r=>{r.fat*=Math.pow(.89,wk);if(r.tm!==G.ti)r.form=cl(r.form*.6+gs(1.1),-3,3);else train(r,raced.has(r.id))});
  G.ac.j.forEach(r=>grow(r,.16*PER*(1+G.ac.lvl*.22)));mine().forEach(r=>{if(perRace(r.age))grow(r,perRace(r.age))});
  if(nx&&rnd()<.55)aiOffer();
}
const ord=n=>n%100>10&&n%100<14?"th":["th","st","nd","rd"][n%10]||"th";
function grow(r,k){const o=ovr(r);if(o>=r.pot)return;const t=ARC[r.train||typ(r)],n=(r.pot-o)*k*(.6+rnd()*.8);r.a=r.a.map((v,i)=>Math.min(99,+(v+n*(t[i]>=-2?1.1:t[i]>=-8?.7:.3)).toFixed(1)))}
// ---------- market ----------
function price(r){if(r.tm===-1)return+(value(r)*.8).toFixed(2);const t=G.r.filter(x=>x.tm===r.tm).sort((a,b)=>value(b)-value(a)).indexOf(r);return+(value(r)*(t<2?1.5:t<5?1.25:1.08)*(r.yrs<=1?.75:1)).toFixed(2)}
function judge(r,cash,give){const g=give?value(give)*.9:0,p=price(r);if(G.race)return[0,"The transfer window is closed during a race."];if(cash>G.cash+1e-9)return[0,"You don't have that much cash."];const nb=bill(G.ti)-(give?give.w:0)+r.w;if(nb>G.inc*1.12+Math.max(0,G.cash-cash)*.5)return[0,`Your sponsors won't cover his €${r.w.toFixed(1)}M wage.`];if(!give&&mine().length>=26)return[0,"Your squad is full at 26 riders."];const x=(cash+g)/p;return x>=1?[1,"They would accept this."]:[0,x>.85?"Close. They want a little more.":x>.6?"Not enough yet.":"They laughed at this one."]}
function deal(r,cash,give){const[ok,m]=judge(r,cash,give);if(!ok)return[0,m];const from=r.tm;G.cash=+(G.cash-cash).toFixed(2);r.tm=G.ti;r.plan={};r.wm=0;r.w=wage(r);r.yrs=ri(2,3);if(give){give.wm=0;give.tm=from;give.plan={};give.skip={}}note(`${r.n} joins from ${from<0?"a smaller team":TEAMS[from][1]}${give?`, ${give.n} goes the other way`:""}.`);return[1,"Done"]}
// ---------- training between races ----------
// ---------- sponsor perks ----------
// Stock carries over. What's been used resets for each race, counting the days before it and the race itself.
const bag=()=>G.bag||(G.bag={mix:2,box:0,gel:2}),used=()=>{const k=G.yr*100+G.ev;return G.used&&G.used.k===k?G.used:(G.used={k,mix:[],box:0,ride:0})};
function buy(k){const c=ITEMS[k].c;if(G.cash<c)return"You can't afford that.";if(bag()[k]>=9)return"Your shelf is full. Use some first.";G.cash=+(G.cash-c).toFixed(2);bag()[k]++;return""}
function useMix(r){const w=used();if(!bag().mix||w.mix.includes(r.id))return 0;bag().mix--;w.mix.push(r.id);const f=r.fat;r.fat*=1-ITEMS.mix.fat;return Math.round(f)-Math.round(r.fat)}
function useBox(){const w=used();if(!bag().box||w.box)return 0;bag().box--;w.box=1;mine().forEach(r=>r.fat*=1-ITEMS.box.fat);return 1}
function setGel(){const g=G.race;if(g.gel){g.gel=0;bag().gel++}else if(bag().gel){bag().gel--;g.gel=1}}
// Real rides: one a day, two per race. A longer ride counts for more, but only up to 45 minutes.
const RIDE=[{n:"20 to 44 minutes",form:.2,fat:.03},{n:"45 minutes or more",form:.3,fat:.05}],RIDES=2;
function logRide(i,day){if(used().ride>=RIDES||G.rideDay===day)return 0;used().ride++;G.rideDay=day;G.rides=(G.rides||0)+1;mine().forEach(r=>{r.form=cl(r.form+RIDE[i].form,-3,3);r.fat*=1-RIDE[i].fat});return 1}
const FORMW=f=>f>=1.8?"Peak":f>=.7?"Good":f>-.7?"Steady":f>-1.8?"Low":"Poor";
const FOCUS={auto:"Coach decides",rest:"Rest",form:"Build form",0:"Work on climbing",1:"Work on hills",2:"Work on sprint",3:"Work on time trials",4:"Work on cobbles",5:"Work on endurance"};
const BESTA={C:0,P:1,S:2,K:4,T:3,R:5};
function focusOf(r){const f=r.focus??"auto";if(f!=="auto")return f;const nx=RACES[G.ev],p=nx&&r.plan[nx.id];return r.fat>=24?"rest":p===2||p&&r.fat<14?"form":r.fat>=14?"rest":r.age<=30?BESTA[typ(r)]:"form"}
function train(r,raced){const f=focusOf(r);let d=0;if(f==="rest"){r.fat*=.74;d=-.25}else if(f==="form"){d=raced?.55:1.25;r.fat=Math.min(100,r.fat+2.5)}else{const k=+f,g=(raced?.09:.2)*(r.age<=24?1.3:r.age<=29?1:r.age<=33?.6:.3);r.a[k]=Math.min(99,+(r.a[k]+g*(r.a[k]>92?.5:1)).toFixed(2))}r.form=cl(r.form*.65+gs(.75)+d,-3,3)}
function aiOffer(){const m=mine();if(m.length<14)return;const r=pick([...m].sort((a,b)=>value(b)-value(a)).slice(0,10)),t=pick(TEAMS.map((_,i)=>i).filter(i=>i!==G.ti));G.offers=[{id:r.id,t,c:+(value(r)*(1+rnd()*.5)).toFixed(1)}]}
function acceptOffer(o){const r=R(o.id);r.tm=o.t;r.plan={};G.cash=+(G.cash+o.c).toFixed(2);G.offers=[];note(`${r.n} sold to ${TEAMS[o.t][1]} for €${o.c}M.`)}
const release=r=>{r.tm=-1;r.plan={};G.cash=+(G.cash-r.w*.4).toFixed(2);note(`${r.n} released.`)};
// a big season means a bigger contract: up to 50% more
const raise=r=>1+Math.min(.5,(r.pts||0)/9000),askW=r=>+(wage(r)*raise(r)).toFixed(2);
const renewCost=r=>+(askW(r)*.35).toFixed(2);
function renew(r){G.cash=+(G.cash-renewCost(r)).toFixed(2);r.w=askW(r);r.wm=raise(r)>1.03?+raise(r).toFixed(3):0;r.yrs=dealYears(r)+1}
const dealYears=r=>r.age>33?1:3;
// Expected overall for the next three seasons, using the same growth and aging as nextSeason()
// ---------- free agency, open between seasons ----------
// Rivals re-sign most of their riders first, stars above all. The rest can talk to you.
function openFA(){G.fa=[];G.faNo=[];G.faIn=[];TEAMS.forEach((_,t)=>{if(t===G.ti)return;const sq=G.r.filter(r=>r.tm===t).sort((a,b)=>ovr(b)-ovr(a));sq.forEach((r,i)=>{if(r.yrs>1||quitRisk(r.age+1)>=.6)return;const o=ovr(r);if(rnd()>(o>=93?.85:i<2?.7:.45))G.fa.push(r.id)})});
  G.r.filter(r=>r.tm===-1&&quitRisk(r.age+1)<.6).sort((a,b)=>ovr(b)-ovr(a)).slice(0,12).forEach(r=>G.fa.push(r.id))}
const staying=()=>mine().filter(r=>r.yrs>1),nextBill=()=>+staying().reduce((a,r)=>a+r.w,0).toFixed(2),RAISE=[1,1.2,1.4];
const payCap=()=>+(G.inc*1.1+Math.max(0,G.cash)*.25).toFixed(2);
function faOffer(r,k){const w=+(askW(r)*RAISE[k]).toFixed(2),fee=+(w*.35).toFixed(2),odds=cl([.3,.58,.84][k]+(12-myRank())*.012+(r.tm<0?.25:0)-(ovr(r)>=90?.12:0),.05,.95);
  const no=staying().length>=26?"Your squad is full at 26 riders.":fee>G.cash?"You can't afford the signing fee.":nextBill()+w>payCap()?"Your sponsors won't cover this wage.":"";return{w,fee,odds:Math.round(odds*100),no}}
function faSign(r,k){const o=faOffer(r,k);if(o.no||!G.fa.includes(r.id))return[0,o.no||"He is no longer available."];G.fa=G.fa.filter(i=>i!==r.id);
  if(rnd()*100>=o.odds){G.faNo.push(r.id);return[0,`${r.n} turned you down and is signing elsewhere.`]}
  const from=r.tm;r.tm=G.ti;r.plan={};r.wm=+(RAISE[k]*raise(r)).toFixed(3);r.w=o.w;r.yrs=dealYears(r)+1;G.cash=+(G.cash-o.fee).toFixed(2);G.faIn.push(r.id);note(`${r.n} signs from ${from<0?"a smaller team":TEAMS[from][1]} as a free agent.`);return[1,`${r.n} has signed.`]}
const quitRisk=age=>age>=36?Math.min(1,(age-34)*.2):0;
function outlook(r){let o=ovr(r),age=r.age;const left=Math.max(0,(RACES.length-G.ev)/RACES.length),y=[],peak=r.age<=GROW?Math.max(o,r.pot):o;
  if(r.tm===G.ti&&!G.off)o+=Math.max(0,r.pot-o)*(1-Math.pow(1-perRace(age),RACES.length*left));
  for(let i=0;i<3;i++){age++;if(age<=GROW)o+=Math.max(0,r.pot-o)*yearly(age);else if(age>=33)o-=Math.max(.35,fade(age));y.push(Math.round(o));if(r.tm===G.ti||G.off)o+=Math.max(0,r.pot-o)*(1-Math.pow(1-perRace(age),RACES.length))}
  return{y,peak:Math.round(peak),quit:quitRisk(r.age+1),trend:y[2]-ovr(r)}}
const acCost=()=>[2,3.5,5.5,8][G.ac.lvl-1];
function promote(r){G.ac.j=G.ac.j.filter(x=>x!==r);r.tm=G.ti;r.w=Math.max(.06,wage(r));r.yrs=3;delete r.scout;G.r.push(r);note(`${r.n} (${r.age}) turns professional with us.`)}
// ---------- season change ----------
function endSeason(){
  const rk=myRank(),done=G.goals.filter(goalDone).length;G.conf=cl(G.conf+[-24,-9,6,15][done]*(G.rk0>13&&done<2?.6:1),0,100);const bon=+(done*.8+Math.max(0,(12-rk)*.12)).toFixed(1);
  G.seas.push({y:G.yr,rk,pts:G.tp[G.ti],done,bon,top:ranking().slice(0,5).map(x=>[x.i,x.p]),best:[...G.r].filter(r=>r.tm>=0).sort((a,b)=>b.pts-a.pts).slice(0,5).map(r=>[r.n,r.tm,r.pts])});
  G.cash=+(G.cash+bon).toFixed(2);G.inc=+(G.inc*(1+cl((G.rk0-rk)*.012+(done-1)*.02,-.08,.14))+.4).toFixed(1);G.off=1;openFA();
  G.dom=done===3&&rk<=3?Math.min(4,(G.dom||0)+1):done<=1||rk>6?Math.max(0,(G.dom||0)-1):G.dom||0;
  if(G.conf<=8)G.over=1;
}
// Sponsors want their money spent. Part of anything over the limit goes back when the new season starts.
const KEEP=10,takeBack=()=>+(Math.max(0,G.cash-KEEP)*[.25,.5,.75][G.diff??1]).toFixed(2);
function nextSeason(){{const t=takeBack();if(t>.05){G.cash=+(G.cash-t).toFixed(2);note(`Sponsors took back €${t.toFixed(1)}M you didn't spend.`)}}
  const my=G.ti;G.yr++;const gone=[];
  G.r=G.r.filter(r=>{r.age++;r.yrs--;if(r.age<=GROW)grow(r,yearly(r.age));else if(r.age>=33)r.a=r.a.map((v,i)=>Math.round(v-Math.max(0,gs(.8)+fade(r.age))*(i===4||i===5?.5:1)));r.fat=0;r.form=gs(1.1);r.pts=0;r.plan={};r.w=+(wage(r)*(r.wm||1)).toFixed(2);if(rnd()<quitRisk(r.age)||r.tm!==G.ti&&r.age>=33&&ovr(r)<75&&rnd()<.4){gone.push(r);return false}return true});
  gone.filter(r=>r.tm===my||ovr(r)>=80).forEach(r=>note(`${r.n} retires at ${r.age}.`));
  G.r.filter(r=>r.tm===my&&r.yrs<=0).forEach(r=>{let t=ri(0,22);if(t===my)t=(t+1)%23;r.tm=t;r.yrs=2;note(`${r.n} leaves at the end of his contract.`)});
  // free agents we didn't sign move on or re-sign, and every rival contract is renewed
  const cnt=t=>G.r.filter(r=>r.tm===t).length;(G.fa||[]).concat(G.faNo||[]).forEach(i=>{const r=R(i);if(!r||r.tm===my)return;if(r.tm>=0&&(rnd()<.6||G.faNo.includes(i))||r.tm<0&&G.faNo.includes(i)){const big=ovr(r)>=84,rk=ranking().map(x=>x.i),next=()=>big?rk[ri(0,9)]:ri(0,22);let t=next(),k=0;while((t===my||t===r.tm||cnt(t)>=22)&&k++<40)t=next();if(t!==my&&k<40){r.tm=t;if(ovr(r)>=85)note(`${r.n} joins ${TEAMS[t][1]} as a free agent.`)}}});
  G.r.forEach(r=>{if(r.tm!==my&&r.yrs<=0)r.yrs=ri(1,3)});G.fa=G.faNo=G.faIn=null;
  // rival teams trade among themselves and bring in young riders
  for(let i=0;i<22;i++){const a=ri(0,22),b=ri(0,22);if(a===b||a===my||b===my)continue;const x=pick(G.r.filter(r=>r.tm===a)),y=G.r.filter(r=>r.tm===b).sort((p,q)=>Math.abs(value(p)-value(x))-Math.abs(value(q)-value(x)))[0];x.tm=b;y.tm=a;if(ovr(x)>=87)note(`${x.n} moves to ${TEAMS[b][1]}.`)}
  TEAMS.forEach((_,t)=>{if(t===my)return;const n=()=>G.r.filter(r=>r.tm===t).length;let k=0;while(n()<16||k<2&&n()<21){const r=fake(t,ri(19,21),66,75);r.pot=cl(Math.round(80+gs(6)),72,97);r.w=wage(r);G.r.push(r);k++}while(n()>22){const w=G.r.filter(r=>r.tm===t).sort((a,b)=>value(a)-value(b))[0];w.tm=-1}});
  const fa=G.r.filter(r=>r.tm===-1).sort((a,b)=>value(b)-value(a));if(fa.length>45){const cut=new Set(fa.slice(45));G.r=G.r.filter(r=>!cut.has(r))}
  G.ac.j.forEach(r=>{r.age++;grow(r,.2)});G.ac.j=G.ac.j.filter(r=>{if(r.age>21){note(`${r.n} has outgrown the academy and leaves.`);return false}return true});for(let i=0;i<2+Math.ceil(G.ac.lvl/2)&&G.ac.j.length<8;i++)G.ac.j.push(junior());
  while(mine().length<12){const r=fake(my,ri(20,22),66,71);r.pot=potFor(r,ovr(r));r.w=wage(r);G.r.push(r)}
  G.ev=0;G.off=0;G.tp=TEAMS.map(()=>0);G.log=[];G.offers=[];aiPlans();autoPlan();setGoals();note(`The ${G.yr} season begins.`);
}
// ---------- save format ----------
function pack(){const p=r=>[r.id,r.n,r.nat,r.age,r.a,r.pot,r.tm,+r.fat.toFixed(1),+r.form.toFixed(1),r.yrs,r.plan,r.w,r.pts,r.wins,r.hist.slice(-6),r.neo||0,r.skip||0,r.scout||0,r.train||0,r.wm||0,r.focus??0];return JSON.stringify({...G,r:G.r.map(p),ac:{lvl:G.ac.lvl,j:G.ac.j.map(p)}})}
function unpack(s){const g=JSON.parse(s),u=x=>{const r={id:x[0],n:x[1],nat:x[2],age:x[3],a:x[4],pot:x[5],tm:x[6],fat:x[7],form:x[8],yrs:x[9],plan:x[10],w:x[11],pts:x[12],wins:x[13],hist:x[14]};if(x[15])r.neo=1;r.skip=x[16]||{};if(x[17])r.scout=x[17];if(x[18])r.train=x[18];if(x[19])r.wm=x[19];if(x[20]!=null&&x[20]!==0||x[20]==="0")r.focus=x[20];if(r.tm!==g.ti&&r.yrs<1)r.yrs=r.id%3+1;return r};g.r=g.r.map(u);g.ac.j=g.ac.j.map(u);
  return g}
function catchUp(){}

import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

// ---------- catalog: sizes in mm, u = IGT units ----------
const UNIT=250, URL_='https://www.snowpeak.com/products/', link=u=>u.startsWith('http')?u:URL_+u;
const PARTS={
  burner:{name:'Flat Burner',u:1,price:129.95,url:'flat-burner'},
  grill:{name:'Grill Burner',u:1,price:296.95,url:'grill-burner'},
  dbl:{name:'Double Burner Stove',u:2,price:509.95,url:'double-burner-stove-gs-220',tall:2},
  bbq:{name:'Double Unit BBQ Box',u:2,price:356.95,url:'large-bbq-box-ck-160'},
  bamboo:{name:'Bamboo Short Insert',u:1,price:54.95,url:'igt-bamboo-s-insert'},
  bambooW:{name:'Bamboo Wide Insert',u:2,price:75.95,url:'igt-bamboo-w-insert-ck-126tr'},
  tray:{name:'Stainless Tray 1 Unit',u:1,price:49.95,url:'stainless-tray-1-unit'},
  trayH:{name:'Stainless Tray Half Unit',u:.5,price:26.95,url:'igt-1-3'},
  board:{name:'Chopping Board Set L',u:1,price:64.95,url:'chopping-board-set-l-cs-208'},
  box:{name:'Stainless Box Half Unit',u:.5,price:64.95,url:'igt-stainless-box-half-unit'},
  deep:{name:'Deep Mesh Tray 1 Unit',u:1,price:59.95,url:'deep-mesh-tray-1-unit'},
  shallow:{name:'Shallow Mesh Tray 1 Unit',u:1,price:49.95,url:'shallow-mesh-tray-1-unit'},
  rack:{name:'Hanging Rack 2 Frame',u:2,price:167.95,url:'copy-of-igt-hanging-rack-frame-set-1',hang:1,minLeg:660,half:269,view:[-2.1,5]},
  shelf:{name:'Shallow Hanging Shelf',u:2,price:124.95,url:'shallow-igt-hanging-shelf',hang:1,minLeg:300,half:255,view:[-1.15,4]},
  extL:{name:'Sliding Extension Long',u:0,price:64.95,url:'igt-slide-extension-long-ck-154tr',edge:546,sides:['front','back'],minSlots:3,view:[-.1,2.7,1.1]},
  extS:{name:'Sliding Extension Short',u:0,price:54.95,url:'iron-grill-bamboo-sliding-regular-ck-153tr',edge:422,sides:['front','back'],minSlots:3,view:[-.1,2.3,1.1]},
  hanger:{name:'Stainless Box Hanger',u:0,price:54.95,url:'igt-joint-hanger-set-ck-143',edge:340,sides:['left','right','front','back'],minSlots:2,view:[-.1,2,.8]},
  paper:{name:'Paper Towel Holder',u:0,price:41.95,url:'https://korogi.co/products/paper-towel-holder-for-igt',edge:320,sides:['left','right','front','back'],minSlots:2,view:[-.6,2,.7]}
};
const FRAMES={
  std4:{label:'4 unit',sub:'Standard',slots:4,w:1092,d:508,h:25},
  col4:{label:'4 unit',sub:'Collapsible',slots:4,w:1095,d:495,h:28,name:'Collapsible IGT 4 Unit Frame',price:224.95,url:'collapsible-igt-4-unit-frame'},
  col3:{label:'3 unit',sub:'Collapsible',slots:3,w:846,d:495,h:28,name:'Collapsible IGT 3 Unit Frame',price:209.95,url:'collapsible-igt-3-unit-frame'},
  col2:{label:'2 unit',sub:'Collapsible',slots:2,w:597,d:495,h:28,name:'Collapsible IGT 2 Unit Frame',price:189.95,url:'collapsible-igt-2-unit-frame'}
};
const LEGS={300:['Ground',49.95,'igt-300-leg-set-ck-109'],400:['Low',49.95,'igt-400-leg-set-ck-112'],660:['Sitting',54.95,'igt-660-leg-set-ck-113'],830:['Standing',59.95,'igt-830-leg-set-ck-114']};
// standard four-unit frame plus four legs, sold as a set
const SETS={300:[255.95,'igt-4-unit-ground-set'],400:[264.95,'igt-4-unit-low-set'],660:[273.95,'igt-26-long-set'],830:[282.95,'igt-32-long-set-ck-148s']};

// ---------- build logic: a build is an ordered row of parts and half-unit gaps ----------
const kind=id=>id.replace(/\d+$/,''), isGap=id=>kind(id)=='gap', units=id=>isGap(id)?.5:PARTS[kind(id)].u;
const norm=o=>{let n=0;return o.map(i=>isGap(i)?'gap'+ ++n:i)};
const gaps=n=>Array.from({length:n},()=>'gap0');
const sum=o=>o.reduce((a,i)=>a+units(i),0), used=o=>sum(o.filter(i=>!isGap(i)));
const layout=o=>{let x=-sum(o)*UNIT/2;const m={};for(const id of o){const w=units(id)*UNIT;m[id]=x+w/2;x+=w}return m};
// place a part at x (mm), or wherever it disturbs the others least; null when it doesn't fit
function insertAt(base,id,x){
  base=norm(base);const need=units(id)*2, G=base.flatMap((g,i)=>isGap(g)?[i]:[]);if(G.length<need)return null;
  const p0=layout(base);let best=null,bs=1e9;
  for(let i=0;i<=base.length;i++)for(const key of[g=>Math.abs(g+.5-i),g=>g>=i?g-i:99+i-g,g=>g<i?i-g:99+g-i]){
    const drop=new Set([...G].sort((a,b)=>key(a)-key(b)).slice(0,need)), o=[];
    base.forEach((b,j)=>{if(j==i)o.push(id);if(!drop.has(j))o.push(b)});if(i==base.length)o.push(id);
    const p=layout(o);let shift=0;for(const b of base)if(!isGap(b))shift+=Math.abs(p[b]-p0[b]);
    const s=x==null?shift+(p[id]+600)*.001:Math.abs(p[id]-x)+shift*.15;if(s<bs-1e-6){bs=s;best=o}}
  return norm(best)}
const without=(o,id)=>norm(o.flatMap(i=>i==id?gaps(units(id)*2):[i]));
const newId=(o,kd)=>{let n=1;while(o.includes(kd+n))n++;return kd+n};
const MESH=['deep','shallow'], RACKABLE=['deep','shallow','tray','trayH','bamboo','bambooW','box'];
const isMesh=id=>MESH.includes(kind(id)), isHang=id=>!!PARTS[kind(id)]?.hang, isEdge=id=>!!PARTS[kind(id)]?.edge;
// S.order is the row in the frame. S.hang is what hangs below it: {id, hx (half units from the left), up, low}.
// S.cov maps a mesh tray to the steel tray resting on top of it.
const EMPTY={f:'std4',h:830,order:norm(gaps(8)),hang:null,cov:{},edge:[],lids:false,lit:false,gas:true};
// S.edge lists what clips to the outside of the frame: {id, side, p (mm from the middle), box (a half box in a hanger)}
const row=(s,r)=>r=='top'?s.order:s.hang?.[r];
const withRow=(s,r,o)=>r=='top'?{...s,order:o}:{...s,hang:{...s.hang,[r]:o}};
const rowsOf=s=>['top','up','low'].filter(r=>row(s,r));
const parts=s=>[...rowsOf(s).flatMap(r=>row(s,r).filter(i=>!isGap(i))),...Object.values(s.cov),...(s.hang?[s.hang.id]:[]),...s.edge.flatMap(e=>e.box?[e.id,e.box]:[e.id])];
const rowOf=(s,id)=>rowsOf(s).find(r=>row(s,r).includes(id));
const prune=s=>({...s,cov:Object.fromEntries(Object.entries(s.cov).filter(([m])=>rowOf(s,m)))});
// lift a part out of the build; a tray resting on a mesh tray stays with it
const take=(s,id)=>{const r=rowOf(s,id);if(r)return withRow(s,r,without(row(s,r),id));if(s.hang?.id==id)return{...s,hang:null};if(s.edge.some(e=>e.id==id||e.box==id))return{...s,edge:s.edge.filter(e=>e.id!=id).map(e=>e.box==id?{...e,box:null}:e)};return{...s,cov:Object.fromEntries(Object.entries(s.cov).filter(([,t])=>t!=id))}};
const accepts=(r,kd)=>!PARTS[kd].hang&&!PARTS[kd].edge&&(r=='top'||RACKABLE.includes(kd));
const bare=s=>rowsOf(s).flatMap(r=>row(s,r).filter(i=>isMesh(i)&&!s.cov[i]));
const maxHx=f=>FRAMES[f].slots*2-4, hangX=(s,hx=s.hang.hx)=>-FRAMES[s.f].slots*UNIT/2+hx*UNIT/2+UNIT;
// the double burner's fuel canisters reach down to the hanging parts
const clash=s=>!!s.hang&&s.order.some(i=>kind(i)=='dbl'&&Math.abs(layout(s.order)[i]-hangX(s))<171+PARTS[kind(s.hang.id)].half);
const cantHang=(s,kd)=>s.hang?`Only one fits under the frame. Remove the ${PARTS[kind(s.hang.id)].name} first.`:FRAMES[s.f].slots<3?`${PARTS[kd].name} needs a three or four-unit frame.`:s.h<PARTS[kd].minLeg?`${PARTS[kd].name} needs ${PARTS[kd].minLeg} mm legs or taller.`:'';
// the rack's posts have three slots; pu and pl say which one each level sits in (0 is the highest)
const SLOT=['Top slot','Middle slot','Bottom slot'], SLOTY=[185,307,430];
// a rack can lose either shelf (that level is then null); a shelf on its own fits any slot
const isRack=h=>h?.pu!=null, lone=h=>isRack(h)&&!(h.up&&h.low), slotOf=(h,lv)=>lv=='up'?h.pu:h.pl;
const canSlot=(lv,i,h)=>i>=0&&i<=2&&(lone(h)||(lv=='up'?i<=1:i>=1));
const shelfName=(h,lv)=>lone(h)?'Shelf':lv=='up'?'Upper shelf':'Lower shelf';
const dropShelf=(s,lv)=>prune({...s,hang:{...s.hang,[lv]:null}});
// put the second shelf back, above or below the one that is there
const addShelf=h=>{const v=h.up?'up':'low',i=slotOf(h,v),o=h[v],n=norm(gaps(4));return i==2?{...h,up:n,pu:0,low:o,pl:2}:{...h,up:o,pu:i,low:n,pl:2}};
// moving one level into the other's slot pushes that one along
const toSlot=(h,lv,i)=>lone(h)?{...h,[lv=='up'?'pu':'pl']:i}:lv=='up'?{...h,pu:i,pl:Math.max(h.pl,i+1)}:{...h,pl:i,pu:Math.min(h.pu,i-1)};
// a deep basket or box on the upper level reaches a part on the level directly below
const tight=s=>{const h=s.hang;if(!h?.up||!h.low||h.pl-h.pu!=1)return false;const a=layout(h.up),b=layout(h.low);return h.up.some(i=>['deep','box'].includes(kind(i))&&h.low.some(j=>!isGap(j)&&Math.abs(a[i]-b[j])<(units(i)+units(j))*UNIT/2-5))};
const newHang=(id,kd,hx)=>kd=='rack'?{id,hx,pu:0,pl:2,up:norm(gaps(4)),low:norm(gaps(4))}:{id,hx};
// nearest free spot along one side of the frame, or null
const sideLen=(f,side)=>side=='front'||side=='back'?FRAMES[f].w:FRAMES[f].d;
const canisters=s=>{const p=layout(s.order);return s.order.filter(i=>kind(i)=='burner').map(i=>p[i])};
// stretches of the front rail taken by a stove's fuel canister: [from, to] in mm
const blocked=s=>canisters(s).map(b=>[b-87,b+57]);
const hitsFuel=(s,w,p)=>blocked(s).some(([l,r])=>p+w/2>l+.01&&p-w/2<r-.01);
const NOFUEL='The flat burner\'s fuel canister clips to the front rail there.';
function freeP(s,kd,side,x,exact){const w=PARTS[kd].edge,lim=(sideLen(s.f,side)-w)/2;if(lim<0)return null;if(side=='left'||side=='right')return s.edge.some(e=>e.side==side)?null:0;
  const on=s.edge.filter(e=>e.side==side),c=[-lim,lim];if(exact)c.push(x);for(let q=-lim;q<=lim;q+=12.5)c.push(q);for(const e of on)for(const d of[-1,1])c.push(e.p+d*(PARTS[kind(e.id)].edge+w)/2);if(side=='front')for(const[l,r]of blocked(s))c.push(l-w/2,r+w/2);
  const ok=c.filter(q=>Math.abs(q)<=lim+.01&&on.every(e=>Math.abs(e.p-q)>=(PARTS[kind(e.id)].edge+w)/2-.01)&&(side!='front'||!hitsFuel(s,w,q)));
  return ok.length?ok.reduce((m,q)=>Math.abs(q-x)<Math.abs(m-x)?q:m):null}
// put an attachment on a side, closing up the ones already there if that is what it takes; returns the new list or null
function attach(s,item,side,x){const kd=kind(item.id);if(FRAMES[s.f].slots<PARTS[kd].minSlots)return null;const p=freeP(s,kd,side,x);if(p!=null)return[...s.edge,{...item,side,p}];
  if(side=='left'||side=='right')return null;const all=[...s.edge.filter(e=>e.side==side),{...item,side,p:x}].sort((a,b)=>PARTS[kind(b.id)].edge-PARTS[kind(a.id)].edge||a.p-b.p);
  let n={...s,edge:s.edge.filter(e=>e.side!=side)};for(const e of all){const q=freeP(n,kind(e.id),side,-9999);if(q==null)return null;n={...n,edge:[...n.edge,{...e,p:q}]}}return n.edge}
const spotFor=(s,kd,id='x0')=>{const item={id:id=='x0'?kd+'0':id,box:null};for(const near of[true,false])for(const side of PARTS[kd].sides){if(near&&freeP(s,kd,side,0)==null)continue;const e=attach(s,item,side,0);if(e)return e}return null};
// move everything on the edge to a frame of another size; null when it doesn't fit
const refit=(s,f)=>{let n={...s,f,edge:[]};for(const e of s.edge){const kd=kind(e.id);if(FRAMES[f].slots<PARTS[kd].minSlots)return null;const p=freeP(n,kd,e.side,e.p);if(p==null)return null;n={...n,edge:[...n.edge,{...e,p}]}}return n.edge};
// slide front attachments clear of the canisters after the row changes; null when one has nowhere to go
function settle(s){const bad=e=>e.side=='front'&&hitsFuel(s,PARTS[kind(e.id)].edge,e.p);if(!s.edge.some(bad))return s;
  let n={...s,edge:s.edge.filter(e=>!bad(e))};for(const e of s.edge.filter(bad)){const p=freeP(n,kind(e.id),'front',e.p);if(p==null)return null;n={...n,edge:[...n.edge,{...e,p}]}}return n}
// the same row of parts in a frame with more or fewer units; null when the parts don't fit
function resize(o,from,to){o=[...o];let d=(FRAMES[to].slots-FRAMES[from].slots)*2;if(d>0)o.push(...gaps(d));for(;d<0;d++){const i=o.findLastIndex(isGap);if(i<0)return null;o.splice(i,1)}return norm(o)}
const inFrame=(s,f)=>{const o=resize(s.order,s.f,f);if(!o)return null;const n={...s,f,order:o},edge=refit(n,f);return edge&&{...n,edge}};
const canAdd=(s,kd)=>PARTS[kd].edge?!!spotFor(s,kd):kd=='box'&&s.edge.some(e=>kind(e.id)=='hanger'&&!e.box)?true:PARTS[kd].hang?!cantHang(s,kd):rowsOf(s).some(r=>accepts(r,kd)&&row(s,r).filter(isGap).length>=PARTS[kd].u*2)||(kd=='tray'&&bare(s).length>0);
const clean=d=>{try{const s={...EMPTY,...d};if(s.hang&&kind(s.hang.id)=='rack')s.hang={pu:0,pl:2,...s.hang};const H=s.hang,ok=o=>Array.isArray(o)&&o.every(i=>isGap(i)||(PARTS[kind(i)]&&!isHang(i)&&!isEdge(i)));
  if(!s.edge.every(e=>isEdge(e.id)&&PARTS[kind(e.id)].sides.includes(e.side)&&Number.isFinite(e.p)&&(!e.box||kind(e.box)=='box'))||!FRAMES[s.f])return{...EMPTY};
  {let n={...s,edge:[]};for(const e of s.edge)for(const side of[e.side,...PARTS[kind(e.id)].sides]){const p=freeP(n,kind(e.id),side,e.p,true);if(p!=null){n={...n,edge:[...n.edge,{...e,side,p}]};break}}s.edge=n.edge} // older builds may have parts where a canister goes

  if(!FRAMES[s.f]||!LEGS[s.h]||!ok(s.order)||sum(s.order)!=FRAMES[s.f].slots)return{...EMPTY};
  if(H&&(!isHang(H.id)||!(H.hx>=0&&H.hx<=maxHx(s.f))||s.h<PARTS[kind(H.id)].minLeg||(kind(H.id)=='rack'&&(!(H.up||H.low)||![H.pu,H.pl].every(i=>[0,1,2].includes(i))||(!lone(H)&&H.pu>=H.pl)||![H.up,H.low].every(o=>o===null||(ok(o)&&sum(o)==2))))))return{...EMPTY};
  const p=parts(s);return new Set(p).size==p.length&&Object.entries(s.cov).every(([m,t])=>isMesh(m)&&kind(t)=='tray')?prune(s):{...EMPTY}}catch{return{...EMPTY}}};

// ---------- share links: the whole build as a short code, e.g. 1-std4-830-4-a0h000000-0-0-z ----------
// Links people have already sent rely on these letters. Add new parts with new letters; never change or reuse one.
const CODE={burner:'a',grill:'b',dbl:'c',bbq:'d',bamboo:'e',bambooW:'f',tray:'g',trayH:'h',board:'i',box:'j',deep:'k',shallow:'l',rack:'m',shelf:'n',extL:'o',extS:'p',hanger:'q',paper:'r'};
const KIND=Object.fromEntries(Object.entries(CODE).map(([k,c])=>[c,k])), SIDES={f:'front',b:'back',l:'left',r:'right'};
// parts are letters, 0 is half a unit of open space, a capital is a mesh tray with a steel tray on top, _ is a rack shelf that was removed
function encode(s){const rowC=o=>o.map(i=>isGap(i)?'0':s.cov[i]?CODE[kind(i)].toUpperCase():CODE[kind(i)]).join(''),H=s.hang;
  return[1,s.f,s.h,(s.lids?1:0)+(s.lit?2:0)+(s.gas?4:0),rowC(s.order),H?CODE[kind(H.id)]+H.hx+(isRack(H)?`${H.pu}${H.pl}.${H.up?rowC(H.up):'_'}.${H.low?rowC(H.low):'_'}`:''):0,
    s.edge.map(e=>CODE[kind(e.id)]+e.side[0]+String(Math.round(e.p*4)+5000).padStart(4,'0')+(e.box?'x':'')).join('')||0,'z'].join('-')}
// returns a build, or null when the code is damaged
function decode(c){try{const m=/^1-(\w+)-(\d+)-([0-7])-([a-zA-Z0]+)-(0|([a-z])(\d)(?:(\d)(\d)\.([a-zA-Z0]+|_)\.([a-zA-Z0]+|_))?)-(0|(?:[a-z][fblr]\d{4}x?)+)-z$/.exec(c);if(!m)return null;
  const n={},cov={},id=k=>{if(!k)throw 0;n[k]=(n[k]||0)+1;return k+n[k]};
  const rowD=t=>norm([...t].map(c=>{if(c=='0')return'gap0';const l=c.toLowerCase(),i=id(KIND[l]);if(l!=c)cov[i]=id('tray');return i}));
  const order=rowD(m[4]),hang=m[5]=='0'?null:{id:id(KIND[m[6]]),hx:+m[7],...(m[8]?{pu:+m[8],pl:+m[9],up:m[10]=='_'?null:rowD(m[10]),low:m[11]=='_'?null:rowD(m[11])}:{})};
  const edge=m[12]=='0'?[]:m[12].match(/[a-z][fblr]\d{4}x?/g).map(e=>({id:id(KIND[e[0]]),side:SIDES[e[1]],p:(+e.slice(2,6)-5000)/4,box:e[6]?id('box'):null}));
  const s={f:m[1],h:+m[2],order,hang,cov,edge,lids:!!(m[3]&1),lit:!!(m[3]&2),gas:!!(m[3]&4)},t=clean(s);return parts(t).length==parts(s).length&&t.f==s.f&&t.h==s.h?t:null}catch{return null}}

let S={...EMPTY}, sel=null, past=[], sync=()=>{}, flash=0;
const $=i=>document.getElementById(i), usd=n=>'$'+n.toFixed(2), un=u=>u==.5?'Half unit':u+(u==1?' unit':' units');
const open_=()=>FRAMES[S.f].slots-used(S.order);
const say=(t,ms=3200)=>{clearTimeout(flash);const h=$('hint');h.innerHTML='';const b=document.createElement(t?'b':'span');b.textContent=t||(parts(S).length?'Drag a part to move it or pull it off, or the background to turn.':'Drag a part from the menu onto the frame, or tap one to add it.');h.append(b);if(t)flash=setTimeout(()=>say(),ms)};
function lines(){const n={},L=LEGS[S.h],F=FRAMES[S.f];for(const id of parts(S))n[kind(id)]=(n[kind(id)]||0)+1;
  const fr=F.price?[[F.name,F.price,F.url],[`IGT ${L[0]} Height ${S.h}mm Leg Set × 2`,L[1]*2,L[2]]]:[[`IGT 4 Unit ${L[0]} Set (frame and four legs)`,...SETS[S.h]]];
  return[...fr,...Object.entries(n).map(([k,c])=>[PARTS[k].name+(c>1?` × ${c}`:''),PARTS[k].price==null?null:PARTS[k].price*c,PARTS[k].url])]}
const others=id=>({...S,edge:S.edge.filter(e=>e.id!=id)});
function nextSide(id){const e=S.edge.find(q=>q.id==id),kd=kind(id),L=PARTS[kd].sides,i=L.indexOf(e.side);for(let j=1;j<L.length;j++){const side=L[(i+j)%L.length],p=freeP(others(id),kd,side,e.p);if(p!=null)return{side,p}}return null}
function nudge(id,d){const e=S.edge.find(q=>q.id==id),kd=kind(id),lim=(sideLen(S.f,e.side)-PARTS[kd].edge)/2;for(let x=e.p+d*50;Math.abs(x)<=lim+50;x+=d*50){const p=freeP(others(id),kd,e.side,x);if(p!=null&&(p-e.p)*d>1)return p}return null}
const btn=(a,label,sign,off)=>`<button data-a="${a}" aria-label="${label}" ${off?'disabled':''}>${sign}</button>`;
function rowHtml(r){const o=row(S,r);let h='',run=0;const end=()=>{if(run)h+=`<li class="gap"><div>Open space<small>${un(run/2)}</small></div></li>`;run=0};
  o.forEach((id,i)=>{if(isGap(id)){run++;return}end();const p=PARTS[kind(id)],t=S.cov[id];
    h+=`<li class="${id==sel?'sel':''}" data-id="${id}"><div>${p.name}<small>${un(p.u)}</small></div>${btn(-1,`Move ${p.name} left`,'←',!i)}${btn(1,`Move ${p.name} right`,'→',i==o.length-1)}${btn('x',`Remove ${p.name}`,'×')}</li>`;
    if(t)h+=`<li class="on ${t==sel?'sel':''}" data-id="${t}"><div>Stainless Tray<small>Resting on top</small></div>${btn('x','Remove the tray on top','×')}</li>`;
    else if(isMesh(id))h+=`<li class="on" data-id="${id}"><button class="put" data-a="cover">Put a steel tray on top, ${usd(PARTS.tray.price)}</button></li>`});end();return h}
function panel(){
  const o=S.order, left=open_(), F=FRAMES[S.f], H=S.hang, all=parts(S);
  $('fill').textContent=left==F.slots?'Empty':left?`${F.slots-left} of ${F.slots} units`:'Full';
  $('frames').innerHTML=Object.entries(FRAMES).map(([k,f])=>`<button id="f-${k}" data-f="${k}" aria-pressed="${S.f==k}" ${used(o)>f.slots||(H&&f.slots<3)||!inFrame(S,k)?`disabled title="Remove parts first"`:''}>${f.label}<span>${f.sub}</span></button>`).join('');
  $('legs').innerHTML=Object.entries(LEGS).map(([h,s])=>`<button id="h${h}" data-h="${h}" aria-pressed="${S.h==h}" ${H&&h<PARTS[kind(H.id)].minLeg?`disabled title="Too short for the hanging rack"`:''}>${h}<span>${s[0]}</span></button>`).join('');
  $('order').innerHTML=rowHtml('top');
  $('underbox').hidden=!H;
  if(H){const p=PARTS[kind(H.id)];$('under').innerHTML=`<li class="${H.id==sel?'sel':''}" data-id="${H.id}"><div>${p.name}<small>2 units wide</small></div>${btn(-1,`Move ${p.name} left`,'←',H.hx<=0)}${btn(1,`Move ${p.name} right`,'→',H.hx>=maxHx(S.f))}${btn('x',`Remove ${p.name}`,'×')}</li>`+(isRack(H)?['up','low'].filter(v=>H[v]).map(v=>{const n=shelfName(H,v),i=slotOf(H,v),b=(d,w)=>`<button data-lv="${v}" data-d="${d}" aria-label="${w} the ${n.toLowerCase()}" ${canSlot(v,i+d,H)?'':'disabled'}>${d<0?'↑':'↓'}</button>`;return`<li class="lvl"><div>${n}<small>${SLOT[i]}</small></div>${b(-1,'Raise')}${b(1,'Lower')}${lone(H)?'':`<button data-cut="${v}" aria-label="Remove the ${n.toLowerCase()}">×</button>`}</li>${rowHtml(v)}`}).join('')+(lone(H)?'<li class="on"><button class="put" data-shelf>Put the second shelf back</button></li>':''):'')}
  $('edgebox').hidden=!S.edge.length;
  $('edge').innerHTML=S.edge.map(e=>{const p=PARTS[kind(e.id)],lr=e.side=='left'||e.side=='right',lim=(sideLen(S.f,e.side)-p.edge)/2,nx=nextSide(e.id);
    return`<li class="${e.id==sel?'sel':''}" data-id="${e.id}"><div>${p.name}<small>On the ${e.side}</small></div>${btn(-1,`Move ${p.name} left`,'←',lr||nudge(e.id,-1)==null)}${btn(1,`Move ${p.name} right`,'→',lr||nudge(e.id,1)==null)}${btn('x',`Remove ${p.name}`,'×')}</li>`
     +(e.box?`<li class="on ${e.box==sel?'sel':''}" data-id="${e.box}"><div>Stainless Box Half Unit<small>In the hanger</small></div>${btn('x','Remove the box from the hanger','×')}</li>`:kind(e.id)=='hanger'?`<li class="on" data-id="${e.id}"><button class="put" data-a="box">Add a half box, ${usd(PARTS.box.price)}</button></li>`:'')
     +(nx?`<li class="on" data-id="${e.id}"><button class="put" data-a="side">Move to the ${nx.side}</button></li>`:'')}).join('');
  $('warn').hidden=!clash(S);$('warn2').hidden=!tight(S);
  const L=lines();$('parts').innerHTML=L.map(r=>`<tr><td>${r[2]?`<a href="${link(r[2])}">${r[0]}</a>`:r[0]}</td><td>${r[1]==null?'Not sold in US store':usd(r[1])}</td></tr>`).join('');$('total').textContent=usd(L.reduce((a,r)=>a+r[1],0));
  const has=(...k)=>all.some(i=>k.includes(kind(i)));
  $('lids').hidden=!has('box');$('lit').hidden=$('gas').hidden=!has('burner','dbl');$('optbox').hidden=!has('box','burner','dbl');
  for(const k of['lids','lit','gas'])$(k).setAttribute('aria-pressed',S[k]);
  $('undo').disabled=!past.length;$('clear').disabled=$('share').disabled=!all.length;
  for(const b of tiles){const n=all.filter(i=>kind(i)==b.dataset.k).length;b.lastChild.textContent=n||'';b.setAttribute('aria-disabled',!canAdd(S,b.dataset.k))}
  $('framenow').textContent=`${F.label}, ${F.sub.toLowerCase()}`;$('legsnow').textContent=`${S.h} mm, ${LEGS[S.h][0].toLowerCase()}`;
}
// once a shared build is changed it is yours, so the link leaves the address bar
const save=()=>{if(!window.claude&&location.search)history.replaceState(null,'',location.pathname);window.claude?.hot?.snapshot?.(()=>S);try{localStorage.setItem('igt-build-v2',JSON.stringify(S))}catch{}};
// live=true updates the picture during a drag without adding an undo step
function set(p,live){if(!live){past.push(S);if(past.length>60)past.shift()}S={...S,...p};panel();sync();if(!live){save();say()}}
const why=kd=>PARTS[kd].edge?(FRAMES[S.f].slots<PARTS[kd].minSlots?`The ${PARTS[kd].name} needs a three or four-unit frame.`:`No room left on the edge for the ${PARTS[kd].name}.`):PARTS[kd].hang?cantHang(S,kd):`No room for the ${PARTS[kd].name}. It needs ${un(PARTS[kd].u).toLowerCase()}.`;
function addPart(kd){if(!canAdd(S,kd))return say(why(kd));const id=newId(parts(S),kd);let s=null,fuel=false;const eh=S.edge.find(e=>kind(e.id)=='hanger'&&!e.box);
  if(PARTS[kd].edge)s={...S,edge:spotFor(S,kd,id)};
  else if(kd=='box'&&eh&&(sel==eh.id||!rowsOf(S).some(r=>insertAt(row(S,r),id,null))))s={...S,edge:S.edge.map(e=>e==eh?{...e,box:id}:e)};
  else if(PARTS[kd].hang){for(let hx=maxHx(S.f);hx>=0&&(!s||clash(s));hx--)s={...S,hang:newHang(id,kd,hx)}}
  else{let rs=rowsOf(S).filter(r=>accepts(r,kd));if(sel&&(sel==S.hang?.id||['up','low'].includes(rowOf(S,sel))))rs=[...rs.slice(1),'top']; // keep filling the rack once it is selected
    for(const r of rs){const o=insertAt(row(S,r),id,null);if(!o)continue;s=settle(withRow(S,r,o));
      // try the other places in the row before giving up on it
      for(let x=-500;!s&&r=='top'&&x<=500;x+=125){const q=insertAt(row(S,r),id,x);s=q&&settle(withRow(S,r,q))}
      if(s)break;fuel=true}
    if(!s&&fuel&&!(kd=='tray'&&bare(S).length))return say(NOFUEL+' Move what\'s on the front first.')
    if(!s)s={...S,cov:{...S.cov,[bare(S)[0]]:id}}}
  sel=id==s.cov?.[Object.keys(s.cov).find(m=>s.cov[m]==id)]&&sel?sel:id;set(s);if(clash(S)&&(kd=='dbl'||PARTS[kd].hang))say('The fuel canisters hit the hanging part here.')}
function remove(id){sel=null;const t=S.cov[id],r=rowOf(S,id);
  if(t&&r){const o=row(S,r).map(i=>i==id?t:i);return set(prune(withRow(S,r,o)))} // the tray drops into the slot
  set(prune(take(S,id)))}

const CATS={stoves:['burner','grill','dbl','bbq'],surfaces:['bamboo','bambooW','tray','trayH','board','extL','extS'],accessories:['box','deep','shallow','rack','shelf','hanger','paper']};
for(const c in CATS)$('c-'+c).lastElementChild.innerHTML=CATS[c].map(k=>{const p=PARTS[k];return`<button id="t-${k}" data-k="${k}"><i></i><span>${p.name}</span><small>${p.edge?'On the edge':p.hang?'Under frame':un(p.u)}, ${p.price==null?'no US price':usd(p.price)}</small><b></b></button>`}).join('');
const tiles=[...document.querySelectorAll('.tiles button')];
$('frames').onclick=e=>{const f=e.target.closest('button')?.dataset.f;if(!f||f==S.f)return;const n=inFrame(S,f);if(!n)return;const hang=S.hang&&{...S.hang,hx:Math.min(S.hang.hx,Math.max(0,maxHx(f)))};set({f,order:n.order,hang,edge:n.edge});$('f-'+f).focus()};
$('legs').onclick=e=>{const b=e.target.closest('button');if(b){set({h:+b.dataset.h});$('h'+S.h).focus()}};
for(const list of[$('order'),$('under'),$('edge')])list.onclick=e=>{const cut=e.target.closest('[data-cut]')?.dataset.cut;if(cut){sel=S.hang.id;set({hang:null,...dropShelf(S,cut)});list.querySelector('[data-shelf]').focus();return}
  if(e.target.closest('[data-shelf]')){set({hang:addShelf(S.hang)});list.querySelector('[data-cut]').focus();return}
  const L=e.target.closest('button[data-lv]');if(L){const v=L.dataset.lv,d=+L.dataset.d,q=v=='up'?'pu':'pl';set({hang:toSlot(S.hang,v,S.hang[q]+d)});const n=x=>list.querySelector(`[data-lv="${v}"][data-d="${x}"]:enabled`);(n(d)||n(-d))?.focus();return}
  const li=e.target.closest('li[data-id]');if(!li)return;const id=li.dataset.id,a=e.target.closest('button')?.dataset.a;
  if(!a){sel=id;panel();return}if(a=='x')return remove(id);
  if(a=='cover')return set({cov:{...S.cov,[id]:newId(parts(S),'tray')}});
  const ed=S.edge.find(q=>q.id==id),upd=c=>set({edge:S.edge.map(q=>q.id==id?{...q,...c}:q)});
  if(a=='box')return upd({box:newId(parts(S),'box')});if(a=='side'){sel=id;return upd(nextSide(id))}
  sel=id;if(ed)upd({p:nudge(id,+a)});else if(S.hang?.id==id)set({hang:{...S.hang,hx:S.hang.hx+ +a}});
  else{const r=rowOf(S,id),o=[...row(S,r)],i=o.indexOf(id),j=i+ +a;let n=null;for(let q=i,t=j;!n&&t>=0&&t<o.length;q=t,t+= +a){[o[q],o[t]]=[o[t],o[q]];n=settle(withRow(S,r,norm(o)))} // hop past a spot where the canister has no room
   n?set(n):(panel(),say(NOFUEL+' Move what\'s on the front first.'))}
  const q=list.querySelector(`[data-id="${id}"]`);(q.querySelector(`[data-a="${a}"]:enabled`)||q.querySelector('button:enabled')).focus()};
for(const k of['lids','lit','gas'])$(k).onclick=()=>set({[k]:!S[k]});
$('clear').onclick=()=>{sel=null;set({order:norm(gaps(FRAMES[S.f].slots*2)),hang:null,cov:{},edge:[]})};
$('undo').onclick=()=>{if(past.length){S=past.pop();panel();sync();save();say()}};
$('copy').onclick=async()=>{const L=lines(),t=L.map(r=>r[1]==null?`${r[0]}: not sold in the US store, not in the total`:`${r[0]}: ${usd(r[1])}\n${link(r[2])}`).join('\n')+`\nTotal: ${$('total').textContent}`;let ok=true;try{await navigator.clipboard.writeText(t)}catch{ok=false}$('copy').textContent=ok?'Copied':'Copying was blocked here';setTimeout(()=>$('copy').textContent='Copy parts list',1800)};


// ---------- light and dark ----------
const root=document.documentElement,isDark=()=>root.dataset.theme=='dark';
const themed=()=>{$('dark').setAttribute('aria-checked',isDark())};
$('dark').onclick=()=>{const t=isDark()?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('igt-theme',t)}catch{}};
new MutationObserver(themed).observe(root,{attributeFilter:['data-theme']});themed();

// ---------- sharing ----------
$('share').onclick=async()=>{if(window.claude)return say('Share links start working once the builder is on its own website.');
  const url=location.origin+location.pathname+'?b='+encode(S),done=t=>{$('share').textContent=t;setTimeout(()=>$('share').textContent='Share this build',2200)};
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{return await navigator.share({title:document.title,url})}catch(e){if(e.name=='AbortError')return}
  try{await navigator.clipboard.writeText(url);done('Link copied')}catch{$('linkbox').hidden=false;$('link').value=url;$('link').focus();$('link').select()}};
let mine=null;const keepMine=s=>{mine=s;try{s?sessionStorage.setItem('igt-mine',JSON.stringify(s)):sessionStorage.removeItem('igt-mine')}catch{}$('shared').hidden=!s};
$('back').onclick=()=>{sel=null;set({...mine});keepMine(null)};
// opening a link shows that build; your own stays one tap away
function openLink(own){const c=window.claude?null:new URLSearchParams(location.search).get('b');
  if(!c){try{const m=JSON.parse(sessionStorage.getItem('igt-mine'));if(m)keepMine(clean(m))}catch{}return[own,'']}
  const s=decode(c);if(!s){history.replaceState(null,'',location.pathname);return[own,'That link is incomplete or damaged. Ask for it to be sent again.']}
  if(parts(own).length&&encode(own)!=encode(s))keepMine(own);return[s,'This is a shared build. Change anything you like, the original stays as it was.']}
// ---------- 3D: 1 scene unit = 100 mm ----------
let startTrayDrag=null;
function start3d(){
const k=.01, stage=$('stage');
const R=new T.WebGLRenderer({antialias:true,alpha:true});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.7;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(30,1,.5,200);
scene.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(R),.03).texture;
const sun=new T.DirectionalLight(0xfff1dc,1.7);sun.position.set(-7,17,8);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=5;
Object.assign(sun.shadow.camera,{left:-10,right:10,top:11,bottom:-9,near:1,far:45});scene.add(sun);

// textures
const tex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(...rep);return t};
const rnd=(a,b)=>a+Math.random()*(b-a);
const brush=tex(512,512,(g,w,h)=>{g.fillStyle='#b4b4b4';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=rnd(150,215)|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(rnd(-200,w),rnd(0,h),rnd(80,420),1)}});
// strips run across the short side, with darker growth nodes
const bam=tex(1024,1434,(g,w,h)=>{const n=23,s=h/n;for(let i=0;i<n;i++){const y=i*s;g.fillStyle=`hsl(${rnd(28,32)} ${rnd(31,37)}% ${rnd(42,48)}%)`;g.fillRect(0,y,w,s+1);
  for(let j=0;j<34;j++){g.fillStyle=Math.random()<.6?`rgba(105,62,24,${rnd(.02,.12)})`:`rgba(255,222,170,${rnd(.02,.1)})`;g.fillRect(rnd(-300,w),y+rnd(0,s-2),rnd(200,900),rnd(1,3))}
  for(const X of[rnd(0,w*.45),rnd(w*.5,w)]){const q=g.createRadialGradient(X,y+s/2,2,X,y+s/2,46);q.addColorStop(0,'rgba(70,36,14,.17)');q.addColorStop(1,'rgba(70,36,14,0)');g.save();g.beginPath();g.rect(X-50,y+1,100,s-2);g.clip();g.fillStyle=q;g.fillRect(X-50,y,100,s);for(let j=0;j<30;j++){g.fillStyle=`rgba(60,30,12,${rnd(.05,.16)})`;g.fillRect(X+rnd(-26,20),y+rnd(1,s-2),rnd(4,12),1)}g.restore()}
  g.fillStyle='rgba(84,48,18,.28)';g.fillRect(0,y,w,1.5)}});
bam.colorSpace=T.SRGBColorSpace;
const pale=tex(512,732,(g,w,h)=>{g.fillStyle='#d2b98f';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?`rgba(150,112,66,${rnd(.02,.09)})`:`rgba(255,240,210,${rnd(.02,.1)})`;g.fillRect(rnd(0,w),rnd(-300,h),rnd(1,4),rnd(120,700))}});pale.colorSpace=T.SRGBColorSpace;
const mesh=tex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=11;g.strokeRect(0,0,w,h);g.strokeStyle='#aaa';g.lineWidth=5;g.strokeRect(0,0,w,h)},[22,29]);
const braid=tex(16,16,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#111');q.addColorStop(.5,'#fff');q.addColorStop(1,'#111');g.fillStyle=q;g.fillRect(0,0,w,h)},[58,1]);
const M=(color,metalness,roughness,x)=>new T.MeshStandardMaterial({color,metalness,roughness,...x});
const steel=M(0xa3a7a7,1,.5,{roughnessMap:brush}), bright=M(0xa2a5a4,1,.24), alu=M(0x8f9497,.9,.42), nylon=M(0x17191a,.05,.52),
 tube=M(0xd4d6d5,1,.14), rodM=M(0xc9c9c6,1,.18), inside=M(0x868a89,1,.42,{side:T.DoubleSide}), dark=M(0x0c0d0d,.2,.8), rivet=M(0x4d5254,.9,.4),
 cream=M(0xe2cfa6,.1,.75), bronze=M(0x4a2f1f,.75,.5), gold=M(0xa98a45,.75,.34), hose=M(0x9b968b,.95,.38,{bumpMap:braid,bumpScale:2.5}), wood=M(0xffffff,0,.6,{map:bam}),
 birch=M(0xffffff,0,.7,{map:pale}), cast=M(0x23282c,.45,.5), enamel=M(0x121314,.2,.28), mint=M(0x9fb3ab,.35,.38), rust=M(0x6b5445,.85,.42),
 net=M(0xb9bdbd,.95,.35,{map:mesh,transparent:true,alphaTest:.35,side:T.DoubleSide});
const add=(g,geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x*k,y*k,z*k);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const rbox=(w,h,d,r=2)=>new RoundedBoxGeometry(w*k,h*k,d*k,3,Math.min(r,h/2.1)*k);
const box=(w,h,d)=>new T.BoxGeometry(w*k,h*k,d*k);
const cyl=(a,b,h,s=32)=>new T.CylinderGeometry(a*k,b*k,h*k,s);
const lathe=(p,n=64)=>new T.LatheGeometry((p[0][1]>p.at(-1)[1]?[...p].reverse():p).map(([r,y])=>new T.Vector2(r*k,y*k)),n);
const wire=(g,pts,r,mat=rodM,bend=4)=>{const p=new T.CurvePath(),v=pts.map(q=>new T.Vector3(...q).multiplyScalar(k));let from=v[0];
  for(let i=1;i<v.length-1;i++){const c=v[i],e=Math.min(bend*k,c.distanceTo(from)/2,c.distanceTo(v[i+1])/2),A=c.clone().lerp(from,e/c.distanceTo(from)),B=c.clone().lerp(v[i+1],e/c.distanceTo(v[i+1]));p.add(new T.LineCurve3(from,A));p.add(new T.QuadraticBezierCurve3(A,c,B));from=B}
  p.add(new T.LineCurve3(from,v.at(-1)));for(const e of[v[0],v.at(-1)])add(g,new T.SphereGeometry(r*k,10,8),mat).position.copy(e);
  return add(g,new T.TubeGeometry(p,Math.max(8,pts.length*18),r*k,10),mat)};
// flat sheet with rounded corners; its top face sits at y=0
const outline=(w,d,r)=>{const s=new T.Shape(),W=w/2,D=d/2;s.moveTo(-W+r,-D);s.lineTo(W-r,-D);s.absarc(W-r,-D+r,r,-Math.PI/2,0);s.lineTo(W,D-r);s.absarc(W-r,D-r,r,0,Math.PI/2);s.lineTo(-W+r,D);s.absarc(-W+r,D-r,r,Math.PI/2,Math.PI);s.lineTo(-W,-D+r);s.absarc(-W+r,-D+r,r,Math.PI,Math.PI*1.5);return s};
const hole=(r,x=0,y=0)=>new T.Path().absarc(x,y,r,0,Math.PI*2,true);
const slot=(w,h,x,y)=>{const p=new T.Path(),r=w/2,q=h/2-r;p.absarc(x,y+q,r,0,Math.PI);p.absarc(x,y-q,r,Math.PI,Math.PI*2);p.closePath();return p};
const sheet=(s,t,b=.5)=>{const g=new T.ExtrudeGeometry(s,{depth:Math.max(.01,t-2*b),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:2,curveSegments:40});g.translate(0,0,-(t-b));g.scale(k,k,k);
  const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/2.5+.5,p.getY(i)/3.6+.5);g.rotateX(-Math.PI/2);return g};


const foot=lathe([[0,0],[14.5,0],[16,1.5],[16,13],[14.5,15],[11.5,16],[11.5,21],[14.6,22],[14.6,27],[13,27.6]],40);
// parts
const lids=[], flames=[], gas=[], ids=new Map();
const thin=(g,pts,r=1.5,bend=6)=>{const p=new T.CurvePath(),v=pts.map(q=>new T.Vector3(...q).multiplyScalar(k));let from=v[0];for(let i=1;i<v.length-1;i++){const c=v[i],e=Math.min(bend*k,c.distanceTo(from)/2,c.distanceTo(v[i+1])/2),A=c.clone().lerp(from,e/c.distanceTo(from)),B=c.clone().lerp(v[i+1],e/c.distanceTo(v[i+1]));p.add(new T.LineCurve3(from,A));p.add(new T.QuadraticBezierCurve3(A,c,B));from=B}p.add(new T.LineCurve3(from,v.at(-1)));return add(g,new T.TubeGeometry(p,pts.length*12,r*k,6),rodM)};
// welded wire basket: heavy rim, lengthwise wires hooked over the short ends, cross wires below
const basket=(g,h,cross)=>{const w=244,d=356,x0=112,z0=165;
 const rim=[...outline(w-6,d-6,9).getSpacedPoints(120)].slice(0,-1).map(p=>new T.Vector3(p.x*k,-.012,p.y*k));add(g,new T.TubeGeometry(new T.CatmullRomCurve3(rim,true),240,.032,10,true),rodM);
 for(let i=0;i<15;i++){const x=-105+i*15;thin(g,[[x,2.5,-d/2+1],[x,-3,-z0],[x,-h,-z0+3],[x,-h,z0-3],[x,-3,z0],[x,2.5,d/2-1]])}
 for(let i=0;i<cross;i++){const z=-z0+22+i*(2*z0-44)/(cross-1);thin(g,[[-x0-4,-2,z],[-x0,-h+2.5,z],[x0,-h+2.5,z],[x0+4,-2,z]])}
 for(const q of[-1,1])thin(g,[[-x0,-14,q*(z0+1)],[x0,-14,q*(z0+1)]],2);if(cross<6)for(const q of[-1,1])thin(g,[[q*(x0+2),-14,-z0],[q*(x0+2),-14,z0]],2)};
const roll=M(0xf1efe9,0,.95), core=M(0xa88455,0,.9);
// block that slides into the slot along the outside of a rail
const joint=(g,x,mat)=>{add(g,rbox(36,30,28,2.5),mat,x,-15,17);add(g,box(36,3.6,6),mat,x,-10.5,0);add(g,cyl(5,5,1,20),dark,x,.1,17)};
const extension=(g,L,c)=>{add(g,sheet(outline(L,218,17),12,1.3),wood,0,0,111.5);for(const q of[-1,1]){add(g,rbox(22,17,44,1.5),alu,q*c,-20.6,24);add(g,box(22,3.6,8),alu,q*c,-10.5,-.5);add(g,box(22,9,3),alu,q*c,-12,2.6)}};
// upright sheet whose outline is drawn in depth (z) and height (y)
const side=(s,t)=>{const G=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:20});G.translate(0,0,-t/2);G.scale(k,k,k);G.rotateY(-Math.PI/2);return G};
const slot2=(w,h,x,y)=>{const p=new T.Path(),r=h/2,q=w/2-r;p.absarc(x+q,y,r,-Math.PI/2,Math.PI/2);p.absarc(x-q,y,r,Math.PI/2,Math.PI*1.5);p.closePath();return p};
const flame=(g,x,y,z,R,n)=>{const f=new T.Group();g.add(f);flames.push(f);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,m=new T.Mesh(new T.ConeGeometry(.034,.25,10,1,true),i%2?fireA:fireB);m.position.set(x*k+Math.cos(a)*R*k,y*k,z*k+Math.sin(a)*R*k);m.rotation.set(Math.sin(a)*.55,0,-Math.cos(a)*.55);f.add(m)}const l=new T.PointLight(0x4d95ff,5,4);l.position.set(x*k,.05,z*k);f.add(l)};
const fire=c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}),fireA=fire(0x3f8cff),fireB=fire(0x77c4ff);
// folded steel cover: flat top, round finger hole, edges turned down
const cover=(g,w,d,h,r)=>{const s=outline(w,d,1.5);s.holes.push(hole(r));add(g,sheet(s,1.2),steel);
  for(const q of[-1,1]){add(g,box(w-2,h,1),steel,0,-h/2-.6,q*(d/2-.7));add(g,box(1,h*.45,d-2),steel,q*(w/2-.7),-h*.225-.6,0);
   add(g,box(1,h*.55,d-96),steel,q*(w/2-.7),-h*.725-.6,0);for(const z of[-1,1])add(g,box(1,h*.55,34),steel,q*(w/2-.7),-h*.725-.6,z*(d/2-18))}};
const make={
 tray(g){cover(g,249,358,11.5,16)},
 trayH(g){cover(g,124,358,11.5,16)},
 bamboo(g,W=124.5){const s=new T.Shape(),D=179,r=10,n=15;s.moveTo(-W+r,-D);s.lineTo(W-r,-D);s.absarc(W-r,-D+r,r,-Math.PI/2,0);s.lineTo(W,D-r);s.absarc(W-r,D-r,r,0,Math.PI/2);s.lineTo(-W+r,D);s.absarc(-W+r,D-r,r,Math.PI/2,Math.PI);s.lineTo(-W,n);s.absarc(-W,0,n,Math.PI/2,-Math.PI/2,true);s.lineTo(-W,-D+r);s.absarc(-W+r,-D+r,r,Math.PI,Math.PI*1.5);
  add(g,sheet(s,12,1),wood)},
 box(g){const w=124,d=358,bw=114,bd=326,h=125,t=1.2,R=9;
  // one sheet bent into the ends and base, with a rounded fold
  const p=new T.Shape(),b=bd/2,i=t;p.moveTo(-b,0);p.lineTo(-b,-h+R);p.absarc(-b+R,-h+R,R,Math.PI,Math.PI*1.5);p.lineTo(b-R,-h);p.absarc(b-R,-h+R,R,-Math.PI/2,0);p.lineTo(b,0);p.lineTo(b-i,0);p.lineTo(b-i,-h+R);p.absarc(b-R,-h+R,R-i,0,-Math.PI/2,true);p.lineTo(-b+R,-h+i);p.absarc(-b+R,-h+R,R-i,-Math.PI/2,-Math.PI,true);p.lineTo(-b+i,0);
  const G=new T.ExtrudeGeometry(p,{depth:bw,bevelEnabled:false,curveSegments:12});G.translate(0,0,-bw/2);G.scale(k,k,k);G.rotateY(Math.PI/2);add(g,G,steel,0,-3,0);
  const q=new T.Shape();q.moveTo(-b,0);q.lineTo(-b,-h+R);q.absarc(-b+R,-h+R,R,Math.PI,Math.PI*1.5);q.lineTo(b-R,-h);q.absarc(b-R,-h+R,R,-Math.PI/2,0);q.lineTo(b,0);
  for(const s of[-1,1]){const S=new T.ExtrudeGeometry(q,{depth:t,bevelEnabled:false,curveSegments:12});S.scale(k,k,k);S.rotateY(Math.PI/2);add(g,S,steel,s>0?bw/2:-bw/2-t,-3,0);
   for(const z of[-1,1])for(let n=0;n<5;n++)add(g,cyl(n%2?1:2.6,n%2?1:2.6,.3,14),rivet,s*(bw/2+t),-22-n*18,z*(b-8)).rotation.z=Math.PI/2;
   add(g,box(bw,1.2,(d-bd)/2+1),steel,0,-3.2,s*(d+bd)/4)}
  const l=new T.Group();g.add(l);cover(l,w,d,9,16.5);l.userData.shade=add(l,cyl(20,20,.4),dark,0,-4,0);lids.push(l)},
 burner(g){const w=249,d=358,e=11,dp=18,fz=94,W=w-2*e;
  // shallow pan: flat rims, sloped ends, flat middle with an opening for the burner bowl
  for(const s of[-1,1]){add(g,box(e,1.2,d),bright,s*(w-e)/2,-.6,0);add(g,box(1.2,11,d),bright,s*(w/2-.6),-6,0);add(g,box(w,1.2,9),bright,0,-.6,s*(d/2-4.5));add(g,box(w,9,1.2),bright,0,-5,s*(d/2-.6));
   const side=new T.Shape([[-(d/2-9),0],[d/2-9,0],[fz,-dp],[-fz,-dp]].map(q=>new T.Vector2(...q))),G=new T.ExtrudeGeometry(side,{depth:1,bevelEnabled:false});G.scale(k,k,k);G.rotateY(Math.PI/2);add(g,G,bright,s*W/2-(s>0?1:0),0,0);
   const run=d/2-9-fz,len=Math.hypot(run,dp),sl=outline(W,len,.6);
   for(const x of[-26,26])sl.holes.push(slot(8,26,x,s*(len/2-20)*-1));for(const x of[-78,78])sl.holes.push(slot(8,14,x,s*(len/2-26)*-1));
   const m=add(g,sheet(sl,1,0),steel,0,-dp/2,s*(fz+run/2));m.rotation.x=-s*Math.atan2(dp,run)}
  const f=outline(W,2*fz,.6),c=new T.Path(),R=83,A=Math.acos(76/R);c.absarc(0,0,R,A,Math.PI-A);c.absarc(0,0,R,Math.PI+A,Math.PI*2-A);c.closePath();f.holes.push(c);add(g,sheet(f,1,0),steel,0,-dp,0);
  // bowl, inner reflector and vents
  add(g,lathe([[24,-42],[48,-41],[56,-37],[78,-28],[88,-19.5],[90,-19.2]],96),inside);add(g,lathe([[24,-39],[46,-38],[55,-35.5]],72),bright).material.side=T.DoubleSide;
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,v=add(g,new T.TorusGeometry(.655,.034,6,16,.42),dark,0,-32.4,0);v.rotation.set(-Math.PI/2,0,a-.21);v.scale.z=.45}
  // head: ridged bronze ring and pale ceramic cap
  add(g,cyl(29,31,26,48),bronze,0,-27,0);for(let i=0;i<48;i++){const a=i/48*Math.PI*2;add(g,box(3,17,1.5),bronze,Math.cos(a)*31.4,-22,Math.sin(a)*31.4).rotation.y=-a}
  add(g,lathe([[0,-11.4],[22,-11.6],[26,-12.6],[27,-15]],48),cream);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(g,box(5,.3,1),bronze,Math.cos(a)*16,-11.3,Math.sin(a)*16).rotation.y=-a}
  add(g,cyl(1.3,1.3,20,8),cream,0,-22,37);
  // valve block below
  add(g,rbox(34,14,74,2),rivet,0,-50,10);add(g,cyl(5,5,14,20),gold,0,-50,53).rotation.x=Math.PI/2;
  // pot support: four long rods, the middle two pinched toward the flame, on two bent cross wires
  const y=4;for(const s of[-1,1]){wire(g,[[s*80,y,-150],[s*80,y,150]],2.6);
   wire(g,[[s*26.5,y,-167],[s*26.5,y,-42],[s*10,y,0],[s*26.5,y,42],[s*26.5,y,167]],2.6,rodM,9);
   wire(g,[[-82,y-4.6,s*117],[-26,y-4.6,s*117],[-20,y-4.6,s*117],[0,y-4.6,s*101],[20,y-4.6,s*117],[82,y-4.6,s*117]],2.6,rodM,7);
   for(const x of[-1,1])wire(g,[[x*80,y-4.6,s*117],[x*80,-11,s*117]],2.4)}
  // regulator clipped to the outside of the front rail, canister below it, hose passing under the rail
  const fuel=new T.Group();g.add(fuel);gas.push(fuel);const cz=254+25, ry=-30;
  add(fuel,rbox(45,56,1.6,.7),bright,0,-37,254+2);add(fuel,box(40,1.4,7),bright,0,-10.2,254-1.5);add(fuel,box(22,16,8),nylon,0,ry,cz-19);
  const h=new T.CatmullRomCurve3([[0,-50,58],[-6,-53,85],[-40,-60,140],[-72,-60,200],[-76,-50,250],[-54,-35,cz+6],[-30,ry+1,cz+4],[-22,ry+1,cz+4]].map(q=>new T.Vector3(...q).multiplyScalar(k)));
  add(fuel,new T.TubeGeometry(h,140,.056,14),hose);
  add(fuel,rbox(44,22,34,4),nylon,0,ry,cz);add(fuel,rbox(16,12,14,3),nylon,-24,ry+1,cz+4);add(fuel,cyl(17,17,14,24),nylon,0,ry+18,cz);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(fuel,box(2,12,3),nylon,Math.cos(a)*17,ry+18,cz+Math.sin(a)*17).rotation.y=-a}
  add(fuel,rbox(9,8,8,1.5),cream,25,ry,cz);add(fuel,cyl(15,15,8,32),bright,0,ry-15,cz);
  add(fuel,lathe([[14,0],[24,-3],[42,-13],[52,-26],[55,-40],[55,-162],[54,-164]],64),gold,0,ry-18,cz);add(fuel,lathe([[54,-163],[56.5,-163.5],[56.5,-167],[54,-168],[0,-165]],64),bright,0,ry-18,cz);
  // flame
  flame(g,0,-10,0,38,40)},
 bambooW(g){make.bamboo(g,249.5)},
 deep(g){basket(g,125,11)},
 shallow(g){basket(g,40,4)},
 board(g){const w=229,d=356,t=19,y=6;for(const s of[-1,1])add(g,sheet(outline(w/2-.4,d,1.5),t,.8),birch,s*w/4,y,0);
  // latch on the long edge
  add(g,rbox(2,11,24,.8),bright,-w/2-1,y-10,0);add(g,cyl(4,4,9,20),bright,-w/2-3.5,y-9,0).rotation.x=Math.PI/2;
  const n=new T.Group();n.position.set(.12,(y+.2)*k,.1);n.rotation.y=.2;g.add(n);
  const b=new T.Shape();b.moveTo(-19,20);b.lineTo(-19,-60);b.bezierCurveTo(-18,-110,-4,-150,12,-165);b.lineTo(14,20);b.closePath();const G=new T.ExtrudeGeometry(b,{depth:1.6,bevelEnabled:false,curveSegments:24});G.scale(k,k,k);G.rotateX(Math.PI/2);G.translate(0,.05,0);add(n,G,bright,0,3,0);
  const hs=new T.Shape();hs.moveTo(14,18);hs.lineTo(14,120);hs.bezierCurveTo(14,140,-10,142,-14,128);hs.bezierCurveTo(-17,105,-2,95,-6,70);hs.bezierCurveTo(-9,50,-12,40,-11,18);hs.closePath();const F=new T.ExtrudeGeometry(hs,{depth:11,bevelEnabled:true,bevelSize:2.5,bevelThickness:2.5,bevelSegments:4,curveSegments:20});F.scale(k,k,k);F.rotateX(Math.PI/2);add(n,F,nylon,0,14,0);
  for(const z of[32,72,112])add(n,cyl(3,3,.6,20),bright,3,16.8,z)},
 grill(g){const W=249,D=358;
  for(const s of[-1,1]){add(g,box(1.6,44,D-4),bright,s*(W/2-3),-24,0);add(g,rbox(W-8,34,2,.8),steel,0,-30,s*(D/2-8));add(g,box(W,1.4,14),bright,0,-.7,s*(D/2-7));
   for(const z of[-1,1])add(g,sheet(outline(26,20,5),1.2),bright,s*(W/2-13),1.2,z*(D/2-10));
   add(g,cyl(7,7,1,24),dark,s*(W/2-1.8),-28,0).rotation.z=Math.PI/2}
  // cast plate: ribs run in from every edge and meet on a mitred line
  add(g,sheet(outline(238,344,12),9,2.5),cast,0,9,0);const rib=(w,d,x,z)=>add(g,rbox(w,3,d,1.4),cast,x,9.4,z);
  for(let z=-154;z<=154;z+=14){const a=Math.max(9,Math.abs(z)-50);if(a<104)for(const q of[-1,1])rib(110-a,5.5,q*(110+a)/2,z)}
  for(let x=-98;x<=98;x+=14){const a=62+Math.abs(x);if(a<158)for(const q of[-1,1])rib(5.5,163-a,x,q*(163+a)/2)}
  for(const z of[-26,26])add(g,rbox(9,1,20,.4),dark,0,9.1,z);
  // drip pan below
  const p=new T.Group();g.add(p);add(p,sheet(outline(196,300,16),2,.8),enamel,0,-92,0);for(const q of[-1,1]){add(p,rbox(2.5,26,286,1),enamel,q*106,-80,0).rotation.z=-q*.5;add(p,rbox(196,26,2.5,1),enamel,0,-80,q*156).rotation.x=q*.5}
  for(const q of[-1,1])for(const z of[-1,1])wire(g,[[q*100,-44,z*150],[q*100,-94,z*140]],2)},
 dbl(g){const W=498,D=358;
  for(const q of[-1,1]){add(g,box(W,1.4,16),steel,0,-.4,q*(D/2-8));add(g,box(12,1.4,D),steel,q*(W/2-6),-.4,0);add(g,box(1.4,74,D-22),steel,q*(W/2-8),-38,0);add(g,box(W-16,74,1.4),steel,0,-38,q*(D/2-11));add(g,rbox(W,5,5,1.5),bright,0,1.4,q*(D/2-3))}
  add(g,box(W-18,1.4,D-24),enamel,0,-46,0);
  // control panel hangs below the front rail
  const pz=D/2-9;for(const q of[-1,1]){add(g,cyl(13,14,12,32),nylon,q*121,-52,pz+7).rotation.x=Math.PI/2;add(g,rbox(3,16,5,1),bright,q*121,-52,pz+13)}add(g,rbox(140,34,2,.8),bright,0,-55,pz+2);wire(g,[[-42,-52,pz+3],[-42,-62,pz+9],[42,-62,pz+9],[42,-52,pz+3]],2.4);
  for(const q of[-1,1]){const c=q*121,b=new T.Group();b.position.x=c*k;g.add(b);
   add(b,lathe([[16,-46],[30,-44],[58,-36],[62,-33]],64),inside);add(b,lathe([[18,-40],[42,-30],[46,-24],[42,-21],[0,-20]],64),bronze);for(const R of[14,24,34])add(b,new T.TorusGeometry(R*k,.9*k,8,48),cast,0,-20,0).rotation.x=Math.PI/2;
   const y=6,rm=rust;for(const e of[-1,1]){wire(b,[[e*88,y,-150],[e*88,y,-70],[e*52,y,-32],[e*52,y,32],[e*88,y,70],[e*88,y,150]],2.8,rm,10);wire(b,[[0,y,e*150],[0,y,e*30]],2.8,rm);wire(b,[[-108,y-5,e*118],[108,y-5,e*118]],2.8,rm);wire(b,[[e*108,y-5,-118],[e*108,y-5,118]],2.8,rm);wire(b,[[e*108,y-5,0],[e*34,y,0]],2.8,rm);wire(b,[[-92,y-5,e*60],[92,y-5,e*60]],2.6,rm)}
   flame(b,0,-17,0,44,44);
   const f=new T.Group();b.add(f);gas.push(f);add(f,lathe([[0,0],[30,0],[42,-6],[49,-18],[50,-30],[50,-112],[45,-130],[30,-142],[12,-146]],56),mint,0,-78,40);add(f,rbox(26,12,18,2),gold,8,-230,40);wire(f,[[20,-230,40],[-50,-238,42],[-62,-190,60],[-60,-110,62],[-40,-76,60]],3.6,nylon,26)}
  // folding windscreen
  const back=add(g,sheet(outline(W-6,196,2),1.4),steel,0,100,-D/2+5);back.rotation.x=Math.PI/2;
  for(const q of[-1,1]){const w=new T.Shape([[0,0],[0,192],[150,120],[250,120],[250,0]].map(([x,y])=>new T.Vector2(x,y))),G=new T.ExtrudeGeometry(w,{depth:1.2,bevelEnabled:false});G.scale(k,k,k);G.rotateY(-Math.PI/2);const m=add(g,G,steel,q*(W/2-6),4,-D/2+8);m.rotation.y=q*.28;
   for(const y of[60,140])add(g,cyl(3,3,26,12),bright,q*(W/2-6),y,-D/2+9)}},
 bbq(g){const W=498,D=358,H=112;
  for(const q of[-1,1]){add(g,box(W,1.4,15),bright,0,-.6,q*(D/2-7.5));add(g,box(15,1.4,D),bright,q*(W/2-7.5),-.6,0);add(g,box(W-14,H,1.4),bright,0,-H/2,q*(D/2-10));
   // end walls with a row of air holes
   const s=outline(D-22,H,2);for(let i=0;i<5;i++)for(const e of[-1,1])s.holes.push(hole(5,e*(28+i*24),-18));const m=add(g,sheet(s,1.4,0),bright,q*(W/2-10),-H/2,0);m.rotation.set(0,Math.PI/2,0);m.rotation.order='YXZ';m.rotation.x=Math.PI/2;
   add(g,rbox(10,10,D-40,2),steel,q*(W/2-24),10,0);add(g,rbox(W-40,7,7,2),bright,0,16,q*(D/2-24))}
  add(g,box(W-16,1.4,D-22),steel,0,-H,0);
  const f=outline(W-60,D-60,8);for(let x=-190;x<=190;x+=38)for(let z=-110;z<=110;z+=44)f.holes.push(hole(4.5,x,z));add(g,sheet(f,1.2,0),steel,0,-62,0);
  for(const q of[-1,1]){const n=add(g,new T.PlaneGeometry(2.28,3.06),net,q*115,18,0);n.rotation.x=-Math.PI/2;const c=q*115;for(const e of[-1,1]){wire(g,[[c-113,18,e*153],[c+113,18,e*153]],2.4);wire(g,[[c+e*113,18,-153],[c+e*113,18,153]],2.4)}}
  // crank that raises the coal tray
  add(g,cyl(6,6,16,20),bright,0,-74,D/2-2).rotation.x=Math.PI/2;add(g,rbox(9,48,3,1),bright,0,-94,D/2+6);add(g,cyl(6.5,6.5,64,20),alu,0,-114,D/2+36).rotation.x=Math.PI/2},
 // two-level rack: end plates hook onto the rail ledges, flat posts carry two angle-iron frames
 rack(g){const W=538,D=366,low=-430;
  for(const q of[-1,1]){const s=new T.Shape([[-179,-7],[179,-7],[179,-13],[168,-14],[168,-62],[-168,-62],[-168,-14],[-179,-13]].map(p=>new T.Vector2(...p)));const h=new T.Path(),a=48,c=-37,R=10;h.absarc(a,c,R,-Math.PI/2,Math.PI/2);h.absarc(-a,c,R,Math.PI/2,Math.PI*1.5);h.closePath();s.holes.push(h);
   add(g,side(s,1.6),bright,q*247,0,0);
   for(const z of[-1,1]){const p=new T.Shape([[-13,-30],[13,-30],[13,-62],[8,-76],[8,low-18],[-8,low-18],[-8,-76],[-13,-62]].map(v=>new T.Vector2(...v)));for(const y of[-178,-300,-416])p.holes.push(slot(6.5,32,0,y));
    const G=new T.ExtrudeGeometry(p,{depth:2,bevelEnabled:false});G.scale(k,k,k);add(g,G,bright,q*(W/2-14),0,z*(D/2-1)-1);
    add(g,box(26,30,16),bright,q*(W/2-14),-46,z*(D/2-9));
    for(const y of[-40,-52])add(g,cyl(2.6,2.6,1.6,14),rivet,q*(W/2-14),y,z*(D/2+1.4)).rotation.x=Math.PI/2}}
  g.userData.lv={};for(const[v,y]of[['up',-185],['low',-430]]){const L=new T.Group();L.position.y=y*k;g.add(L);g.userData.lv[v]=L;
   for(const q of[-1,1]){add(L,box(W-26,22,1.6),bright,0,-9,q*(D/2-3));add(L,box(W-26,1.6,13),bright,0,-5,q*(D/2-9));add(L,box(1.6,22,D-8),bright,q*(W/2-8),-9,0);add(L,box(12,1.6,D-8),bright,q*(W/2-14),-5,0);
    for(const z of[-1,1])add(L,box(12,8,3),bright,q*(W/2-14),4,z*(D/2-.5))}}},
 // attachments are drawn for the front rail: x runs along it, z points outward
 extL(g){extension(g,546,152)},
 extS(g){extension(g,422,105)},
 hanger(g){const w=new T.Group(),j=new T.Group();g.add(w,j);g.userData.wire=w;g.userData.joint=j;j.visible=false;const y=-17;
  wire(w,[[-150,-20,-18],[-150,12,-18],[-150,12,-4],[-150,y,-3],[-165,y,14],[-165,y,157],[165,y,157],[165,y,14],[150,y,-3],[150,12,-4],[150,12,-18],[150,-20,-18]],3.6,rodM,9);add(w,rbox(44,5,9,1.5),rodM,0,y,157);
  for(const q of[-1,1])joint(j,q*150,alu)},
 paper(g){const w=new T.Group(),j=new T.Group();g.add(w,j);g.userData.wire=w;g.userData.joint=j;j.visible=false;for(const q of[-1,1])joint(j,q*150,alu);
  const py=-100,pz=108,by=-50,bz=36,hook=x=>[[x,-20,-18],[x,8,-18],[x,7,6],[x,-40,14],[x,by,bz-10]];
  // the left hook runs on as the arm that carries the prong; the right one stops at the cross bar
  wire(w,[...hook(-150),[-150,by-4,bz],[-150,py,pz+11],[118,py,pz+11],[118,py,pz-11],[-141,py+9,pz-14]],3,rodM,9);
  wire(w,[...hook(150),[147,by,bz],[-150,by,bz]],3,rodM,8);
  for(const q of[-1,1])add(w,cyl(4.6,4.6,14,18),rodM,q*130,by,bz).rotation.z=Math.PI/2;
  // hinged wire that rests on the roll
  wire(w,[[-130,by,bz],[-130,py+62,pz+20],[130,py+62,pz+20],[130,by,bz]],2.6,rodM,14);
  // a paper roll, shown for scale
  const c=lathe([[20,-113],[55,-113],[56,-112],[56,112],[55,113],[20,113.5]],64);add(w,c,roll,0,py,pz).rotation.z=Math.PI/2;add(w,new T.CylinderGeometry(20.5*k,20.5*k,226*k,40,1,true),new T.MeshStandardMaterial({color:0xcfc4b0,roughness:.9,side:T.DoubleSide}),0,py,pz).rotation.z=Math.PI/2},
 // single slotted shelf on two cut-out end panels
 shelf(g){const W=510,D=354,B=-242;
  const p=outline(W,D-6,2);for(let x=-190;x<=190;x+=47.5)for(let i=-1.5;i<2;i++)p.holes.push(slot2(22,4,x+(i%1?((i+1.5)%2?12:0):0),i*72));add(g,sheet(p,1.4,0),steel,0,B+2,0);
  for(const q of[-1,1]){add(g,box(W,12,1.4),bright,0,B+7,q*(D/2-1));
   const s=new T.Shape([[-172,B],[172,B],[172,B+44],[168,B+50],[168,-40],[158,-34],[-158,-34],[-168,-40],[-168,B+50],[-172,B+44]].map(v=>new T.Vector2(...v)));
   for(const e of[-1,1])s.holes.push(new T.Path([[e*148,-86],[e*148,B+46],[e*72,B+46]].map(v=>new T.Vector2(...v))));s.holes.push(new T.Path([[-122,-56],[122,-56],[44,B+52],[-44,B+52]].map(v=>new T.Vector2(...v))));
   add(g,side(s,1.8),bright,q*(W/2-6),0,0);
   for(const e of[-1,1]){add(g,box(2,34,13),bright,q*(W/2-9),-28,e*166);add(g,box(2,5,12),bright,q*(W/2-9),-10,e*173);add(g,cyl(6,6,5,24),bright,q*(W/2-7),-42,e*158).rotation.z=Math.PI/2;
    wire(g,[[q*(W/2-4.6),-62,e*132],[q*(W/2-4.6),B+30,e*50]],2.6,bright)}}}
};

// ---------- frames ----------
const top=new T.Group();scene.add(top);let shell=null, feet=null, legs=[], built=null;
function buildFrame(key){
 if(built==key)return;built=key;for(const g of[shell,feet])if(g){g.parent.remove(g);g.traverse(m=>m.geometry?.dispose())}
 shell=new T.Group();top.add(shell);feet=new T.Group();scene.add(feet);legs=[];
 const {w,d,h,slots}=FRAMES[key],col=key!='std4',LX=slots*UNIT/2,o=180,e=d/2,LZ=(o+e)/2,L=2*LX+36,q=shell;
 // extruded rail: flat top, slot along the outer edge, ledge on the inner edge
 const c=new T.Shape([[o,-.6],[o+.6,0],[e-2,0],[e,-2],[e,-8],[e-5,-8],[e-5,-13],[e,-13],[e,-h+1],[e-1,-h],[o-8,-h],[o-8,-13.5],[o,-13.5]].map(([z,y])=>new T.Vector2(-z*k,y*k)));
 const rail=new T.ExtrudeGeometry(c,{depth:L*k,bevelEnabled:false});rail.translate(0,0,-L*k/2);rail.rotateY(Math.PI/2);
 for(const s of[1,-1]){const m=add(q,rail,col?anod:alu);if(s<0)m.rotation.y=Math.PI;
  add(q,box(L,4.6,1),dark,0,-10.5,s*(e-4.4));
  for(const x of[-1,1]){const y=col?1.2:0;
   if(col)add(q,sheet(outline(46,54,3),1.2),bright,x*(LX-2),y,s*LZ);
   add(q,rbox(w/2-L/2+.5,h+1,e-o+4,3.5),nylon,x*(w/2+L/2)/2,-h/2+.2,s*(LZ-1.5));
   add(q,cyl(5,5,.5,24),dark,x*LX,y+.1,s*LZ);
   for(const a of[-1,1])for(const b of[-1,1])add(q,lathe([[0,.9],[2,.7],[3.2,0]],16),rivet,x*LX+a*11,y,s*LZ+b*14);
   if(col&&(x>0)==(s>0))add(q,cyl(6,6,12,20),bright,x*(w/2+5),-h/2,s*LZ).rotation.z=Math.PI/2;
   legs.push(add(feet,cyl(13,13,100,48),tube,x*LX,0,s*LZ));add(feet,foot,nylon,x*LX,0,s*LZ);
   for(let i=0;i<18;i++){const a=i/18*Math.PI*2;add(feet,box(2,10,2),nylon,x*LX+Math.cos(a)*16,7,s*LZ+Math.sin(a)*16).rotation.y=-a}}}
 for(const x of[-1,1]){const b=w/2-LX-2;
  if(col){add(q,rbox(b-12,h-4,2*o+8,2),steel,x*(LX+2+(b-12)/2),-h/2-1,0);add(q,rbox(12,h-2,2*o+8,3),nylon,x*(w/2-6),-h/2-1.5,0)}
  else{add(q,rbox(b,h-2,2*o+8,3),nylon,x*(w/2+LX+2)/2,-h/2-1.2,0);add(q,rbox(20,4,2*o-42,1.8),nylon,x*(w/2-16),-1.6,0)}
  for(const z of[-1,1])add(q,cyl(6,6,h,20),dark,x*(LX+4),-h/2-1.6,z*(o-16));
  for(const z of[-1,1]){add(q,cyl(6.5,6.5,2,24),dark,x*(w/2-18),-.45,z*150);add(q,box(17,2,8),dark,x*(w/2-9),-.45,z*150)}}
}
const anod=M(0x24282a,.75,.45);

// ---------- parts in the scene ----------
const hits=[];
const rowY=r=>r=='top'||!isRack(S.hang)?0:-SLOTY[r=='up'?S.hang.pu:S.hang.pl]*k, LIFT=.045; // heights of each row, and of a tray resting on a mesh tray
const groupOf=id=>{let g=ids.get(id);if(!g){g=new T.Group();g.userData={id,l:new T.Vector3(),row:null};const kd=kind(id),P=PARTS[kd];make[kd](g);
  const b=P.tall?[[P.u*2.5-.02,P.tall,3.58,0,P.tall/2-.1,0]]:kd=='deep'||kd=='box'?[[P.u*2.5-.02,1.33,3.5,0,-.6,0]]:kd=='rack'?[...[-1,1].flatMap(q=>[[.35,4.4,3.7,q*2.5,-2.3,0],[5.1,.34,.24,0,-.08,q*1.8,'up'],[5.1,.34,.24,0,-.08,q*1.8,'low']])]:P.edge?[kd=='paper'?[3.3,1.3,1.6,0,-.8,.85]:kd=='hanger'?[3.5,.34,1.75,0,-.1,.85]:[P.edge*k,.3,2.25,0,-.08,1.12]]:kd=='shelf'?[[5.1,.2,3.5,0,-2.36,0],...[-1,1].map(q=>[.2,2.3,3.5,q*2.45,-1.2,0])]:[[P.u*2.5-.02,.16,3.58,0,-.02,0]];
  for(const[w,h,d,x,y,z,lv]of b){const hit=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));hit.position.set(x,y,z);hit.userData={g,lv};(lv?g.userData.lv[lv]:g).add(hit);hits.push(hit)}
  g.visible=false;top.add(g);ids.set(id,g)}return g};
let need=true;
const spot=new T.Mesh(new T.PlaneGeometry(1,3.6),new T.MeshBasicMaterial({color:0x2f7df6,transparent:true,opacity:.4,depthWrite:false}));spot.rotation.x=-Math.PI/2;spot.position.y=.03;spot.visible=false;top.add(spot);

// red blocks over the parts of the front rail that a canister needs, shown while something is dragged along the edge
const noGo=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.BoxGeometry(1.44,.5,2.3),new T.MeshBasicMaterial({color:0xff4a38,transparent:true,opacity:.42,depthWrite:false}));m.visible=false;top.add(m);return m});
const showNoGo=on=>{const z=on?blocked(S):[];noGo.forEach((m,i)=>{m.visible=!!z[i];if(z[i])m.position.set((z[i][0]+z[i][1])/2*k,.02,FRAMES[S.f].d/2*k+1.17)});need=true};

// small pictures for the tray, rendered from the same models
{const sc=new T.Scene();sc.environment=scene.environment;const l=new T.DirectionalLight(0xfff1dc,2);l.position.set(-6,14,9);sc.add(l);const c=new T.PerspectiveCamera(24,1.6,.1,100),dir=new T.Vector3(-.75,.8,1).normalize();
 R.setPixelRatio(1);R.setSize(224,140,false);R.toneMappingExposure=.95;
 for(const kd in PARTS){const V0=PARTS[kd].view,g=groupOf(kd+'1'),hide=[...gas,...flames].filter(f=>f.visible);hide.forEach(f=>f.visible=false);g.visible=true;sc.add(g);g.position.set(0,0,-(V0?.[2]||0));
  const V=PARTS[kd].view,rad=V?V[1]:Math.hypot(PARTS[kd].u*1.25,1.79,PARTS[kd].tall?.9:0),y=V?V[0]:PARTS[kd].tall?.7:-.3;c.position.copy(dir).multiplyScalar(rad/Math.sin(12*Math.PI/180)*.8);c.position.y+=y;c.lookAt(0,y,0);
  R.render(sc,c);const im=new Image();im.alt='';im.draggable=false;im.src=R.domElement.toDataURL();$('t-'+kd).firstChild.replaceWith(im);
  hide.forEach(f=>f.visible=true);g.visible=false;top.add(g)}
 R.toneMappingExposure=.7}
R.setPixelRatio(Math.min(devicePixelRatio,2));$('msg').remove();stage.prepend(R.domElement);

// ---------- dragging ----------
const el=R.domElement;let drag=null,H=S.h*k,lift=0,view=null;
const ray=new T.Raycaster(), plane=new T.Plane(new T.Vector3(0,1,0)), hitP=new T.Vector3();
const inside_=e=>{const b=el.getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom};
const cast_=e=>{const b=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam)};
const level=y=>{plane.normal.set(0,1,0);plane.constant=-y;return ray.ray.intersectPlane(plane,hitP)}; // where the pointer meets a horizontal plane
const face=z=>{plane.normal.set(0,0,1);plane.constant=-z;return ray.ray.intersectPlane(plane,hitP)};   // and a plane facing the viewer
const pickHit=()=>ray.intersectObjects(hits.filter(h=>h.userData.g.visible&&(!h.userData.lv||S.hang?.[h.userData.lv])),false)[0]?.object.userData, pick=()=>pickHit()?.g;
const steep=()=>Math.abs(ray.ray.direction.z)<.35;
function begin(id,off,fresh){const before=S;sel=id;const g=groupOf(id);drag={id,g,off,fresh,before,base:fresh?S:take(S,id),out:fresh,hang:isHang(id),edge:isEdge(id),y:g.position.y};C.enabled=false;el.style.cursor='grabbing';if(drag.edge&&PARTS[kind(id)].sides.includes('front'))showNoGo(true);panel();need=true}
const show=s=>{if(JSON.stringify([s.order,s.hang,s.cov,s.edge])!=JSON.stringify([S.order,S.hang,S.cov,S.edge]))set({order:s.order,hang:s.hang,cov:s.cov,edge:s.edge},true)};
// where an edge attachment sits, and which way it faces
const TURN={front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2};
const edgeAt=e=>{const F=FRAMES[S.f],x=F.w/2*k,z=F.d/2*k,p=e.p*k;return e.side=='front'?[p,z]:e.side=='back'?[p,-z]:e.side=='right'?[x,p]:[-x,p]};
const boxAt=e=>{const[x,z]=edgeAt(e),o=e.side=='front'||e.side=='back'?1.28:.93,t=TURN[e.side];return[x+Math.sin(t)*o,z+Math.cos(t)*o]};
function moveEdge(e){const F=FRAMES[S.f],kd=kind(drag.id),P=PARTS[kd],flat=Math.abs(ray.ray.direction.y)<.22,q=flat?face(F.d/2*k):level(H);let s=null;
  if(q){const X=q.x,Z=flat?F.d/2*k:q.z,W=F.w/2*k,D=F.d/2*k,near=[];
    const d={front:Math.abs(Z-D-.6),back:Math.abs(Z+D+.6),left:Math.abs(X+W+.6),right:Math.abs(X-W-.6)};
    if(flat?Math.abs(q.y-H)<2.2&&Math.abs(X)<W+2:Math.abs(X)<W+2.8&&Math.abs(Z)<D+3.4)near.push(...P.sides.slice().sort((a,b)=>d[a]-d[b]));
    if(F.slots>=P.minSlots)for(const side of near){const was=drag.before.edge.find(q=>q.id==drag.id),e=attach(drag.base,{id:drag.id,box:was?.box||null},side,(side=='front'||side=='back'?X-drag.off:0)/k);if(e){s={...drag.base,edge:e};break}}
    if(!s){drag.g.position.x=X;drag.g.position.z=Z;drag.y=.4}}
  drag.out=!s;if(s){show(s);const e=S.edge.find(q=>q.id==drag.id),[x,z]=edgeAt(e);drag.g.position.x=x;drag.g.position.z=z;drag.g.rotation.y=TURN[e.side];drag.y=.12;
    const X=q.x/k;if(e.side=='front'&&blocked(S).some(([l,r])=>X>l&&X<r))say(NOFUEL)}
  else{show(drag.base);if(!drag.fresh)say('Let go to remove this part')}}
// which row is the pointer over, and where along it
function target(){const F=FRAMES[S.f],kd=kind(drag.id),W=F.w/2*k,b=drag.base,p=level(H);
  const near=p&&Math.abs(p.z)<F.d/2*k+1.3&&Math.abs(p.x)<W+1.2?{r:'top',x:p.x}:null;
  if(near&&Math.abs(p.z)<F.d/2*k&&Math.abs(p.x)<W)return near;
  if(isRack(b.hang)&&accepts('up',kd)&&!steep()){const q=face(1.83),c=hangX(b)*k;if(q&&Math.abs(q.x-c)<3.1&&q.y<H-.3&&q.y>H-5.8)return{r:lone(b.hang)?(b.hang.up?'up':'low'):q.y>H+(rowY('up')+rowY('low'))/2?'up':'low',x:q.x-c}}
  return near}
function move(e){const on=inside_(e);if(on)cast_(e);const g=drag.g,F=FRAMES[S.f];need=true;
  // a shelf pulled well below the rack, or off the picture, comes off; the rack and the other shelf stay
  if(drag.mode=='lv'&&!lone(drag.before.hang)){const p=on&&face(1.83),off=!p||(H-p.y)/k>SLOTY[2]+150;
    if(off){drag.keep??=S.hang;drag.out=false;g.visible=true;show(dropShelf(drag.before,drag.lv));return say('Let go to remove this shelf')}
    if(drag.keep){show({...drag.before,hang:drag.keep});drag.keep=null;say()}}
  if(!on){drag.out=true;g.visible=false;spot.visible=false;if(drag.fresh||!drag.hang)show(drag.base);return}
  g.visible=true;
  if(drag.lv){ // pulling a level's rail: up and down changes its slot, sideways slides the whole rack
    if(!drag.mode){const dx=Math.abs(e.clientX-drag.sx),dy=Math.abs(e.clientY-drag.sy);if(Math.hypot(dx,dy)<6)return;drag.mode=dy>dx&&!steep()?'lv':'slide'}
    if(drag.mode=='lv'){drag.out=false;const p=face(1.83);if(!p)return;const v=drag.lv,h=S.hang,y=(H-p.y)/k;let b=v=='up'?h.pu:h.pl;for(let i=0;i<3;i++)if(canSlot(v,i,h)&&Math.abs(SLOTY[i]-y)<Math.abs(SLOTY[b]-y))b=i;
      if(b!=(v=='up'?h.pu:h.pl)){set({hang:toSlot(h,v,b)},true);say(`${shelfName(h,v)}: ${SLOT[b].toLowerCase()}`)}return}}
  if(drag.hang){const p=steep()?level(H):face(1.8),ok=p&&Math.abs(p.x)<F.w/2*k+1.4&&(steep()?Math.abs(p.z)<3.8:p.y<H+1.3&&p.y>-.6);drag.out=!ok;
    const x=p?p.x-drag.off:0;
    if(ok){const hx=Math.max(0,Math.min(maxHx(S.f),Math.round((x/k+F.slots*UNIT/2-UNIT)/(UNIT/2)))),h=drag.fresh?newHang(drag.id,kind(drag.id),hx):{...drag.before.hang,hx};show({...drag.base,hang:h});const lim=(F.slots-2)*1.25;g.position.set(Math.max(-lim,Math.min(lim,x)),0,0)}
    else{if(drag.fresh)show(drag.base);if(p)g.position.set(x,steep()?.4:Math.max(-H+2.5,p.y-H+1),steep()?p.z:0)}
    drag.y=g.position.y;if(!ok&&!drag.fresh)say('Let go to remove this part');return}
  if(drag.edge)return moveEdge(e);
  g.rotation.y=0;
  if(kind(drag.id)=='box'){const q=level(H),h=q&&drag.base.edge.find(e=>{if(kind(e.id)!='hanger'||e.box)return false;const[x,z]=boxAt(e),w=e.side=='front'||e.side=='back';return Math.abs(q.x-x)<(w?1.7:.8)&&Math.abs(q.z-z)<(w?.8:1.7)});
    if(h){const[x,z]=boxAt(h);g.position.x=x;g.position.z=z;g.rotation.y=TURN[h.side]+Math.PI/2;drag.y=.25;drag.out=false;spot.visible=false;return show({...drag.base,edge:drag.base.edge.map(e=>e.id==h.id?{...e,box:drag.id}:e)})}}
  const u=units(drag.id),t=target(),b=drag.base;let s=null;
  if(t){const o=row(b,t.r),L=sum(o),lim=(L-u)*1.25,lx=Math.max(-lim,Math.min(lim,t.x-drag.off)),c=t.r=='top'?0:hangX(b)*k,pos=layout(o);
    // a steel tray aimed at the middle of a bare mesh tray rests on top of it
    const fit=insertAt(o,drag.id,lx/k), m=kind(drag.id)=='tray'&&o.find(i=>isMesh(i)&&!b.cov[i]&&Math.abs(pos[i]*k-t.x)<(fit?.75:1.3));
    let sx=0,sy=rowY(t.r);
    if(m){s={...b,cov:{...b.cov,[m]:drag.id}};sx=pos[m]*k;sy+=LIFT;g.position.x=c+sx}
    else if(fit){s=settle(withRow(b,t.r,fit));
      if(s){sx=layout(fit)[drag.id]*k;g.position.x=c+lx}
      else{ // a canister would land on something that has nowhere to go: leave the build as it was
        spot.visible=false;g.position.x=c+lx;g.position.z=0;drag.y=.5;drag.out=drag.fresh;show(drag.fresh?b:drag.before);return say(NOFUEL+' Move what\'s on the front first.')}}
    if(s){g.position.z=0;drag.y=sy+(t.r=='top'?.4:.22);spot.visible=true;spot.position.set(c+sx,sy+.04,0);spot.scale.x=u*2.5}}
  drag.out=!s;
  if(s)show(s);else{show(b);spot.visible=false;const p=level(H);if(p&&p.distanceTo(cam.position)<60){g.position.x=p.x-drag.off;g.position.z=p.z}drag.y=.4;if(!drag.fresh)say('Let go to remove this part')}}
function end(cancel){if(!drag)return;const{id,before,out,hang,lv}=drag;let s=cancel?before:S;if(!cancel&&out)s=take(S,id);drag=null;showNoGo(false);C.enabled=true;el.style.cursor='';spot.visible=false;need=true;
  s=prune(s);S=before;const key=q=>JSON.stringify([q.order,q.hang,q.cov,q.edge]);
  if(key(s)!=key(before)){if(out)sel=null;set({order:s.order,hang:s.hang,cov:s.cov,edge:s.edge});if(!out&&clash(S)&&(hang||kind(id)=='dbl'))say('The fuel canisters hit the hanging part here.')}else{panel();sync();say(lv&&!cancel?lone(S.hang)?'Drag this shelf up or down to another slot.':'Drag this shelf up or down to another slot, or down off the rack to remove it.':'',4500)}}
el.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary)return;cast_(e);const ph=pickHit(),g=ph?.g;if(!g)return;const id=g.userData.id,r=rowOf(S,id),p=isHang(id)?(steep()?level(H):face(1.8)):r=='up'||r=='low'?face(1.83):level(H+g.position.y);if(!p)return;el.setPointerCapture(e.pointerId);begin(id,p.x-g.position.x,false);if(ph.lv)Object.assign(drag,{lv:ph.lv,sx:e.clientX,sy:e.clientY,out:false})});
el.addEventListener('pointermove',e=>{if(drag)move(e);else if(e.pointerType=='mouse'&&!e.buttons){cast_(e);{const q=pickHit();el.style.cursor=q?.lv?'ns-resize':q?'grab':'move'}}});
el.addEventListener('pointerup',()=>end());el.addEventListener('pointercancel',()=>end(true));
startTrayDrag={begin:kd=>{if(!canAdd(S,kd)){addPart(kd);return false}begin(newId(parts(S),kd),0,true);return true},move,end};

const C=new OrbitControls(cam,el);C.enablePan=false;C.maxPolarAngle=Math.PI*.53;C.minDistance=4;C.maxDistance=60;C.zoomToCursor=true;C.addEventListener('change',()=>need=true);C.addEventListener('start',()=>view=null);
const DIR={v3:[-.62,.62,1],vt:[0,1,.0001],vf:[0,.1,1],vc:[-.45,1.05,1]};
function frameView(v){const h=S.h*k,F=FRAMES[S.f],tv=Math.tan(cam.fov*Math.PI/360),th=tv*cam.aspect,d=new T.Vector3(...DIR[v]).normalize(),t=new T.Vector3(0,v=='vt'?h:h*.5,0);
  const id=S.order.includes(sel)?sel:S.order.find(i=>!isGap(i));
  if(v=='vc'){const ed=S.edge.find(e=>e.id==sel||e.box==sel),hs=S.hang&&(S.hang.id==sel||['up','low'].includes(rowOf(S,sel)));
    t.set(id?layout(S.order)[id]*k:0,h,0);if(ed){const[x,z]=edgeAt(ed);t.set(x+Math.sin(TURN[ed.side])*.7,h-.4,z+Math.cos(TURN[ed.side])*.7);if(ed.side=='back')d.z*=-1;if(ed.side=='right')d.x*=-1}else if(hs){t.set(hangX(S)*k,h-2.6,0);d.set(-.45,.45,1).normalize()}
    cam.position.copy(t).addScaledVector(d,Math.max(11,5/th))}
  else{ // back off until every corner of the table sits inside the view
   const r=new T.Vector3().crossVectors(new T.Vector3(0,1,0),d).normalize(),u=new T.Vector3().crossVectors(d,r);let D=8;
   for(const x of[-1,1])for(const y of[0,h])for(const z of[S.edge.some(e=>e.side=='back')?-4.6:-2.6,S.edge.some(e=>e.side=='front')?4.6:2.6]){const p=new T.Vector3(x*(F.w/2*k+(S.edge.some(e=>e.side==(x>0?'right':'left'))?1.7:0)),y,z).sub(t),a=p.dot(d);D=Math.max(D,a+Math.abs(p.dot(r))/th*1.12,a+Math.abs(p.dot(u))/tv*1.3)}
   cam.position.copy(t).addScaledVector(d,D)}
  C.target.copy(t);C.update();view=v;need=true}
for(const v in DIR)$(v).onclick=()=>frameView(v);
new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();if(view)frameView(view);need=true}).observe(stage);

const shape=()=>S.h+S.f+[...new Set(S.edge.map(e=>e.side))].sort();let last=shape();
sync=()=>{buildFrame(S.f);const live=new Set(parts(S));for(const id of live)groupOf(id);
  for(const[id,g]of ids){const on=live.has(id);if(id==drag?.id)continue;if(on&&!g.visible)g.userData.row=null;g.visible=on}
  for(const f of gas){f.visible=S.gas;f.position.z=f.parent.userData.id?(FRAMES[S.f].d-508)/2*k:0}for(const f of flames)f.visible=S.lit;
  if(!drag&&shape()!=last){const t=last.slice(0,3)!=shape().slice(0,3);last=shape();if(view)frameView(view);else if(t){C.target.y=S.h*k*.5;C.update()}}need=true};
sync();
const still=matchMedia('(prefers-reduced-motion:reduce)');
function tick(){const e=still.matches?1:.2,to=(a,b)=>{const d=b-a;if(Math.abs(d)<.001)return b;need=true;return a+d*e};
  H=to(H,S.h*k);lift=to(lift,S.lids?1:0);
  const hg=S.hang&&ids.get(S.hang.id), Z=new T.Vector3(), place=(g,r,x,y,base,z=0,turn=0)=>{g.rotation.y=turn;const l=g.userData.l;if(g.userData.row===null)l.set(x,y+(r=='hang'?-.5:.6),z);else if(g.userData.row!=r)l.copy(g.position).sub(base);g.userData.row=r;l.set(to(l.x,x),to(l.y,y),to(l.z,z));g.position.copy(base).add(l)};
  if(drag?.g.visible)drag.g.position.y=to(drag.g.position.y,drag.y);
  if(hg&&hg!==drag?.g)place(hg,'hang',hangX(S)*k,0,Z);
  if(hg?.userData.lv)for(const v of['up','low']){const L=hg.userData.lv[v],q=L.position,on=!!S.hang[v];if(L.visible!=on){L.visible=on;q.y=rowY(v);need=true}q.y=to(q.y,rowY(v))}
  for(const r of rowsOf(S)){const o=row(S,r),pos=layout(o);for(const id of o){const g=ids.get(id);if(g&&g!==drag?.g)place(g,r,pos[id]*k,rowY(r),r=='top'?Z:hg.position)}}
  for(const e of S.edge){const g=ids.get(e.id),fb=e.side=='front'||e.side=='back',[x,z]=edgeAt(e);if(g&&g!==drag?.g)place(g,'edge',x,0,Z,z,TURN[e.side]);const j=g?.userData.joint;if(j&&j.visible!=fb){j.visible=fb;g.userData.wire.position.z=fb?.35:0;need=true}
   const b=e.box&&ids.get(e.box);if(b&&b!==drag?.g){const[bx,bz]=boxAt(e);if(g===drag?.g){b.position.set(g.position.x+bx-x,g.position.y-.09,g.position.z+bz-z);b.rotation.y=TURN[e.side]+Math.PI/2;b.userData.row=null}else place(b,'inhanger',bx,-.09,Z,bz,TURN[e.side]+Math.PI/2)}}
  for(const[m,t]of Object.entries(S.cov)){const g=ids.get(t),b=ids.get(m);if(g&&b&&g!==drag?.g)place(g,'on'+m,0,LIFT,b.position)}
  if(need){need=false;top.position.y=H;for(const l of legs){l.scale.y=H-.51;l.position.y=(H-.51)/2+.27}
   for(const l of lids){l.position.set(0,lift*1.15,-lift*.55);l.rotation.x=lift*.5;l.userData.shade.visible=lift<.03}
   R.render(scene,cam)}
  requestAnimationFrame(tick)}
view='v3';tick();
}

// tray: tap adds a part, dragging carries it onto the frame
{let t=null,skip=false,hold=0;const tr=$('menu');
 const lift=e=>{skip=true;clearTimeout(hold);if(!startTrayDrag||!startTrayDrag.begin(t.b.dataset.k)){t=null;return false}t.go=true;try{t.b.setPointerCapture(e.pointerId)}catch{}return true};
 tr.addEventListener('pointerdown',e=>{const b=e.target.closest('.tiles button');skip=false;if(!b||e.button||!e.isPrimary)return;t={b,x:e.clientX,y:e.clientY,go:false};
  // on a touch screen an up or down swipe scrolls the menu, so hold a part for a moment to pick it up
  if(e.pointerType=='touch')hold=setTimeout(()=>{if(t&&!t.go&&lift(e)){navigator.vibrate?.(15);startTrayDrag.move(e)}},280)});
 addEventListener('pointermove',e=>{if(!t)return;const dx=e.clientX-t.x,dy=e.clientY-t.y;
  if(!t.go){if(e.pointerType=='touch'?Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy):Math.hypot(dx,dy)<6){if(Math.hypot(dx,dy)>10)clearTimeout(hold);return}if(!lift(e))return}
  startTrayDrag.move(e)});
 tr.addEventListener('touchmove',e=>{if(t?.go)e.preventDefault()},{passive:false});tr.addEventListener('contextmenu',e=>{if(e.target.closest('.tiles button'))e.preventDefault()});
 const up=c=>()=>{clearTimeout(hold);if(t?.go){startTrayDrag.end(c);setTimeout(()=>skip=false)}t=null};addEventListener('pointerup',up());addEventListener('pointercancel',up(true));
 tr.addEventListener('click',e=>{const b=e.target.closest('.tiles button');if(b&&!skip)addPart(b.dataset.k);skip=false});tr.addEventListener('dragstart',e=>e.preventDefault())}

const boot=d=>{let s=d;if(!s?.order)try{s=JSON.parse(localStorage.getItem('igt-build-v2'))}catch{}
  const[b,t]=openLink(clean(s||{}));S=b;panel();say();try{start3d()}catch(e){console.error(e);const m=$('msg');if(m)m.textContent='This browser could not start the 3D view. The parts list still works.'}if(t)say(t,9000)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);

import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

// ---------- catalog: sizes in mm, u = IGT units ----------
const UNIT=250, URL_='https://www.snowpeak.com/products/', link=u=>u.startsWith('http')?u:URL_+u;
const PARTS={
  burner:{name:'Flat Burner',u:1,url:'flat-burner'},
  grill:{name:'Grill Burner',u:1,url:'grill-burner'},
  dbl:{name:'Double Burner Stove',u:2,url:'double-burner-stove-gs-220',tall:2},
  bbq:{name:'Double Unit BBQ Box',u:2,url:'large-bbq-box-ck-160'},
  // the LI stove hangs in its joint kit; liG is the same stove with the griddle over it, which widens the pair to two units
  li:{name:'GigaPower LI Stove',u:1.5,url:'gigapower-li-stove',tall:.8,view:[-.9,3.4]},
  liG:{name:'GigaPower LI Stove',u:2,url:'gigapower-li-stove',tall:.9,twin:1},
  grid:{name:'Okonomiyaki Griddle',u:0,url:'stainless-steel-okonomiyaki-griddle',grid:1,view:[.3,2.9]},
  bamboo:{name:'Bamboo Short Insert',u:1,url:'igt-bamboo-s-insert'},
  bambooW:{name:'Bamboo Wide Insert',u:2,url:'igt-bamboo-w-insert-ck-126tr'},
  bambooH:{name:'Bamboo Half Insert',u:.5,url:'entry-igt-table'},
  teak:{name:'Teak Insert (IGT Slim)',u:.5,url:'igt-slim'},
  tray:{name:'Stainless Tray 1 Unit',u:1,url:'stainless-tray-1-unit'},
  trayH:{name:'Stainless Tray Half Unit',u:.5,url:'igt-1-3'},
  board:{name:'Chopping Board Set L',u:1,url:'chopping-board-set-l-cs-208'},
  box:{name:'Stainless Box Half Unit',u:.5,url:'igt-stainless-box-half-unit'},
  deep:{name:'Deep Mesh Tray 1 Unit',u:1,url:'deep-mesh-tray-1-unit'},
  shallow:{name:'Shallow Mesh Tray 1 Unit',u:1,url:'shallow-mesh-tray-1-unit'},
  rack:{name:'Hanging Rack 2 Frame',u:2,url:'copy-of-igt-hanging-rack-frame-set-1',hang:1,minLeg:660,half:269,view:[-2.1,5]},
  shelf:{name:'Shallow Hanging Shelf',u:2,url:'shallow-igt-hanging-shelf',hang:1,minLeg:300,half:255,view:[-1.15,4]},
  extL:{name:'Sliding Extension Long',u:0,url:'igt-slide-extension-long-ck-154tr',edge:546,sides:['front','back'],minSlots:3,view:[-.1,2.7,1.1]},
  extS:{name:'Sliding Extension Short',u:0,url:'iron-grill-bamboo-sliding-regular-ck-153tr',edge:422,sides:['front','back'],minSlots:3,view:[-.1,2.3,1.1]},
  hanger:{name:'Stainless Box Hanger',u:0,url:'igt-joint-hanger-set-ck-143',edge:340,sides:['left','right','front','back'],minSlots:2,view:[-.1,2,.8]},
  paper:{name:'Paper Towel Holder',u:0,url:'https://korogi.co/products/paper-towel-holder-for-igt',edge:320,sides:['left','right','front','back'],minSlots:2,view:[-.6,2,.7]},
  tabL:{name:'Bamboo Table Long',u:0,url:'igt-bamboo-table-long-ck-117tr',edge:496,sides:['right','left','front','back'],minSlots:2,view:[-.3,6,5.4]},
  tabR:{name:'Bamboo Table Regular',u:0,url:'igt-bamboo-table-regular-ck-116tr',edge:496,sides:['right','left','front','back'],minSlots:2,view:[-.3,5,4.2]},
  tabLL:{name:'Bamboo Table Long Light',u:0,url:'bamboo-igt-table-long-light',edge:496,sides:['right','left','front','back'],minSlots:2,view:[-.3,6,5.4]},
  tabRL:{name:'Bamboo Table Regular Light',u:0,url:'bamboo-igt-table-regular-light',edge:496,sides:['right','left','front','back'],minSlots:2,view:[-.3,5,4.2]},
  cornL:{name:'Bamboo Left Corner',u:0,url:'igt-bamboo-l-corner-ck-118tr',edge:496,sides:['right','left','front','back'],minSlots:2,view:[-.3,3.4,2.4]},
  cornR:{name:'Bamboo Right Corner',u:0,url:'igt-bamboo-r-corner-ck-119tr',edge:496,sides:['right','left','front','back'],minSlots:2,view:[-.3,3.4,2.4]},
  angL:{name:'Bamboo Left Angle',u:0,url:'bamboo-left-igt-open-table',edge:496,sides:['right','left','front','back'],minSlots:2,view:[-.3,5.6,4]},
  angR:{name:'Bamboo Right Angle',u:0,url:'bamboo-right-igt-open-table',edge:496,sides:['right','left','front','back'],minSlots:2,view:[-.3,5.6,4]},
  adjust:{name:'IGT Height Adjuster',u:0,url:'igt-height-adjuster-ck-151',adj:1,view:[-1.4,2,0]},
  bin:{name:'Garbage Frame',u:0,url:'garbage-frame',bin:1,view:[0,2,.7]},
  // Table Top Architect: stands sit on clamps, the rest clips to a stand's shaft (half trays also fit the frame and the rack)
  uframe:{name:'TTA Unit Frame',u:0,url:'tta-unit-frame',stand:1,at:[-162.5,162.5],view:[1.5,3.4,-.2]},
  lantern:{name:'TTA Lantern Hanger',u:0,url:'copy-of-tta-lantern-hanger',stand:1,at:[0],view:[3.4,4.8,-.2]},
  screen:{name:'TTA Windscreen',u:0,url:'tta-windscreen',stand:1,at:[-290,290],view:[.8,3.7,-.2]},
  side:{name:'TTA Side Tray',u:0,url:'tta-side-tray',stand:1,at:[0],view:[0,1.9,-.6]},
  shallowH:{name:'Shallow Mesh Tray Half Unit',u:.5,url:'shallow-mesh-tray-half-unit',half_:48},
  deepH:{name:'Deep Mesh Tray Half Unit',u:.5,url:'deep-mesh-tray-half-unit',half_:139},
  cyl:{name:'TTA Cylinder Stand',u:0,url:'tta-cylinder-stand',clip:1,view:[.55,.95,0]},
  cup:{name:'TTA Sierra Cup Holder',u:0,url:'tta-sierra-cup-holder',clip:1,view:[0,1.25,-.8]},
  // the loose pieces the sets are made of; plug: screws into any free threaded hole
  clamp:{name:'TTA Clamp',u:0,url:'tta-clamp',stand:1,at:[0],view:[-.1,1.05,-.2]},
  pole:{name:'300 mm Shaft',u:0,url:'copy-of-tta-lantern-hanger',plug:1,view:[1.5,1.9]},
  arm:{name:'Lantern Arm',u:0,url:'copy-of-tta-lantern-hanger',plug:1,view:[2.1,2.6]},
  brkt:{name:'Frame Bracket',u:0,url:'tta-unit-frame',plug:1,view:[.25,1.5]}
};
const LEGIN=27.5; // a leg's centre from the end of the opening
const FRAMES={
  std4:{label:'4 unit',sub:'Standard',slots:4,w:1092,d:508,h:25},
  col4:{label:'4 unit',sub:'Collapsible',slots:4,w:1095,d:495,h:28,name:'Collapsible IGT 4 Unit Frame',url:'collapsible-igt-4-unit-frame'},
  col3:{label:'3 unit',sub:'Collapsible',slots:3,w:846,d:495,h:28,name:'Collapsible IGT 3 Unit Frame',url:'collapsible-igt-3-unit-frame'},
  col2:{label:'2 unit',sub:'Collapsible',slots:2,w:597,d:495,h:28,name:'Collapsible IGT 2 Unit Frame',url:'collapsible-igt-2-unit-frame'}
};
// the Stainless Kitchen Table carries a standard four-unit frame between its two steel ends, so it brings no legs of its own.
// Its frame and shelves click in at set heights; ex is how far its ends stand out past the frame.
FRAMES.kit4={label:'Stainless Kitchen',sub:'Holds a 4 unit frame',slots:4,w:1092,d:508,h:25,kit:1,ex:54,name:'Stainless Kitchen Table',url:'stainless-kitchen-table'};
// two low tables with folding legs built in, so their height is fixed. set: the wood pieces they are sold with, left to right.
// The Entry's rails are too deep for TTA clamps; the Slim's thin rods take nothing at the sides or below.
FRAMES.entry={label:'Entry IGT',sub:'3 unit, 400 mm',slots:3,w:833,d:440,h:40,fix:400,solo:1,set:['bambooH','bamboo','bambooH','bamboo'],fill:['bamboo','bambooH'],name:'Renewed Entry IGT',url:'entry-igt-table'};
FRAMES.slim={label:'IGT Slim',sub:'3 unit, 400 mm',slots:3,w:940,d:403,h:28,wide:1.112,fix:400,solo:1,bare:1,set:Array(6).fill('teak'),fill:['teak'],name:'IGT Slim',url:'igt-slim'};
const heightOk=(f,h)=>FRAMES[f].fix?h==FRAMES[f].fix:FRAMES[f].kit?h>=400:true, heightFor=(f,h)=>FRAMES[f].fix||(FRAMES[f].kit?Math.max(400,h):h);
const isKit=s=>!!FRAMES[s.f].kit, endX=f=>FRAMES[f].w/2+(FRAMES[f].ex||0), SHELF=[120,250,400,660];
const LEGS={300:['Ground','igt-300-leg-set-ck-109'],400:['Low','igt-400-leg-set-ck-112'],660:['Sitting','igt-660-leg-set-ck-113'],830:['Standing','igt-830-leg-set-ck-114']};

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
// ids stay unique across both frames
// ---------- a second frame ----------
// S is the frame being worked on. With two frames S.o holds the other one, S.me says which this is (1 or 2), and S.L how they join:
// {t: a table in the row of frame 1 that leads to frame 2, side and p: where that row meets frame 2}
// or, hooked straight together, {t: null, a and ap: the side of frame 1 and the place along it, side and p: the same on frame 2}
const bareS=({o,L,me,...s})=>s, turnTo=s=>s.o?{...s.o,lids:s.lids,gas:s.gas,o:bareS(s),L:s.L,me:3-s.me}:s, first=s=>s.me==2?turnTo(s):s;
const every=s=>s.o?[...parts(s),...parts(s.o)]:parts(s);
const newId=(o,kd)=>{let n=1;while(o.includes(kd+n))n++;return kd+n};
const MESH=['deep','shallow'], RACKABLE=['deep','shallow','tray','trayH','bamboo','bambooW','bambooH','box','shallowH','deepH'];
const isMesh=id=>MESH.includes(kind(id)), isHang=id=>!!PARTS[kind(id)]?.hang, isEdge=id=>!!PARTS[kind(id)]?.edge;
// S.order is the row in the frame. S.hang is what hangs below it: {id, hx (half units from the left), up, low}.
// S.cov maps a mesh tray to the steel tray resting on top of it.
const EMPTY={f:'std4',h:830,order:norm(gaps(8)),hang:null,cov:{},edge:[],tta:[],bins:[],lids:false,gas:true,sh:[120,400]};
// S.edge lists what clips to the outside of the frame: {id, side, p (mm from the middle), box (a half box in a hanger)}
const row=(s,r)=>r=='top'?s.order:s.hang?.[r];
const withRow=(s,r,o)=>r=='top'?{...s,order:o}:{...s,hang:{...s.hang,[r]:o}};
const rowsOf=s=>['top','up','low'].filter(r=>row(s,r));
const parts=s=>[...rowsOf(s).flatMap(r=>row(s,r).filter(i=>!isGap(i))),...Object.values(s.cov),...(s.hang?[s.hang.id]:[]),...s.edge.flatMap(e=>[e.id,...(e.box?[e.box]:[]),...(e.ch||[])]),...s.tta.flatMap(ttaIds),...s.bins.map(b=>b.id)];
const rowOf=(s,id)=>rowsOf(s).find(r=>row(s,r).includes(id));
const prune=s=>({...s,cov:Object.fromEntries(Object.entries(s.cov).filter(([m])=>rowOf(s,m)))});
// lift a part out of the build; a tray resting on a mesh tray stays with it
const take=(s,id)=>{if(s.bins.some(b=>b.id==id))return{...s,bins:s.bins.filter(b=>b.id!=id)};if(s.tta.some(e=>ttaIds(e).includes(id)))return ttaTake(s,id);{const e=s.edge.find(e=>e.ch?.includes(id));if(e)return{...s,edge:s.edge.map(q=>q==e?{...e,ch:e.ch.slice(0,e.ch.indexOf(id))}:q)}} // what hooks on after it comes along
  const r=rowOf(s,id);if(r)return withRow(s,r,without(row(s,r),id));if(s.hang?.id==id)return{...s,hang:null};if(s.edge.some(e=>e.id==id||e.box==id))return{...s,edge:s.edge.filter(e=>e.id!=id).map(e=>e.box==id?{...e,box:null}:e)};return{...s,cov:Object.fromEntries(Object.entries(s.cov).filter(([,t])=>t!=id))}};
const isTta=kd=>!!(PARTS[kd].grid||PARTS[kd].stand||PARTS[kd].plug||PARTS[kd].clip||PARTS[kd].adj||PARTS[kd].bin);
const accepts=(r,kd)=>!isTta(kd)&&!PARTS[kd].hang&&!PARTS[kd].edge&&(r=='top'||RACKABLE.includes(kd));
const bare=s=>rowsOf(s).flatMap(r=>row(s,r).filter(i=>isMesh(i)&&!s.cov[i]));
// parts that only suit some frames: teak pieces are cut for the Slim, and the griddle goes one to a regular, collapsible or kitchen frame
const suits=s=>{const g=s.order.filter(i=>kind(i)=='liG').length;return g<2&&!(g&&FRAMES[s.f].solo)&&(s.f=='slim'||!rowsOf(s).some(r=>row(s,r).some(i=>kind(i)=='teak')))};
const maxHx=f=>FRAMES[f].slots*2-4, hangX=(s,hx=s.hang.hx)=>-FRAMES[s.f].slots*UNIT/2+hx*UNIT/2+UNIT;
// the double burner's fuel canisters reach down to the hanging parts
const clash=s=>!!s.hang&&s.order.some(i=>['dbl','li','liG'].includes(kind(i))&&Math.abs(layout(s.order)[i]-hangX(s))<(kind(i)=='dbl'?171:125)+PARTS[kind(s.hang.id)].half);
const cantHang=(s,kd)=>FRAMES[s.f].solo?`Nothing hangs under the ${FRAMES[s.f].label}. Its folding legs are in the way.`:s.hang?`Only one fits under the frame. Remove the ${PARTS[kind(s.hang.id)].name} first.`:FRAMES[s.f].slots<3?`${PARTS[kd].name} needs a three or four-unit frame.`:s.h<PARTS[kd].minLeg?`${PARTS[kd].name} needs ${PARTS[kd].minLeg} mm legs or taller.`:'';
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
const tight=s=>{const h=s.hang;if(!h?.up||!h.low||h.pl-h.pu!=1)return false;const a=layout(h.up),b=layout(h.low);return h.up.some(i=>['deep','box','deepH'].includes(kind(i))&&h.low.some(j=>!isGap(j)&&Math.abs(a[i]-b[j])<(units(i)+units(j))*UNIT/2-5))};
const newHang=(id,kd,hx)=>kd=='rack'?{id,hx,pu:0,pl:2,up:norm(gaps(4)),low:norm(gaps(4))}:{id,hx};
// nearest free spot along one side of the frame, or null
const sideLen=(f,side)=>side=='front'||side=='back'?FRAMES[f].w:FRAMES[f].d;
const canisters=s=>{const p=layout(s.order);return s.order.filter(i=>kind(i)=='burner').map(i=>p[i])};
// stretches of the front rail taken by a stove's fuel canister: [from, to] in mm
const blocked=s=>canisters(s).map(b=>[b-87,b+57]);
const hitsFuel=(s,w,p)=>blocked(s).some(([l,r])=>p+w/2>l+.01&&p-w/2<r-.01);
const NOFUEL='The flat burner\'s fuel canister clips to the front rail there.';
function freeP(s,kd,side,x,exact){if(FRAMES[s.f].bare)return null;const w=PARTS[kd].edge,lim=(sideLen(s.f,side)-w)/2;if(lim<-1&&side!='left'&&side!='right')return null;if(side=='left'||side=='right')return FRAMES[s.f].kit&&!TABLE[kd]?null:s.edge.some(e=>e.side==side)?null:0;
  const on=s.edge.filter(e=>e.side==side),c=[-lim,lim];if(exact)c.push(x);for(let q=-lim;q<=lim;q+=12.5)c.push(q);for(const e of on)for(const d of[-1,1])c.push(e.p+d*(PARTS[kind(e.id)].edge+w)/2);if(side=='front')for(const[l,r]of blocked(s))c.push(l-w/2,r+w/2);
  const ok=c.filter(q=>Math.abs(q)<=lim+.01&&on.every(e=>Math.abs(e.p-q)>=(PARTS[kind(e.id)].edge+w)/2-.01)&&(side!='front'||!hitsFuel(s,w,q)));
  return ok.length?ok.reduce((m,q)=>Math.abs(q-x)<Math.abs(m-x)?q:m):null}
// put an attachment on a side, closing up the ones already there if that is what it takes; returns the new list or null
function attach(s,item,side,x){const kd=kind(item.id);if(FRAMES[s.f].slots<PARTS[kd].minSlots)return null;const p=freeP(s,kd,side,x);if(p!=null)return[...s.edge,{...item,side,p}];
  if(side=='left'||side=='right')return null;const all=[...s.edge.filter(e=>e.side==side),{...item,side,p:x}].sort((a,b)=>PARTS[kind(b.id)].edge-PARTS[kind(a.id)].edge||a.p-b.p);
  let n={...s,edge:s.edge.filter(e=>e.side!=side)};for(const e of all){const q=freeP(n,kind(e.id),side,-9999);if(q==null)return null;n={...n,edge:[...n.edge,{...e,p:q}]}}return n.edge}
// ---------- extension tables ----------
// A table hooks onto one end or one rail of the frame and stands on two legs at its far edge, where the next table can hook on.
// It is an S.edge entry with two extras: low (hung one height down on a pair of height adjusters) and ch (the tables hooked on after it).
// Outlines in mm: x runs along the hook edge, z away from it. out is where the next table goes: x, z and how far it turns.
const A8=Math.PI/8, GAP=9;
const quarter=q=>[[q*248,0],...Array.from({length:17},(_,i)=>{const a=i/16*Math.PI/2;return[q*(248-496*Math.cos(a)),496*Math.sin(a)]}).reverse()];
const slant=q=>{const c=Math.cos(A8),s=Math.sin(A8);return[[-q*264,0],[q*264,0],[q*(264-s*975),c*975],[q*(-264-s*571),c*571]]};
const longT=d=>({pts:[[-248,0],[248,0],[248,d],[-248,d]],out:[0,d,0]});
const TABLE={tabL:longT(1096),tabR:longT(846),tabLL:longT(1096),tabRL:longT(846),cornL:{pts:quarter(1),out:[248,248,Math.PI/2],curved:1},cornR:{pts:quarter(-1),out:[-248,248,-Math.PI/2],curved:1},
  angL:{pts:slant(1),out:[-(Math.sin(A8)*773),Math.cos(A8)*773,-Math.PI/4]},angR:{pts:slant(-1),out:[Math.sin(A8)*773,Math.cos(A8)*773,Math.PI/4]}};
const ADJUST={name:'IGT Height Adjuster',url:'igt-height-adjuster-ck-151'}, DOWN={830:660,660:400,400:300};
const isTable=id=>!!TABLE[kind(id)], drop=(s,e)=>e.low?s.h-DOWN[s.h]:0;
// on the kitchen, a table at either end hooks onto a bar across the steel legs, which has no 300 mm setting
const onBar=(s,e)=>isKit(s)&&(e.side=='left'||e.side=='right'), canLow=(s,e)=>!!DOWN[s.h]&&!(onBar(s,e)&&DOWN[s.h]<400);
const SIDE_T={front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2};
const from=(b,[x,z,t])=>({x:b.x+x*Math.cos(b.t)+z*Math.sin(b.t),z:b.z-x*Math.sin(b.t)+z*Math.cos(b.t),t:b.t+t});
const hookAt=(s,e)=>{const F=FRAMES[s.f],W=endX(s.f),D=F.d/2;return{...(e.side=='front'?{x:e.p,z:D}:e.side=='back'?{x:e.p,z:-D}:e.side=='right'?{x:W,z:e.p}:{x:-W,z:e.p}),t:SIDE_T[e.side]}};
// where each table of a row stands: [{id,x,z,t}], then the open end
function rowAt(s,e,b=hookAt(s,e)){const out=[];for(const id of[e.id,...(e.ch||[])]){const h=from(b,[0,GAP,0]);out.push({id,...h});b=from(h,TABLE[kind(id)].out)}out.end=b;return out}
const hull=(q,shrink=.985)=>{const P=TABLE[kind(q.id)].pts,cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length;return P.map(([x,z])=>{const w=from(q,[cx+(x-cx)*shrink,cz+(z-cz)*shrink,0]);return[w.x,w.z]})};
// do two convex outlines overlap?
function cross2(A,B){for(const P of[A,B])for(let i=0;i<P.length;i++){const[a,b]=P[i],[c,d]=P[(i+1)%P.length],nx=d-b,nz=a-c;if(!nx&&!nz)continue;const f=Q=>{let lo=1/0,hi=-1/0;for(const[x,z]of Q){const v=x*nx+z*nz;lo=Math.min(lo,v);hi=Math.max(hi,v)}return[lo,hi]},[l,h]=f(A),[m,n]=f(B);if(h<=m||n<=l)return false}return true}
const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const hostRow=(a,L)=>L.t&&a.edge.find(e=>isTable(e.id)&&(e.id==L.t||e.ch?.includes(L.t)));
// where frame 2 stands, measured from frame 1: its chosen side meets the open end of the row; null while that row is lifted out
const HOOKGAP=4;
function poseTwo(a,b,L){const e=hostRow(a,L);if(!e&&L.t)return null;const h=e?from(rowAt(a,e).end,[0,GAP,0]):from(hookAt(a,{side:L.a,p:L.ap}),[0,HOOKGAP,0]),j=hookAt(b,L),t=h.t+Math.PI-j.t,q=from({x:0,z:0,t},[j.x,j.z,0]);return{x:h.x-q.x,z:h.z-q.z,t}}
// the other frame's place as seen from this one
function rel(s){if(!s.o)return null;if(s.me==1)return poseTwo(s,s.o,s.L);const q=poseTwo(s.o,s,s.L);if(!q)return null;const c=Math.cos(q.t),n=Math.sin(q.t);return{x:-q.x*c+q.z*n,z:-q.x*n-q.z*c,t:-q.t}}
const moved=(q,P)=>P.map(([x,z])=>{const w=from(q,[x,z,0]);return[w.x,w.z]});
// everything of one frame seen from above, as outlines
function plan(s){const F=FRAMES[s.f],W=endX(s.f),D=F.d/2,out=[rect(-W,W,-D,D)];for(const e of s.edge)if(isTable(e.id)){for(const q of rowAt(s,e))out.push(hull(q))}else{const k=kind(e.id),w=PARTS[k].edge/2-2,o=k[0]=='e'?218:174;out.push(moved(hookAt(s,e),rect(-w,w,0,o)))}
  for(const[l,r]of blocked(s))out.push(rect(l,r,D,D+110));return out}
const apart=s=>{const q=rel(s);if(!q)return true;const A=plan(s),B=plan(s.o).map(P=>moved(q,P));return!A.some(a=>B.some(b=>cross2(a,b)))};
const tablesFit=s=>tablesOwn(s)&&apart(s);
// tables must stay clear of each other, the frame and whatever else is on its edge
function tablesOwn(s){const T=s.edge.filter(e=>isTable(e.id));if(!T.length)return true;if(T.some(e=>e.low&&!canLow(s,e)))return false;
  const F=FRAMES[s.f],W=endX(s.f),D=F.d/2,fix=[rect(-W+4,W-4,-D+4,D-4)],all=[];
  for(const e of s.edge)if(!isTable(e.id)){const k=kind(e.id),w=PARTS[k].edge/2-2,o=k[0]=='e'?218:174;fix.push(e.side=='front'?rect(e.p-w,e.p+w,D,D+o):e.side=='back'?rect(e.p-w,e.p+w,-D-o,-D):e.side=='right'?rect(W,W+o,e.p-w,e.p+w):rect(-W-o,-W,e.p-w,e.p+w))}
  for(const[l,r]of blocked(s))fix.push(rect(l,r,D,D+110));
  for(const e of T)rowAt(s,e).forEach((q,i)=>all.push({P:hull(q),e:e.id,i}));
  return!all.some((a,i)=>fix.some(f=>cross2(a.P,f))||all.some((b,j)=>j>i&&cross2(a.P,b.P)))}
// hook a table onto the open end of a row
const chainOn=(s,e,ids)=>{const n={...s,edge:s.edge.map(q=>q==e?{...q,ch:[...(q.ch||[]),...ids]}:q)};return tablesFit(n)?n:null};
function tableAdd(s,id){const T=s.edge.filter(e=>isTable(e.id)),on=T.find(e=>e.id==sel||e.ch?.includes(sel));if(on){const n=chainOn(s,on,[id]);if(n)return n}
  const e=spotFor(s,kind(id),id);if(e)return{...s,edge:e};for(const t of T){const n=chainOn(s,t,[id]);if(n)return n}return null}
const lowable=(s,e)=>isTable(e.id)&&!e.low&&canLow(s,e), lower=(s,e,low)=>({...s,edge:s.edge.map(q=>q==e?{...q,low}:q)});
const adjustable=s=>s.edge.find(e=>lowable(s,e)&&(e.id==sel||e.ch?.includes(sel)))||s.edge.findLast(e=>lowable(s,e));
const adjustWhy=s=>!s.edge.some(e=>isTable(e.id))?'The height adjuster hangs an extension table lower. Add a table first.':!DOWN[s.h]?'The frame is already at the lowest height.':'Every table is already lowered. It goes down one height at a time.';

// ---------- garbage frame ----------
// It clips onto a straight bamboo edge of an extension. S.bins: [{id, t (the extension's id), e (which edge), p (mm from that edge's middle)}]
const BW=320, SLIDES={extL:546,extS:422};
// free straight edges, as [from, to] in the extension's own outline; hook ends, leg-plate ends and curves don't count
const rims=k=>SLIDES[k]?[[[-SLIDES[k]/2,220],[SLIDES[k]/2,220]]]:!TABLE[k]||TABLE[k].curved?[]:[[TABLE[k].pts[1],TABLE[k].pts[2]],[TABLE[k].pts[3],TABLE[k].pts[0]]];
const hosts=s=>s.edge.flatMap(e=>isTable(e.id)?rowAt(s,e).map(q=>({...q,y:-drop(s,e)})):SLIDES[kind(e.id)]?[{id:e.id,...hookAt(s,e),y:0}]:[]);
const rimLen=([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1]), slack=r=>(rimLen(r)-BW)/2-12;
// where a garbage frame ends up in the scene
function binAt(h,b){const r=rims(kind(h.id))[b.e],[a,c]=r,L=rimLen(r),ux=(c[0]-a[0])/L,uz=(c[1]-a[1])/L,m=[(a[0]+c[0])/2+ux*b.p,(a[1]+c[1])/2+uz*b.p];
  let nx=-uz,nz=ux;const mid=TABLE[kind(h.id)]?TABLE[kind(h.id)].pts.reduce((o,p)=>[o[0]+p[0]/4,o[1]+p[1]/4],[0,0]):[0,110];if(nx*(m[0]-mid[0])+nz*(m[1]-mid[1])<0){nx=-nx;nz=-nz}
  return{...from(h,[m[0],m[1],Math.atan2(nx,nz)]),y:h.y}}
const binBox=q=>[[-BW/2,5],[BW/2,5],[BW/2,178],[-BW/2,178]].map(([x,z])=>{const w=from(q,[x,z,0]);return[w.x,w.z]});
function binClear(s,b,H=hosts(s)){const h=H.find(q=>q.id==b.t),r=h&&rims(kind(h.id))[b.e];if(!r||slack(r)<0||Math.abs(b.p)>slack(r)+.01)return false;
  const F=FRAMES[s.f],W=endX(s.f),D=F.d/2,B=binBox(binAt(h,b)),out=[rect(-W,W,-D,D)];
  for(const q of H)if(q.id!=h.id)out.push(SLIDES[kind(q.id)]?rect(-SLIDES[kind(q.id)]/2,SLIDES[kind(q.id)]/2,0,218).map(([x,z])=>{const w=from(q,[x,z,0]);return[w.x,w.z]}):hull(q));
  for(const e of s.edge)if(['hanger','paper'].includes(kind(e.id))){const q=hookAt(s,e),w=PARTS[kind(e.id)].edge/2;out.push(rect(-w,w,0,174).map(([x,z])=>{const o=from(q,[x,z,0]);return[o.x,o.z]}))}
  for(const[l,r]of blocked(s))out.push(rect(l,r,D,D+110));
  {const q=rel(s);if(q){out.push(...plan(s.o).map(P=>moved(q,P)));const H2=hosts(s.o);for(const o of s.o.bins){const h=H2.find(h=>h.id==o.t);if(h)out.push(moved(q,binBox(binAt(h,o))))}}}
  for(const o of s.bins)if(o.id!=b.id){const q=H.find(q=>q.id==o.t);if(q&&rims(kind(q.id))[o.e])out.push(binBox(binAt(q,o)))}
  return!out.some(o=>cross2(B,o))}
// nearest free place along one edge, or null
function binSeat(s,b,H=hosts(s)){const h=H.find(q=>q.id==b.t),r=h&&rims(kind(h.id))[b.e];if(!r)return null;const l=slack(r);if(l<0)return null;const x=Math.max(-l,Math.min(l,Math.round(b.p*4)/4)),c=[x];for(let p=-Math.floor(l/25)*25;p<=l;p+=25)c.push(p);
  c.sort((a,q)=>Math.abs(a-x)-Math.abs(q-x));for(const p of c)if(binClear(s,{...b,p},H))return{...b,p};return null}
function binSpot(s,id,first){const H=hosts(s);H.sort((a,b)=>(b.id==first)-(a.id==first));for(const h of H){const c=rims(kind(h.id)).map((_,e)=>binSeat(s,{id,t:h.id,e,p:0},H)).filter(Boolean).sort((a,b)=>binAt(h,b).z-binAt(h,a).z);if(c.length)return c[0]}return null} // the edge facing the viewer first
// keep every garbage frame on its extension; one that no longer fits moves along, and it leaves with its extension
function binFix(s){let n={...s,bins:[]};for(const b of s.bins){if(!hosts(s).some(h=>h.id==b.t))continue;const k=binSeat(n,b)||binSeat(n,{...b,e:1-b.e})||binSpot(n,b.id,b.t);if(k)n={...n,bins:[...n.bins,k]}}return n}
const binAdd=(s,id)=>{const b=binSpot(s,id,s.bins.find(q=>q.id==sel)?.t||sel);return b&&{...s,bins:[...s.bins,b]}};
const binWhy=s=>s.edge.some(e=>rims(kind(e.id)).length||e.ch?.some(i=>rims(kind(i)).length))?'No free edge is left for another garbage frame.':'The garbage frame clips onto a straight edge of an extension. Add one first.';
const binSlide=(s,b,d)=>{const r=rims(kind(b.t))[b.e],l=slack(r);for(let p=b.p+d*50;Math.abs(p)<l+50;p+=d*50){const n={...b,p:Math.max(-l,Math.min(l,p))};if(Math.abs(n.p-b.p)>1&&binClear(s,n))return n}return null};
const binFlip=(s,b)=>rims(kind(b.t)).length>1?binSeat(s,{...b,e:1-b.e,p:-b.p}):null;
const binRows=t=>S.bins.filter(b=>b.t==t).map(b=>`<li class="on ${b.id==sel?'sel':''}" data-id="${b.id}"><div>Garbage Frame<small>Clipped to the edge</small></div>${binFlip(S,b)?btn('bflip','Move to the other edge','⇄'):''}${btn('b-1','Slide one way','←',!binSlide(S,b,-1))}${btn('b1','Slide the other way','→',!binSlide(S,b,1))}${btn('x','Remove the garbage frame','×')}</li>`).join('');

const spotFor=(s,kd,id='x0')=>{const item={id:id=='x0'?kd+'0':id,box:null};for(const near of[true,false])for(const side of PARTS[kd].sides){if(near&&freeP(s,kd,side,0)==null)continue;const e=attach(s,item,side,0);if(e&&tablesFit({...s,edge:e}))return e}return null};
// move everything on the edge to a frame of another size; null when it doesn't fit
const refit=(s,f)=>{let n={...s,f,edge:[]};for(const e of s.edge){const kd=kind(e.id);if(FRAMES[f].slots<PARTS[kd].minSlots)return null;const p=freeP(n,kd,e.side,e.p);if(p==null)return null;n={...n,edge:[...n.edge,{...e,p}]}}return n.edge};
// slide front attachments clear of the canisters after the row changes; null when one has nowhere to go
function settle(s){const bad=e=>e.side=='front'&&hitsFuel(s,PARTS[kind(e.id)].edge,e.p);if(!s.edge.some(bad))return s;
  let n={...s,edge:s.edge.filter(e=>!bad(e))};for(const e of s.edge.filter(bad)){const p=freeP(n,kind(e.id),'front',e.p);if(p==null)return null;n={...n,edge:[...n.edge,{...e,p}]}}return n}
// the same row of parts in a frame with more or fewer units; null when the parts don't fit
function resize(o,from,to){o=[...o];let d=(FRAMES[to].slots-FRAMES[from].slots)*2;if(d>0)o.push(...gaps(d));for(;d<0;d++){const i=o.findLastIndex(isGap);if(i<0)return null;o.splice(i,1)}return norm(o)}
const inFrame=(s,f)=>{if(s.f=='slim'&&f!='slim')s={...s,order:norm(s.order.flatMap(i=>kind(i)=='teak'?gaps(1):[i]))}; // the teak pieces stay with their table
  const o=resize(s.order,s.f,f);if(!o)return null;const n={...s,f,order:o},edge=refit(n,f);return edge&&suits(n)&&!(FRAMES[f].solo&&(s.hang||s.tta.length))?{...n,edge}:null};
// ---------- Table Top Architect ----------
// A clamp grips the front or back rail. It has a screw hole above and below: shafts and side trays screw into either.
// S.tta lists what stands on clamps: {id, side, p (mm from the middle), up, r (which way it points, eighths of a turn, 0 = over the table),
//   un: a side tray under the same clamp {id,r}, g: what the unit frame's four grooves hold, on: parts clipped to a shaft [{id,s (shaft),g (groove),r}]}
const GROOVE=[60,130,200,270], CTOP=37, CLOW=-62, CIN=22; // groove heights on the 300 mm shaft; clamp top and bottom from the table top; clamp centre from the rail edge
const TOPR=[0,1,7,2,6], ANYR=[4,3,5,2,6,1,7,0]; // on top, the tray's bracket meets the clamp's arms if it points outward
const ttaIds=e=>e.fr?frIds(e):[e.id,...(e.un?[e.un.id]:[]),...e.g.filter(Boolean),...e.on.map(o=>o.id)];
const stand=(id,x={})=>({...(kind(id)=='clamp'?{fr:{c:[id],a:[[]],b:[[]],ra:[0],rb:[4],ja:null,jb:null,sp:[]}}:{}),id,side:'back',p:0,up:true,r:kind(id)=='lantern'?4:0,un:null,g:[null,null,null,null],on:[],...x});
function ttaTake(s,id){return{...s,tta:s.tta.flatMap(e=>e.fr?frTake(e,id):e.id==id?(e.un?[stand(e.un.id,{side:e.side,p:e.p,up:false,r:e.un.r})]:[]):[{...e,un:e.un?.id==id?null:e.un,g:e.g.map(i=>i==id?null:i),on:e.on.filter(o=>o.id!=id)}])}}
const dirOf=q=>[Math.sin(q*Math.PI/4),-Math.cos(q*Math.PI/4)];
// solid shapes in mm: x along the table, z toward the front, y up from the table top. A shape has x0..x1 and z0..z1, or a centre and radius.
function shapesOf(s,e){const kd=kind(e.id),q=e.side=='front'?1:-1,D=FRAMES[s.f].d/2,zc=D-CIN,out=[];
  const box=(n,xa,xb,za,zb,y0,y1)=>out.push({n,e:e.id,x0:Math.min(e.p+q*xa,e.p+q*xb),x1:Math.max(e.p+q*xa,e.p+q*xb),z0:Math.min(q*za,q*zb),z1:Math.max(q*za,q*zb),y0,y1});
  const disc=(n,x,z,R,y0,y1)=>out.push({n,e:e.id,cx:e.p+q*x,cz:q*z,R,y0,y1});
  for(const x of atOf(e)){disc('clamp',x,zc,18,CLOW,CTOP);box('clamp',x-28,x+28,D-6,D+15,-55,30)}
  const tray=(n,r,up)=>{const[a,b]=dirOf(r);disc(n,a*55,zc+b*55,100,up?38:-74,up?62:-52)};
  if(e.fr){frShapes(e,zc,box,disc);return out}
  if(kd=='side')tray(e.id,e.r,e.up);if(e.un)tray(e.un.id,e.un.r,false);
  if(kd=='uframe'){box('low',-166,166,zc-6,zc+6,-118,CLOW);box('bar',-166,166,zc-5,zc+5,380,396);for(const x of PARTS.uframe.at)disc('shaft',x,zc,5,CTOP,380);
    e.g.forEach((t,i)=>{if(t){const y=CTOP+GROOVE[i];box(t,-178,178,zc-59,zc+59,y-PARTS[kind(t)].half_,y+8)}})}
  if(kd=='lantern')disc('shaft',0,zc,5,CTOP,400);
  if(kd=='screen')box('panel',-380,380,zc-20,zc-14,3,228);
  for(const o of e.on){const x=PARTS[kd].at[o.s],y=CTOP+GROOVE[o.g];if(kind(o.id)=='cyl')disc(o.id,x,zc,34,y,y+110);else{const[a,b]=dirOf(o.r);disc(o.id,x+a*90,zc+b*90,63,y-9,y+9);disc(o.id,x,zc,12,y-10,y+10)}}
  return out}
const STOVES=['li','liG','burner','grill','dbl','bbq'];
function solids(s){const F=FRAMES[s.f],D=F.d/2,W=F.w/2,out=[],box=(x0,x1,z0,z1,y0,y1)=>out.push({x0,x1,z0,z1,y0,y1}),L=layout(s.order);
  for(const i of s.order)if(!isGap(i)){const k=kind(i),w=units(i)*UNIT/2-2,st=STOVES.includes(k);box(L[i]-w,L[i]+w,-176,176,st||['box','deep','deepH'].includes(k)?-140:-52,st?90:2)}
  if(s.hang){const x=hangX(s),w=PARTS[kind(s.hang.id)].half;box(x-w,x+w,-184,184,-460,-5)}
  for(const e of s.edge){if(isTable(e.id)){const y=-drop(s,e);for(const q of rowAt(s,e))out.push({P:hull(q,1),y0:y-24,y1:y+4});const h=hookAt(s,e);for(const x of[-150,150]){const w=from(h,[x,2,0]);out.push({cx:w.x,cz:w.z,R:18,y0:e.low?-345:-26,y1:8})}continue}
   const k=kind(e.id),w=PARTS[k].edge/2,ext=k[0]=='e',o=ext?222:178,y0=ext?-22:-175,q=e.side=='front'||e.side=='right'?1:-1;
    if(e.side=='front'||e.side=='back')box(e.p-w,e.p+w,q*D-(q<0?o:0),q*D+(q>0?o:0),y0,6);else box(q*W-(q<0?o:0),q*W+(q>0?o:0),e.p-w,e.p+w,y0,6)}
  for(const[l,r]of blocked(s))box(l,r,D-34,D+115,-260,26);
  if(F.kit){for(const x of[-574,574])for(const z of[-131,131])out.push({cx:x,cz:z,R:14,y0:-s.h,y1:1000-s.h});box(-587,587,-228,-202,1074-s.h,1100-s.h);return out}
  const X=F.slots*UNIT/2-LEGIN,Z=(180+D)/2;for(const x of[-X,X])for(const z of[-Z,Z])out.push({cx:x,cz:z,R:16,y0:-900,y1:-25});
  return out}
function touch(a,b){if(Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)<=1)return false;
  if(a.P||b.P){const f=q=>q.P||(q.R?Array.from({length:12},(_,i)=>[q.cx+Math.cos(i*Math.PI/6)*(q.R-1),q.cz+Math.sin(i*Math.PI/6)*(q.R-1)]):rect(q.x0+1,q.x1-1,q.z0+1,q.z1-1));return cross2(f(a),f(b))}
  if(a.R&&b.R)return Math.hypot(a.cx-b.cx,a.cz-b.cz)<a.R+b.R-1;
  if(a.R||b.R){const[d,t]=a.R?[a,b]:[b,a];return Math.hypot(d.cx-Math.max(t.x0,Math.min(t.x1,d.cx)),d.cz-Math.max(t.z0,Math.min(t.z1,d.cz)))<d.R-1}
  return Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>1&&Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0)>1}
const reach=(f,kd)=>FRAMES[f].solo?-1:FRAMES[f].slots*UNIT/2-36-(kd.fr?Math.max(...atOf(kd)):Math.max(...PARTS[kd.id?kind(kd.id):kd].at));
// does this stand fit with everything in s, not counting itself?
function clear(s,e,around){const kd=kind(e.id);if(Math.abs(e.p)>reach(s.f,e)+.01||(e.fr&&!frFits(s,e))||(kd=='side'&&e.up&&!TOPR.includes(e.r)))return false;
  if(e.g.some((t,i)=>t&&CTOP+GROOVE[i]<PARTS[kind(t)].half_)||!e.fr&&e.on.some(o=>kind(o.id)=='cyl'&&o.g>2))return false; // the manual keeps the cylinder stand off the top groove
  const me=shapesOf(s,e);for(const m of me)if(around.some(b=>touch(m,b)))return false;
  if(e.fr&&me.some(m=>m.y0<8-s.h))return false;
  const own=me.filter(m=>!['clamp','shaft','low','bar'].includes(m.n)&&kind(m.n)!='arm');return!own.some((m,i)=>own.some((b,j)=>j>i&&b.n!=m.n&&touch(m,b)))}
// the other frame's solid shapes, placed as they stand from here
const seen=new WeakMap();
function alien(s){const q=rel(s);if(!q)return[];const key=[q.x,q.z,q.t,s.h].join(),was=seen.get(s.o);if(was?.key==key)return was.v;const o=s.o,F=FRAMES[o.f],W=endX(o.f),dy=o.h-s.h;
  const v=[...solids(o),{x0:-W,x1:W,z0:-F.d/2,z1:F.d/2,y0:-45,y1:1},...o.tta.flatMap(e=>shapesOf(o,e))].map(m=>{const y={y0:m.y0+dy,y1:m.y1+dy};if(m.R){const c=from(q,[m.cx,m.cz,0]);return{...y,cx:c.x,cz:c.z,R:m.R}}return{...y,P:moved(q,m.P||rect(m.x0,m.x1,m.z0,m.z1))}});seen.set(o,{key,v});return v}
const around=(s,id)=>[...solids(s),...alien(s),...s.tta.filter(e=>![].concat(id).includes(e.id)).flatMap(e=>shapesOf(s,e))];
// turn side trays until the stand fits; returns the stand or null
function turned(s,e,A){if(e.fr)return frTurned(s,e,A);const ra=kind(e.id)=='side'?[e.r,...(e.up?TOPR:ANYR)]:[e.r],rb=e.un?[e.un.r,...ANYR]:[0];for(const r of ra)for(const u of rb){const n={...e,r,un:e.un&&{...e.un,r:u}};if(clear(s,n,A))return n}return null}
// nearest place on one rail where the stand fits, or null
function seat(s,e,side,x){const auto=e.fr?frAuto(s,e):kind(e.id)=='lantern'&&e.r==aimR(s,e);x=Math.round(x*4)/4;const l=reach(s.f,e);if(l<0)return null;const A=around(s,e.id),c=[Math.max(-l,Math.min(l,x))];for(let p=-Math.floor(l/12.5)*12.5;p<=l;p+=12.5)c.push(p);c.push(-l,l);
  c.sort((a,b)=>Math.abs(a-x)-Math.abs(b-x));for(const p of c){const n=turned(s,{...e,side,p},A);if(n)return e.fr?frAim(s,n,auto):auto?{...n,r:aimR(s,n)}:n}return null}
// the eighth of a turn that points a lantern hanger's hook at the middle of the table
const aimR=(s,e)=>{const q=e.side=='front'?1:-1,t=Math.atan2(-q*e.p,FRAMES[s.f].d/2-CIN)*4/Math.PI;return(4+Math.max(-1,Math.min(1,Math.round(t)))+8)%8};
const other=side=>side=='front'?'back':'front';
function ttaFix(s){let n={...s,tta:[]};for(const e of s.tta){const k=turned(n,e,around(n,e.id))||seat(n,e,e.side,e.p)||seat(n,e,other(e.side),e.p);if(!k)return null;n={...n,tta:[...n.tta,k]}}return n}
// _o names the stands a new one takes the place of, when a set was taken apart or two clamps were joined
const swap=(s,{_o,...e})=>{const o=_o||[e.id];return{...s,tta:s.tta.flatMap(q=>q.id==o[0]?[e]:o.includes(q.id)?[]:[q])}};
// ---------- Table Top Architect, piece by piece ----------
// A clamp has a threaded hole above and one below. A shaft screws into any hole and has a hole at its other end, so shafts stack.
// Arms and side trays end a stack; a bracket joins the ends of two stacks 325 mm apart, and half trays rest across two shafts.
// Such a stand is an S.tta entry with fr: {c: clamp ids (one or two), a: what is screwed in above each clamp, b: below,
//   ra, rb: which way an end piece points, ja, jb: a bracket joining both stacks above or below, sp: half trays [{id,w,lv}]}. on: clips [{id,s,w,lv,r}]
const SH=300, MAXP=3, W2=162.5;
const poles=p=>p.filter(i=>kind(i)=='pole').length, endOf=p=>p.length&&kind(p.at(-1))!='pole'?p.at(-1):null;
const atOf=e=>e.fr?e.fr.c.length>1?[-W2,W2]:[0]:PARTS[kind(e.id)].at, qOf=e=>e.side=='front'?1:-1;
const tipY=(w,n)=>w=='a'?CTOP+SH*n:CLOW-SH*n, lvY=(w,lv)=>tipY(w,lv>>2)+(w=='a'?1:-1)*GROOVE[lv&3];
const frIds=e=>{const f=e.fr;return[...f.c,...f.a.flat(),...f.b.flat(),...(f.ja?[f.ja]:[]),...(f.jb?[f.jb]:[]),...f.sp.map(o=>o.id),...e.on.map(o=>o.id)]};
const J={a:'ja',b:'jb'}, RR={a:'ra',b:'rb'};
const withFr=(e,x)=>({...e,fr:{...e.fr,...x}}), setPost=(e,w,i,p)=>withFr(e,{[w]:e.fr[w].map((q,j)=>j==i?p:q)});
function frShapes(e,zc,box,disc){const f=e.fr;atOf(e).forEach((x,i)=>{for(const w of['a','b']){const P=f[w][i],n=poles(P),t=tipY(w,n),u=endOf(P),up=w=='a';if(n)disc('shaft',x,zc,5,Math.min(t,tipY(w,0)),Math.max(t,tipY(w,0)));
    if(u&&kind(u)=='arm')disc(u,x,zc,5,up?t:t-425,up?t+45:t);else if(u){const[a,b]=dirOf(f[RR[w]][i]);disc(u,x+a*55,zc+b*55,100,up?t+1:t-12,up?t+25:t+10)}}});
  for(const w of['a','b'])if(f[J[w]]){const t=tipY(w,poles(f[w][0]));w=='a'?box('bar',-166,166,zc-5,zc+5,t+43,t+59):box('low',-166,166,zc-6,zc+6,t-56,t)}
  for(const o of f.sp){const y=lvY(o.w,o.lv);box(o.id,-178,178,zc-59,zc+59,y-PARTS[kind(o.id)].half_,y+8)}
  for(const o of e.on){const x=atOf(e)[o.s],y=lvY(o.w,o.lv);if(kind(o.id)=='cyl')disc(o.id,x,zc,34,y,y+110);else{const[a,b]=dirOf(o.r);disc(o.id,x+a*90,zc+b*90,63,y-9,y+9);disc(o.id,x,zc,12,y-10,y+10)}}}
// what the pieces themselves allow, before looking at anything around them
function frFits(s,e){const f=e.fr;
  if([...f.a,...f.b].some(p=>poles(p)>MAXP))return false;for(const w of['a','b'])if(f[J[w]]&&(f.c.length<2||f[w].some(endOf)||poles(f[w][0])!=poles(f[w][1])))return false;
  if(f.a.some((p,i)=>p.length==1&&kind(p[0])=='side'&&!TOPR.includes(f.ra[i])))return false;
  if(f.sp.some(o=>f.c.length<2||f[o.w].some(p=>poles(p)<=o.lv>>2)||(o.w=='a'?lvY('a',o.lv)<PARTS[kind(o.id)].half_:lvY('b',o.lv)+8>CLOW)))return false;
  return!e.on.some(o=>poles(f[o.w][o.s]||[])<=o.lv>>2||(kind(o.id)=='cyl'&&((o.lv&3)>2&&o.w=='a'||(o.w=='b'&&lvY('b',o.lv)+110>CLOW))))}
function frTurned(s,e,A){if(clear(s,e,A))return e;const T=[];for(const w of['a','b'])e.fr[w].forEach((p,i)=>{if(endOf(p)&&kind(endOf(p))=='side')T.push([w,i])});if(!T.length||T.length>2)return null;
  const R=[0,1,7,2,6,3,5,4],go=(n,j)=>{if(j==T.length)return clear(s,n,A)?n:null;const[w,i]=T[j],r0=n.fr[RR[w]][i];for(const d of R){const m=go(withFr(n,{[RR[w]]:n.fr[RR[w]].map((v,q)=>q==i?(r0+d)%8:v)}),j+1);if(m)return m}return null};return go(e,0)}
// lantern arms that still aim at the middle of the table keep doing so when the stand moves
const armAim=(s,e,i)=>aimR(s,{...e,p:e.p+qOf(e)*atOf(e)[i]});
const frAuto=(s,e)=>e.fr.a.map((p,i)=>!!endOf(p)&&kind(endOf(p))=='arm'&&e.fr.ra[i]==armAim(s,e,i)), frAim=(s,e,auto)=>withFr(e,{ra:e.fr.ra.map((r,i)=>auto[i]?armAim(s,e,i):r)});
// a pair with nothing left between the clamps is two stands again
function frSplit(e){const f=e.fr;if(f.c.length<2||f.ja||f.jb||f.sp.length)return[e];return[0,1].map(i=>frOne(e,i))}
const frOne=(e,i)=>{const f=e.fr;return{...e,id:f.c[i],p:e.p+qOf(e)*atOf(e)[i],on:e.on.filter(o=>o.s==i).map(o=>({...o,s:0})),fr:{c:[f.c[i]],a:[f.a[i]],b:[f.b[i]],ra:[f.ra[i]],rb:[f.rb[i]],ja:null,jb:null,sp:[]}}};
// two single stands on the same rail as one pair, meeting in the middle
function frPair(e,m){const q=qOf(e),[l,r]=(e.p-m.p)*q<0?[e,m]:[m,e],f=l.fr,g=r.fr;return{...l,p:(l.p+r.p)/2,on:[...l.on,...r.on.map(o=>({...o,s:1}))],fr:{c:[f.c[0],g.c[0]],a:[f.a[0],g.a[0]],b:[f.b[0],g.b[0]],ra:[f.ra[0],g.ra[0]],rb:[f.rb[0],g.rb[0]],ja:null,jb:null,sp:[]},_o:[l.id,r.id]}}
function frTake(e,id){const f=e.fr;if(!frIds(e).includes(id))return[e];const c=f.c.indexOf(id);if(c>=0)return f.c.length>1?[frOne(e,1-c)]:[];
  if(f.ja==id)return frSplit(withFr(e,{ja:null}));if(f.jb==id)return frSplit(withFr(e,{jb:null}));if(f.sp.some(o=>o.id==id))return frSplit(withFr(e,{sp:f.sp.filter(o=>o.id!=id)}));if(e.on.some(o=>o.id==id))return[{...e,on:e.on.filter(o=>o.id!=id)}];
  const w=f.a.some(p=>p.includes(id))?'a':'b',i=f[w].findIndex(p=>p.includes(id)),j=f[w][i].indexOf(id);if(kind(id)!='pole')return[setPost(e,w,i,f[w][i].filter(q=>q!=id))];
  // a shaft that comes out lets what is past it move up; under a bracket or a tray both sides change together
  const both=!!f[J[w]]||f.sp.some(o=>o.w==w&&o.lv>>2>=j),down=o=>o.lv>>2==j?[]:[o.lv>>2>j?{...o,lv:o.lv-4}:o];
  const n=withFr({...e,on:e.on.flatMap(o=>o.w==w&&(both||o.s==i)?down(o):[o])},{[w]:f[w].map((p,q)=>q==i||both?p.filter((_,x)=>x!=j):p),sp:f.sp.flatMap(o=>o.w==w?down(o):[o])});return frSplit(n)}
// a ready-made set as the pieces it consists of
function loosen(s,e,id){if(e.fr)return e;const used_=[...every(s),id],nid=k=>{const i=newId(used_,k);used_.push(i);return i},kd=kind(e.id);if(kd=='screen')return null;const x={...e,up:true,r:0,un:null,g:[null,null,null,null],_o:[e.id]};
  if(kd=='uframe'){const c=[nid('clamp'),nid('clamp')];return{...x,id:c[0],on:e.on.map(({g,...o})=>({...o,w:'a',lv:g})),fr:{c,a:[[nid('pole')],[nid('pole')]],b:[[],[]],ra:[0,0],rb:[4,4],ja:nid('brkt'),jb:nid('brkt'),sp:e.g.flatMap((t,lv)=>t?[{id:t,w:'a',lv}]:[])}}}
  const c=nid('clamp'),b=e.un?[e.un.id]:[],rb=[e.un?e.un.r:4];if(kd=='lantern')return{...x,id:c,on:e.on.map(({g,...o})=>({...o,w:'a',lv:g})),fr:{c:[c],a:[[nid('pole'),nid('arm')]],b:[b],ra:[e.r],rb,ja:null,jb:null,sp:[]}};
  return{...x,id:c,on:[],fr:{c:[c],a:[e.up?[e.id]:[]],b:[e.up?b:[e.id]],ra:[e.up?e.r:0],rb:e.up?rb:[e.r],ja:null,jb:null,sp:[]}}}
// every place a piece can go: [the stand with it, x on the stand, height above the clamp's top, {id,w,i}]
function frSockets(s,id){const kd=kind(id),P=PARTS[kd],out=[];if(FRAMES[s.f].solo||!(P.plug||P.clip||P.half_||kd=='side'))return out;
  const plug=P.plug||kd=='side',base=s.tta.flatMap(e=>e.fr?[e]:plug&&kind(e.id)!='screen'?[loosen(s,e,id)]:[]);
  const put=(n,x,y,m,A,move)=>{if(clear(s,n,A)){out.push([n,x,y-CTOP,{id,...m}]);return true}if(!move)return false;const o=n._o||[n.id],r=seat({...s,tta:s.tta.filter(q=>!o.includes(q.id))},n,n.side,n.p);if(r&&Math.abs(r.p-n.p)<=250){out.push([{...r,_o:o},x,y-CTOP,{id,...m}]);return true}return false};
  const used_=[...every(s),id,...base.flatMap(frIds)],nid=k=>{const i=newId(used_,k);used_.push(i);return i};
  for(const e of base){const f=e.fr,A=around(s,e._o||[e.id]),X=atOf(e);
    if(P.clip)for(const w of['a','b'])X.forEach((x,i)=>{for(let lv=0;lv<4*poles(f[w][i]);lv++){if(e.on.some(o=>o.s==i&&o.w==w&&o.lv==lv))continue;
        for(const r of kd=='cyl'?[0]:x<0?[6,5,7,4,0,3,1,2]:[2,3,1,4,0,5,7,6])if(put({...e,on:[...e.on,{id,s:i,w,lv,r}]},x,lvY(w,lv),{w,i},A))break}});
    if(plug&&kd!='brkt')for(const w of['a','b'])X.forEach((x,i)=>{const p=f[w][i],n=poles(p),j=f[J[w]],y=tipY(w,n);
      if(kd=='pole'){if(j){if(i)return;const two=nid('pole');put(withFr(e,{[w]:f[w].map((q,z)=>[...q,z?two:id])}),x,y,{w,i},A)}else put(setPost(e,w,i,[...p.slice(0,n),id,...p.slice(n)]),x,y,{w,i},A)}
      else if(!j&&!endOf(p)){let n1=setPost(e,w,i,[...p,id]);for(const r of kd=='arm'?[w=='a'?armAim(s,e,i):4]:w=='a'?TOPR:ANYR)if(put(withFr(n1,{[RR[w]]:f[RR[w]].map((v,z)=>z==i?r:v)}),x,y,{w,i},A))break}});
    // across two clamps: a bracket or a half tray, on a pair, on two single stands, or with a second stand added to match
    if(kd=='brkt'||P.half_)for(const w of['a','b']){const span=(g,move)=>{const B=around(s,g._o||[g.id]),N=g.fr[w].map(poles),n=Math.max(...N);
        // the shorter stack gets the shafts it needs to match
        if(N[0]!=N[1]&&!g.fr[w].some(endOf))g={...withFr(g,{[w]:g.fr[w].map((q,z)=>[...q,...Array.from({length:n-N[z]},()=>nid('pole'))])}),_o:g._o};
        if(kd=='brkt'){if(!g.fr[J[w]]&&!g.fr[w].some(endOf)&&n==poles(g.fr[w][1]))return put(withFr(g,{[J[w]]:id}),0,tipY(w,n),{w,i:0},B,move);return false}
        let ok=false;for(let lv=0;lv<4*Math.min(n,poles(g.fr[w][1]));lv++)if(!g.fr.sp.some(o=>o.w==w&&o.lv==lv))ok=put(withFr(g,{sp:[...g.fr.sp,{id,w,lv}]}),0,lvY(w,lv),{w,i:0},B,move)||ok;return ok};
      if(f.c.length>1){span(e);continue}let ok=false;
      for(const m of s.tta)if(m.fr&&m.fr.c.length<2&&m.id!=e.id&&m.side==e.side&&m.p>e.p&&!e._o)ok=span(frPair(e,m),true)||ok;
      if(ok||kd!='brkt'||endOf(f[w][0])||s.tta.some(m=>m.fr&&m.id!=e.id&&m.fr.c.length<2&&m.side==e.side))continue;
      for(const d of[1,-1]){const m=stand(nid('clamp'),{side:e.side,p:e.p+d*325});m.fr[w]=[f[w][0].map(()=>nid('pole'))];const g=frPair(e,m);g._o=e._o||[e.id];if(span(g,true))break}}}
  return out}
// a piece on a clamp of its own; a bracket needs two
function clampFor(s,id){const u=[...every(s),id],a=stand(newId(u,'clamp')),b=stand(newId([...u,a.id],'clamp'),{p:325});if(kind(id)!='brkt')return setPost(a,'a',0,[id]);const{_o,...e}=frPair(a,b);return withFr(e,{ja:id})}
function frAdd(s,kd,id){const c=frSockets(s,id),mine=q=>ttaIds(q[0]).includes(sel)||(q[0]._o||[]).includes(sel),n=q=>q[0].fr[q[3].w][q[3].i];
  // the stand being worked on first, then the upper side, then a stack that already has a shaft
  c.sort((a,b)=>mine(b)-mine(a)||(a[3].w<b[3].w?-1:a[3].w>b[3].w?1:0)||(kd=='pole'?0:poles(n(b))-poles(n(a))));if(c.length&&(mine(c[0])||kd!='side'))return swap(s,c[0][0]);
  const e=clampFor(s,id);
  for(const side of['back','front']){let z=null;for(const p of[0,-150,150,-300,300,-460,460]){const q=seat(s,e,side,p);if(q){z??=q;if(!nearStove({...s,tta:[q]})){z=q;break}}}if(z)return{...s,tta:[...s.tta,kd=='arm'?frAim(s,z,[true]):z]}}return null}
const frOk=e=>{const f=e.fr,R=r=>Number.isInteger(r)&&r>=0&&r<8,n=f?.c?.length,two=o=>Array.isArray(o)&&o.length==n;return(n==1||n==2)&&f.c.every(i=>kind(i)=='clamp')&&e.id==f.c[0]&&[f.a,f.b,f.ra,f.rb].every(two)&&[...f.ra,...f.rb].every(R)
  &&[...f.a,...f.b].every(p=>Array.isArray(p)&&p.every((i,j)=>kind(i)=='pole'||(j==p.length-1&&['arm','side'].includes(kind(i)))))&&[f.ja,f.jb].every(j=>j===null||kind(j)=='brkt')
  &&Array.isArray(f.sp)&&f.sp.every(o=>PARTS[kind(o.id)]?.half_&&J[o.w]&&o.lv>=0&&o.lv<12)&&Array.isArray(e.on)&&e.on.every(o=>PARTS[kind(o.id)]?.clip&&(o.s==0||o.s==1&&n>1)&&J[o.w]&&o.lv>=0&&o.lv<12&&R(o.r))};
// link code, e.g. Zb500011t0__00_ : rail, position, clamps, then each stack as shafts and end piece, brackets, half trays, clips
const frCode=e=>{const f=e.fr,E={arm:'t',side:'u'},P=(w,i)=>poles(f[w][i])+(endOf(f[w][i])?E[kind(endOf(f[w][i]))]+f[RR[w]][i]:'_');
  return'Z'+e.side[0]+String(Math.round(e.p*4)+5000).padStart(4,'0')+f.c.length+f.c.map((_,i)=>P('a',i)+P('b',i)).join('')+(f.ja?1:0)+(f.jb?1:0)+f.sp.map(o=>CODE[kind(o.id)]+o.w+o.lv.toString(12)).join('')+'_'+e.on.map(o=>CODE[kind(o.id)]+o.s+o.w+o.lv.toString(12)+o.r).join('')};
function frParse(t,id){const m=/^Z([fb])(\d{4})([12])((?:[0-3](?:_|[tu][0-7]))+)([01])([01])((?:[yz][ab][\dab])*)_((?:[wx][01][ab][\dab][0-7])*)$/.exec(t);if(!m)throw 0;const n=+m[3],q=m[4].match(/[0-3](?:_|[tu][0-7])/g);if(q.length!=2*n)throw 0;
  const f={c:[],a:[],b:[],ra:[],rb:[]};for(let i=0;i<n;i++)f.c.push(id('clamp'));q.forEach((x,i)=>{const w=i%2?'b':'a',p=Array.from({length:+x[0]},()=>id('pole'));if(x[1]!='_')p.push(id(x[1]=='t'?'arm':'side'));f[w].push(p);f[RR[w]].push(x[1]=='_'?(w=='a'?0:4):+x[2])});
  f.ja=m[5]=='1'?id('brkt'):null;f.jb=m[6]=='1'?id('brkt'):null;f.sp=(m[7].match(/.../g)||[]).map(o=>({id:id(KIND[o[0]]),w:o[1],lv:parseInt(o[2],12)}));
  return stand(f.c[0],{side:SIDES[m[1]],p:(+m[2]-5000)/4,fr:f,on:(m[8].match(/.{5}/g)||[]).map(o=>({id:id(KIND[o[0]]),s:+o[1],w:o[2],lv:parseInt(o[3],12),r:+o[4]}))})}
function frGroove(e,id,d){const A=around(S,e.id),o=e.fr.sp.find(q=>q.id==id),c=e.on.find(q=>q.id==id),x=o||c;if(x.w=='b')d=-d;for(let lv=x.lv+d;lv>=0&&lv<12;lv+=d){const n=o?withFr(e,{sp:e.fr.sp.map(q=>q==o?{...q,lv}:q)}):{...e,on:e.on.map(q=>q==c?{...q,lv}:q)};if(clear(S,n,A))return n}return null}
function frSpin(e,id){const A=around(S,e.id),o=e.on.find(q=>q.id==id);for(let d=1;d<8;d++){let n=null;if(o)n={...e,on:e.on.map(q=>q==o?{...q,r:(q.r+d)%8}:q)};else for(const w of['a','b'])e.fr[w].forEach((p,i)=>{if(p.includes(id))n=withFr(e,{[RR[w]]:e.fr[RR[w]].map((v,j)=>j==i?(v+d)%8:v)})});if(n&&clear(S,n,A))return n}return null}

// every way a tray or clip can go on a stand that is already there: [stand, x on the stand, height]
function sockets(s,id){const kd=kind(id),out=frSockets(s,id);for(const e of s.tta){if(e.fr)continue;const k=kind(e.id),A=around(s,e.id);
  if(PARTS[kd].half_&&k=='uframe')e.g.forEach((t,g)=>{if(!t){const n={...e,g:e.g.map((v,i)=>i==g?id:v)};if(clear(s,n,A))out.push([n,0,GROOVE[g]])}});
  if(PARTS[kd].clip&&(k=='uframe'||k=='lantern'))PARTS[k].at.forEach((x,q)=>GROOVE.forEach((y,g)=>{if(e.on.some(o=>o.s==q&&o.g==g))return;
    for(const r of kd=='cyl'?[0]:x<0?[6,5,7,4,0,3,1,2]:[2,3,1,4,0,5,7,6]){const n={...e,on:[...e.on,{id,s:q,g,r}]};if(clear(s,n,A)){out.push([n,x,y]);return}}}))}
  return out}
// add a part where it fits best; returns the new build or null
function ttaAdd(s,kd,id=kd+'0'){if(PARTS[kd].plug||(kd=='side'&&s.tta.some(e=>e.fr&&ttaIds(e).includes(sel))))return frAdd(s,kd,id);if(PARTS[kd].stand){
    if(kd=='side'){const h=s.tta.find(e=>e.id==sel&&canUnder(e));if(h){const n=turned(s,{...h,un:{id,r:4}},around(s,h.id));if(n)return swap(s,n)}}
    const st=Object.entries(layout(s.order)).filter(([i])=>STOVES.includes(kind(i))),x=st.length&&kd=='screen'?st[0][1]:0;
    for(const side of['back','front']){let e=null;if(kd!='screen'&&st.length)for(const q of[0,-150,150,-300,300,-460,460]){const n=seat(s,stand(id),side,q);if(n&&!nearStove({...s,tta:[n]})){e=n;break}}
      e||=seat(s,stand(id),side,x);if(e)return{...s,tta:[...s.tta,e]}}return null}
  const c=sockets(s,id);if(!c.length)return null;const mine=q=>ttaIds(q[0]).includes(sel);c.sort((a,b)=>mine(b)-mine(a));const n=c[0][0];
  if(kd=='deepH'||kd=='shallowH')return swap(s,(c.filter(q=>q[0].id==n.id).at(kd=='deepH'?0:-1))[0]);return swap(s,n)}
const canUnder=e=>!e.un&&(kind(e.id)=='lantern'||(kind(e.id)=='side'&&e.up));
const ttaWhy=(s,kd)=>PARTS[kd].plug&&!FRAMES[s.f].solo?`There is no free hole or rail for the ${PARTS[kd].name}.`:PARTS[kd].clip?s.tta.some(e=>['uframe','lantern'].includes(kind(e.id))||e.fr&&[...e.fr.a,...e.fr.b].some(poles))?`No room left on a shaft for the ${PARTS[kd].name}.`:`The ${PARTS[kd].name} clips to a shaft. Add a shaft first.`:FRAMES[s.f].solo?`TTA clamps don't fit the ${FRAMES[s.f].label}. Pick another frame to use them.`:reach(s.f,kd)<0?`The ${PARTS[kd].name} needs a three or four-unit frame.`:`No free rail for the ${PARTS[kd].name}.`;
// clamps beside a stove, which the manual warns about; the windscreen is the exception
const nearStove=s=>{const L=layout(s.order);return s.tta.some(e=>kind(e.id)!='screen'&&s.order.some(i=>STOVES.includes(kind(i))&&atOf(e).some(x=>Math.abs(e.p+x-L[i])<units(i)*UNIT/2)))};
// saved builds and links: keep what is well formed and fits
function ttaClean(s){if(!Array.isArray(s.tta))return{...s,tta:[]};const R=r=>Number.isInteger(r)&&r>=0&&r<8;
  const good=s.tta.every(e=>e.fr?frOk(e)&&['front','back'].includes(e.side)&&Number.isFinite(e.p):kind(e.id)!='clamp'&&PARTS[kind(e.id)]?.stand&&['front','back'].includes(e.side)&&Number.isFinite(e.p)&&R(e.r)&&(!e.un||(kind(e.un.id)=='side'&&R(e.un.r)&&canUnder({...e,un:null})))&&Array.isArray(e.g)&&e.g.length==4&&e.g.every(t=>t===null||(PARTS[kind(t)]?.half_&&kind(e.id)=='uframe'))&&Array.isArray(e.on)&&e.on.every(o=>PARTS[kind(o.id)]?.clip&&PARTS[kind(e.id)].at[o.s]!=null&&['uframe','lantern'].includes(kind(e.id))&&GROOVE[o.g]&&R(o.r)));
  if(!good)return{...s,tta:[]};let n={...s,tta:[]};for(const e of s.tta){const k=turned(n,e,around(n,e.id))||seat(n,e,e.side,e.p)||seat(n,e,other(e.side),e.p);if(k)n={...n,tta:[...n.tta,k]}}return n}
// link code for one stand, e.g. sb50000y0zw12 0: kind, rail, position, then what it holds
const ttaCode=e=>e.fr?frCode(e):CODE[kind(e.id)]+e.side[0]+String(Math.round(e.p*4)+5000).padStart(4,'0')+(e.up?'u':'d')+e.r+(e.un?e.un.r:'_')+e.g.map(t=>t?CODE[kind(t)]:'0').join('')+e.on.map(o=>CODE[kind(o.id)]+o.s+o.g+o.r).join('');
function ttaParse(t,id){if(t[0]=='Z')return frParse(t,id);const m=/^([a-z])([fb])(\d{4})([ud])([0-7])([0-7_])([0a-z]{4})((?:[a-z][01][0-3][0-7])*)$/.exec(t);if(!m)throw 0;
  return{id:id(KIND[m[1]]),side:SIDES[m[2]],p:(+m[3]-5000)/4,up:m[4]=='u',r:+m[5],un:m[6]=='_'?null:{id:id('side'),r:+m[6]},g:[...m[7]].map(c=>c=='0'?null:id(KIND[c])),on:(m[8].match(/.{4}/g)||[]).map(o=>({id:id(KIND[o[0]]),s:+o[1],g:+o[2],r:+o[3]}))}}
// ---------- TTA in the menu ----------
const WAY=['over the table','','','','away from the table','','',''], LV=['Lowest groove','Second groove','Third groove','Top groove'];
// the next groove up or down where a tray or clip still fits
function regroove(e,id,d){if(e.fr)return frGroove(e,id,d);const A=around(S,e.id),i=e.g.indexOf(id),o=e.on.find(q=>q.id==id);for(let g=(o?o.g:i)+d;g>=0&&g<4;g+=d){
    const n=o?{...e,on:e.on.map(q=>q==o?{...q,g}:q)}:{...e,g:e.g.map((v,j)=>j==g?id:j==i?null:v)};if(!o&&e.g[g])continue;if(clear(S,n,A))return n}return null}
function spin(e,id){if(e.fr)return frSpin(e,id);const A=around(S,e.id),o=e.on.find(q=>q.id==id),u=e.un?.id==id;for(let d=1;d<8;d++){const t=v=>(v+d)%8,n=o?{...e,on:e.on.map(q=>q==o?{...q,r:t(q.r)}:q)}:u?{...e,un:{...e.un,r:t(e.un.r)}}:{...e,r:t(e.r)};if(clear(S,n,A))return n}return null}
function slide(e,d){const A=around(S,e.id),l=reach(S.f,e);for(let p=e.p+d*25;Math.abs(p)<l+25;p+=d*25){const n={...e,p:Math.max(-l,Math.min(l,p))};if(clear(S,n,A))return n}return null}
const cross=e=>seat(S,e,other(e.side),e.p), flip=e=>e.un?null:seat(S,{...e,up:!e.up,r:e.up?4:0},e.side,e.p);
function frHtml(e){const f=e.fr,two=f.c.length>1,opt=['pole','arm','side','brkt'].map(k=>[k,frSockets(S,newId(every(S),k)).filter(q=>ttaIds(q[0]).includes(e.id))]);
  const row=(id,sub,x='')=>`<li class="on ${id==sel?'sel':''}" data-id="${id}"><div>${PARTS[kind(id)].name}<small>${sub}</small></div>${x}${btn('x',`Remove the ${PARTS[kind(id)].name}`,'×')}</li>`,turn=btn('spin','Turn','↻'),ud=id=>btn('dn','Lower','↓',!frGroove(e,id,-1))+btn('up','Raise','↑',!frGroove(e,id,1));
  const lr=i=>two?(i==0)==(e.side=='front')?'Left ':'Right ':'',cap=t=>t[0].toUpperCase()+t.slice(1),at=(w,i)=>cap(lr(i)+(two?w=='a'?'top':'underside':w=='a'?'on top':'underneath')),gr=(w,lv)=>`${w=='b'?'Below, g':'G'}roove ${lv+1}`;
  const adds=(w,i)=>{const b=opt.filter(([,q])=>q.some(z=>z[3].w==w&&z[3].i==i)).map(([k])=>`<button data-a="add" data-k="${k}" data-w="${w}" data-i="${i}" aria-label="Add a ${PARTS[k].name}, ${at(w,i).toLowerCase()}">${{pole:'Shaft',arm:'Arm',side:'Tray',brkt:'Bracket'}[k]}</button>`).join('');return b?`<li class="on adds" data-id="${f.c[i]}"><small>${f[J[w]]?w=='a'?'Raise the bracket':'Lower the bracket':at(w,i)}</small>${b}</li>`:''};
  const ord=e.side=='back'&&two?[1,0]:f.c.map((_,i)=>i); // left to right
  return ord.map((i,n)=>[f.c[i],i,n]).map(([c,i,n])=>`<li class="${c==sel?'sel':''}" data-id="${c}"><div>TTA Clamp<small>${two?lr(i)+'of a pair, ':''}${e.side} rail</small></div>${n?'':btn('l','Slide left','←',!slide(e,-1))+btn('r','Slide right','→',!slide(e,1))}${btn('x','Remove this clamp and what is on it','×')}</li>`).join('')
   +['a','b'].map(w=>(f[J[w]]?row(f[J[w]],w=='a'?'Joins the tops':'Joins the undersides'):'')+f.sp.filter(o=>o.w==w).sort((a,b)=>b.lv-a.lv).map(o=>row(o.id,gr(w,o.lv),ud(o.id))).join('')
     +ord.map(i=>f[w][i].map((id,j)=>row(id,kind(id)=='pole'?`${at(w,i)}, shaft ${j+1}`:at(w,i),kind(id)=='pole'?'':turn)).join('')+e.on.filter(o=>o.w==w&&o.s==i).map(o=>row(o.id,(two?lr(i)+'shaft, ':'')+gr(w,o.lv).toLowerCase(),(kind(o.id)=='cup'?turn:'')+ud(o.id))).join('')+adds(w,i)).join('')).join('')
   +(cross(e)?`<li class="on" data-id="${e.id}"><button class="put" data-a="cross">Move to the ${other(e.side)}</button></li>`:'')}
function ttaHtml(e){if(e.fr)return frHtml(e);const p=PARTS[kind(e.id)],b=(id,a,l,t,off)=>btn(a,l,t,off),row=(id,sub,x)=>{const q=PARTS[kind(id)];return`<li class="on ${id==sel?'sel':''}" data-id="${id}"><div>${q.name}<small>${sub}</small></div>${x}${btn('x',`Remove the ${q.name}`,'×')}</li>`},put=(a,t)=>`<li class="on" data-id="${e.id}"><button class="put" data-a="${a}">${t}</button></li>`,n=p.at.length;
  const ud=(id)=>btn('dn','Lower','↓',!regroove(e,id,-1))+btn('up','Raise','↑',!regroove(e,id,1)),turn=btn('spin','Turn','↻');
  return`<li class="${e.id==sel?'sel':''}" data-id="${e.id}"><div>${p.name}<small>${n} clamp${n>1?'s':''}, ${e.side} rail</small></div>${kind(e.id)=='lantern'||kind(e.id)=='side'?turn:''}${btn('l','Slide left','←',!slide(e,-1))}${btn('r','Slide right','→',!slide(e,1))}${btn('x',`Remove ${p.name}`,'×')}</li>`
   +[3,2,1,0].filter(i=>e.g[i]).map(i=>row(e.g[i],LV[i],ud(e.g[i]))).join('')
   +e.on.map(o=>row(o.id,LV[o.g]+(n>1?`, ${(o.s==0)==(e.side=='front')?'left':'right'} shaft`:''),(kind(o.id)=='cup'?turn:'')+ud(o.id))).join('')
   +(e.un?row(e.un.id,'Under the same clamp',turn):canUnder(e)?put('under',`Add a side tray underneath`):'')
   +(kind(e.id)=='side'&&!e.un?put('flip',e.up?'Hang it below the table':'Put it on top'):'')
   +(cross(e)?put('cross',`Move to the ${other(e.side)}`):'')+(kind(e.id)=='screen'?'':put('loose','Take it apart into pieces'))}
function ttaClick(ev){const li=ev.target.closest('li[data-id]');if(!li)return;const id=li.dataset.id,a=ev.target.closest('button')?.dataset.a,e=S.tta.find(q=>ttaIds(q).includes(id));if(!e)return;
  if(!a){sel=id;panel();return}if(a=='x')return remove(id);sel=id;let n=null;const B=ev.target.closest('button');
  if(a=='loose'){n=loosen(S,e);sel=n.id;return set({tta:swap(S,n).tta})}
  if(a=='add'){const k=B.dataset.k,q=frSockets(S,newId(every(S),k)).find(q=>ttaIds(q[0]).includes(e.id)&&q[3].w==B.dataset.w&&q[3].i==B.dataset.i);if(!q){panel();return say('There is no room for it there.')}sel=q[3].id;return set({tta:swap(S,q[0]).tta})}
 
  if(a=='l'||a=='r')n=slide(e,a=='l'?-1:1);if(a=='up'||a=='dn')n=regroove(e,id,a=='up'?1:-1);if(a=='spin')n=spin(e,id);if(a=='cross')n=cross(e);if(a=='flip')n=flip(e);
  if(a=='under')n=turned(S,{...e,un:{id:newId(every(S),'side'),r:4}},around(S,e.id));
  if(!n){panel();return say(a=='under'||a=='flip'?'Something under the table is in the way there.':'There is no other spot for it here.')}
  set({tta:swap(S,n).tta});const q=$('tta').querySelector(`[data-id="${id}"] [data-a="${a}"]:enabled`)||$('tta').querySelector(`[data-id="${id}"] button:enabled`);q?.focus()}

// ---------- okonomiyaki griddle ----------
const gridAdd=s=>{const li=[sel,...s.order].find(i=>i&&kind(i)=='li'&&s.order.includes(i));if(!li||FRAMES[s.f].solo||s.order.some(i=>kind(i)=='liG'))return null;
  const o=insertAt(without(s.order,li),'liG1',layout(s.order)[li]);return o&&settle(withRow(s,'top',o))};
const gridOff=(s,id)=>{const n=newId(every(s),'li');return withRow(s,'top',insertAt(without(s.order,id),n,layout(s.order)[id]))};
const gridWhy=s=>FRAMES[s.f].solo?`The griddle isn't made for the ${FRAMES[s.f].label}. It needs a regular or collapsible frame, or the kitchen.`:s.order.some(i=>kind(i)=='liG')?'Only one griddle fits on a frame.':s.order.some(i=>kind(i)=='li')?'The griddle needs half a unit more beside the LI stove. Make some room first.':'The griddle only works over the GigaPower LI Stove. Add the stove first.';
const canAdd=(s,kd)=>PARTS[kd].grid?!!gridAdd(s):kd=='teak'&&s.f!='slim'?false:PARTS[kd].bin?!!binAdd(s,kd+'0'):PARTS[kd].adj?!!adjustable(s):TABLE[kd]?!!tableAdd(s,kd+'0'):isTta(kd)?!!ttaAdd(s,kd):PARTS[kd].half_&&ttaAdd(s,kd)?true:PARTS[kd].edge?!!spotFor(s,kd):kd=='box'&&s.edge.some(e=>kind(e.id)=='hanger'&&!e.box)?true:PARTS[kd].hang?!cantHang(s,kd):rowsOf(s).some(r=>accepts(r,kd)&&row(s,r).filter(isGap).length>=PARTS[kd].u*2)||(kd=='tray'&&bare(s).length>0);
const binClean=s=>Array.isArray(s.bins)&&s.bins.every(b=>kind(b.id)=='bin'&&typeof b.t=='string'&&[0,1].includes(b.e)&&Number.isFinite(b.p))?binFix(s):{...s,bins:[]};
// ---------- the kitchen's steel shelves ----------
// how far parts reach down below the frame, in mm
const DEEP={li:335,liG:335,dbl:240,burner:225,bbq:150,grill:105,box:142,deep:142,deepH:142};
function reachDown(s){let d=Math.max(40,...s.order.map(i=>DEEP[kind(i)]||0));const H=s.hang;
  if(isRack(H)){d=Math.max(d,462);for(const v of['up','low'])if(H[v])d=Math.max(d,SLOTY[slotOf(H,v)]+Math.max(25,...H[v].map(i=>DEEP[kind(i)]||0)))}else if(H)d=Math.max(d,255);
  if(s.edge.some(e=>['hanger','paper'].includes(kind(e.id))))d=Math.max(d,180);for(const e of s.tta)d=Math.max(d,e.fr?-Math.min(...shapesOf(s,e).map(m=>m.y0)):kind(e.id)=='uframe'?124:e.un||!e.up?80:66);return d}
const shelfTop=s=>s.h-reachDown(s);
// shelves that no longer have room move down to the next setting, or come off
function kitFix(s){if(!isKit(s))return s;const m=shelfTop(s),o=[];for(const y of[...s.sh].sort((a,b)=>b-a)){const q=SHELF.filter(v=>v<=y&&v<=m&&!o.includes(v)).pop();if(q)o.push(q)}o.sort((a,b)=>a-b);return''+o==''+s.sh?s:{...s,sh:o}}
// both frames of a saved build; the second is left out when it no longer fits
const clean=d=>{if(!d?.o)return cleanOne(d);const A=d.me==2?d.o:d,B=d.me==2?d:d.o,a=cleanOne(bareS(A)),b=cleanOne({...bareS(B),lids:a.lids,gas:a.gas}),L=d.L;
  try{if(!SIDE4.includes(L.side)||!Number.isFinite(L.p)||(L.t?!hostRow(a,L):!SIDE4.includes(L.a)||!Number.isFinite(L.ap)||a.h!=b.h||!hooks(a.f,L.a)||!hooks(b.f,L.side)))return a;let n=fixL({...a,o:b,L:L.t?{t:L.t,side:L.side,p:L.p}:{t:null,a:L.a,ap:L.ap,side:L.side,p:L.p},me:1});if(new Set(every(n)).size!=every(n).length||!tablesFit(n))return a;
    for(let i=0;i<2;i++){n=ttaFix(n);if(!n)return a;n=turnTo(binFix(n))}return d.me==2?turnTo(n):n}catch{return a}};
const SIDE4=['left','right','front','back'], joinLim=(f,side)=>side=='left'||side=='right'?0:Math.max(0,(FRAMES[f].w-496)/2);
// keep the row within the side of frame 2 that it meets
const fixL=s=>{if(!s.o)return s;const n=first(s),L=s.L,cl=(f,sd,p)=>{const l=joinLim(f,sd);return Math.max(-l,Math.min(l,p))},p=cl(n.o.f,L.side,L.p),ap=L.t?0:cl(n.f,L.a,L.ap);return p==L.p&&(L.t||ap==L.ap)?s:{...s,L:{...L,p,...(L.t?{}:{ap})}}};
// which sides of a frame take connection hooks or rail joints: the kitchen only its front rail, the Slim none
const hooks=(f,sd)=>!FRAMES[f].bare&&(!FRAMES[f].kit||sd=='front');
// hooked frames share one height: the other frame follows, or this one does when the other can't. Returns the build, or why not
function level2(s){if(!s.o||s.L.t)return s;let n=s;const tell=o=>`Hooked frames share one height, and the ${o.f=='kit4'?'kitchen':FRAMES[o.f].label} can't stand at ${o==s.o?s.h:s.o.h} mm. Join them through a table instead.`;
  if(n.h!=n.o.h){const short=(q,h)=>q.hang&&h<PARTS[kind(q.hang.id)].minLeg;if(heightOk(n.o.f,n.h)&&!short(n.o,n.h))n={...n,o:{...n.o,h:n.h}};else if(FRAMES[n.f].fix!==n.h&&s.want!==undefined)return tell(n.o);else if(heightOk(n.f,n.o.h)&&!short(n,n.o.h))n={...n,h:n.o.h};else return tell(n.o)}
  const f=first(n);if(!hooks(f.f,f.L.a)||!hooks(f.o.f,f.L.side)){const m=[f.f,f.o.f].some(q=>FRAMES[q].bare)?null:directAt(f);if(!m)return[f.f,f.o.f].includes('slim')?'Nothing hooks onto the IGT Slim. Join the frames through a table to use it.':'Those two frames can\'t be hooked together here. Join them through a table instead.';n=n.me==2?turnTo(m):m}
  return tablesOwn(turnTo(n))?n:'A lowered table on the other frame can\'t go that low.'}
const OPP={left:'right',right:'left',front:'back',back:'front'}, SIDE1=['right','left','front','back'];
// the first way to hook frame 2 straight onto frame 1; from1 and from2 list the sides to try
function directAt(n,from1=SIDE1,from2){for(const a of from1)if(hooks(n.f,a))for(const side of from2||[OPP[a],...SIDE4.filter(x=>x!=OPP[a])])if(hooks(n.o.f,side))for(const ap of a=='left'||a=='right'?[0]:[0,...[1,-1].map(d=>d*joinLim(n.f,a))]){const m={...n,L:{t:null,a,ap,side,p:0}};if(tablesFit(m))return m}return null}
const cleanOne=d=>{try{const s=bareS({...EMPTY,...d});if(s.hang&&kind(s.hang.id)=='rack')s.hang={pu:0,pl:2,...s.hang};const H=s.hang,ok=o=>Array.isArray(o)&&o.every(i=>isGap(i)||(PARTS[kind(i)]&&!isHang(i)&&!isEdge(i)&&!isTta(kind(i))));
  if(!s.edge.every(e=>isEdge(e.id)&&PARTS[kind(e.id)].sides.includes(e.side)&&Number.isFinite(e.p)&&(!e.box||kind(e.box)=='box')&&(!e.ch?.length||(isTable(e.id)&&e.ch.every(isTable)))&&(!e.low||isTable(e.id)))||!FRAMES[s.f])return{...EMPTY};
  {let n={...s,edge:[]};for(const e of s.edge)for(const side of[e.side,...PARTS[kind(e.id)].sides]){const p=freeP(n,kind(e.id),side,e.p,true);if(p!=null){n={...n,edge:[...n.edge,{...e,side,p}]};break}}s.edge=n.edge} // older builds may have parts where a canister goes

  if(!Array.isArray(s.sh)||s.sh.length>2||new Set(s.sh).size<s.sh.length||!s.sh.every(y=>SHELF.includes(y)))s.sh=EMPTY.sh;
  if(!FRAMES[s.f]||!LEGS[s.h]||!heightOk(s.f,s.h)||(FRAMES[s.f].solo&&(s.hang||s.tta?.length))||!suits(s)||!ok(s.order)||sum(s.order)!=FRAMES[s.f].slots)return{...EMPTY};
  if(H&&(!isHang(H.id)||!(H.hx>=0&&H.hx<=maxHx(s.f))||s.h<PARTS[kind(H.id)].minLeg||(kind(H.id)=='rack'&&(!(H.up||H.low)||![H.pu,H.pl].every(i=>[0,1,2].includes(i))||(!lone(H)&&H.pu>=H.pl)||![H.up,H.low].every(o=>o===null||(ok(o)&&sum(o)==2))))))return{...EMPTY};
  const p=parts(s);return new Set(p).size==p.length&&Object.entries(s.cov).every(([m,t])=>isMesh(m)&&kind(t)=='tray')&&tablesFit(s)?kitFix(binClean(ttaClean(prune(s)))):{...EMPTY}}catch{return{...EMPTY}}};

// ---------- share links: the whole build as a short code, e.g. 1-std4-830-4-a0h000000-0-0-z ----------
// Links people have already sent rely on these letters. Add new parts with new letters; never change or reuse one.
const CODE={li:'1',liG:'2',bambooH:'3',teak:'4',burner:'a',grill:'b',dbl:'c',bbq:'d',bamboo:'e',bambooW:'f',tray:'g',trayH:'h',board:'i',box:'j',deep:'k',shallow:'l',rack:'m',shelf:'n',extL:'o',extS:'p',hanger:'q',paper:'r',uframe:'s',lantern:'t',side:'u',screen:'v',cyl:'w',cup:'x',deepH:'y',shallowH:'z'};
const TCODE={tabL:'A',tabR:'B',tabLL:'C',tabRL:'D',cornL:'E',cornR:'F',angL:'G',angR:'H'}, ecode=k=>TCODE[k]||CODE[k], ekind=c=>KIND[c]||Object.keys(TCODE).find(k=>TCODE[k]==c);
const KIND=Object.fromEntries(Object.entries(CODE).map(([k,c])=>[c,k])), SIDES={f:'front',b:'back',l:'left',r:'right'};
// parts are letters, 0 is half a unit of open space, a capital is a mesh tray with a steel tray on top, _ is a rack shelf that was removed
function encode(s){if(s.o){const a=first(s);return`${encode(bareS(a))}~${encode(a.o)}~${a.L.t?a.edge.indexOf(hostRow(a,a.L)).toString(36):'h'+a.L.a[0]+String(Math.round(a.L.ap*4)+5000).padStart(4,'0')}${a.L.side[0]}${String(Math.round(a.L.p*4)+5000).padStart(4,'0')}`}const rowC=o=>o.map(i=>isGap(i)?'0':s.cov[i]?CODE[kind(i)].toUpperCase():CODE[kind(i)]).join(''),H=s.hang;
  return[1,s.f,s.h,(s.lids?1:0)+(s.gas?4:0),rowC(s.order),H?CODE[kind(H.id)]+H.hx+(isRack(H)?`${H.pu}${H.pl}.${H.up?rowC(H.up):'_'}.${H.low?rowC(H.low):'_'}`:''):0,
    s.edge.map(e=>ecode(kind(e.id))+e.side[0]+String(Math.round(e.p*4)+5000).padStart(4,'0')+(e.box?'x':'')+(e.low?'l':'')+(e.ch||[]).map(i=>TCODE[kind(i)]).join('')).join('')||0,...(s.tta.length?['t'+s.tta.map(ttaCode).join('.')]:[]),...(s.bins.length?['g'+s.bins.map(b=>hosts(s).findIndex(h=>h.id==b.t).toString(36)+b.e+String(Math.round(b.p*4)+5000).padStart(4,'0')).join('')]:[]),...(isKit(s)?['k'+s.sh.map(y=>SHELF.indexOf(y)).join('')]:[]),'z'].join('-')}
// returns a build, or null when the code is damaged
function decode(c){try{const q=c.split('~'),n={};if(q.length==1){const s=read1(c,n);if(!s)return null;const t=clean(s);return parts(t).length==parts(s).length&&t.f==s.f&&t.h==s.h?t:null}
  const j=/^(h[fblr]\d{4}|[0-9a-z])([fblr])(\d{4})$/.exec(q[2]);if(q.length!=3||!j)return null;const a=read1(q[0],n),b=read1(q[1],n);if(!a||!b)return null;
  const t=clean({...a,o:b,L:{...(j[1][1]?{t:null,a:SIDES[j[1][1]],ap:(+j[1].slice(2)-5000)/4}:{t:a.edge[parseInt(j[1],36)].id}),side:SIDES[j[2]],p:(+j[3]-5000)/4},me:1});return t.o&&every(t).length==parts(a).length+parts(b).length&&t.f==a.f&&t.h==a.h&&t.o.f==b.f&&t.o.h==b.h?t:null}catch{return null}}
function read1(c,n){{const m=/^1-(\w+)-(\d+)-([0-7])-([a-zA-Z0-4]+)-(0|([a-z])(\d)(?:(\d)(\d)\.([a-zA-Z0-4]+|_)\.([a-zA-Z0-4]+|_))?)-(0|(?:[a-zA-H][fblr]\d{4}x?l?(?:[A-H](?![fblr]\d))*)+)(?:-t([\w.]+))?(?:-g((?:[0-9a-z][01]\d{4})+))?(?:-k([0-3]{0,2}))?-z$/.exec(c);if(!m)return null;
  const cov={},id=k=>{if(!k)throw 0;n[k]=(n[k]||0)+1;return k+n[k]};
  const rowD=t=>norm([...t].map(c=>{if(c=='0')return'gap0';const l=c.toLowerCase(),i=id(KIND[l]);if(l!=c)cov[i]=id('tray');return i}));
  const order=rowD(m[4]),hang=m[5]=='0'?null:{id:id(KIND[m[6]]),hx:+m[7],...(m[8]?{pu:+m[8],pl:+m[9],up:m[10]=='_'?null:rowD(m[10]),low:m[11]=='_'?null:rowD(m[11])}:{})};
  const edge=m[12]=='0'?[]:m[12].match(/[a-zA-H][fblr]\d{4}x?l?(?:[A-H](?![fblr]\d))*/g).map(e=>{const t=e.slice(6);return{id:id(ekind(e[0])),side:SIDES[e[1]],p:(+e.slice(2,6)-5000)/4,box:t[0]=='x'?id('box'):null,...(t.includes('l')?{low:true}:{}),...(/[A-H]/.test(t)?{ch:t.replace(/[xl]/g,'').split('').map(c=>id(ekind(c)))}:{})}});
  const s={f:m[1],h:+m[2],order,hang,cov,edge,tta:m[13]?m[13].split('.').map(t=>ttaParse(t,id)):[],lids:!!(m[3]&1),gas:!!(m[3]&4),bins:[],...(m[15]!=null?{sh:[...m[15]].map(i=>SHELF[i])}:{})};if(m[14]){const H=hosts(s);s.bins=m[14].match(/.{6}/g).map(b=>({id:id('bin'),t:H[parseInt(b[0],36)].id,e:+b[1],p:(+b.slice(2)-5000)/4}))}return s}}

let S={...EMPTY}, sel=null, past=[], sync=()=>{}, flash=0;
const $=i=>document.getElementById(i), un=u=>u==.5?'Half unit':u+(u==1?' unit':' units');
const open_=()=>FRAMES[S.f].slots-used(S.order);
const say=(t,ms=3200)=>{clearTimeout(flash);const h=$('hint');h.innerHTML='';const b=document.createElement(t?'b':'span');b.textContent=t||(every(S).length?'Drag a part to move it or pull it off, or the background to turn.':'Drag a part from the menu onto the frame, or tap one to add it.');h.append(b);if(t)flash=setTimeout(()=>say(),ms)};
const others=id=>({...S,edge:S.edge.filter(e=>e.id!=id)});
function nextSide(id){const e=S.edge.find(q=>q.id==id),kd=kind(id),L=PARTS[kd].sides,i=L.indexOf(e.side);for(let j=1;j<L.length;j++){const side=L[(i+j)%L.length],p=freeP(others(id),kd,side,e.p);if(p!=null)return{side,p}}return null}
function nudge(id,d){const e=S.edge.find(q=>q.id==id),kd=kind(id),lim=(sideLen(S.f,e.side)-PARTS[kd].edge)/2;for(let x=e.p+d*50;Math.abs(x)<=lim+50;x+=d*50){const p=freeP(others(id),kd,e.side,x);if(p!=null&&(p-e.p)*d>1)return p}return null}
const btn=(a,label,sign,off)=>`<button data-a="${a}" aria-label="${label}" ${off?'disabled':''}>${sign}</button>`;
function rowHtml(r){const o=row(S,r);let h='',run=0;const end=()=>{if(run)h+=`<li class="gap"><div>Open space<small>${un(run/2)}</small></div></li>`;run=0};
  o.forEach((id,i)=>{if(isGap(id)){run++;return}end();const p=PARTS[kind(id)],t=S.cov[id],K=kind(id);
    h+=`<li class="${id==sel?'sel':''}" data-id="${id}"><div>${p.name}<small>${un(p.u)}${K=='li'?', on its joint kit':''}</small></div>${btn(-1,`Move ${p.name} left`,'←',!i)}${btn(1,`Move ${p.name} right`,'→',i==o.length-1)}${btn('x',`Remove ${p.name}`,'×')}</li>`;
    if(K=='liG')h+=`<li class="on" data-id="${id}"><div>${PARTS.grid.name}<small>Over the stove</small></div>${btn('gridx','Remove the griddle','×')}</li>`;
    else if(K=='li'&&gridAdd({...S,order:S.order}))h+=`<li class="on" data-id="${id}"><button class="put" data-a="grid">Put the griddle on top</button></li>`;
    if(t)h+=`<li class="on ${t==sel?'sel':''}" data-id="${t}"><div>Stainless Tray<small>Resting on top</small></div>${btn('x','Remove the tray on top','×')}</li>`;
    else if(isMesh(id))h+=`<li class="on" data-id="${id}"><button class="put" data-a="cover">Put a steel tray on top</button></li>`});end();return h}
function panel(){
  const o=S.order, left=open_(), F=FRAMES[S.f], H=S.hang, mine=parts(S), all=every(S);twoPanel();
  $('fill').textContent=left==F.slots?(mine.length?`0 of ${F.slots} units`:'Empty'):left?`${F.slots-left} of ${F.slots} units`:'Full';
  $('frames').innerHTML=Object.entries(FRAMES).map(([k,f])=>`<button id="f-${k}" data-f="${k}" aria-pressed="${S.f==k}" ${used(o)>f.slots||(H&&f.slots<3)||!inFrame(S,k)?`disabled title="${H&&f.solo||S.tta.length&&f.solo?'Remove hanging and clamp-on parts first':'Remove parts first'}"`:''}>${f.label}<span>${f.sub}</span></button>`).join('');
  $('fillwood').hidden=!F.set||!left;
  $('shelves').hidden=!F.kit;if(F.kit){const m=shelfTop(S);$('sh').innerHTML=SHELF.map(y=>`<button data-y="${y}" aria-pressed="${S.sh.includes(y)}" ${y>m?`disabled title="No room under what's above"`:''}>${y}<span>mm</span></button>`).join('')}
  $('legs').innerHTML=Object.entries(LEGS).map(([h,s])=>`<button id="h${h}" data-h="${h}" aria-pressed="${S.h==h}" ${F.fix&&h!=F.fix?`disabled title="The ${F.label} has its own folding legs"`:H&&h<PARTS[kind(H.id)].minLeg?`disabled title="Too short for the hanging rack"`:h==300&&F.kit?`disabled title="The kitchen has no 300 mm setting"`:h==300&&S.edge.some(e=>e.low)?`disabled title="A table is lowered"`:''}>${h}<span>${s[0]}</span></button>`).join('');
  $('order').innerHTML=rowHtml('top');
  $('underbox').hidden=!H;
  if(H){const p=PARTS[kind(H.id)];$('under').innerHTML=`<li class="${H.id==sel?'sel':''}" data-id="${H.id}"><div>${p.name}<small>2 units wide</small></div>${btn(-1,`Move ${p.name} left`,'←',H.hx<=0)}${btn(1,`Move ${p.name} right`,'→',H.hx>=maxHx(S.f))}${btn('x',`Remove ${p.name}`,'×')}</li>`+(isRack(H)?['up','low'].filter(v=>H[v]).map(v=>{const n=shelfName(H,v),i=slotOf(H,v),b=(d,w)=>`<button data-lv="${v}" data-d="${d}" aria-label="${w} the ${n.toLowerCase()}" ${canSlot(v,i+d,H)?'':'disabled'}>${d<0?'↑':'↓'}</button>`;return`<li class="lvl"><div>${n}<small>${SLOT[i]}</small></div>${b(-1,'Raise')}${b(1,'Lower')}${lone(H)?'':`<button data-cut="${v}" aria-label="Remove the ${n.toLowerCase()}">×</button>`}</li>${rowHtml(v)}`}).join('')+(lone(H)?'<li class="on"><button class="put" data-shelf>Put the second shelf back</button></li>':''):'')}
  $('edgebox').hidden=!S.edge.length;
  $('edge').innerHTML=S.edge.map(e=>{const T=isTable(e.id),at=DOWN[S.h];const p=PARTS[kind(e.id)],lr=e.side=='left'||e.side=='right',lim=(sideLen(S.f,e.side)-p.edge)/2,nx=nextSide(e.id);
    return`<li class="${e.id==sel?'sel':''}" data-id="${e.id}"><div>${p.name}<small>${T?(e.low?`${at} mm, lowered`:`${S.h} mm`)+', ':''}${T?'':'On '}${T?'':'the '}${e.side}${T?(lr?' end':' rail'):''}</small></div>${btn(-1,`Move ${p.name} left`,'←',lr||nudge(e.id,-1)==null)}${btn(1,`Move ${p.name} right`,'→',lr||nudge(e.id,1)==null)}${btn('x',`Remove ${p.name}`,'×')}</li>`
     +binRows(e.id)+(T?(e.ch||[]).map(i=>`<li class="on ${i==sel?'sel':''}" data-id="${i}"><div>${PARTS[kind(i)].name}<small>Hooked onto the one before</small></div>${btn('x',`Remove the ${PARTS[kind(i)].name}`,'×')}</li>`+binRows(i)).join('')+(e.low||canLow(S,e)?`<li class="on" data-id="${e.id}"><button class="put" data-a="low">${e.low?`Raise it back to ${S.h} mm`:`Lower it to ${at} mm`}</button></li>`:''):'')
     +(e.box?`<li class="on ${e.box==sel?'sel':''}" data-id="${e.box}"><div>Stainless Box Half Unit<small>In the hanger</small></div>${btn('x','Remove the box from the hanger','×')}</li>`:kind(e.id)=='hanger'?`<li class="on" data-id="${e.id}"><button class="put" data-a="box">Add a half box</button></li>`:'')
     +(nx?`<li class="on" data-id="${e.id}"><button class="put" data-a="side">Move to the ${nx.side}</button></li>`:'')}).join('');
  $('ttabox').hidden=!S.tta.length;$('tta').innerHTML=S.tta.map(ttaHtml).join('');$('warn3').hidden=!nearStove(S);
  $('warn').hidden=!clash(S);$('warn2').hidden=!tight(S);
  const has=(...k)=>all.some(i=>k.includes(kind(i)));
  $('lids').hidden=!has('box');$('gas').hidden=!has('burner','dbl','li','liG');$('optbox').hidden=!has('box','burner','dbl','li','liG');
  for(const k of['lids','gas'])$(k).setAttribute('aria-pressed',S[k]);
  $('undo').disabled=!past.length;$('clear').disabled=$('share').disabled=!all.length&&!S.o;
  for(const b of tiles){const n=b.dataset.k=='adjust'?[...S.edge,...(S.o?.edge||[])].filter(e=>e.low).length:all.filter(i=>kind(i)==(b.dataset.k=='grid'?'liG':b.dataset.k)||b.dataset.k=='li'&&kind(i)=='liG').length;b.lastChild.textContent=n||'';b.setAttribute('aria-disabled',!canAdd(S,b.dataset.k))}
  $('framenow').textContent=F.kit||F.solo?F.label:`${F.label}, ${F.sub.toLowerCase()}`;$('legsnow').textContent=`${S.h} mm, ${LEGS[S.h][0].toLowerCase()}`;
}
// once a shared build is changed it is yours, so the link leaves the address bar
const save=()=>{if(!window.claude&&location.search)history.replaceState(null,'',location.pathname);window.claude?.hot?.snapshot?.(()=>S);try{localStorage.setItem('igt-build-v2',JSON.stringify(S))}catch{}};
// live=true updates the picture during a drag without adding an undo step
function set(p,live){let n={...S,...p};
  if(n.o&&!live){const f=level2(p.h&&!p.f?{...n,want:1}:n);if(typeof f=='string'){panel();sync();say(f,5000);return false}if(f.h!=n.h||f.o!=n.o||f.L!=n.L){p={...p,h:f.h,o:f.o,L:f.L};n={...n,...p}}}
  if(n.o){const f=fixL(n);if(f!=n){p={...p,L:f.L};n=f}}
  if(!live&&n.o?.f&&n.L.t&&!hostRow(first(n),n.L)){panel();sync();say('That table joins the two frames. Remove the second frame first.',4500);return false}
  if(!live&&tablesOwn(n)&&!apart(n)){panel();sync();say('The two frames would run into each other there.');return false}
  if(!live&&!tablesFit(n)){panel();sync();say(n.h!=S.h?'A lowered table can\'t go that low. Raise it first.':'The extension tables would run into something there.');return false}
  // clamps slide out of the way of whatever was moved; when they can't, nothing changes
  if(!live&&n.tta.length){const f=ttaFix(n);if(!f){panel();sync();say('A TTA clamp is in the way. Move or remove it first.');return false}p={...p,tta:f.tta}}
  if(!live&&n.bins.length)p={...p,bins:binFix({...n,...p}).bins};
  // the other frame's clamps and garbage frames make room too
  if(!live&&n.o){let m=turnTo({...S,...p});if(m.tta.length||m.bins.length){m=ttaFix(m);if(!m){panel();sync();say('A TTA clamp on the other frame is in the way. Move or remove it first.');return false}p={...p,o:bareS(binFix(m))}}}
  let moved=false;if(!live){const n2={...S,...p},f=kitFix(n2);if(f!=n2){moved=''+n2.sh==''+S.sh&&n2.f==S.f;p={...p,sh:f.sh}}}
  if(!live){past.push(S);if(past.length>60)past.shift()}S={...S,...p};panel();sync();if(!live){save();say(moved?'The steel shelves moved to make room.':'')}}
const why=kd=>PARTS[kd].grid?gridWhy(S):kd=='teak'&&S.f!='slim'?'The teak pieces are cut for the IGT Slim. Pick that frame to use them.':FRAMES[S.f].bare&&PARTS[kd].edge?'Nothing attaches to the sides of the IGT Slim.':PARTS[kd].bin?binWhy(S):PARTS[kd].adj?adjustWhy(S):TABLE[kd]?'There is no free spot for that table. Remove something from the edge first.':isTta(kd)?ttaWhy(S,kd):PARTS[kd].edge?(FRAMES[S.f].slots<PARTS[kd].minSlots?`The ${PARTS[kd].name} needs a three or four-unit frame.`:`No room left on the edge for the ${PARTS[kd].name}.`):PARTS[kd].hang?cantHang(S,kd):`No room for the ${PARTS[kd].name}. It needs ${un(PARTS[kd].u).toLowerCase()}.`;
// ---------- the second frame in the menu ----------
const rowsOut=a=>a.edge.filter(e=>isTable(e.id)), rowH=(a,e)=>a.h-drop(a,e), sideName=sd=>sd=='left'||sd=='right'?`${sd} end`:`${sd} rail`;
// the first way frame 2 can meet the end of a row: end to end if there is room, else along a rail
function joinAt(n,t,from4=SIDE4){for(const side of from4)for(const p of[0,...[1,-1].map(d=>d*joinLim(n.o.f,side))]){const m={...n,L:{t,side,p}};if(tablesFit(m))return m}return null}
// join through a table: one that is there already, else a corner added for it. Returns [build, was a table added] or null
function viaTable(n){for(const e of[...rowsOut(n)].sort((x,y)=>(y.id==sel||!!y.ch?.includes(sel))-(x.id==sel||!!x.ch?.includes(sel)))){const m=joinAt(n,e.id);if(m)return[m,false]}
  const{o,L,me,...a}=n;for(const kd of['cornL','cornR','tabR'])for(const side of SIDE1){const id=newId(every(n),kd),E=attach(a,{id,box:null},side,0);if(!E)continue;const b={...a,edge:E};if(!tablesFit(b)||(b.tta.length&&!ttaFix(b)))continue;const m=joinAt({...b,o,me:1,L:null},id);if(m)return[m,true]}return null}
function addSecond(){if(FRAMES[S.f].bare)return say('Nothing hooks onto the IGT Slim, so it can only be the second frame.');const a=S,f=a.f=='kit4'?'std4':a.f;
  const n0={...a,me:1,L:null,o:{...EMPTY,f,h:a.h,order:norm(gaps(FRAMES[f].slots*2)),lids:a.lids,gas:a.gas}},on=rowsOut(a).some(e=>e.id==sel||e.ch?.includes(sel)),d=on?null:directAt(n0),v=d?null:viaTable(n0),n=d||v?.[0];
  if(!n)return say('There is no room to join a second frame here. Free an end or a rail of this one first.',4500);
  sel=null;if(set(turnTo(n))!==false){flashFrame();say(v?.[1]?'A corner table joins the two. Now choose the second frame, its legs and its parts.':'Now choose the second frame, its legs and its parts.',6000)}}
function goTo(i){if(!S.o||S.me==i)return;S=turnTo(S);sel=null;panel();sync();save();flashFrame()}
let flashFrame=()=>{};
const after=(L,x)=>{const i=L.indexOf(x);return[1,2,3].map(j=>L[(i+j)%4])};
const joinNext=()=>{const n=first(S),r=after(SIDE4,n.L.side);return n.L.t?joinAt(n,n.L.t,r):directAt(n,[n.L.a],r)};
const joinSlide=d=>{const n=first(S),L=n.L,go=(key,f,sd,d)=>{const l=joinLim(f,sd);for(let p=L[key]+d*50;Math.abs(p)<l+50;p+=d*50){const m={...n,L:{...L,[key]:Math.max(-l,Math.min(l,p))}};if(Math.abs(m.L[key]-L[key])>1&&tablesFit(m))return m}return null};
  return!L.t&&go('ap',n.f,L.a,d)||go('p',n.o.f,L.side,L.t?d:-d)};
const joinRow=()=>{const n=first(S);if(!n.L.t)return directAt(n,after(SIDE1,n.L.a));const R=rowsOut(n),i=R.indexOf(hostRow(n,n.L));for(let j=1;j<R.length;j++){const m=joinAt(n,R[(i+j)%R.length].id,[n.L.side,...SIDE4]);if(m)return m}return null};
function twoPanel(){const two=!!S.o;$('which').hidden=!two;$('add2').hidden=two;$('join').hidden=!two;if(!two)return;const a=first(S),e=hostRow(a,a.L);
  for(const i of[1,2]){const f=FRAMES[(S.me==i?S:S.o).f];$('w'+i).innerHTML=`Frame ${i}<span>${f.kit||f.solo?f.label:f.label+', '+f.sub.toLowerCase()}</span>`;$('w'+i).setAttribute('aria-pressed',S.me==i)}
  if(!e&&a.L.t)return;const L=a.L,end=x=>x=='left'||x=='right',t=e?PARTS[kind([e.id,...(e.ch||[])].at(-1))].name:end(L.a)&&end(L.side)?'Connection hooks':'Rail joints',d=e?a.o.h-rowH(a,e):0;
  $('join').innerHTML=`<h3>How they join</h3><div class="two"><button data-a="jd" aria-pressed="${!e}">Hooked together</button><button data-a="jv" aria-pressed="${!!e}">Through a table</button></div><ul><li><div>${t}<small>${e?`Meets the ${sideName(L.side)} of frame 2`:`Frame 1's ${sideName(L.a)} to frame 2's ${sideName(L.side)}`}${d?`, which stands ${Math.abs(d)} mm ${d>0?'higher':'lower'}`:''}</small></div>${btn('j-1','Slide frame 2 one way','←',!joinSlide(-1))}${btn('j1','Slide frame 2 the other way','→',!joinSlide(1))}${btn('jt','Turn frame 2','↻',!joinNext())}</li>${(!e||rowsOut(a).length>1)&&joinRow()?`<li class="on"><button class="put" data-a="jr">${e?'Move frame 2 to another table':'Move frame 2 to another side'}</button></li>`:''}</ul><button id="rm2" class="put" data-a="rm2">Remove the second frame</button>`}
$('add2').onclick=addSecond;$('which').onclick=e=>{const i=+e.target.closest('button')?.dataset.i;if(i)goTo(i)};
$('join').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;if(a=='rm2'){sel=null;set({...first(S),o:undefined,L:undefined,me:undefined});return $('add2').focus()}
  if(a=='jd'||a=='jv'){const n=first(S);if((a=='jd')==!n.L.t)return;let m,made=false;if(a=='jv'){const v=viaTable(n);m=v?.[0];made=v?.[1]}else{const h=heightOk(n.o.f,n.h)?n.h:n.o.h;m=directAt({...n,h,o:{...n.o,h}})}
    if(!m)return say(a=='jv'?'There is no room for a table to join them.':[n.f,n.o.f].includes('slim')?'Nothing hooks onto the IGT Slim. It can only stand against a table.':'There is no free side where the two can hook together. Free an end or a rail first.',4500);
    if(set(S.me==2?turnTo(m):m)!==false&&made)say('A corner table joins the two.');return $('join').querySelector(`[data-a="${a}"]`).focus()}
  const m=a=='jt'?joinNext():a=='jr'?joinRow():joinSlide(+a.slice(1));if(!m)return;set(S.me==2?turnTo(m):m);($('join').querySelector(`[data-a="${a}"]:enabled`)||$('join').querySelector('button:enabled')).focus()};
function addPart(kd){if(!canAdd(S,kd))return say(why(kd));if(PARTS[kd].grid){const n=gridAdd(S);sel='liG1';return set(n)}
  if(PARTS[kd].adj){const e=adjustable(S);sel=e.id;set(lower(S,e,true));return say(`Lowered to ${DOWN[S.h]} mm.`)}const id=newId(every(S),kd);let s=PARTS[kd].bin?binAdd(S,id):TABLE[kd]?tableAdd(S,id):isTta(kd)||PARTS[kd].half_?ttaAdd(S,kd,id):null,fuel=false;const eh=S.edge.find(e=>kind(e.id)=='hanger'&&!e.box);
  if(s);else if(PARTS[kd].edge)s={...S,edge:spotFor(S,kd,id)};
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

const CATS={stoves:['burner','grill','dbl','bbq','li','grid'],surfaces:['bamboo','bambooW','bambooH','teak','tray','trayH','board'],extensions:['tabL','tabR','cornL','cornR','angL','angR','tabLL','tabRL','extL','extS','adjust'],accessories:['box','deep','shallow','rack','shelf','hanger','paper','bin'],tta:['uframe','lantern','screen','side','shallowH','deepH','cyl','cup','clamp','pole','arm','brkt']};
const kd2=k=>k=='li'?'1.5 units, with joint kit':k=='teak'?'Half unit, Slim only':'';
for(const c in CATS)$('c-'+c).querySelector('.tiles').innerHTML=CATS[c].map(k=>{const p=PARTS[k];return`${k=='uframe'?'<h3 class="sub">Sets and add-ons</h3>':k=='clamp'?'<h3 class="sub">Loose pieces, to join your own way</h3>':''}<button id="t-${k}" data-k="${k}"><i></i><span>${p.name}</span><small>${k=='clamp'?'Grips a rail':p.plug?k=='brkt'?'Joins two clamps':'Screws in':p.stand?p.at.length+(p.at.length>1?' clamps':' clamp'):p.clip?'On a shaft':p.grid?'On the LI stove only':kd2(k)||p.adj?kd2(k)||'Lowers a table':p.bin?'On an extension':TABLE[k]?'Plus 2 legs':p.edge?'On the edge':p.hang?'Under frame':un(p.u)}</small><b></b></button>`}).join('');
const tiles=[...document.querySelectorAll('.tiles button')];
$('frames').onclick=e=>{const f=e.target.closest('button')?.dataset.f;if(!f||f==S.f)return;const n=inFrame(S,f);if(!n)return;const hang=S.hang&&{...S.hang,hx:Math.min(S.hang.hx,Math.max(0,maxHx(f)))};set({f,h:heightFor(f,S.h),order:n.order,hang,edge:n.edge});$('f-'+f).focus()};
// the wood pieces the table is sold with, put into whatever space is open
$('fillwood').onclick=()=>{const F=FRAMES[S.f];let s=S;if(!S.order.some(i=>!isGap(i))){const o=[];for(const k of F.set)o.push(newId(o,k));s=withRow(S,'top',o)}
  else for(const k of F.fill)for(let g=0;;g++){const run=s.order.findIndex((i,n)=>isGap(i)&&(PARTS[k].u==.5||isGap(s.order[n+1]||'x')));if(run<0||g>8)break;const o=[...s.order];o.splice(run,PARTS[k].u*2,newId(every(s),k));s=withRow(s,'top',norm(o))}
  sel=null;set(s)};
$('sh').onclick=e=>{const y=+e.target.closest('button')?.dataset.y;if(!y)return;let o=S.sh.filter(v=>v!=y);if(o.length==S.sh.length){if(o.length>1){const far=o.reduce((m,v)=>Math.abs(v-y)<Math.abs(m-y)?v:m);o=o.filter(v=>v!=far)}o.push(y)}set({sh:o.sort((a,b)=>a-b)});$('sh').querySelector(`[data-y="${y}"]`).focus()};
$('legs').onclick=e=>{const b=e.target.closest('button');if(b){set({h:+b.dataset.h});$('h'+S.h).focus()}};
for(const list of[$('order'),$('under'),$('edge')])list.onclick=e=>{const cut=e.target.closest('[data-cut]')?.dataset.cut;if(cut){sel=S.hang.id;set({hang:null,...dropShelf(S,cut)});list.querySelector('[data-shelf]').focus();return}
  if(e.target.closest('[data-shelf]')){set({hang:addShelf(S.hang)});list.querySelector('[data-cut]').focus();return}
  const L=e.target.closest('button[data-lv]');if(L){const v=L.dataset.lv,d=+L.dataset.d,q=v=='up'?'pu':'pl';set({hang:toSlot(S.hang,v,S.hang[q]+d)});const n=x=>list.querySelector(`[data-lv="${v}"][data-d="${x}"]:enabled`);(n(d)||n(-d))?.focus();return}
  const li=e.target.closest('li[data-id]');if(!li)return;const id=li.dataset.id,a=e.target.closest('button')?.dataset.a;
  if(!a){sel=id;panel();return}if(a=='x')return remove(id);
  if(a=='grid'){sel=id;const n=gridAdd(S);sel='liG1';return n&&set(n)}if(a=='gridx'){const n=gridOff(S,id);sel=null;return set(n)}
  if(a=='cover')return set({cov:{...S.cov,[id]:newId(every(S),'tray')}});
  const bin=S.bins.find(b=>b.id==id);if(bin){const n=a=='bflip'?binFlip(S,bin):binSlide(S,bin,+a.slice(1));sel=id;if(n)set({bins:S.bins.map(b=>b==bin?n:b)});(list.querySelector(`[data-id="${id}"] [data-a="${a}"]:enabled`)||list.querySelector(`[data-id="${id}"] button:enabled`))?.focus();return}
  const ed=S.edge.find(q=>q.id==id),upd=c=>set({edge:S.edge.map(q=>q.id==id?{...q,...c}:q)});
  if(a=='low'){sel=id;return set(lower(S,ed,!ed.low))}if(a=='box')return upd({box:newId(every(S),'box')});if(a=='side'){sel=id;return upd(nextSide(id))}
  sel=id;if(ed)upd({p:nudge(id,+a)});else if(S.hang?.id==id)set({hang:{...S.hang,hx:S.hang.hx+ +a}});
  else{const r=rowOf(S,id),o=[...row(S,r)],i=o.indexOf(id),j=i+ +a;let n=null;for(let q=i,t=j;!n&&t>=0&&t<o.length;q=t,t+= +a){[o[q],o[t]]=[o[t],o[q]];n=settle(withRow(S,r,norm(o)))} // hop past a spot where the canister has no room
   n?set(n):(panel(),say(NOFUEL+' Move what\'s on the front first.'))}
  const q=list.querySelector(`[data-id="${id}"]`);(q.querySelector(`[data-a="${a}"]:enabled`)||q.querySelector('button:enabled')).focus()};
$('tta').onclick=ttaClick;
for(const k of['lids','gas'])$(k).onclick=()=>set({[k]:!S[k]});
$('clear').onclick=()=>{sel=null;const a=first(S);set({...a,o:undefined,L:undefined,me:undefined,order:norm(gaps(FRAMES[a.f].slots*2)),hang:null,cov:{},edge:[],tta:[],bins:[]})};
$('undo').onclick=()=>{if(past.length){S=past.pop();panel();sync();save();say()}};


// ---------- search ----------
const WORDS={li:'giga power gouen stove cook gas single high output wok joint kit',grid:'stainless steel teppan plate flat top grill iron',bambooH:'wood top insert surface entry',teak:'wood top insert surface',burner:'stove cook gas fire',grill:'stove cook gas plate bbq',dbl:'stove cook gas two',bbq:'stove charcoal fire grill',bamboo:'wood top insert surface',bambooW:'wood top insert surface',tray:'steel lid insert surface',trayH:'steel lid insert surface',board:'cutting knife wood',box:'storage steel container',deep:'basket wire storage',shallow:'basket wire storage',rack:'shelf storage under',shelf:'storage under rack',hanger:'box storage',paper:'roll kitchen towels korogi',
  tabL:'extension wood dining side',tabR:'extension wood dining side',tabLL:'extension wood dining side',tabRL:'extension wood dining side',cornL:'extension l shape curved round',cornR:'extension l shape curved round',angL:'extension trapezoid open table',angR:'extension trapezoid open table',extL:'slide wood side table',extS:'slide wood side table regular',bin:'trash rubbish waste bag holder gabbing extension',adjust:'joint lower step drop sitting standing extension',
  uframe:'table top architect clamp shelf',lantern:'table top architect clamp light lamp hook',screen:'table top architect clamp wind guard',side:'table top architect clamp round drawer',shallowH:'table top architect basket',deepH:'table top architect basket',cyl:'table top architect utensil cutlery',cup:'table top architect ring mug',clamp:'table top architect base grip',pole:'table top architect post rod pole',arm:'table top architect lantern hanger hook crank light',brkt:'table top architect u bar unit frame'};
let wasOpen=null;const secs=[...document.querySelectorAll('#menu details')];
$('q').oninput=()=>{const q=$('q').value.toLowerCase().split(/\s+/).filter(Boolean),hit=t=>q.every(w=>t.toLowerCase().includes(w));for(const h of document.querySelectorAll('.sub'))h.hidden=!!q.length;
  if(!q.length){for(const b of tiles)b.hidden=false;for(const d of secs)d.hidden=false;if(wasOpen){secs.forEach((d,i)=>d.open=wasOpen[i]);wasOpen=null}$('none').hidden=true;return}
  wasOpen??=secs.map(d=>d.open);let any=0;for(const d of secs){const T=[...d.querySelectorAll('.tiles button')],name=d.querySelector('summary').firstChild.textContent;let n=0;
    if(T.length){for(const b of T){const ok=hit(`${name} ${b.children[1].textContent} ${b.children[2].textContent} ${WORDS[b.dataset.k]||''}`);b.hidden=!ok;n+=ok}}else n=['c-frame','c-legs'].includes(d.id)&&hit(name+' '+[...d.querySelectorAll('.in button')].map(b=>b.textContent).join(' ')+' height size')?1:0;
    d.hidden=!n;if(n)d.open=true;any+=n}$('none').hidden=any>0};
$('q').onkeydown=e=>{if(e.key=='Escape'&&$('q').value){$('q').value='';$('q').oninput();e.preventDefault()}};

// ---------- sharing ----------
$('share').onclick=async()=>{if(window.claude)return say('Share links start working once the builder is on its own website.');
  const url=location.origin+location.pathname+'?b='+encode(S),done=t=>{$('share').textContent=t;setTimeout(()=>$('share').textContent='Share this build',2200)};
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{return await navigator.share({title:document.title,url})}catch(e){if(e.name=='AbortError')return}
  try{await navigator.clipboard.writeText(url);done('Link copied')}catch{$('linkbox').hidden=false;$('link').value=url;$('link').focus();$('link').select()}};
let mine=null;const keepMine=s=>{mine=s;try{s?sessionStorage.setItem('igt-mine',JSON.stringify(s)):sessionStorage.removeItem('igt-mine')}catch{}$('shared').hidden=!s};
$('back').onclick=()=>{sel=null;set({o:undefined,L:undefined,me:undefined,...mine});keepMine(null)};
// opening a link shows that build; your own stays one tap away
// ?new always opens an empty frame
function openLink(own){if(!window.claude&&new URLSearchParams(location.search).has('new')){if(every(own).length)keepMine(own);return[clean({}),'']}const c=window.claude?null:new URLSearchParams(location.search).get('b');
  if(!c){try{const m=JSON.parse(sessionStorage.getItem('igt-mine'));if(m)keepMine(clean(m))}catch{}return[own,'']}
  const s=decode(c);if(!s){history.replaceState(null,'',location.pathname);return[own,'That link is incomplete or damaged. Ask for it to be sent again.']}
  if(every(own).length&&encode(own)!=encode(s))keepMine(own);return[s,'This is a shared build. Change anything you like, the original stays as it was.']}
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
const pale=tex(512,732,(g,w,h)=>{g.fillStyle='#d9bf9c';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?`rgba(150,112,66,${rnd(.02,.09)})`:`rgba(255,240,210,${rnd(.02,.1)})`;g.fillRect(rnd(0,w),rnd(-300,h),rnd(1,4),rnd(120,700))}});pale.colorSpace=T.SRGBColorSpace;
const teakT=tex(256,732,(g,w,h)=>{g.fillStyle='#94714f';g.fillRect(0,0,w,h);for(let i=0;i<520;i++){g.fillStyle=Math.random()<.55?`rgba(86,52,26,${rnd(.03,.16)})`:`rgba(206,166,122,${rnd(.03,.14)})`;g.fillRect(rnd(0,w),rnd(-300,h),rnd(1,5),rnd(160,760))}});teakT.colorSpace=T.SRGBColorSpace;
const mesh=tex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=11;g.strokeRect(0,0,w,h);g.strokeStyle='#aaa';g.lineWidth=5;g.strokeRect(0,0,w,h)},[22,29]);
const braid=tex(16,16,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#111');q.addColorStop(.5,'#fff');q.addColorStop(1,'#111');g.fillStyle=q;g.fillRect(0,0,w,h)},[58,1]);
const M=(color,metalness,roughness,x)=>new T.MeshStandardMaterial({color,metalness,roughness,...x});
const steel=M(0xa3a7a7,1,.5,{roughnessMap:brush}), bright=M(0xa2a5a4,1,.24), alu=M(0x8f9497,.9,.42), nylon=M(0x17191a,.05,.52),
 tube=M(0xd4d6d5,1,.14), rodM=M(0xc9c9c6,1,.18), inside=M(0x868a89,1,.42,{side:T.DoubleSide}), dark=M(0x0c0d0d,.2,.8), rivet=M(0x4d5254,.9,.4),
 cream=M(0xe2cfa6,.1,.75), bronze=M(0x4a2f1f,.75,.5), gold=M(0xa98a45,.75,.34), hose=M(0x9b968b,.95,.38,{bumpMap:braid,bumpScale:2.5}), wood=M(0xffffff,0,.6,{map:bam}),
 birch=M(0xffffff,0,.7,{map:pale}), cast=M(0x23282c,.45,.5), enamel=M(0x121314,.2,.28), mint=M(0xa9bab6,.3,.36), canW=M(0xc3c9cc,.35,.34), satinA=M(0xb2b6b6,1,.36,{roughnessMap:brush}), panM=M(0xa5a9a9,1,.42,{roughnessMap:brush}), ringM=M(0xa6aaaa,1,.2,{side:T.DoubleSide}),
 teakA=[M(0xe2d2c2,0,.62,{map:teakT}),M(0xcdbcab,0,.62,{map:teakT})], teakD=M(0xb7a596,0,.55,{map:teakT}),
 ink=M(0x292623,.25,.55), blued=M(0x4a545b,.85,.42), copper=M(0xa07a63,.95,.3), brass=M(0xb98d3c,.95,.3), blade=M(0xb9bcbc,1,.3), grip=M(0x0d0e0f,.05,.24), coal=M(0x4a4d4e,.8,.5),
 net=M(0xb9bdbd,.95,.35,{map:mesh,transparent:true,alphaTest:.35,side:T.DoubleSide});
const add=(g,geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x*k,y*k,z*k);m.castShadow=m.receiveShadow=true;g.add(m);return m};
const rbox=(w,h,d,r=2)=>new RoundedBoxGeometry(w*k,h*k,d*k,3,Math.min(r,h/2.1)*k);
const box=(w,h,d)=>new T.BoxGeometry(w*k,h*k,d*k);
const cyl=(a,b,h,s=32)=>new T.CylinderGeometry(a*k,b*k,h*k,s);
const lathe=(p,n=64)=>new T.LatheGeometry((p[0][1]>p.at(-1)[1]?[...p].reverse():p).map(([r,y])=>new T.Vector2(r*k,y*k)),n);
const wire=(g,pts,r,mat=rodM,bend=4,seg=0)=>{const p=new T.CurvePath(),v=pts.map(q=>new T.Vector3(...q).multiplyScalar(k));let from=v[0];
  for(let i=1;i<v.length-1;i++){const c=v[i],e=Math.min(bend*k,c.distanceTo(from)/2,c.distanceTo(v[i+1])/2),A=c.clone().lerp(from,e/c.distanceTo(from)),B=c.clone().lerp(v[i+1],e/c.distanceTo(v[i+1]));p.add(new T.LineCurve3(from,A));p.add(new T.QuadraticBezierCurve3(A,c,B));from=B}
  p.add(new T.LineCurve3(from,v.at(-1)));for(const e of[v[0],v.at(-1)])add(g,new T.SphereGeometry(r*k,10,8),mat).position.copy(e);
  return add(g,new T.TubeGeometry(p,seg||Math.max(8,pts.length*18),r*k,seg?22:10),mat)};
// flat sheet with rounded corners; its top face sits at y=0
const outline=(w,d,r)=>{const s=new T.Shape(),W=w/2,D=d/2;s.moveTo(-W+r,-D);s.lineTo(W-r,-D);s.absarc(W-r,-D+r,r,-Math.PI/2,0);s.lineTo(W,D-r);s.absarc(W-r,D-r,r,0,Math.PI/2);s.lineTo(-W+r,D);s.absarc(-W+r,D-r,r,Math.PI/2,Math.PI);s.lineTo(-W,-D+r);s.absarc(-W+r,-D+r,r,Math.PI,Math.PI*1.5);return s};
const hole=(r,x=0,y=0)=>new T.Path().absarc(x,y,r,0,Math.PI*2,true);
const slot=(w,h,x,y)=>{const p=new T.Path(),r=w/2,q=h/2-r;p.absarc(x,y+q,r,0,Math.PI);p.absarc(x,y-q,r,Math.PI,Math.PI*2);p.closePath();return p};
const sheet=(s,t,b=.5)=>{const g=new T.ExtrudeGeometry(s,{depth:Math.max(.01,t-2*b),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:2,curveSegments:40});g.translate(0,0,-(t-b));g.scale(k,k,k);
  const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/2.5+.5,p.getY(i)/3.6+.5);g.rotateX(-Math.PI/2);return g};


const foot=lathe([[0,0],[14.5,0],[16,1.5],[16,13],[14.5,15],[11.5,16],[11.5,21],[14.6,22],[14.6,27],[13,27.6]],40);
// parts
const lids=[], gas=[], ids=new Map();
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
// GigaPower LI stove, drawn from the table top down: windscreen ring, folding supports, burner, crossed plates, hanging canister and legs
const liStove=(g,flat)=>{const R=114,a4=i=>Math.PI/4+i*Math.PI/2,at=(r,y,a)=>[Math.cos(a)*r,y,Math.sin(a)*r];
 const ring=new T.Shape();ring.moveTo(0,0);add(g,lathe([[R+4,3],[R+5.5,4.5],[R+5.5,7],[R+.6,9],[R,14],[R,40],[R+1.6,42.5],[R-.2,43],[R-1.8,40],[R-1.8,14],[R-3,9],[R+4,3]],96),bright).material=ringM;
 for(let i=0;i<18;i++){const a=i/18*Math.PI*2+.1,m=add(g,cyl(4,4,R*.035,16),dark,Math.cos(a)*(R-.8),25,Math.sin(a)*(R-.8));m.rotation.set(0,-a,0);m.rotateZ(Math.PI/2);m.scale.x=1.45}
 // burner: domed disc with a ring of openings on a short neck
 add(g,lathe([[0,10],[34,10],[47,16],[49,22],[48,27],[40,29],[0,30]],64),steel);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(g,cyl(5.5,5.5,.6,18),dark,Math.cos(a)*30,29.7,Math.sin(a)*30)}for(let i=0;i<48;i++){const a=i/48*Math.PI*2;add(g,box(2.6,5,1.3),dark,Math.cos(a)*48.6,22,Math.sin(a)*48.6).rotation.y=-a}
 add(g,cyl(5,5,1,24),bright,0,30.4,0);add(g,cyl(9,9,44,28),bright,0,-12,0);add(g,lathe([[0,-78],[34,-78],[36,-70],[30,-56],[14,-40],[9,-34],[0,-34]],40),steel);
 for(const q of[-1,1])wire(g,[[q*16,14,18],[q*16,-26,22],[q*16,-58,24]],2.6,brass);
 const plate=s=>{const G=new T.ExtrudeGeometry(new T.Shape(s.map(([x,y])=>new T.Vector2(x,y))),{depth:2.4,bevelEnabled:false});G.translate(0,0,-1.2);G.scale(k,k,k);return G};
 const Y=plate([[122,1],[128,1],[128,-6],[117,-10],[112,-22],[74,-58],[74,-66],[98,-104],[96,-128],[84,-138],[66,-122],[52,-78],[36,-70],[36,-50],[52,-48],[96,-10],[108,-3],[114,-4],[118,-4]]);
 const arm=plate([[-14,-6],[-8,8],[0,10],[8,4],[70,10],[76,18],[80,30],[72,30],[68,27],[60,30],[52,27],[44,30],[36,27],[28,30],[20,27],[8,26],[-14,18]]);
 for(let i=0;i<4;i++){const a=a4(i),P=new T.Group();g.add(P);P.rotation.y=-a;add(P,Y,satinA);for(const y of[-112,-126])add(P,cyl(3.4,3.4,7,14),bright,86,y,0).rotation.x=Math.PI/2;
  const A=add(P,arm,satinA,R-12,38,0);if(flat){A.position.set((R-14)*k,.4,0);A.rotation.y=2.2;A.scale.set(.62,.34,1)}add(P,cyl(5,5,6,18),bright,R-10,flat?34:42,0).rotation.x=Math.PI/2;
  // telescoping leg with a rubber foot
  const s=new T.Vector3(.80,-1.02,0),e=new T.Vector3(1.74,-3.12,0),L=s.distanceTo(e),t=Math.atan2(e.x-s.x,s.y-e.y),leg=new T.Group();leg.name='li-leg';P.add(leg);leg.position.copy(s);leg.rotation.z=t;
  add(leg,cyl(9.6,9.6,L/k*.62,28),tube,0,-L/k*.31,0);add(leg,cyl(8,8,L/k*.45,28),tube,0,-L/k*.78,0);add(leg,lathe([[0,0],[13.5,0],[14.5,3],[11.5,18],[10,24],[0,24]],28),nylon,0,-L/k-8,0);for(let n=0;n<4;n++)add(leg,cyl(2,2,19.8,10),dark,0,-52-n*18,0).rotation.x=Math.PI/2}
 // canister, valve end down
 const w=new T.Group(),f=new T.Group();g.add(w);w.add(f);gas.push(f);const P=[[0,0],[42,0],[48,-4],[49,-10],[49,-92]];for(let i=1;i<=9;i++){const a=i/9*Math.PI/2;P.push([18+31*Math.cos(a),-92-28*Math.sin(a)])}P.push([16,-124],[0,-124]);add(f,lathe(P,56),canW,0,-84,0);
 add(f,cyl(14,14,4,28),bright,0,-209,0);add(f,rbox(24,13,18,2),brass,2,-217,0);add(f,cyl(5,5,24,18),brass,16,-223,0).rotation.z=Math.PI/2;
 wire(f,[[28,-223,0],[60,-232,18],[56,-240,-14],[28,-224,0]],1.3,rodM,3);wire(f,[[8,-217,8],[44,-206,32],[58,-150,38],[42,-86,28],[14,-58,14]],2.8,hose,26);wire(f,[[8,-217,8],[36,-211,26],[50,-190,34]],4,nylon,12);
 wire(g,[[20,-46,-8],[112,-46,-46],[108,-62,-52],[20,-50,-8]],1.6,rodM,5)};
const jointKit=g=>{const pts=outline(377-8,362-8,14).getSpacedPoints(120).slice(0,-1).map(p=>new T.Vector3(p.x*k,-.035,p.y*k));add(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),260,.035,12,true),rodM);
 const c=new T.TorusGeometry(1.215,.028,12,96);c.rotateX(Math.PI/2);add(g,c,rodM,0,-1,0);for(const s of[-1,1])wire(g,[[s*126,2.5,-182],[s*126,2.5,-170],[s*108,-6.5,-64],[s*108,-6.5,64],[s*126,2.5,170],[s*126,2.5,182]],3,rodM,9)};
// griddle: a deep pan between two slotted wings, on folded side legs that rest on the rails
const griddle=g=>{const W=430,D=346,H=95;add(g,sheet(outline(W,D,2),5,.6),panM,0,H-29,0);
 for(const q of[-1,1]){add(g,rbox(W,31,3,1),satinA,0,H-17.5,q*(D/2-1.5));add(g,rbox(3,29,D,1),satinA,q*(W/2-1.5),H-16.5,0);
  const w=outline(42,358,2.5);w.holes.push(slot(7,104,q*4,0));add(g,sheet(w,2.6,.4),satinA,q*(W/2+19),H,0);
  add(g,rbox(3,H-4,354,1),satinA,q*(W/2+7),(H-4)/2+1,0);add(g,rbox(28,3,354,1),satinA,q*(W/2+19),1.5,0);add(g,rbox(3,12,354,1),satinA,q*(W/2+32),7,0)}};
const slot2=(w,h,x,y)=>{const p=new T.Path(),r=h/2,q=w/2-r;p.absarc(x+q,y,r,-Math.PI/2,Math.PI/2);p.absarc(x-q,y,r,Math.PI/2,Math.PI*1.5);p.closePath();return p};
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
  add(g,lathe([[0,-10.6],[19,-11],[23.4,-12],[24.6,-15]],48),cream);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;add(g,box(5,.3,1),bronze,Math.cos(a)*16,-11.3,Math.sin(a)*16).rotation.y=-a}
  add(g,cyl(1.3,1.3,20,8),cream,0,-22,37);
  // valve block below
  add(g,rbox(34,14,74,2),rivet,0,-50,10);add(g,cyl(5,5,14,20),gold,0,-50,53).rotation.x=Math.PI/2;
  // pot support: four long rods, the middle two pinched toward the flame, on two bent cross wires
  const y=4;for(const s of[-1,1]){wire(g,[[s*80,y,-150],[s*80,y,150]],2.6);
   wire(g,[[s*26.5,y,-167],[s*26.5,y,-42],[s*10,y,0],[s*26.5,y,42],[s*26.5,y,167]],2.6,rodM,9);
   wire(g,[[-82,y-4.6,s*117],[-26,y-4.6,s*117],[-20,y-4.6,s*117],[0,y-4.6,s*126],[20,y-4.6,s*117],[82,y-4.6,s*117]],2.6,rodM,7);
   for(const x of[-1,1])wire(g,[[x*80,y-4.6,s*117],[x*80,-11,s*117]],2.4)}
  // regulator clipped to the outside of the front rail, canister below it, hose passing under the rail
  const fuel=new T.Group();g.add(fuel);gas.push(fuel);const cz=254+25, ry=-30;
  add(fuel,rbox(45,56,1.6,.7),bright,0,-37,254+2);add(fuel,box(40,1.4,7),bright,0,-10.2,254-1.5);add(fuel,box(22,16,8),nylon,0,ry,cz-19);
  const h=new T.CatmullRomCurve3([[0,-50,58],[-6,-53,85],[-40,-60,140],[-72,-60,200],[-76,-50,250],[-54,-35,cz+6],[-30,ry+1,cz+4],[-22,ry+1,cz+4]].map(q=>new T.Vector3(...q).multiplyScalar(k)));
  add(fuel,new T.TubeGeometry(h,140,.056,14),hose);
  add(fuel,rbox(44,22,34,4),nylon,0,ry,cz);add(fuel,rbox(16,12,14,3),nylon,-24,ry+1,cz+4);add(fuel,cyl(17,17,14,24),nylon,0,ry+18,cz);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(fuel,box(2,12,3),nylon,Math.cos(a)*17,ry+18,cz+Math.sin(a)*17).rotation.y=-a}
  add(fuel,rbox(9,8,8,1.5),cream,25,ry,cz);add(fuel,cyl(15,15,8,32),bright,0,ry-15,cz);
  add(fuel,lathe([[14,0],[24,-3],[42,-13],[52,-26],[55,-40],[55,-162],[54,-164]],64),gold,0,ry-18,cz);add(fuel,lathe([[54,-163],[56.5,-163.5],[56.5,-167],[54,-168],[0,-165]],64),bright,0,ry-18,cz);
},
 bambooW(g){make.bamboo(g,249.5)},
 bambooH(g){make.bamboo(g,62.3)},
 teak(g){for(const s of[-1,1])add(g,sheet(outline(68.6,402,2),13,1),teakA[(s+1)/2],s*34.7,0,0);for(const z of[-120,120])add(g,rbox(118,8,24,1.5),teakA[0],0,-16.5,z)},
 li(g){jointKit(g);liStove(g,false)},
 liG(g){jointKit(g);liStove(g,true);const G=new T.Group();g.add(G);griddle(G);G.position.y=-.12},
 grid(g){griddle(g)},
 deep(g){basket(g,125,11)},
 shallow(g){basket(g,40,4)},
 board(g){const w=229,d=356,t=19,y=6;for(const s of[-1,1])add(g,sheet(outline(w/2-.3,d,1.5),t,.8),birch,s*w/4,y,0);
  // latch in the middle of one long edge
  const L=-w/2;add(g,rbox(1.6,9,26,.7),bright,L-.7,y-9,0);for(const z of[-1,1])add(g,cyl(2,2,1,16),steel,L-1.7,y-9,z*9.5).rotation.z=Math.PI/2;add(g,rbox(5,12,10,1.8),bright,L-3.4,y-10,0);add(g,cyl(2.2,2.2,12,16),bright,L-4,y-4.5,0).rotation.x=Math.PI/2;
  // chef's knife: straight spine that drops to the point, curved edge, square heel
  const n=new T.Group();n.position.set(.06,y*k,.2);n.rotation.y=.26;g.add(n);
  const b=new T.Shape();b.moveTo(12,6);b.lineTo(12,-104);b.bezierCurveTo(12,-131,3,-156,-7,-172);b.bezierCurveTo(-16,-152,-25,-130,-25,-96);b.lineTo(-24.6,-13);b.bezierCurveTo(-24.4,-8,-20,-9,-16.5,-4);b.lineTo(-11,3);b.lineTo(-10,6);b.closePath();
  const G=new T.ExtrudeGeometry(b,{depth:1.1,bevelEnabled:true,bevelSize:.5,bevelThickness:.35,bevelOffset:-.5,bevelSegments:1,curveSegments:32});G.scale(k,k,k);G.rotateX(Math.PI/2);add(n,G,blade,0,10,0);
  const hs=new T.Shape();hs.moveTo(12,0);hs.bezierCurveTo(13.5,40,13.5,80,11.5,121);hs.bezierCurveTo(10.5,132,2,136,-6,135);hs.bezierCurveTo(-16,134,-19,124,-17,114);hs.bezierCurveTo(-15,101,-9.5,97,-9.5,84);hs.bezierCurveTo(-9.5,64,-14,52,-13,32);hs.bezierCurveTo(-12.4,18,-10.5,10,-11,0);hs.closePath();
  const F=new T.ExtrudeGeometry(hs,{depth:10,bevelEnabled:true,bevelSize:3.4,bevelThickness:3.4,bevelOffset:-3.4,bevelSegments:6,curveSegments:24});F.scale(k,k,k);F.rotateX(Math.PI/2);add(n,F,grip,0,13.6,0);
  // the steel runs right through the handle and shows along its edge
  const tg=new T.ExtrudeGeometry(hs,{depth:1.6,bevelEnabled:false,curveSegments:24});tg.scale(k*1.002,k*1.002,k);tg.rotateX(Math.PI/2);add(n,tg,blade,0,9.4,0);
  for(const z of[20,64,108])add(n,cyl(3.2,3.2,.5,24),bright,1.5,17.1,z)},
 grill(g){const W=249,D=358;
  for(const s of[-1,1]){add(g,box(1.6,44,D-4),bright,s*(W/2-3),-24,0);add(g,rbox(W-8,34,2,.8),steel,0,-30,s*(D/2-8));add(g,box(W,1.4,14),bright,0,-.7,s*(D/2-7));
   for(const z of[-1,1])add(g,sheet(outline(26,20,5),1.2),bright,s*(W/2-13),1.2,z*(D/2-10));
   add(g,cyl(7,7,1,24),dark,s*(W/2-1.8),-28,0).rotation.z=Math.PI/2}
  // cast plate: ribs run in from every edge and meet on a mitred line
  add(g,sheet(outline(238,344,12),9,2.5),cast,0,9,0);const rib=(w,d,x,z)=>add(g,rbox(w,3,d,1.4),cast,x,9.4,z);
  for(let z=-154;z<=154;z+=14){const a=Math.max(9,Math.abs(z)-50);if(a<104)for(const q of[-1,1])rib(110-a,5.5,q*(110+a)/2,z)}
  for(let x=-98;x<=98;x+=14){const a=62+Math.abs(x);if(a<158)for(const q of[-1,1])rib(5.5,163-a,x,q*(163+a)/2)}
  for(const z of[-39,39]){add(g,sheet(outline(13,30,4),1,.3),cast,0,9.7,z);add(g,sheet(outline(9.5,26,4),.8,.2),dark,0,9.9,z)}
  // drip pan below
  const p=new T.Group();g.add(p);add(p,sheet(outline(196,300,16),2,.8),enamel,0,-92,0);for(const q of[-1,1]){add(p,rbox(2.5,26,286,1),enamel,q*106,-80,0).rotation.z=-q*.5;add(p,rbox(196,26,2.5,1),enamel,0,-80,q*156).rotation.x=q*.5}
  for(const q of[-1,1])for(const z of[-1,1])wire(g,[[q*100,-44,z*150],[q*100,-94,z*140]],2)},
 dbl(g){const W=498,D=358;
  // aluminium body: a broad flat bar front and back, a slotted channel inside each, thin bars at the sides
  for(const q of[-1,1]){add(g,rbox(W,3,36,.8),alu,0,-1.3,q*161);add(g,box(W-30,1.4,22),alu,0,-6,q*132.5);add(g,box(W-30,5,1.4),alu,0,-3.6,q*122);
   add(g,rbox(15,3,287,.8),alu,q*(W/2-7.5),-1.5,0);add(g,box(1.4,74,D-22),steel,q*(W/2-4),-38,0);add(g,box(W-10,74,1.4),alu,0,-38,q*(D/2-11));
   add(g,box(W-30,38,1.2),ink,0,-26,q*121);add(g,box(1.2,42,243),ink,q*(W/2-15.6),-24,0);
   for(const x of[-1,1]){add(g,lathe([[0,1.2],[2.4,.9],[3.4,0]],18),bright,x*(W/2-7.5),.2,q*134);add(g,cyl(1.2,1.2,.4,6),dark,x*(W/2-7.5),1.3,q*134)}
   for(const x of[-222,-14,14,222])add(g,rbox(10,.8,9,.3),dark,x,-5.1,q*132.5)}
  add(g,box(W-28,1.4,243),ink,0,-46,0);add(g,box(W-70,1.4,52),coal,0,-43,92).rotation.x=-.12;
  // front panel: two knobs and a plate with the carry handle
  const pz=D/2-10;add(g,rbox(W-10,4,3,1),alu,0,-31,pz+1);
  for(const q of[-1,1]){const x=q*118;add(g,cyl(10.5,11.5,13,36),nylon,x,-52,pz+7).rotation.x=Math.PI/2;add(g,cyl(13,13,1.4,36),nylon,x,-52,pz+1).rotation.x=Math.PI/2;const a=add(g,new T.TorusGeometry(.068,.007,6,24,4.2),bright,x,-52,pz+13.6);a.rotation.z=q>0?-1.2:.2;add(g,rbox(1.6,6,.8,.3),bright,x,-46,pz+13.8)}
  add(g,rbox(144,35,2,.8),steel,0,-55,pz+1.6);add(g,box(84,17,.6),dark,0,-60,pz+2.8);wire(g,[[-40,-66,pz+3],[-36,-54,pz+8],[36,-54,pz+8],[40,-66,pz+3]],3,rodM,7);
  for(const q of[-1,1]){const b=new T.Group();b.position.x=q*118*k;g.add(b);
   // burner head: perforated blued ring, cap plate and a small copper dome, fed by a brass pipe
   add(b,lathe([[0,-34],[30,-34],[45,-27],[47.5,-24],[47.5,-21],[46,-20.2],[29,-18.4],[27.5,-16.2],[26,-15.6],[0,-15.4]],72),blued);
   const N=[[32.5,44],[36,50],[39.5,56],[43,60]],m=new T.InstancedMesh(new T.CircleGeometry(.0085,8),dark,210),o=new T.Object3D();let c=0;for(const[r,n]of N)for(let i=0;i<n;i++){const a=(i+(r%2?.5:0))/n*Math.PI*2;o.position.set(Math.cos(a)*r*k,(-18.55-(r-29)*.106+.35)*k,Math.sin(a)*r*k);o.rotation.x=-Math.PI/2;o.updateMatrix();m.setMatrixAt(c++,o.matrix)}b.add(m);
   for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;add(b,cyl(3.2,3.2,.5,16),dark,Math.cos(a)*21.5,-15.3,Math.sin(a)*21.5)}
   add(b,lathe([[0,-10.8],[7,-11.2],[13,-12.6],[17,-15.4]],48),copper);add(b,cyl(2.4,2.4,1.4,16),dark,0,-10.4,0);
   add(b,cyl(4,4,62,20),brass,0,-27,75).rotation.x=Math.PI/2;add(b,sheet(outline(46,26,7),1.4,.4),steel,0,-25,-49);add(b,cyl(2.6,2.6,1.4,14),bright,0,-24.4,-54);
   // pot support: five bright rods, the outer two pinched toward the burner, on a wire frame open toward the middle
   const y=5,u=y-5.2;for(const e of[-1,1]){wire(b,[[e*77,y,-138],[e*77,y,-52],[e*39,y,-11],[e*39,y,11],[e*77,y,52],[e*77,y,138]],2.6,rodM,9);wire(b,[[0,y,e*138],[0,y,e*33]],2.6);wire(b,[[-106,u-3,e*134],[-100,u,e*134],[100,u,e*134],[106,u-3,e*134]],2.6,rodM,5)}
   wire(b,[[-q*106,u,-82],[q*112,u,-82],[q*112,u,82],[-q*106,u,82]],2.6,rodM,12);
   // canister below, valve end down, with the hose looping round to it
   const f=new T.Group();b.add(f);gas.push(f);const P=[[0,0],[34,0],[44,-3],[49,-10]];P.push([49,-112]);for(let i=1;i<=10;i++){const a=i/10*Math.PI/2;P.push([21+28*Math.cos(a),-112-28*Math.sin(a)])}P.push([14,-141],[13,-146],[0,-146]);
   add(f,lathe(P,64),mint,0,-78,40);add(f,rbox(26,12,18,2),gold,8,-229,40);
   wire(f,[[-34,-76,54],[-56,-92,56],[-60,-150,54],[-50,-205,48]],2.8,hose,30);wire(f,[[-50,-205,48],[-42,-228,44],[-18,-234,41],[0,-229,40]],4,nylon,14)}
  // folding windscreen: back panel, and a wing hinged to each side
  const back=add(g,sheet(outline(W-24,196,2),1.4),steel,0,100,-D/2+5);back.rotation.x=Math.PI/2;
  for(const q of[-1,1]){const w=new T.Shape([[0,0],[0,186],[8,184],[232,112],[246,98],[246,0]].map(([x,y])=>new T.Vector2(x,y)));w.holes.push(slot(9,16,214,38),slot(9,16,214,62));const G=new T.ExtrudeGeometry(w,{depth:1.2,bevelEnabled:false});G.scale(k,k,k);G.rotateY(-Math.PI/2);const m=add(g,G,steel,q*(W/2-14),4,-D/2+8);m.rotation.y=q*.3;
   for(const y of[52,112]){add(g,cyl(2.6,2.6,30,14),bright,q*(W/2-15),y,-D/2+9);add(g,rbox(20,28,1.6,.6),bright,q*(W/2-28),y,-D/2+6.6);for(const e of[-1,1])add(g,cyl(2,2,1,12),rivet,q*(W/2-30),y+e*8,-D/2+7.8).rotation.x=Math.PI/2}}},
 bbq(g){const W=498,D=358,H=112;
  for(const q of[-1,1]){add(g,box(W,1.4,15),bright,0,-.6,q*(D/2-7.5));add(g,box(15,1.4,D),bright,q*(W/2-7.5),-.6,0);add(g,box(W-14,H,1.4),bright,0,-H/2,q*(D/2-10));
   // end walls with a row of air holes
   const s=outline(D-22,H,2);for(let i=0;i<5;i++)for(const e of[-1,1])s.holes.push(hole(5,e*(28+i*24),-18));const m=add(g,sheet(s,1.4,0),bright,q*(W/2-10),-H/2,0);m.rotation.set(0,Math.PI/2,0);m.rotation.order='YXZ';m.rotation.x=Math.PI/2;
   add(g,rbox(10,10,D-40,2),steel,q*(W/2-24),10,0);add(g,rbox(W-40,7,7,2),bright,0,16,q*(D/2-24))}
  add(g,box(W-16,1.4,D-22),ink,0,-H,0);
  const f=outline(W-60,D-60,8);for(let x=-190;x<=190;x+=38)for(let z=-110;z<=110;z+=36.6)f.holes.push(hole((Math.round(x/38)+Math.round(z/36.6))%2?8:4,x,z));add(g,sheet(f,1.2,0),coal,0,-62,0);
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

// ---------- Table Top Architect models: origin at the rail's outer edge, table top height, away from the table is +z ----------
const plate=M(0xc6cbcc,.8,.42);
function clampAt(g,x){const c=new T.Group();c.position.set(x*k,0,-CIN*k);g.add(c);
  add(c,lathe([[0,CTOP],[4.4,CTOP],[8,CTOP-1.5],[13.5,CTOP],[17,CTOP-.6],[17.6,CTOP-2],[17.6,24],[13,23],[13,18.5],[17,18],[17.6,17],[17.6,13],[12,12],[12,7],[17,6.5],[17.6,5.5],[17.6,2],[16,1.2],[16,.2],[0,.2]],48),bright);
  add(c,lathe([[0,-25.2],[16,-25.2],[16,-26.2],[17.6,-27],[17.6,-30],[17,-31],[12,-31.5],[12,-35],[17,-35.5],[17.6,-36.5],[17.6,-49],[13,-49.5],[13,-54],[17,-54.5],[17.6,-55.5],[17.6,-61],[17,-62],[0,-62]],48),bright);
  for(const q of[-1,1]){wire(c,[[q*9,20.7,9],[q*17,20.7,17],[q*25,20.7,30],[q*25,-51.7,30],[q*17,-51.7,17],[q*9,-51.7,9]],2.6,bright,7);add(c,rbox(1.6,50,13,.7),steel,q*24.4,-15.5,23)}
  return c}
const shaft=(g,x,y,h,notch)=>{add(g,cyl(4,4,h,24),bright,x,y+h/2,-CIN);if(notch)for(const n of GROOVE)add(g,cyl(4.12,4.12,1.1,24),dark,x,CTOP+n,-CIN)};
function meshHalf(g,h,rows){const w=116,d=354,x0=54,z0=150;
  const rim=outline(w-4,d-4,9).getSpacedPoints(100).slice(0,-1).map(p=>new T.Vector3(p.x*k,-.012,p.y*k));add(g,new T.TubeGeometry(new T.CatmullRomCurve3(rim,true),200,.025,10,true),rodM);
  for(let i=0;i<19;i++){const z=-z0+i*z0/9;thin(g,[[-x0-1,-2,z],[-x0,-h+4,z],[x0,-h+4,z],[x0+1,-2,z]],1.2)}
  for(let i=0;i<4;i++){const x=-36+i*24;thin(g,[[x,-h+2,-z0-3],[x,-h+2,z0+3]],1.2)}
  for(let i=1;i<=rows;i++){const y=-(h-6)*i/rows;thin(g,[[-x0-1.5,y,-z0-1],[x0+1.5,y,-z0-1],[x0+1.5,y,z0+1],[-x0-1.5,y,z0+1],[-x0-1.5,y,-z0-1]],1.3)}
  for(const q of[-1,1])for(const s of[-1,1])thin(g,[[s*46,-h+4,q*z0],[s*44,-h-3,q*z0],[s*34,-h-3,q*z0],[s*32,-h+4,q*z0]],1.6);
  for(const q of[-1,1]){add(g,rbox(108,7,27,2.5),nylon,0,-3,q*161);const c=add(g,new T.CylinderGeometry(.075,.075,.05,24,1,true),nylon,0,3,q*162.5);c.material=nylon;add(g,rbox(22,7,14,2),nylon,0,-8,q*162.5)}}
const discTray=(g,up)=>{const t=new T.Group();g.add(t);t.position.set(0,(up?CTOP:CLOW-2)*k,0);const c=-55;
  add(t,lathe([[0,up?0:-1.4],[97,up?0:-1.4],[100,up?1.5:0],[100,12],[98.6,12],[98.4,2],[96,1.6],[0,1.6]],96),steel,0,0,c);
  if(up){add(t,lathe([[0,18],[12,18],[13,17],[13,1.6],[0,1.6]],40),bright);add(t,cyl(4,4,48,24),bright,0,42,0);add(t,rbox(11,34,11,4.5),nylon,0,68,0)}
  else{add(t,lathe([[0,-1.4],[13,-1.4],[13,-17],[12,-18],[0,-18]],40),bright);add(t,cyl(4,4,44,24),bright,0,-40,0);add(t,rbox(11,34,11,4.5),nylon,0,-66,0)}
  // folded bracket under the tray
  const y0=up?-1:-2;for(const q of[-1,1])add(t,box(1.6,22,24),steel,q*13,y0-11,c+27);add(t,box(27,1.6,24),steel,0,y0-22,c+27);return t};
const flipper=(g,p=g)=>{const f=new T.Group();p.add(f);return g.userData.flip=f};
Object.assign(make,{
 uframe(g){const C=[-162.5,162.5];for(const x of C){clampAt(g,x);shaft(g,x,CTOP,300,1);add(g,cyl(5.4,5.4,17,20),steel,x,CTOP+306,-CIN);add(g,cyl(5.2,5.2,12,20),steel,x,CLOW-6,-CIN)}
  const z=-CIN,a=CTOP+300,b=CLOW-6;wire(g,[[-162.5,a,z],[-162.5,a+52,z],[162.5,a+52,z],[162.5,a,z]],4,bright,26);wire(g,[[-162.5,b,z],[-162.5,b-46,z],[162.5,b-46,z],[162.5,b,z]],4,bright,26)},
 lantern(g){g.userData.clamps=[clampAt(g,0)];shaft(g,0,CTOP,300,1);const c=new T.Group();g.add(c);g.userData.arm=c;c.position.set(0,(CTOP+300)*k,-CIN*k);
  add(c,cyl(5.4,5.4,15,20),steel,0,6,0);wire(c,[[0,0,0],[0,42,0],[0,152,-112],[0,413,-112]],4,bright,14);
  wire(c,[[0,403,-112],[0,388,-100],[0,418,-38],[0,420,-6],[0,412,2],[0,420,8]],1.9,bright,6);add(c,rbox(6,14,6,2.6),nylon,0,428,8)},
 screen(g){for(const x of[-290,290]){clampAt(g,x);shaft(g,x,CTOP,100);for(const y of[62,112]){add(g,rbox(22,22,3,1.4),nylon,x,y,-CIN-12);add(g,rbox(11,9,13,2),nylon,x,y,-CIN-5);for(const[a,b]of[[0,7],[-6,-3],[6,-3]])add(g,cyl(5.5,5.5,2.4,20),nylon,x+a,y+b,-CIN-21).rotation.x=Math.PI/2}}
  const z=-CIN-17,pan=pts=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p))),G=new T.ExtrudeGeometry(s,{depth:1.1,bevelEnabled:false});G.scale(k,k,k);G.translate(0,0,(z-.5)*k);add(g,G,plate)};
  for(const q of[-1,1]){const p=[[250,4],[250,226],[284,226],[292,222],[376,108],[380,98],[380,3],[352,3],[350,9],[252,9]].map(([x,y])=>[q*x,y]);pan(q<0?p.reverse():p);pan(q<0?[[-248,3],[-1.2,3],[-1.2,226],[-248,226]]:[[1.2,3],[248,3],[248,226],[1.2,226]]);
   for(const[x0,x1]of[[18,228]])for(const s of[1])thin(g,[[q*x0,34,z+s],[q*x0,194,z+s],[q*x1,194,z+s],[q*x1,34,z+s],[q*x0,34,z+s]],.5,8)}
  for(const x of[-249,0,249]){add(g,rbox(38,18,6,1.5),nylon,x,222,z);add(g,cyl(1.4,1.4,205,12),bright,x,110,z)}},
 side(g){g.userData.clamps=[clampAt(g,0)];const p=new T.Group();g.add(p);p.position.z=-CIN*k;g.userData.arm=p;g.userData.trays=[discTray(p,true),discTray(p,false)];g.userData.trays[1].visible=false},
 shallowH(g){meshHalf(g,44,2)}, deepH(g){meshHalf(g,135,4)},
 clamp(g){clampAt(g,0)},
 // pieces have their threaded end at the origin and point up; in the hole under a clamp they hang upside down
 pole(g){const f=flipper(g);add(f,cyl(4,4,300,24),bright,0,150,0);for(const n of GROOVE)add(f,cyl(4.12,4.12,1.1,24),dark,0,n,0);add(f,cyl(5.4,5.4,17,20),steel,0,291.5,0)},
 arm(g){const c=new T.Group();g.add(c);g.userData.arm=c;const f=flipper(g,c);add(f,cyl(5.4,5.4,15,20),steel,0,6,0);wire(f,[[0,0,0],[0,42,0],[0,152,-112],[0,413,-112]],4,bright,14);wire(f,[[0,403,-112],[0,388,-100],[0,418,-38],[0,420,-6],[0,412,2],[0,420,8]],1.9,bright,6);add(f,rbox(6,14,6,2.6),nylon,0,428,8)},
 brkt(g){const f=flipper(g);for(const x of[-162.5,162.5])add(f,cyl(5.4,5.4,14,20),steel,x,6,0);wire(f,[[-162.5,0,0],[-162.5,51,0],[162.5,51,0],[162.5,0,0]],4,bright,26)},
 cyl(g){const o=[[0,0],[29,0],[33,4],[33.2,102],[34,103],[34,110],[32.6,110],[32.4,104],[32,102],[31.6,5],[28,1.6],[0,1.6]];add(g,lathe(o,72),steel);add(g,rbox(20,8,16,3),nylon,0,-5,0)},
 cup(g){const p=new T.Group();g.add(p);g.userData.arm=p;const R=new T.TorusGeometry(.605,.022,14,80);R.rotateX(Math.PI/2);add(p,R,bright,0,0,-90);add(p,cyl(2.2,2.2,20,14),bright,0,0,-20).rotation.x=Math.PI/2;add(p,cyl(8.5,8.5,20,28),bright,0,0,-1).rotation.x=Math.PI/2;add(p,cyl(8,8,9,28),steel,0,0,14).rotation.x=Math.PI/2}
});
// ---------- extension tables: origin at the middle of the hook edge ----------
function tableModel(g,kd,mat){const{pts,out,curved}=TABLE[kd],s=new T.Shape(),n=pts.length;
  // rounded corners; the short pieces of a curved edge stay as they are
  for(let i=0;i<n;i++){const p=pts[i],a=pts[(i+n-1)%n],b=pts[(i+1)%n],la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]),q=Math.min(20,la/2.2,lb/2.2),A=[p[0]+(a[0]-p[0])*q/la,p[1]+(a[1]-p[1])*q/la],B=[p[0]+(b[0]-p[0])*q/lb,p[1]+(b[1]-p[1])*q/lb];
   i?s.lineTo(A[0],-A[1]):s.moveTo(A[0],-A[1]);s.quadraticCurveTo(p[0],-p[1],B[0],-B[1])}
  s.closePath();const G=sheet(s,15,1.4),P=G.attributes.position,U=G.attributes.uv;for(let i=0;i<P.count;i++)U.setXY(i,P.getZ(i)/2.5,P.getX(i)/3.6);const top=add(g,G,mat);
  const hit=new T.Mesh(G,new T.MeshBasicMaterial({visible:false}));hit.userData={g};g.add(hit);hits.push(hit);
  const u=g.userData;u.table=1;u.level=new T.Group();u.lowered=new T.Group();u.railed=new T.Group();g.add(u.level,u.lowered,u.railed);
  for(const x of[-150,150]){wire(u.level,[[x,-9,14],[x,-9,-4],[x,3.5,-4],[x,3.5,-27],[x,-16,-27]],3.4,bright,5);
   wire(u.lowered,[[x,-9,14],[x,-9,-3],[x,3.5,-3],[x,3.5,-18],[x,-14,-18]],3.4,bright,5);
   for(const f of[u.railed]){add(f,rbox(24,22,3,1),alu,x,-14,-9.5);add(f,rbox(24,3,30,1),alu,x,-3,-22)}}
  // height adjusters hang from the frame's end holes, or from the rail joints
  u.tubes=[-150,150].map(x=>{const t=new T.Group();g.add(t);t.position.set(x*k,0,-27*k);t.visible=false;add(t,cyl(12.7,12.7,300,32),tube,0,-176,0);add(t,cyl(12.2,12.2,3,32),nylon,0,-327,0);add(t,cyl(10,10,6,28),bright,0,4,0);add(t,cyl(4,4,24,16),bright,0,-14,0);
   for(const y of[-120,-196,-286])add(t,box(6,34,3),dark,0,y,12);for(const y of[-88,-250]){add(t,cyl(14.6,14.6,34,32),nylon,0,y,0);add(t,rbox(6,30,8,2),nylon,15,y,0)}return t});
  // leg plates and legs at the far edge
  const f=new T.Group();g.add(f);f.position.set(out[0]*k,0,out[1]*k);f.rotation.y=out[2];u.legs=[];
  for(const x of[-163,163]){add(f,rbox(56,2,58,1),alu,x,1.2,-40);add(f,rbox(56,17,2.4,1),alu,x,-7,-9.5);add(f,cyl(5,5,.6,24),dark,x,2.5,-44);for(const a of[-19,19])for(const b of[-20,20])add(f,lathe([[0,1.6],[2.4,1.2],[3.6,0]],14),rivet,x+a,2.2,-40+b);
   const l=new T.Group();f.add(l);l.position.set(x*k,-.15,-44*k);add(l,cyl(18,18,5,28),alu,0,-1,0);const m=add(l,cyl(13,13,100,40),tube);const e=add(l,foot,nylon);u.legs.push([m,e])}
  return top}
// put a table's legs, hooks and adjusters in place; h is the height of its top, up is how far below the frame it sits
const fitTable=(g,h,up,rail)=>{const u=g.userData;for(const[m,e]of u.legs){const L=h-.15;m.scale.y=(L-.27);m.position.y=-(L-.27)/2;e.position.y=-L}
  u.level.visible=up<.02;u.lowered.visible=up>=.02;u.railed.visible=!!rail;for(const t of u.tubes){t.visible=up>.02;t.position.y=up;t.position.z=(rail?-22:-27)*k}u.railed.position.y=up};
for(const kd in TABLE)make[kd]=g=>{tableModel(g,kd,wood);fitTable(g,S.h*k,0,false)};
make.bin=g=>{const lo=-19,hi=14,a=6,b=176,R=2.5;
  wire(g,[[-160,hi,90],[-160,hi,a],[-160,lo,a],[-72,lo,a],[-72,hi,a],[72,hi,a],[72,lo,a],[160,lo,a],[160,hi,a],[160,hi,90]],R,bright,7);
  wire(g,[[160,hi,90],[160,hi,b],[160,lo,b],[72,lo,b],[72,hi,b],[-72,hi,b],[-72,lo,b],[-160,lo,b],[-160,hi,b],[-160,hi,90]],R,bright,7);
  for(const x of[-150,150]){wire(g,[[x,lo,a],[x,lo-5,-62],[x,lo+1,-64]],R,bright,4);add(g,cyl(4,4,7,18),nylon,x,lo+1,-64)}
  wire(g,[[0,hi,a],[0,6,-20],[0,5,-30]],R,bright,5);add(g,rbox(8,8,14,3.6),nylon,0,4.4,-32)};
make.adjust=g=>{for(const x of[-28,28]){add(g,cyl(12.7,12.7,300,32),tube,x,-150,0);add(g,cyl(10,10,6,28),bright,x,24,0);add(g,cyl(3,3,26,16),bright,x,10,0);for(const y of[-94,-170,-260])add(g,box(6,34,3),dark,x,y,12);for(const y of[-62,-224]){add(g,cyl(14.6,14.6,34,32),nylon,x,y,0);add(g,rbox(6,30,8,2),nylon,x+15,y,0)}}};
const TTAHIT={bin:[[3.2,.5,1.75,0,0,.9]],uframe:[...[-162.5,162.5].map(x=>[.5,4.6,.5,x*k,1.6,-.22]),[3.4,.35,.35,0,3.87,-.22],[3.4,.35,.35,0,-1.1,-.22]],lantern:[[.55,4.4,.55,0,1.4,-.22]],clamp:[[.62,1.1,.62,0,-.1,-.2]],pole:[[.4,2.9,.4,0,1.5,0]],arm:[[.5,2,1.5,0,1,-.4],[.5,2.4,.5,0,3,-1.1]],brkt:[[3.5,.45,.45,0,.5,0]],screen:[[7.6,2.3,.25,0,1.15,-.38],[.6,1.1,.6,-2.9,-.1,-.2],[.6,1.1,.6,2.9,-.1,-.2]],side:[[.6,1.1,.6,0,-.1,-.2]],shallowH:[[1.14,.5,3.5,0,-.2,0]],deepH:[[1.14,1.35,3.5,0,-.65,0]],cyl:[[.7,1.15,.7,0,.55,0]],cup:[[.4,.4,.5,0,0,.02]]};

// ---------- frames ----------
// Each frame has its own set of these; use(i) switches to frame i. root carries the whole frame, top everything at table height.
let root=new T.Group(), top=new T.Group(), shell=null, feet=null, legs=[], built=null;scene.add(root);root.add(top);
function buildFrame(key){
 if(built==key)return;built=key;for(const g of[shell,feet])if(g){g.parent.remove(g);g.traverse(m=>m.geometry?.dispose())}
 shell=new T.Group();top.add(shell);feet=new T.Group();root.add(feet);legs=[];
 const {w,d,h,slots}=FRAMES[key],col=key.startsWith('col'),kit=!!FRAMES[key].kit,LX=slots*UNIT/2,HX=LX-LEGIN,o=180,e=d/2,LZ=(o+e)/2,E=LX+(col?6:0),L=2*E,u=w/2-E,Z=e-(col?4.5:6.5),q=shell;
 if(FRAMES[key].solo){shown='';return key=='slim'?slim(q,feet):entry(q,feet)}
 // extruded rail: flat top, slot along the outer edge, ledge on the inner edge
 const c=new T.Shape([[o,-.6],[o+.6,0],[e-2,0],[e,-2],[e,-8],[e-5,-8],[e-5,-13],[e,-13],[e,-h+1],[e-1,-h],[o-11,-h],[o-11,-13.5],[o-7,-13.5],[o-6.5,-14.3],[o-5.5,-14.3],[o-5,-13.5],[o,-13.5]].map(([z,y])=>new T.Vector2(-z*k,y*k)));
 const rail=new T.ExtrudeGeometry(c,{depth:L*k,bevelEnabled:false});rail.translate(0,0,-L*k/2);rail.rotateY(Math.PI/2);
 for(const s of[1,-1]){const m=add(q,rail,col?anod:alu);if(s<0)m.rotation.y=Math.PI;
  add(q,box(L,4.6,1),dark,0,-10.5,s*(e-4.4));
  for(const x of[-1,1]){const y=col?1.2:0;
   if(col){ // steel plate folded over the end of the rail
    const P=new T.Shape(),a=28.5,r=6;P.moveTo(a,-a);P.lineTo(a,a);P.lineTo(-a+r,a);P.absarc(-a+r,a-r,r,Math.PI/2,Math.PI);P.lineTo(-a,-a+r);P.absarc(-a+r,-a+r,r,Math.PI,Math.PI*1.5);P.closePath();const m=add(q,sheet(P,1.4,.4),satin,x*(E-a),y,s*(e-7-a));if(x<0)m.rotation.y=Math.PI}
   // the leg's bolt fills the hole, with four rivets round it
   add(q,cyl(7.6,7.6,.4,32),dark,x*HX,y+.05,s*LZ);if(!kit)add(q,lathe([[0,1.7],[4,1.5],[6.2,.7],[6.6,0]],32),bright,x*HX,y,s*LZ);
   for(const a of[-1,1])for(const b of[-1,1])add(q,lathe([[0,1.3],[1.8,1.1],[3,.5],[3.4,0]],18),bright,x*HX+a*(col?15.5:b>0?13.6:19),y,s*(LZ+b*(col?14:15)));
   if(kit)continue;
   legs.push(add(feet,cyl(13,13,100,48),tube,x*HX,0,s*LZ));add(feet,foot,nylon,x*HX,0,s*LZ);
   for(let i=0;i<18;i++){const a=i/18*Math.PI*2;add(feet,box(2,10,2),nylon,x*HX+Math.cos(a)*16,7,s*LZ+Math.sin(a)*16).rotation.y=-a}}}
 // end pieces, drawn once with x running outward from the end of the rails
 const prism=(s,y0,y1,b,mat,G)=>add(G,sheet(s,y0-y1,b),mat,0,y0,0);
 // open-sided pocket round each hole for an extension table's hook
 const bay=(s,z,r,c,U)=>{s.lineTo(U,z-r);s.lineTo(c,z-r);s.absarc(c,z,r,-Math.PI/2,Math.PI/2,true);s.lineTo(U,z+r)};
 for(const x of[-1,1]){const G=new T.Group();q.add(G);G.position.x=x*E*k;if(x<0)G.rotation.y=Math.PI;
  if(!col){const s=cut=>{const s=new T.Shape(),r=7;s.moveTo(.3,-Z);s.lineTo(u-r,-Z);s.absarc(u-r,-Z+r,r,-Math.PI/2,0);if(cut)for(const z of[-1,1])bay(s,z*150,14,u-14,u);s.lineTo(u,Z-r);s.absarc(u-r,Z-r,r,0,Math.PI/2);s.lineTo(.3,Z);s.closePath();return s};
   prism(s(true),1.2,-6,1.6,cast2,G);prism(s(),-4.6,-21,.2,cast2,G);prism(s(),-21,-h-1,1.4,cast2,G);
   for(const z of[-1,1]){add(G,cyl(6,6,.5,28),nylon,u-15,-4.4,z*150);add(G,cyl(4,4,.6,24),dark,u-15,-4.1,z*150);add(G,lathe([[0,1.4],[4,1.4],[5,.8],[5.2,0]],24),nylon,u-10,1.2,z*(Z-10));add(G,cyl(1.8,1.8,.4,6),dark,u-10,2.6,z*(Z-10))}}
  else{const i=14,N=134,r=10,H=h-1; // steel channel, narrow at the corners where the black castings sit
   const s=new T.Shape();s.moveTo(.3,-Z);s.lineTo(i,-Z);s.lineTo(i,-N-r);s.absarc(i+r,-N-r,r,Math.PI,Math.PI/2,true);s.lineTo(u,-N);s.lineTo(u,N);s.lineTo(i+r,N);s.absarc(i+r,N+r,r,-Math.PI/2,-Math.PI,true);s.lineTo(i,Z);s.lineTo(.3,Z);s.closePath();prism(s,1.2,-H,1,satin,G);
   for(const z of[-1,1]){const V=new T.Group();G.add(V);if(z>0)V.scale.z=-1; // sheet() draws +y toward -z
    const b=cut=>{const s=new T.Shape(),U=u+.6,c=i+.4,v=22.5;s.moveTo(c,Z+1.5);s.lineTo(c,N+r+.4);s.absarc(c+r,N+r+.4,r,Math.PI,Math.PI*1.5);if(cut)bay(s,150,10,u-12,U);else s.lineTo(U,N+.4);s.lineTo(U,164);s.lineTo(v,193);s.lineTo(v,Z-4.5);s.absarc(v-6,Z-4.5,6,0,Math.PI/2);s.closePath();return s};
    prism(b(true),.4,-6,.8,cast2,V);prism(b(),-5,-H,.8,cast2,V);prism(new T.Shape([[.3,Z],[i+1,Z],[i+1,Z+1.5],[.3,Z+1.5]].map(p=>new T.Vector2(...p))),-.4,-H,.3,cast2,V);
    add(V,cyl(4.2,4.2,.6,24),dark,u-12,-4.8,-150);
    // locking knob on its spring
    const y=-h/2+.5,K=-LZ,turn=m=>{m.rotation.z=-Math.PI/2;return m};for(const a of[24,26,28]){const t=add(V,new T.TorusGeometry(.054,.005,6,28),bright,a,y,K);t.rotation.y=Math.PI/2}
    turn(add(V,cyl(3.4,3.4,8,20),steel,25,y,K));turn(add(V,cyl(7,7,6,32),bright,31,y,K));const S=new T.Shape(Array.from({length:112},(_,n)=>{const a=n/112*Math.PI*2,R=n%2?10.4:9.6;return new T.Vector2(Math.cos(a)*R,Math.sin(a)*R)}));turn(add(V,sheet(S,5,.4),bright,39,y,K));
    const d=add(V,lathe([[0,1.6],[2.4,1.2],[3.6,0]],20),bright,22.6,y,-Z+9);d.rotation.z=-Math.PI/2}}
  if(kit){ // folded steel carrier under each end of the frame, held to it by knurled screws in the hook pockets
   add(G,rbox(1.6,29,510,.6),satin,u+1.2,-13,0);add(G,box(40,1.4,506),satin,u-19,-28,0);for(const z of[-1,1]){add(G,rbox(38,29,1.6,.6),satin,u-18,-13,z*255);knurl(G,u-15,-.8,z*150,9,6);add(G,cyl(3,3,16,16),bright,u+9,-14,z*131).rotation.z=Math.PI/2;knurl(G,u+40,-14,z*131,7,5,1)}}}
 if(kit)kitchen(feet);shown=''}
// ---------- Entry IGT and IGT Slim: whole tables with folding legs. Legs are measured from the floor, tops from the table top ----------
function entry(q,g){const w=833,o=180,e=220,L=w-4,F=400;
 const c=new T.Shape([[o,-.6],[o+.6,0],[e-1.5,0],[e,-1.5],[e,-7],[e-4,-7],[e-4,-13],[e,-13],[e,-17],[e-2,-18],[e-2,-40],[e-5,-40],[e-5,-18],[o-10,-18],[o-10,-13.5],[o,-13.5]].map(([z,y])=>new T.Vector2(-z*k,y*k)));
 const rail=new T.ExtrudeGeometry(c,{depth:L*k,bevelEnabled:false});rail.translate(0,0,-L*k/2);rail.rotateY(Math.PI/2);
 for(const s of[1,-1]){const m=add(q,rail,alu);if(s<0)m.rotation.y=Math.PI;add(q,box(L,5,1),dark,0,-10,s*(e-3.6));
  for(const x of[-368,-290,290,368])add(q,lathe([[0,2],[2.6,1.7],[4.6,.6],[5,0]],20),bright,x,-29,s*(e-2)).rotation.x=s*Math.PI/2}
 for(const x of[-1,1]){const p=outline(41,436,3);for(const z of[-1,1])p.holes.push(hole(3.4,x*2,z*150));add(q,sheet(p,1.6,.4),alu,x*(w/2-21),1.4,0);add(q,box(38,1,432),dark,x*(w/2-22),-3,0);add(q,box(2,6,356),nylon,x*(375+.8),-3,0);
  const n=new T.Shape([[-219,0],[219,0],[219,-34],[210,-40],[178,-40],[166,-24],[-166,-24],[-178,-40],[-210,-40],[-219,-34]].map(v=>new T.Vector2(...v)));add(q,side(n,2),alu,x*(w/2-1),1,0);
  for(const z of[-1,1])for(const[a,b]of[[206,-12],[206,-26],[192,-19]])add(q,lathe([[0,1.6],[2.4,1.3],[4,.5],[4.3,0]],18),bright,x*w/2,b,z*a).rotation.z=-x*Math.PI/2;
  // leg: one flat bar bent into a loop, with a locking brace on each side
  wire(g,[[x*362,F-24,200],[x*374,220,196],[x*379,130,190],[x*386,62,204],[x*389,20,192],[x*389,20,120],[x*389,30,0],[x*389,20,-120],[x*389,20,-192],[x*386,62,-204],[x*379,130,-190],[x*374,220,-196],[x*362,F-24,-200]],7,satin,34,260);
  for(const z of[-1,1]){const A=new T.Vector3(x*290,F-29,z*207),B=new T.Vector3(x*366,F-58,z*207),D=A.distanceTo(B),m=add(g,rbox(D+12,13,3,1.2),satin,(A.x+B.x)/2,(A.y+B.y)/2,z*207);m.rotation.z=Math.atan2(B.y-A.y,B.x-A.x);add(g,cyl(4.5,4.5,9,18),bright,B.x,B.y,z*208).rotation.x=Math.PI/2;
   add(g,rbox(20,30,30,4),nylon,x*389,27,z*196);add(g,cyl(10,10,11,24),nylon,x*389,5.5,z*200)}}}
function slim(q,g){const w=940,F=400;
 for(const x of[-1,1]){add(q,rbox(41,30,403,2.5),teakD,x*(w/2-20.5),-11,0);add(q,rbox(3,26,396,.8),satin,x*(w/2-43),-15,0);
  for(const z of[-1,1]){add(q,cyl(5.2,5.2,.6,24),dark,x*(w/2-20.5),4.1,z*160);add(q,lathe([[0,1],[2.6,.8],[3.8,0]],18),bright,x*(w/2-20.5),4.2,z*160);add(q,rbox(34,20,20,2),satin,x*(w/2-30),-33,z*184);add(q,cyl(7,7,16,20),nylon,x*(w/2-22),-36,z*184).rotation.x=Math.PI/2}
  wire(g,[[x*424,F-37,184],[x*456,F-37,184],[x*484,26,193],[x*486,7,176],[x*462,6,124],[x*462,6,-124],[x*486,7,-176],[x*484,26,-193],[x*456,F-37,-184],[x*424,F-37,-184]],5.5,blackM,13,240)}
 for(const s of[-1,1])for(const z of[177,195])add(q,cyl(4.6,4.6,w-82,20),bright,0,-18,s*z).rotation.z=Math.PI/2}
const blackM=M(0x131415,.4,.4);
const knurl=(g,x,y,z,r,h,side)=>{const m=add(g,sheet(new T.Shape(Array.from({length:72},(_,n)=>{const a=n/72*Math.PI*2,R=n%2?r:r*.93;return new T.Vector2(Math.cos(a)*R,Math.sin(a)*R)})),h,.4),bright,x,y+(side?0:h),z);if(side)m.rotation.z=-Math.PI/2;return m};
// ---------- the stainless kitchen: heights here are measured from the floor ----------
let racks=null,bars=[],shown='';
const KX=574, legZ=y=>259.5-154.5*y/1000;
function kitchen(g){
 for(const x of[-1,1]){const X=x*KX;
  // one tube bent over the top: the front leg ends in a foot, the back leg runs into the lower frame
  wire(g,[[X,22,legZ(22)],[X,1087,legZ(1087)],[X,1087,-legZ(1087)],[X,300,-legZ(300)]],12.7,tube,86,300);
  add(g,lathe([[0,0],[14,0],[15.5,2],[15.5,15],[14,18],[14,28],[0,28]],36),nylon,X,0,legZ(12));
  add(g,cyl(13.2,13.2,3,32),steel,X,300,-legZ(300)).rotation.x=Math.atan(.1545);
  
  // brace from the back leg to the lower rail
  const a=new T.Vector3(X,205,-legZ(205)),b=new T.Vector3(x*372,78,-257),L=a.distanceTo(b),m=add(g,rbox(L,17,6,2.5),tube,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);m.rotation.z=Math.atan2(a.y-b.y,a.x-b.x);
  // bracket that holds the rail at the back
  add(g,rbox(30,34,46,3),satin,x*549,1087,-6);add(g,rbox(20,12,30,3),nylon,x*549,1104,-6);add(g,cyl(4,4,16,18),bright,x*528,1087,6).rotation.z=Math.PI/2;knurl(g,x*(x>0?519:524),1087,6,14,7,1);
  for(const y of SHELF.concat(830))for(const z of[-1,1])add(g,cyl(3.2,3.2,26.4,14),dark,X,y-14,z*legZ(y)).rotation.z=Math.PI/2}
 wire(g,[[-KX,300,-legZ(300)],[-KX,13,-257],[-462,13,-257],[-360,78,-257],[360,78,-257],[462,13,-257],[KX,13,-257],[KX,300,-legZ(300)]],12.7,tube,70,300);
 wire(g,[[-542,1087,8],[-542,1087,-215],[542,1087,-215],[542,1087,8]],10.5,tube,85,300);
 racks=new T.Group();g.add(racks);
 // bar across each end for an extension table, shown when there is one
 bars=[-1,1].map(x=>{const b=new T.Group();g.add(b);b.visible=false;add(b,rbox(5,36,372,1.5),satin,x*591,-19,0);add(b,rbox(16,3,372,1),satin,x*597,-2.5,0);for(const z of[-1,1])knurl(b,x*(x>0?594:599),-19,z*170,8,5,1);return b})}
function steelShelf(g,y){const W=1096,D=500;add(g,sheet(outline(W-22,D-22,1.5),1.2,.2),steel,0,y-1.4,0);
 for(const q of[-1,1]){add(g,rbox(W,3,12,.8),satin,0,y-1,q*(D/2-6));add(g,rbox(12,3,D,.8),satin,q*(W/2-6),y-1,0);add(g,rbox(W,30,1.6,.6),satin,0,y-15,q*(D/2-.8));add(g,rbox(1.6,30,D,.6),satin,q*(W/2-.8),y-15,0);
  add(g,box(1.4,.5,D-24),dark,q*183,y-1.1,0);for(const x of[-400,0,400])add(g,rbox(26,6,.6,.25),dark,x,y-14,q*(D/2+.1));for(const x of[-300,-275,275,300])add(g,lathe([[0,1.4],[2.4,1],[3.4,0]],14),bright,x,y-15,q*(D/2)).rotation.x=q*Math.PI/2;
  for(const z of[-1,1]){const Z=z*legZ(y);add(g,cyl(3.4,3.4,58,16),bright,q*572,y-14,Z).rotation.z=Math.PI/2;knurl(g,q*(q>0?590:595),y-14,Z,8,5,1);knurl(g,q*(q>0?553:558),y-14,Z,8,5,1)}}}
function showShelves(){const n=FRAMES[S.f].kit?S.sh.join():'';if(n==shown||!racks)return;shown=n;racks.traverse(m=>m.geometry?.dispose());racks.clear();if(n)for(const y of S.sh)steelShelf(racks,y);need=true}
const cast2=M(0x131516,.1,.44), satin=M(0xb4b7b7,1,.4,{roughnessMap:brush});
const anod=M(0x24282a,.75,.45);

// ---------- parts in the scene ----------
const hits=[];
const rowY=r=>r=='top'||!isRack(S.hang)?0:-SLOTY[r=='up'?S.hang.pu:S.hang.pl]*k, LIFT=.045; // heights of each row, and of a tray resting on a mesh tray
const groupOf=id=>{let g=ids.get(id);if(!g){g=new T.Group();g.userData={id,l:new T.Vector3(),row:null};const kd=kind(id),P=PARTS[kd];make[kd](g);
  const b=TABLE[kd]||kd=='adjust'||kd=='grid'?[]:TTAHIT[kd]?TTAHIT[kd]:P.tall?[[P.u*2.5-.02,P.tall,3.58,0,P.tall/2-.1,0]]:kd=='deep'||kd=='box'?[[P.u*2.5-.02,1.33,3.5,0,-.6,0]]:kd=='rack'?[...[-1,1].flatMap(q=>[[.35,4.4,3.7,q*2.5,-2.3,0],[5.1,.34,.24,0,-.08,q*1.8,'up'],[5.1,.34,.24,0,-.08,q*1.8,'low']])]:P.edge?[kd=='paper'?[3.3,1.3,1.6,0,-.8,.85]:kd=='hanger'?[3.5,.34,1.75,0,-.1,.85]:[P.edge*k,.3,2.25,0,-.08,1.12]]:kd=='shelf'?[[5.1,.2,3.5,0,-2.36,0],...[-1,1].map(q=>[.2,2.3,3.5,q*2.45,-1.2,0])]:[[P.u*2.5-.02,.16,3.58,0,-.02,0]];
  for(const[w,h,d,x,y,z,lv]of b){const hit=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}));hit.position.set(x,y,z);hit.userData={g,lv,own:kd=='side'};(lv?g.userData.lv[lv]:kd=='arm'||kd=='pole'||kd=='brkt'?g.userData.flip:g).add(hit);hits.push(hit)}
  if(kd=='side'||kd=='cup')for(const u of kd=='side'?[.5,-.68]:[0]){const h=new T.Mesh(new T.CylinderGeometry(kd=='side'?1:.63,kd=='side'?1:.63,.16,24),new T.MeshBasicMaterial({visible:false}));h.position.set(0,u,kd=='side'?-.55:-.9);h.userData={g,up:kd=='side'?u>0:null};g.userData.arm.add(h);hits.push(h)}
  g.visible=false;top.add(g);ids.set(id,g)}return g};
let need=true;
let H=S.h*k;const V=[null,null];let cur=0;V[1]={root:new T.Group(),top:new T.Group(),shell:null,feet:null,legs:[],built:null,racks:null,bars:[],shown:'',H:null};scene.add(V[1].root);V[1].root.add(V[1].top);
function use(i){if(i==cur)return;V[cur]={root,top,shell,feet,legs,built,racks,bars,shown,H};({root,top,shell,feet,legs,built,racks,bars,shown,H}=V[i]);cur=i}
const mineI=()=>S.o?S.me-1:0, rootOf=i=>i==cur?root:V[i].root, topOf=i=>i==cur?top:V[i].top;
// run something for each frame as if it were the one being worked on
function both(fn){const keep=S,at=mineI(),n=S.o?[S.me==1?S:turnTo(S),S.me==2?S:turnTo(S)]:[S];rootOf(1).visible=!!S.o;n.forEach((s,i)=>{use(i);S=s;if(H===null)H=s.h*k;fn(i)});S=keep;use(at)}
const spot=new T.Mesh(new T.PlaneGeometry(1,3.6),new T.MeshBasicMaterial({color:0x2f7df6,transparent:true,opacity:.4,depthWrite:false}));spot.rotation.x=-Math.PI/2;spot.position.y=.03;spot.visible=false;top.add(spot);

// red blocks over the parts of the front rail that a canister needs, shown while something is dragged along the edge
const noGo=[0,1,2,3].map(()=>{const m=new T.Mesh(new T.BoxGeometry(1.44,.5,2.3),new T.MeshBasicMaterial({color:0xff4a38,transparent:true,opacity:.42,depthWrite:false}));m.visible=false;top.add(m);return m});
const showNoGo=on=>{const z=on?blocked(S):[];noGo.forEach((m,i)=>{m.visible=!!z[i];if(z[i])m.position.set((z[i][0]+z[i][1])/2*k,.02,FRAMES[S.f].d/2*k+1.17)});need=true};

// small pictures for the tray, rendered from the same models
{const sc=new T.Scene();sc.environment=scene.environment;const l=new T.DirectionalLight(0xfff1dc,2);l.position.set(-6,14,9);sc.add(l);const c=new T.PerspectiveCamera(24,1.6,.1,100),dir=new T.Vector3(-.75,.8,1).normalize();
 R.setPixelRatio(1);R.setSize(224,140,false);R.toneMappingExposure=.95;
 for(const kd in PARTS){if(PARTS[kd].twin)continue;const V0=PARTS[kd].view,g=groupOf(kd+'1'),hide=gas.filter(f=>f.visible);hide.forEach(f=>f.visible=false);g.visible=true;sc.add(g);g.position.set(0,0,-(V0?.[2]||0));
  const V=PARTS[kd].view,rad=V?V[1]:Math.hypot(PARTS[kd].u*1.25,1.79,PARTS[kd].tall?.9:0),y=V?V[0]:PARTS[kd].tall?.7:-.3;c.position.copy(dir).multiplyScalar(rad/Math.sin(12*Math.PI/180)*.8);c.position.y+=y;c.lookAt(0,y,0);
  R.render(sc,c);const im=new Image();im.alt='';im.draggable=false;im.src=R.domElement.toDataURL();$('t-'+kd).firstChild.replaceWith(im);
  hide.forEach(f=>f.visible=true);g.visible=false;top.add(g)}
 R.toneMappingExposure=.7}
R.setPixelRatio(Math.min(devicePixelRatio,2));$('msg').remove();stage.prepend(R.domElement);

// ---------- dragging ----------
const el=R.domElement;let drag=null,lift=0,view=null;
const ray=new T.Raycaster(), plane=new T.Plane(new T.Vector3(0,1,0)), hitP=new T.Vector3();
const inside_=e=>{const b=el.getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom};
const cast_=e=>{const b=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);wray.copy(ray.ray);local()};
// the pointer's ray in the coordinates of the frame being worked on
const wray=new T.Ray(), local=()=>{root.updateMatrixWorld();ray.ray.copy(wray).applyMatrix4(root.matrixWorld.clone().invert())};
const level=y=>{plane.normal.set(0,1,0);plane.constant=-y;return ray.ray.intersectPlane(plane,hitP)}; // where the pointer meets a horizontal plane
const face=z=>{plane.normal.set(0,0,1);plane.constant=-z;return ray.ray.intersectPlane(plane,hitP)};   // and a plane facing the viewer
let hitAt=new T.Vector3();
const pickHit=()=>{ray.ray.copy(wray);scene.updateMatrixWorld();const q=ray.intersectObjects(hits.filter(h=>h.userData.g.visible&&!(h.userData.own&&h.userData.g.userData.nc)&&(!h.userData.lv||(h.userData.g.parent===top?S:S.o)?.hang?.[h.userData.lv])&&(h.userData.up==null||h.userData.up==h.userData.g.userData.up)),false)[0];if(q)hitAt.copy(q.point);local();return q?.object.userData};
const steep=()=>Math.abs(ray.ray.direction.z)<.35;
function begin(id,off,fresh){const before=S;sel=id;const fr=!fresh&&kind(id)=='clamp'&&S.tta.find(e=>e.fr?.c.includes(id));if(fr)id=fr.id;const g=groupOf(id);drag={id,g,off,fresh,before,base:fresh?S:fr?{...S,tta:S.tta.filter(e=>e!=fr)}:take(S,id),out:fresh,hang:isHang(id),edge:isEdge(id),tta:isTta(kind(id))||S.tta.some(e=>ttaIds(e).includes(id)),stand:PARTS[kind(id)].stand,y:g.position.y};top.add(g,spot,...noGo);C.enabled=false;el.style.cursor='grabbing';if(drag.edge&&PARTS[kind(id)].sides.includes('front'))showNoGo(true);panel();need=true}
// while a part is dragged, clamps slide aside for it and come back when it moves on
const show=s=>{if(drag.before.bins.length&&kind(drag.id)!='bin')s={...s,bins:binFix({...s,bins:drag.before.bins}).bins};
  if(s.tta.length&&!drag.tta&&s.tta===drag.base.tta){const f=ttaFix({...s,tta:drag.before.tta});if(!f){say('A TTA clamp is in the way. Move or remove it first.');return}s=f}
  if(JSON.stringify([s.order,s.hang,s.cov,s.edge,s.tta,s.bins])!=JSON.stringify([S.order,S.hang,S.cov,S.edge,S.tta,S.bins]))set({order:s.order,hang:s.hang,cov:s.cov,edge:s.edge,tta:s.tta,bins:s.bins},true)};
// where an edge attachment sits, and which way it faces
const TURN={front:0,right:Math.PI/2,back:Math.PI,left:-Math.PI/2};
const edgeAt=e=>{const F=FRAMES[S.f],x=endX(S.f)*k,z=F.d/2*k,p=e.p*k;return e.side=='front'?[p,z]:e.side=='back'?[p,-z]:e.side=='right'?[x,p]:[-x,p]};
const boxAt=e=>{const[x,z]=edgeAt(e),o=e.side=='front'||e.side=='back'?1.28:.93,t=TURN[e.side];return[x+Math.sin(t)*o,z+Math.cos(t)*o]};
// place a row of tables in the scene, from its hook edge
const placeRow=(e,b,put)=>rowAt(S,e,b).forEach(q=>put(q.id,q.x*k,q.z*k,q.t));
// drag a table to the frame, or to the open end of another row
function moveTable(e){const F=FRAMES[S.f],W=endX(S.f)*k,D=F.d/2*k,flat=Math.abs(ray.ray.direction.y)<.22,y=H+(drag.gy||0),q=flat?face(drag.gz??0):level(y);let s=null,to=null;const tail=drag.tail||[];
  if(q){const X=q.x-(drag.gx||0),Z=flat?0:q.z-(drag.goz||0),d={front:Math.abs(Z-D),back:Math.abs(Z+D),left:Math.abs(X+W),right:Math.abs(X-W)};
    for(const side of['front','back'])if(Math.abs(X)>W+1)d[side]+=Math.abs(X)-W;for(const side of['left','right'])if(Math.abs(Z)>D+1)d[side]+=Math.abs(Z)-D;
    const opt=Object.entries(d).filter(([a])=>!flat||a=='left'||a=='right').map(([side,m])=>[m,()=>{const w=drag.was||{},p=side=='front'||side=='back'?X/k:0,l=attach(drag.base,{id:drag.id,box:null,...(w.low?{low:true}:{}),...(tail.length?{ch:tail}:{})},side,p);return l&&{...drag.base,edge:l}}]);
    for(const t of drag.base.edge.filter(t=>isTable(t.id))){const o=rowAt(drag.base,t).end;opt.push([Math.hypot(X-o.x*k,flat?0:Z-o.z*k)*.9,()=>chainOn(drag.base,t,[drag.id,...tail])])}
    for(const[m,f]of opt.sort((a,b)=>a[0]-b[0])){if(m>3.2)break;const n=f();if(n&&tablesFit(n)&&(!n.tta.length||ttaFix({...n,tta:drag.before.tta}))){s=n;break}}
    if(!s){drag.g.position.x=X;drag.g.position.z=Z;drag.y=.4}}
  drag.out=!s;if(s){show(s);const t=S.edge.find(q=>q.id==drag.id||q.ch?.includes(drag.id)),v=rowAt(S,t).find(q=>q.id==drag.id);drag.g.position.x=v.x*k;drag.g.position.z=v.z*k;drag.g.rotation.y=v.t;drag.y=-drop(S,t)*k}
  else{show(drag.base);say(drag.fresh?'Bring it to an end or a rail of the frame, or to the end of another table.':'Let go to remove this part')}}
function moveEdge(e){if(isTable(drag.id))return moveTable(e);const F=FRAMES[S.f],kd=kind(drag.id),P=PARTS[kd],flat=Math.abs(ray.ray.direction.y)<.22,q=flat?face(F.d/2*k):level(H);let s=null;
  if(q){const X=q.x,Z=flat?F.d/2*k:q.z,W=F.w/2*k,D=F.d/2*k,near=[];
    const d={front:Math.abs(Z-D-.6),back:Math.abs(Z+D+.6),left:Math.abs(X+W+.6),right:Math.abs(X-W-.6)};
    if(flat?Math.abs(q.y-H)<2.2&&Math.abs(X)<W+2:Math.abs(X)<W+2.8&&Math.abs(Z)<D+3.4)near.push(...P.sides.slice().sort((a,b)=>d[a]-d[b]));
    if(F.slots>=P.minSlots)for(const side of near){const was=drag.before.edge.find(q=>q.id==drag.id),e=attach(drag.base,{id:drag.id,box:was?.box||null},side,(side=='front'||side=='back'?X-drag.off:0)/k);if(e){s={...drag.base,edge:e};break}}
    if(!s){drag.g.position.x=X;drag.g.position.z=Z;drag.y=.4}}
  drag.out=!s;if(s){show(s);const e=S.edge.find(q=>q.id==drag.id),[x,z]=edgeAt(e);drag.g.position.x=x;drag.g.position.z=z;drag.g.rotation.y=TURN[e.side];drag.y=.12;
    const X=q.x/k;if(e.side=='front'&&blocked(S).some(([l,r])=>X>l&&X<r))say(NOFUEL)}
  else{show(drag.base);if(!drag.fresh)say('Let go to remove this part')}}
// where something on a clamp sits: its spot on the rail, then its place on the stand
const railAt=e=>[e.p*k,(e.side=='front'?1:-1)*FRAMES[S.f].d/2*k];
const offOf=e=>e?.fr?(e.side=='front'?1:-1)*atOf(e)[0]*k:0; // a pair is held by its first clamp, off to one side of its middle
const onStand=(e,x,base)=>{const q=e.side=='front'?1:-1,b=base||railAt(e);return[b[0]+q*x*k,b[1]-q*CIN*k]};
// drag a stand along either rail; it snaps to the nearest place where its clamps fit
function moveStand(e){const F=FRAMES[S.f],D=F.d/2*k,W=F.w/2*k,flat=Math.abs(ray.ray.direction.y)<.22,y=H+(drag.gy||0),q=flat?face(drag.gz??D):level(y);let s=null;
  if(q){const X=q.x-(drag.gx||0),Z=flat?(drag.was?.side=='back'?-D:D):q.z-(drag.goz||0),near=flat?Math.abs(X)<W+1.5&&Math.abs(q.y-y)<4:Math.abs(X)<W+1.5&&Math.abs(Z)<D+2;
    if(near){const w=drag.was||stand(drag.id),e=seat(drag.base,w,Z>=0?'front':'back',X/k);if(e)s={...drag.base,tta:[...drag.base.tta,e]};else say(ttaWhy(S,kind(drag.id)))}
    if(!s){drag.g.position.x=X;drag.g.position.z=Z;drag.y=.4}}
  drag.out=!s;if(s){show(s);const e=S.tta.find(q=>q.id==drag.id),[x,z]=railAt(e);drag.g.position.x=x+offOf(e);drag.g.position.z=z;drag.g.rotation.y=TURN[e.side];drag.y=0;pose(drag.g,e)}
  else{show(drag.base);if(!drag.fresh)say('Let go to remove this part')}}
// the garbage frame follows the pointer along the nearest free edge of an extension
function moveBin(){const b=drag.base,H_=hosts(b);let best=null,bd=1.6;
  for(const h of H_){const q=level(H+h.y*k);if(!q)continue;const px=q.x/k,pz=q.z/k;rims(kind(h.id)).forEach((r,e)=>{const L=rimLen(r),A=from(h,[...r[0],0]),B=from(h,[...r[1],0]),ux=(B.x-A.x)/L,uz=(B.z-A.z)/L,s=(px-A.x)*ux+(pz-A.z)*uz,t=Math.max(0,Math.min(L,s)),d=Math.hypot(px-A.x-ux*t,pz-A.z-uz*t)*k;
    if(d<bd){const n=binSeat(b,{id:drag.id,t:h.id,e,p:t-L/2},H_);if(n){bd=d;best=[h,n]}}})}
  const g=drag.g;if(best){const q=binAt(...best);show({...b,bins:[...b.bins,best[1]]});drag.out=false;g.position.x=q.x*k;g.position.z=q.z*k;g.rotation.y=q.t;drag.y=q.y*k;return}
  show(b);drag.out=true;const p=level(H);if(p&&p.distanceTo(cam.position)<80){g.position.x=p.x;g.position.z=p.z}drag.y=.5;say(drag.fresh?H_.some(h=>rims(kind(h.id)).length)?'Bring it to a straight edge of an extension.':binWhy(b):'Let go to remove this part')}
// a tray or clip snaps to the closest free groove on screen
function moveClip(){const v=new T.Vector3();let best=null,bs=.16;const m=drag.mouse;
  for(const[n,x,y]of drag.spots??=kind(drag.id)=='side'?frSockets(drag.base,drag.id):sockets(drag.base,drag.id)){const[a,b]=onStand(n,x);root.localToWorld(v.set(a,H+(CTOP+y)*k,b)).project(cam);const d=Math.hypot((v.x-m.x)*cam.aspect,v.y-m.y);if(d<bs){bs=d;best=[n,x,y,a,b]}}
  if(!best)return false;const[n,,y,a,b]=best;show(swap(drag.base,n));drag.out=false;spot.visible=false;drag.g.position.x=a;drag.g.position.z=b;drag.y=(CTOP+y)*k;drag.g.rotation.y=TURN[n.side]+(PARTS[kind(drag.id)].half_?Math.PI/2:0);
  if(n.fr){const q=frLay(n).find(q=>q.id==drag.id);if(q.rail){const r=railAt(n),z=n.side=='front'?1:-1;drag.g.position.x=r[0]+z*q.x*k;drag.g.position.z=r[1]}drag.y=q.y*k;poseAll(n)}else pose(drag.g,n.on.find(o=>o.id==drag.id));return true}
// each piece of a free stand: x along the rail, height from the table top, which way it points; rail: drawn from the rail's edge
const frLay=e=>{const f=e.fr,X=atOf(e),L=f.c.map((id,i)=>({id,x:X[i],y:0,rail:1}));for(const w of['a','b']){const dn=w=='b';
  X.forEach((x,i)=>f[w][i].forEach((id,j)=>L.push(kind(id)=='side'?{id,x,y:tipY(w,j)-(dn?CLOW:CTOP),rail:1,pose:{r:f[RR[w]][i],up:!dn,nc:1}}:{id,x,y:tipY(w,j),dn,pose:{r:f[RR[w]][i]}})));
  if(f[J[w]])L.push({id:f[J[w]],x:0,y:tipY(w,poles(f[w][0])),dn})}
  for(const o of f.sp)L.push({id:o.id,x:0,y:lvY(o.w,o.lv),t:Math.PI/2});for(const o of e.on)L.push({id:o.id,x:X[o.s],y:lvY(o.w,o.lv),pose:{r:o.r}});return L};
const poseAll=e=>{for(const q of frLay(e)){const g=groupOf(q.id);if(g.userData.flip)g.userData.flip.rotation.x=q.dn?Math.PI:0;if(q.pose)pose(g,q.pose)}};
// swing arms and trays to the way they point
const pose=(g,e)=>{const u=g.userData;if(!e||!u.arm)return;u.arm.rotation.y=-(e.r||0)*Math.PI/4;if(u.trays){const up=e.up??false;u.up=up;u.trays[0].visible=up;u.trays[1].visible=!up;u.nc=!!e.nc;u.clamps[0].visible=e.up!=null&&!e.nc}need=true};
// which row is the pointer over, and where along it
const aim_=e=>{const b=el.getBoundingClientRect();drag.mouse={x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2}};
function target(){const F=FRAMES[S.f],kd=kind(drag.id),W=F.w/2*k,b=drag.base,p=level(H);
  const near=p&&Math.abs(p.z)<F.d/2*k+1.3&&Math.abs(p.x)<W+1.2?{r:'top',x:p.x}:null;
  if(near&&Math.abs(p.z)<F.d/2*k&&Math.abs(p.x)<W)return near;
  if(isRack(b.hang)&&accepts('up',kd)&&!steep()){const q=face(1.83),c=hangX(b)*k;if(q&&Math.abs(q.x-c)<3.1&&q.y<H-.3&&q.y>H-5.8)return{r:lone(b.hang)?(b.hang.up?'up':'low'):q.y>H+(rowY('up')+rowY('low'))/2?'up':'low',x:q.x-c}}
  return near}
// how far the pointer is from each frame, measured on its table top
const nearness=()=>[0,1].map(i=>{const r=rootOf(i),s=S.me-1==i?S:S.o,h=s.h*k;r.updateMatrixWorld();const q=wray.clone().applyMatrix4(r.matrixWorld.clone().invert()),t=(h-q.origin.y)/q.direction.y;if(!(t>0))return 1e9;
  return Math.hypot(Math.max(0,Math.abs(q.origin.x+q.direction.x*t)-endX(s.f)*k),Math.max(0,Math.abs(q.origin.z+q.direction.z*t)-FRAMES[s.f].d/2*k))});
const canCross=()=>S.o&&!drag.hang&&!drag.lv&&!['liG','teak'].includes(kind(drag.id))&&!(isTable(drag.id)&&hostHas(drag.before,drag.id));
const hostHas=(s,id)=>{const a=first(s),e=s.o&&hostRow(a,a.L);return!!e&&(e.id==id||!!e.ch?.includes(id))};
function crossOver(){S=turnTo(drag.base);drag.base=S;drag.before=turnTo(drag.before);drag.spots=null;drag.out=true;use(mineI());top.add(drag.g,spot,...noGo);spot.visible=false;local();if(drag.edge)showNoGo(true);panel();sync()}
function move(e){const on=inside_(e);if(on)cast_(e);if(on&&canCross()){const d=nearness(),me=S.me-1;if(d[1-me]<d[me]-.6)crossOver()}const g=drag.g,F=FRAMES[S.f];need=true;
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
  if(kind(drag.id)=='side'){aim_(e);if(moveClip()){drag.y0=1;return}}if(drag.stand)return moveStand(e);if(kind(drag.id)=='bin')return moveBin();
  if(PARTS[kind(drag.id)].clip||PARTS[kind(drag.id)].plug||PARTS[kind(drag.id)].half_){aim_(e);if(moveClip())return;
    // over a bare stretch of rail, a loose piece brings the clamp it needs
    if(PARTS[kind(drag.id)].plug){const q=level(H),D=F.d/2*k;if(q&&Math.abs(q.x)<F.w/2*k+1&&Math.abs(Math.abs(q.z)-D)<1.3){let n=seat(drag.base,clampFor(drag.base,drag.id),q.z>=0?'front':'back',q.x/k);
      if(n){if(kind(drag.id)=='arm')n=frAim(drag.base,n,[true]);show({...drag.base,tta:[...drag.base.tta,n]});const[a,b]=onStand(n,0);drag.out=false;g.position.x=a;g.position.z=b;g.rotation.y=TURN[n.side];drag.y=frLay(n).find(q=>q.id==drag.id).y*k;poseAll(n);return}}}
    if(PARTS[kind(drag.id)].clip||PARTS[kind(drag.id)].plug){show(drag.base);drag.out=true;const p=level(H);if(p&&p.distanceTo(cam.position)<60){g.position.x=p.x;g.position.z=p.z}drag.y=1;return say(drag.spots.length?drag.fresh?PARTS[kind(drag.id)].plug?'Bring it to a clamp, or to the end of a shaft.':'Drop it on a shaft.':'Let go to remove this part':ttaWhy(drag.base,kind(drag.id)))}}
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
    if(s){g.position.z=0;drag.y=sy+(t.r=='top'?.4:.22);spot.visible=true;spot.position.set(c+sx*(t.r=='top'?FRAMES[S.f].wide||1:1),sy+.04,0);spot.scale.x=u*2.5}}
  drag.out=!s;
  if(s)show(s);else{show(b);spot.visible=false;const p=level(H);if(p&&p.distanceTo(cam.position)<60){g.position.x=p.x-drag.off;g.position.z=p.z}drag.y=.4;if(!drag.fresh)say('Let go to remove this part')}}
function end(cancel){if(!drag)return;const{id,before,out,hang,lv}=drag;let s=cancel?before:S;if(!cancel&&out)s=take(S,id);drag=null;showNoGo(false);C.enabled=true;el.style.cursor='';spot.visible=false;need=true;
  s=prune(s);S=before;const key1=q=>[q.order,q.hang,q.cov,q.edge,q.tta,q.bins],key=q=>JSON.stringify([key1(q),q.o?key1(q.o):0]);
  if(key(s)!=key(before)){if(out)sel=null;if(set({...s})===false)return;if(!out&&clash(S)&&(hang||kind(id)=='dbl'))say('The fuel canisters hit the hanging part here.')}else{panel();sync();say(lv&&!cancel?lone(S.hang)?'Drag this shelf up or down to another slot.':'Drag this shelf up or down to another slot, or down off the rack to remove it.':'',4500)}}
el.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary)return;cast_(e);const ph=pickHit(),g=ph?.g;if(!g){press=S.o?[e.clientX,e.clientY]:null;return}if(S.o&&g.parent!==top){S=turnTo(S);use(mineI());local()}const id=g.userData.id,r=rowOf(S,id),p=isHang(id)?(steep()?level(H):face(1.8)):r=='up'||r=='low'?face(1.83):level(H+g.position.y)||hitAt;const ha=root.worldToLocal(hitAt.clone());if(!p)return;el.setPointerCapture(e.pointerId);begin(id,p.x-g.position.x,false);if(isTable(id)){const t=drag.before.edge.find(q=>q.id==id||q.ch?.includes(id)),i=t.id==id?-1:t.ch.indexOf(id);drag.was=i<0?t:null;drag.tail=(t.ch||[]).slice(i+1);Object.assign(drag,{gx:ha.x-g.position.x,gy:ha.y-H,goz:ha.z-g.position.z,gz:ha.z})}
  if(drag.stand){const e=drag.before.tta.find(q=>q.id==drag.id);drag.was=e||{...stand(id),up:false};const[x,z]=e?railAt(e):[g.position.x,g.position.z];Object.assign(drag,{gx:ha.x-x,gy:ha.y-H,goz:ha.z-z,gz:ha.z})}if(ph.lv)Object.assign(drag,{lv:ph.lv,sx:e.clientX,sy:e.clientY,out:false})});
el.addEventListener('pointermove',e=>{if(drag)move(e);else if(e.pointerType=='mouse'&&!e.buttons){cast_(e);{const q=pickHit();el.style.cursor=q?.lv?'ns-resize':q?'grab':'move'}}});
let press=null; // a tap on the other frame itself switches to it
el.addEventListener('pointerup',e=>{if(!drag&&press&&S.o&&Math.hypot(e.clientX-press[0],e.clientY-press[1])<6){cast_(e);const d=nearness();if(d[2-S.me]==0)goTo(3-S.me)}press=null;end()});el.addEventListener('pointercancel',()=>end(true));
startTrayDrag={begin:kd=>{if(S.o&&!PARTS[kd].adj&&!PARTS[kd].grid&&!canAdd(S,kd)&&canAdd(turnTo(S),kd))goTo(3-S.me);if(PARTS[kd].adj||PARTS[kd].grid||!canAdd(S,kd)){addPart(kd);return false}begin(newId(every(S),kd),0,true);return true},move,end};

const ZMIN=.5,ZMAX=8,home=new T.Vector3();let fitD=30,goal=null;
const C=new OrbitControls(cam,el);C.enablePan=false;C.maxPolarAngle=Math.PI*.53;C.minDistance=4;C.maxDistance=110;C.zoomToCursor=true;C.addEventListener('change',()=>need=true);C.addEventListener('start',()=>{view=null;goal=null});
const DIR={v3:[-.62,.62,1],vt:[0,1,.0001],vf:[0,.1,1]};
const RISE={lantern:7.6,uframe:4,screen:2.3,side:1}, riseOf=e=>e.fr?Math.max(...e.fr.a.map(p=>(tipY('a',poles(p))+(endOf(p)&&kind(endOf(p))=='arm'?430:80))*k)):RISE[kind(e.id)], rise=()=>Math.max(FRAMES[S.f].kit?(1100-S.h)*k:0,...S.tta.map(riseOf));
// points that must be in view, for both frames together: M for the middle, P with heights
function outline_(){const M=[],P=[];both(i=>{const h=S.h*k,F=FRAMES[S.f],q=i?poseTwo(first(S),first(S).o,S.L)||lastPose:{x:0,z:0,t:0},w=endX(S.f)*k,put=(L,x,y,z)=>{const c=from({x:q.x*k,z:q.z*k,t:q.t},[x,z,0]);L.push([c.x,y,c.z])};
  const T_=S.edge.filter(e=>isTable(e.id)).flatMap(e=>rowAt(S,e).flatMap(q=>hull(q,1).map(([x,z])=>[x*k,z*k])));for(const[x,z]of T_){put(M,x,0,z);for(const y of[0,h])put(P,x,y,z)}for(const x of[-w,w])for(const z of[-2.6,2.6])put(M,x,0,z);
  for(const x of[-1,1])for(const y of F.kit?[0,11]:[0,h])for(const z of[S.edge.some(e=>e.side=='back'&&!isTable(e.id))?-4.6:-2.6,S.edge.some(e=>e.side=='front'&&!isTable(e.id))?4.6:2.6])put(P,x*(w+(S.edge.some(e=>!isTable(e.id)&&e.side==(x>0?'right':'left'))?1.7:0)),y,z);
  for(const e of S.tta){const[x,z]=railAt(e),w=Math.max(...atOf(e))*k+(kind(e.id)=='lantern'?1.2:.6);for(const q of[-w,w])put(P,x+q,h+riseOf(e),z)}});return{M,P}}
let lastPose={x:0,z:0,t:0};
const riseAll=()=>{let r=0;both(()=>r=Math.max(r,S.h*k+rise()));return r};
function frameView(v){const tv=Math.tan(cam.fov*Math.PI/360),th=tv*cam.aspect,d=new T.Vector3(...DIR[v]).normalize(),{M,P}=outline_(),m=i=>(Math.min(...M.map(p=>p[i]))+Math.max(...M.map(p=>p[i])))/2,t=new T.Vector3(m(0),v=='vt'?S.h*k:riseAll()*.5,m(2));
  { // back off until every corner of the table sits inside the view
   const r=new T.Vector3().crossVectors(new T.Vector3(0,1,0),d).normalize(),u=new T.Vector3().crossVectors(d,r);let D=8;
   for(const q of P){const p=new T.Vector3(...q).sub(t),a=p.dot(d);D=Math.max(D,a+Math.abs(p.dot(r))/th*1.12,a+Math.abs(p.dot(u))/tv*1.3)}
   cam.position.copy(t).addScaledVector(d,D);fitD=D;home.copy(t);C.minDistance=D/ZMAX;C.maxDistance=D/ZMIN;const far=Math.max(200,D/ZMIN+80);if(cam.far!=far){cam.far=far;cam.updateProjectionMatrix()}}
  C.target.copy(t);C.update();view=v;goal=null;need=true}
// ---------- zoom: 1 is the whole table in view ----------
const zoomNow=()=>fitD/cam.position.distanceTo(C.target);
function zoomTo(z){z=Math.max(ZMIN,Math.min(ZMAX,z));const a=Math.log(zoomNow()),b=Math.log(z),d=cam.position.clone().sub(C.target).normalize(),g=ids.get(sel);
  // zooming in closes in on the selected part, or the table top, zooming out drifts back to the middle of the table
  if(b>a&&(g?.visible||C.target.distanceTo(home)<.01+S.h*k)){const m=Math.log(3),to=g?.visible?new T.Box3().setFromObject(g).getCenter(new T.Vector3()):C.target.clone().setY(H);C.target.lerp(to,m>a?Math.min(1,(b-a)/(m-a)):1)}
  else if(b<a)C.target.lerp(home,a>0?Math.min(1,(a-b)/a):1);
  cam.position.copy(C.target).addScaledVector(d,fitD/z);view=null;C.update();need=true}
const zAt=v=>ZMIN*(ZMAX/ZMIN)**(v/1000), zPos=z=>Math.log(z/ZMIN)/Math.log(ZMAX/ZMIN)*1000;
const zStep=f=>{goal=Math.max(ZMIN,Math.min(ZMAX,(goal||zoomNow())*f));need=true};
$('zi').onclick=()=>zStep(1.3);$('zo').onclick=()=>zStep(1/1.3);$('zp').onclick=()=>zStep(1/(goal||zoomNow()));$('zs').oninput=e=>{goal=null;zoomTo(zAt(+e.target.value))};
let zWas=0;const zShow=()=>{const z=zoomNow();if(Math.abs(z-zWas)<.002)return;zWas=z;const t=Math.round(z*100)+'%';$('zs').value=zPos(z);$('zs').setAttribute('aria-valuetext',t);$('zp').textContent=t;$('zo').disabled=z<=ZMIN*1.004;$('zi').disabled=z>=ZMAX*.996};
for(const v in DIR)$(v).onclick=()=>frameView(v);
new ResizeObserver(()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();if(view)frameView(view);need=true}).observe(stage);

const shape=()=>{const a=first(S);return a.h+JSON.stringify([a.f,a.o?.f,a.o?.h,outline_().P.map(p=>p.map(v=>Math.round(v)))])};let last=shape();
// the hooks or rail joints between two frames that are joined directly, drawn at the seam
const link=new T.Group();let linkKey='';function drawLink(){const a=S.o&&!S.L.t?first(S):null,key=a?JSON.stringify([a.L,a.f,a.o.f]):'';if(key==linkKey)return;linkKey=key;link.traverse(m=>m.geometry?.dispose());link.clear();link.removeFromParent();need=true;if(!a)return;
  topOf(0).add(link);const q=hookAt(a,{side:a.L.a,p:a.L.ap}),G=HOOKGAP,end=x=>x=='left'||x=='right';link.position.set(q.x*k,0,q.z*k);link.rotation.y=q.t;
  for(const x of[-150,150]){wire(link,[[x,-16,-18],[x,4,-18],[x,4,G+18],[x,-16,G+18]],3.4,bright,5);
    for(const[r,s,z]of[[!end(a.L.a),1,0],[!end(a.L.side),-1,G]])if(r){add(link,rbox(24,22,2.6,1),alu,x,-13,z+s*.6);add(link,rbox(24,3,30,1),alu,x,1.5,z-s*13)}}}
sync=()=>{const live=new Set(every(S));if(drag)live.add(drag.id);
  both(()=>{buildFrame(S.f);showShelves();const own=new Set(parts(S));
   for(const id of own){const g=groupOf(id);if(g.parent!==top&&g!==drag?.g){top.add(g);g.userData.row=null}}
   for(const e of S.tta){if(e.fr){poseAll(e);continue}pose(groupOf(e.id),e);if(e.un)pose(groupOf(e.un.id),{r:e.un.r});for(const o of e.on)pose(groupOf(o.id),o)}
   for(const f of gas){f.visible=S.gas;const id=f.parent.userData.id;if(!id)f.position.z=0;else if(own.has(id))f.position.z=(FRAMES[S.f].d-508)/2*k}});
  for(const[id,g]of ids){if(id==drag?.id)continue;const on=live.has(id);if(on&&!g.visible)g.userData.row=null;g.visible=on}
  drawLink();
  if(!drag&&shape()!=last){const t=last.slice(0,3)!=shape().slice(0,3);last=shape();if(view)frameView(view);else if(t){C.target.y=riseAll()*.5;C.update()}}need=true};
sync();
const still=matchMedia('(prefers-reduced-motion:reduce)');
function tick(){const e=still.matches?1:.2,to=(a,b)=>{const d=b-a;if(Math.abs(d)<.001)return b;need=true;return a+d*e};
  if(goal){const z=zoomNow(),q=Math.log(goal/z);zoomTo(Math.abs(q)<.01||still.matches?goal:z*Math.exp(q*.22));if(Math.abs(q)<.01||still.matches)goal=null}
  lift=to(lift,S.lids?1:0);
  if(S.o){const a=first(S),q=poseTwo(a,a.o,a.L)||lastPose,r=rootOf(1),p=r.position;lastPose=q;if(!r.userData.on){r.userData.on=1;p.set(q.x*k,0,q.z*k);need=true}p.x=to(p.x,q.x*k);p.z=to(p.z,q.z*k);if(r.rotation.y!=q.t){r.rotation.y=q.t;need=true}}else rootOf(1).userData.on=0;
  if(drag?.g.visible)drag.g.position.y=to(drag.g.position.y,drag.y);
  both(()=>{H=to(H,S.h*k);
  const hg=S.hang&&ids.get(S.hang.id), Z=new T.Vector3(), place=(g,r,x,y,base,z=0,turn=0)=>{g.rotation.y=turn;const l=g.userData.l;if(g.userData.row===null)l.set(x,y+(r=='hang'?-.5:.6),z);else if(g.userData.row!=r)l.copy(g.position).sub(base);g.userData.row=r;l.set(to(l.x,x),to(l.y,y),to(l.z,z));g.position.copy(base).add(l)};
  if(hg&&hg!==drag?.g)place(hg,'hang',hangX(S)*k,0,Z);
  if(hg?.userData.lv)for(const v of['up','low']){const L=hg.userData.lv[v],q=L.position,on=!!S.hang[v];if(L.visible!=on){L.visible=on;q.y=rowY(v);need=true}q.y=to(q.y,rowY(v))}
  for(const r of rowsOf(S)){const o=row(S,r),pos=layout(o);for(const id of o){const g=ids.get(id);if(g&&PARTS[kind(id)].tall&&kind(id).startsWith('li'))g.traverse(o=>{if(o.name=='li-leg')o.scale.y=S.h<340?.83:1});if(g&&g!==drag?.g)place(g,r,pos[id]*k*(r=='top'?FRAMES[S.f].wide||1:1),rowY(r),r=='top'?Z:hg.position)}}
  if(FRAMES[S.f].kit)bars.forEach((b,i)=>{const e=S.edge.find(q=>isTable(q.id)&&q.side==(i?'right':'left'));b.visible=!!e;if(e)b.position.y=H-drop(S,e)*k});
  for(const e of S.edge)if(isTable(e.id)){const dy=drop(S,e)*k,rail=e.side=='front'||e.side=='back';let b=undefined;const G=ids.get(e.id),own=drag?.g===G;
    placeRow(e,b,(id,x,z,t)=>{const g=ids.get(id);if(!g)return;const first=id==e.id;if(g!==drag?.g)place(g,'t'+e.side,x,-dy,Z,z,t);fitTable(g,Math.max(.6,H+g.position.y),first&&!onBar(S,e)?dy:0,first&&rail)})}
  if(S.bins.length)for(const h of hosts(S))for(const b of S.bins)if(b.t==h.id){const g=ids.get(b.id),q=binAt(h,b);if(g&&g!==drag?.g)place(g,'b'+h.id+b.e,q.x*k,q.y*k,Z,q.z*k,q.t)}
  for(const e of S.edge)if(!isTable(e.id)){const g=ids.get(e.id),fb=e.side=='front'||e.side=='back',[x,z]=edgeAt(e);if(g&&g!==drag?.g)place(g,'edge',x,0,Z,z,TURN[e.side]);const j=g?.userData.joint;if(j&&j.visible!=fb){j.visible=fb;g.userData.wire.position.z=fb?.35:0;need=true}
   const b=e.box&&ids.get(e.box);if(b&&b!==drag?.g){const[bx,bz]=boxAt(e);if(g===drag?.g){b.position.set(g.position.x+bx-x,g.position.y-.09,g.position.z+bz-z);b.rotation.y=TURN[e.side]+Math.PI/2;b.userData.row=null}else place(b,'inhanger',bx,-.09,Z,bz,TURN[e.side]+Math.PI/2)}}
  for(const e of S.tta){const g=ids.get(e.id),d=g===drag?.g,[x,z]=railAt(e),t=TURN[e.side];if(g&&!d)place(g,'rail'+e.side,x+offOf(e),0,Z,z,t);
   const sub=(id,x,y,w)=>{const q=ids.get(id);if(!q||q===drag?.g)return;const[a,b]=onStand(e,x,d?[g.position.x,g.position.z]:null);if(d){q.position.set(a,g.position.y+y*k,b);q.rotation.y=w;q.userData.row=null}else place(q,'on'+e.id,a,y*k,Z,b,w)};
   if(e.fr){for(const q of frLay(e)){if(q.id==e.id)continue;const G=ids.get(q.id);if(!G||G===drag?.g)continue;const w=e.side=='front'?1:-1,B=d?[g.position.x-offOf(e),g.position.z]:[x,z],y=q.y*k,[X1,Z1]=q.rail?[B[0]+w*q.x*k,B[1]]:onStand(e,q.x,B),r=t+(q.t||0);
      if(d){G.position.set(X1,g.position.y+y,Z1);G.rotation.y=r;G.userData.row=null}else place(G,'on'+e.id,X1,y,Z,Z1,r)}
     continue}
   if(e.un){const q=ids.get(e.un.id);if(q&&q!==drag?.g){const b=d?[g.position.x,g.position.z]:[x,z];q.rotation.y=t;if(d){q.position.set(b[0],g.position.y,b[1]);q.userData.row=null}else place(q,'un'+e.id,b[0],0,Z,b[1],t)}}
   e.g.forEach((i,n)=>i&&sub(i,0,CTOP+GROOVE[n],t+Math.PI/2));for(const o of e.on)sub(o.id,PARTS[kind(e.id)].at[o.s],CTOP+GROOVE[o.g],t)}
  for(const[m,t]of Object.entries(S.cov)){const g=ids.get(t),b=ids.get(m);if(g&&b&&g!==drag?.g)place(g,'on'+m,0,LIFT,b.position)}
  });
  if(need){need=false;both(()=>{top.position.y=H;for(const l of legs){l.scale.y=H-.51;l.position.y=(H-.51)/2+.27}});
   for(const l of lids){l.position.set(0,lift*1.15,-lift*.55);l.rotation.x=lift*.5;l.userData.shade.visible=lift<.03}
   R.render(scene,cam);zShow()}
  requestAnimationFrame(tick)}
// a blue outline shows for a moment which frame the menu now works on
let ring=null,ringT=0;flashFrame=()=>{if(ring){ring.parent?.remove(ring);ring.geometry.dispose()}if(!S.o)return;const w=endX(S.f)*k+.45,d=FRAMES[S.f].d/2*k+.45,s=new T.Shape([[-w,-d],[w,-d],[w,d],[-w,d]].map(p=>new T.Vector2(...p))),i=.14;s.holes.push(new T.Path([[-w+i,-d+i],[-w+i,d-i],[w-i,d-i],[w-i,-d+i]].map(p=>new T.Vector2(...p))));
 ring=new T.Mesh(new T.ShapeGeometry(s),spot.material.clone());ring.material.opacity=.95;ring.material.side=T.DoubleSide;ring.rotation.x=-Math.PI/2;ring.position.y=.06;top.add(ring);need=true;clearTimeout(ringT);ringT=setTimeout(()=>{ring.visible=false;need=true},1400)};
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

const boot=d=>{let s=d;if(!s?.order)try{s=JSON.parse(localStorage.getItem('igt-build-v2'));if(!localStorage.getItem('igt-lamp')){localStorage.setItem('igt-lamp','1');if(s?.tta)s.tta=s.tta.map(e=>kind(e.id)=='lantern'&&e.r==2?{...e,r:aimR(s,e)}:e);localStorage.setItem('igt-build-v2',JSON.stringify(s))}}catch{}
  const[b,t]=openLink(clean(s||{}));S=b;panel();say();try{start3d()}catch(e){console.error(e);const m=$('msg');if(m)m.textContent='This browser could not start the 3D view. The parts list still works.'}if(t)say(t,9000)};
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);

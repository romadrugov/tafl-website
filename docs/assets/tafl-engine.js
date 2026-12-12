// Verbatim Engine factory, TAFL Club Android commit 5a924e0472c7cd814a5cfdc497a39d2894def133
function Engine(mode,rulesVersion=2){
// A self-contained, JSON-serializable schema. Keep the factory inside Engine:
// the Android AI worker and existing test harness serialize Engine.toString().
if(![1,2].includes(rulesVersion))throw Error('Unsupported rules version');
const PRESETS={
  brandubh:{"boardSize":7,"initialBoard":"0001000000100000020001123211000200000010000001000","firstTurn":1,"escape":"corners","throne":true,"restrictedCorners":true,"kingMovement":"rook","kingCapture":"weak","encirclement":true,"blockedKing":false,"shieldwall":false,"exitFort":false,"officers":false,"captureChains":false,"repetition":"whiteLoss","repetitionCount":3},
  tablut:{"boardSize":9,"initialBoard":"000111000000010000000020000100020001112232211100020001000020000000010000000111000","firstTurn":1,"escape":"edge","throne":true,"restrictedCorners":false,"kingMovement":"rook","kingCapture":"weak","encirclement":true,"blockedKing":false,"shieldwall":false,"exitFort":false,"officers":false,"captureChains":false,"repetition":"whiteLoss","repetitionCount":3},
  hnefatafl:{"boardSize":11,"initialBoard":"0001111100000000100000000000000001000020000110002220001110223220111000222000110000200001000000000000000010000000011111000","firstTurn":1,"escape":"corners","throne":true,"restrictedCorners":true,"kingMovement":"rook","kingCapture":"strong","encirclement":true,"blockedKing":true,"shieldwall":false,"exitFort":false,"officers":false,"captureChains":false,"repetition":"draw","repetitionCount":3},
  copenhagen:{"boardSize":11,"initialBoard":"0001111100000000100000000000000001000020000110002220001110223220111000222000110000200001000000000000000010000000011111000","firstTurn":1,"escape":"corners","throne":true,"restrictedCorners":true,"kingMovement":"rook","kingCapture":"strong","encirclement":true,"blockedKing":false,"shieldwall":true,"exitFort":true,"officers":false,"captureChains":false,"repetition":"whiteLoss","repetitionCount":3},
  historical:{"boardSize":11,"initialBoard":"0001111100000000100000000000000001000020000110002220001110223220111000222000110000200001000000000000000010000000011111000","firstTurn":1,"escape":"edge","throne":true,"restrictedCorners":false,"kingMovement":"rook","kingCapture":"weak","encirclement":true,"blockedKing":false,"shieldwall":false,"exitFort":false,"officers":false,"captureChains":false,"repetition":"whiteLoss","repetitionCount":3},
  ardri:{"boardSize":7,"initialBoard":"0001000000100000020001123211000200000010000001000","firstTurn":1,"escape":"edge","throne":false,"restrictedCorners":false,"kingMovement":"rook","kingCapture":"weak","encirclement":true,"blockedKing":false,"shieldwall":false,"exitFort":false,"officers":false,"captureChains":false,"repetition":"whiteLoss","repetitionCount":3},
  tawlbwrdd:{"boardSize":11,"initialBoard":"0000111000000001110000000002000000000020000011000200011112223222111100020001100000200000000002000000000111000000001110000","firstTurn":1,"escape":"edge","throne":false,"restrictedCorners":false,"kingMovement":"rook","kingCapture":"weak","encirclement":true,"blockedKing":false,"shieldwall":false,"exitFort":false,"officers":false,"captureChains":false,"repetition":"whiteLoss","repetitionCount":3},
  magpie:{"boardSize":7,"initialBoard":"0001000000100000020001123211000200000010000001000","firstTurn":1,"escape":"corners","throne":true,"restrictedCorners":true,"kingMovement":"step","kingCapture":"edge","encirclement":true,"blockedKing":false,"shieldwall":false,"exitFort":false,"officers":false,"captureChains":false,"repetition":"draw","repetitionCount":3},
  berserk:{"boardSize":11,"initialBoard":"0001111100000000400000000000000001000020000110005220001140223220411000222000110000200001000000000000000040000000011111000","firstTurn":1,"escape":"corners","throne":true,"restrictedCorners":true,"kingMovement":"rook","kingCapture":"strong","encirclement":false,"blockedKing":false,"shieldwall":false,"exitFort":false,"officers":true,"captureChains":true,"repetition":"whiteLoss","repetitionCount":3}
};
const preset=typeof mode==='string';
if(preset&&!Object.prototype.hasOwnProperty.call(PRESETS,mode))throw Error('Unknown game variant: '+mode);
if(!preset&&(!mode||typeof mode!=='object'||Array.isArray(mode)))throw Error('Expected rules configuration');
const raw=preset?{schemaVersion:1,...PRESETS[mode]}:mode;
if(preset&&rulesVersion===1&&["brandubh","tablut","copenhagen"].includes(mode))raw.repetition='draw';
const fields=['schemaVersion','boardSize','initialBoard','escapeSquares','throneSquares','firstTurn','escape','throne','restrictedCorners','kingMovement','kingCapture','encirclement','blockedKing','shieldwall','exitFort','officers','captureChains','repetition','repetitionCount'];
const invalid=msg=>{throw Error('Invalid rules configuration: '+msg)};
if(Object.keys(raw).some(k=>!fields.includes(k)))invalid('unknown field');
if(raw.schemaVersion!==1)invalid('schemaVersion');
if(!Number.isInteger(raw.boardSize)||raw.boardSize<5||raw.boardSize>13||raw.boardSize%2!==1)invalid('boardSize (odd 5–13)');
const defaults={firstTurn:1,escape:'corners',throne:true,restrictedCorners:true,kingMovement:'rook',kingCapture:'weak',encirclement:true,blockedKing:false,shieldwall:false,exitFort:false,officers:false,captureChains:false,repetition:'draw',repetitionCount:3};
const cfg={...defaults,...raw};
const explicit=Object.prototype.hasOwnProperty.call(raw,'escapeSquares')||Object.prototype.hasOwnProperty.call(raw,'throneSquares');
const cells=(key,required=false)=>{const a=cfg[key];if(!Array.isArray(a)||a.some(i=>!Number.isInteger(i)||i<0||i>=cfg.boardSize**2)||new Set(a).size!==a.length||(required&&!a.length))invalid(key);return Object.freeze([...a].sort((a,b)=>a-b))};
if(explicit){cfg.escapeSquares=cells('escapeSquares',true);cfg.throneSquares=cells('throneSquares');if(cfg.escapeSquares.some(i=>cfg.throneSquares.includes(i)))invalid('overlapping special squares');cfg.throne=cfg.throneSquares.length>0;const n=cfg.boardSize,L=n*n;cfg.escape=cfg.escapeSquares.length===4&&[0,n-1,L-n,L-1].every(i=>cfg.escapeSquares.includes(i))?'corners':'edge';}
for(const field of ['throne','restrictedCorners','encirclement','blockedKing','shieldwall','exitFort','officers','captureChains'])if(typeof cfg[field]!=='boolean')invalid(field);
for(const [field,allowed] of Object.entries({firstTurn:[1,2],escape:['corners','edge'],kingMovement:['rook','step'],kingCapture:['weak','strong','edge'],repetition:['draw','whiteLoss']}))if(!allowed.includes(cfg[field]))invalid(field);
if(!Number.isInteger(cfg.repetitionCount)||cfg.repetitionCount<2||cfg.repetitionCount>5)invalid('repetitionCount (2–5)');
const n=cfg.boardSize,L=n*n,T=(L-1)/2,M=n>>1,corner=cfg.escape==='corners',strong=cfg.kingCapture!=='weak',edgeKing=cfg.kingCapture==='edge',magpie=cfg.kingMovement==='step',throneless=!cfg.throne,berserk=cfg.captureChains,officers=cfg.officers,shield=cfg.shieldwall,fort=cfg.exitFort;
if(shield&&!cfg.restrictedCorners)invalid('shieldwall requires restricted corners');
if(fort&&(!shield||!corner||cfg.kingCapture!=='strong'||officers))invalid('exitFort requires shieldwall, corner escape, strong king and no officers');
if(officers&&!explicit&&(!cfg.restrictedCorners||!corner||cfg.kingMovement!=='rook'||cfg.kingCapture!=='strong'))invalid('officers require rook-moving strong king and restricted corner escape');
if(cfg.blockedKing&&(!corner||!strong))invalid('blockedKing requires corner escape and strong king');
const S=[0,1,2,2,1,2],C=[0,n-1,L-n,L-1],D=[[1,0],[-1,0],[0,1],[0,-1]],at=(x,y)=>x>=0&&x<n&&y>=0&&y<n?y*n+x:-1,edge=i=>i>=0&&i<L&&(i<n||i>=L-n||i%n===0||i%n===n-1),goal=i=>i>=0&&i<L&&(explicit?cfg.escapeSquares.includes(i):corner?C.includes(i):edge(i)),isThrone=i=>explicit?cfg.throneSquares.includes(i):!throneless&&i===T,restricted=i=>isThrone(i)||cfg.restrictedCorners&&(explicit?goal(i)||C.includes(i):C.includes(i)),N=Array.from({length:L},(_,i)=>D.map(([x,y])=>at(i%n+x,Math.floor(i/n)+y))),R=N.map(ns=>ns.map((j,d)=>{let a=[];while(j>=0){a.push(j);j=N[j][d]}return a})),dist=(a,b)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n)),name=i=>'ABCDEFGHIJKLM'[i%n]+(n-Math.floor(i/n)),key=(b,s)=>b.join('')+s;
let setup;
if(typeof cfg.initialBoard==='string'&&/^[0-5]+$/.test(cfg.initialBoard))setup=Array.from(cfg.initialBoard,Number);
else if(Array.isArray(cfg.initialBoard))setup=Array.from(cfg.initialBoard);
else invalid('initialBoard');
if(setup.length!==L||setup.some(x=>!Number.isInteger(x)||x<0||x>(officers?5:3)))invalid('initialBoard size or piece codes');
if(setup.filter(x=>x===3).length!==1||!setup.some(x=>S[x]===1))invalid('exactly one king and at least one attacker required');
if(goal(setup.indexOf(3)))invalid('king already on escape square');
// Explicit custom layouts may start with soldiers on restricted squares; dest() still forbids returning.
if(!explicit&&setup.some((p,i)=>p!==0&&p!==3&&restricted(i)))invalid('soldier on restricted square');
const config=Object.freeze({...cfg,initialBoard:setup.join('')});
const repeatLoss=config.repetition==='whiteLoss',repetitionWinner=repeatLoss?1:3,repeatCount=config.repetitionCount;
const startA=setup.filter(x=>S[x]===1).length,startW=setup.filter(x=>S[x]===2&&x!==3).length;
function initial(){return setup.slice()}
function dest(b,f){let a=[],p=b[f];if(!p)return a;for(const ray of R[f])for(const t of ray){if(b[t])break;if(!restricted(t)||p===3)a.push(t);if(magpie&&p===3)break}
 if(officers&&([4,5].includes(p)||p===3&&!magpie))for(const ray of R[f]){const [over,to]=ray;if(to===undefined||b[to]||b[over]!== (S[p]===1?2:1))continue;if(p===3?restricted(f)||restricted(to):!restricted(to))a.push(to)}
 return a}
function continuations(b,f){if(!berserk)return [];return dest(b,f).filter(t=>{const r=applyStep(b,[f,t]);return r.cap.length>0||b[f]===3&&r.win===2})}
function moves(b,s){let a=[];function add(board,path,r){a.push(path);if(berserk&&!r.win&&r.cap.length)for(const t of continuations(r.b,path.at(-1))){const q=applyStep(r.b,[path.at(-1),t]);add(r.b,[...path,t],q)}}for(let i=0;i<L;i++)if(S[b[i]]===s)for(let j of dest(b,i)){const m=[i,j];if(berserk)add(b,m,applyStep(b,m));else a.push(m)}return a}
function region(b,starts,measureGoals=false){let q=starts.slice(),seen=new Set(q),outs=0,goals=0;for(let i=0;i<q.length;i++){if(edge(q[i]))outs++;if(measureGoals&&goal(q[i]))goals++;for(let j of N[q[i]])if(j>=0&&S[b[j]]!==1&&!seen.has(j)){seen.add(j);q.push(j)}}return measureGoals?[q.length,outs,goals]:[q.length,outs]}
const borders=[{a:Array.from({length:n},(_,i)=>i),d:n},{a:Array.from({length:n},(_,i)=>L-n+i),d:-n},{a:Array.from({length:n},(_,i)=>i*n),d:1},{a:Array.from({length:n},(_,i)=>i*n+n-1),d:-1}];
// Conservative proof of an exit fort: the king's empty connected interior must
// be sealed by soldiers that cannot be removed even if black occupied every
// accessible exterior square. Repeatedly remove potentially vulnerable supports.
// This is a sufficient condition, not an exhaustive solution of future play.
function exitFort(b,k=b.indexOf(3)){
 if(!fort||k<0||!edge(k)||goal(k)||!dest(b,k).length)return false;
 const inside=new Uint8Array(L),wall=new Set(),q=[k];inside[k]=1;
 for(let i=0;i<q.length;i++)for(const j of N[q[i]]){
  if(j<0||inside[j])continue;if(b[j]===1)return false;
  if(b[j]===2){wall.add(j);continue}inside[j]=1;q.push(j);
 }
 if(!wall.size)return false;
 const stable=Uint8Array.from(b,p=>p===2?1:0);
 // Ordinary capture may use an empty hostile throne/corner. Treat even
 // inaccessible special squares as hostile to avoid false positive forts.
 const hostile=j=>j>=0&&!stable[j]&&(restricted(j)||!inside[j]);
 // Shieldwall requires an attacker on the inward square of every victim.
 // Conservatively allow any exterior inward square to become black.
 const shieldThreat=i=>borders.some(({a,d})=>{
  const p=a.indexOf(i);if(p<=0||p>=n-1||inside[i+d]||stable[i+d])return false;
  // At least two adjacent members are required. A lone edge post is safe
  // if neither adjacent member (including any possible interior king)
  // could have an attacker directly inward. Exterior soldiers that might
  // later be removed are still considered possible members.
  return [p-1,p+1].some(j=>j>0&&j<n-1&&(b[a[j]]===2||inside[a[j]])&&!inside[a[j]+d]&&!stable[a[j]+d]);
 });
 let changed=true;
 while(changed){changed=false;for(let i=0;i<L;i++)if(stable[i]){
  const ns=N[i];if((hostile(ns[0])&&hostile(ns[1]))||(hostile(ns[2])&&hostile(ns[3]))||shieldThreat(i)){
   if(wall.has(i))return false;stable[i]=0;changed=true;
  }
 }}
 return true;
}
function applyStep(b,m){let [f,t]=m,c=b.slice(),p=c[f],s=S[p],cap=new Set();c[f]=0;c[t]=p;if(officers&&p===5&&dist(f,t)===2){const mid=(f+t)/2;if(b[mid]===1)cap.add(mid)}for(let d=0;d<4;d++){let a=N[t][d];if(a<0||c[a]===3||S[c[a]]!==3-s)continue;let z=N[a][d];if(z>=0&&(S[c[z]]===s||restricted(z)&&!c[z]))cap.add(a)}if(shield)for(let {a,d} of borders){for(let i=1;i<n-1;){if(S[c[a[i]]]!==3-s){i++;continue}let j=i;while(j<n-1&&S[c[a[j]]]===3-s)j++;let run=a.slice(i,j),l=a[i-1],r=a[j],br=x=>S[c[x]]===s||C.includes(x)&&!c[x];if(run.length>=2&&br(l)&&br(r)&&run.every(x=>S[c[x+d]]===s)&&[l,r,...run.map(x=>x+d)].includes(t))for(let x of run)if(c[x]!==3)cap.add(x);i=j}}for(let i of cap)c[i]=0;let k=c.indexOf(3),win=0,why='';if(goal(k)){win=2;why='Король спасся'}else if(s===1){let ns=N[k],black=i=>S[c[i]]===1,hostile=i=>black(i)||restricted(i)&&!c[i],pair=(a,z)=>ns.includes(t)&&[a,z].includes(t)&&hostile(a)&&hostile(z),comm=(a,z)=>[a,z].includes(t)&&((c[a]===4&&(c[z]===4||C.includes(z)&&(!explicit||restricted(z))&&!c[z]))||(c[z]===4&&(c[a]===4||C.includes(a)&&(!explicit||restricted(a))&&!c[a]))),caught=isThrone(k)?ns.includes(t)&&ns.every(black):ns.some(isThrone)?ns.includes(t)&&ns.filter(black).length>=3&&ns.every(i=>black(i)||isThrone(i)&&!c[i]):strong?ns.includes(t)&&(edgeKing?ns.every(i=>i<0||hostile(i)):!edge(k)&&ns.every(black))||officers&&[0,2].some(d=>comm(ns[d],ns[d+1])):[0,2].some(d=>pair(ns[d],ns[d+1]));if(caught){c[k]=0;cap.add(k);win=1;why='Король захвачен'}else{let starts=[];for(let i=0;i<L;i++)if(S[c[i]]===2)starts.push(i);if(config.encirclement&&!region(c,starts)[1]){win=1;why='Защитники окружены'}else if(config.blockedKing&&starts.length===1&&edge(k)&&!dest(c,k).length){win=1;why='Король заблокирован'}}}if(!win&&exitFort(c,k)){win=2;why='Выходная крепость'}return {b:c,win,why,cap:[...cap]}}
function apply(b,m){if(m.length===2)return applyStep(b,m);let r={b,cap:[],win:0,why:''};const cap=[];for(let j=1;j<m.length;j++){r=applyStep(r.b,[m[j-1],m[j]]);cap.push(...r.cap);if(r.win)break}return {...r,cap:[...new Set(cap)]}}
function exits(b,k,ignore=-1){let count=0;for(let ray of R[k])for(let j of ray){if(j!==ignore&&b[j])break;if(goal(j)){count++;break}}return count}

// Engine 3: variant-scaled search, exact root tactical safety, separate novice policy.
// All values use attacker-positive units internally. No game-rule changes.
const AI_PROFILES=[
 {depth:1,work:[0,0,0],ms:0,band:135},
 {depth:4,work:[48000,65000,90000],ms:1300,band:0},
 {depth:6,work:[180000,240000,320000],ms:3500,band:0},
 {depth:8,work:[700000,850000,1000000],ms:8500,band:0}
];
const aiSize=n<=7?0:n<=9?1:2,winScore=100000;
const aiGoals=Array.from({length:L},(_,i)=>i).filter(goal);
const aiGoalDist=Array.from({length:L},(_,i)=>Math.min(...aiGoals.map(j=>dist(i,j))));
function hasMove(b,s){for(let i=0;i<L;i++)if(S[b[i]]===s&&dest(b,i).length)return true;return false}
function evaluate(b,s,level=1){
 const k=b.indexOf(3);if(k<0)return winScore;if(goal(k))return -winScore;
 let a=0,w=0,links=0,pressure=0,mobA=0,mobW=0,guard=0;
 const reach=new Uint8Array(L),km=dest(b,k);
 for(let i=0;i<L;i++){
  let p=b[i];if(!p)continue;let side=S[p],d=dist(i,k);
  if(S[p]===1){a++;pressure+=Math.max(0,M+1-d);for(let [dx,dy] of [[1,1],[1,-1]])if(S[b[at(i%n+dx,Math.floor(i/n)+dy)]]===1)links++}
  else if(S[p]===2&&p!==3){w++;if(d<=2)guard++}
  for(let j of dest(b,i)){reach[j]|=side;if(side===1)mobA++;else mobW++}
 }
 let threatsA=0,threatsW=0;
 for(let i=0;i<L;i++){
  let p=S[b[i]];if(!p||b[i]===3)continue;
  for(let d=0;d<4;d++){
   let u=N[i][d],v=N[i][d^1];
   if(u>=0&&v>=0&&(S[b[u]]===3-p||restricted(u)&&!b[u])&&!b[v]&&(reach[v]&(3-p))){if(p===1)threatsA++;else threatsW++;break}
  }
 }
 const [space,outs,reachableGoals]=region(b,[k],true);let kd=N[k].filter(i=>S[b[i]]===1).length;
 let routes=0,routeSquares=0;
 for(let j of km){let count=exits(b,j,k);if(count){routes+=Math.min(2,count);routeSquares++}}
 if(magpie){routes=0;routeSquares=0;for(const j of km){const c=b.slice();c[k]=0;c[j]=3;const d=dest(c,j).filter(goal).length;routes+=d;if(d)routeSquares++}}
 // Normalize the material baseline: the initial numerical advantage is not a winning position.
 let v=(a-startA)*100-(w-startW)*190;
 v+=links*7+pressure*2+aiGoalDist[k]*13+kd*(strong?12:23)-guard*5;
 v+=(mobA/Math.max(1,a)-mobW/Math.max(1,w+1))*3-km.length*4;
 v-=routes*12+routeSquares*9+outs*5+space*1.5;
 // Containment: close actual escape squares (not merely board edges), keep
 // mobile attackers covering the king's routes, and avoid chasing one flank.
 // Reachable area ignores defenders as barriers; only attackers form a cordon.
 if(!magpie){
  const closed=(aiGoals.length-reachableGoals)/Math.max(1,aiGoals.length);
  let covered=0,open=0;for(const j of km){if(reach[j]&1)covered++;else open++}
  let flanks=0;for(const ray of R[k])if(ray.some(i=>S[b[i]]===1))flanks++;
  const scale=level>=2?1:.65;
  v+=scale*(closed*95+flanks*9+covered*2-open*3);
  if(config.encirclement)v+=scale*(1-space/L)*55;
 }
 if(officers)v+=b.filter(p=>p===4).length*80-b.filter(p=>p===5).length*220;
 v+=threatsW*(s===1?75:25)-threatsA*(s===2?58:20);
 // Magpie's king walks, so rook-line distance is not a useful endgame metric.
 if(magpie){
  const distances=new Int16Array(L).fill(-1),queue=[k];distances[k]=0;
  let escape=2*n,near=0;
  for(let i=0;i<queue.length;i++){
   const x=queue[i],d=distances[x];if(goal(x))escape=Math.min(escape,d);
   if(d<=3)near++;
   for(const j of N[x])if(j>=0&&distances[j]<0&&!b[j]){distances[j]=d+1;queue.push(j)}
  }
  const endgame=w===0?1:w===1?.55:.25;
  v+=endgame*(escape*26-queue.length*3-near*8-km.length*22+kd*26);
  if(w===0){
   let covered=0,uncovered=0;
   for(const j of N[k]){if(j<0||b[j]===1||restricted(j)&&!b[j])covered++;else if(!b[j]&&(reach[j]&1))covered+=.45;else uncovered++}
   v+=covered*25-uncovered*18;
   v-=threatsA*36;
  }
 }
 const immediate=dest(b,k).filter(goal).length;v-=immediate*(s===2?1800:200);
 // Near-king threats are more important than generic adjacency.
 if(!strong&&!isThrone(k)&&!N[k].some(isThrone)){
  for(let d=0;d<4;d++){let x=N[k][d],y=N[k][d^1];if(x>=0&&y>=0&&(b[x]===1||restricted(x)&&!b[x])&&!b[y]&&(reach[y]&1)){v+=s===1?750:180;break}}
 }
 return v;
}
function choose(g,level,options={}){
 const s=g.turn,sign=s===1?1:-1;
 const rng=typeof options.random==='function'?options.random:Math.random;
 const avoid=options.avoid&&g.log?.length<=1&&options.avoid.key===g.b.join('')+':'+g.turn&&Array.isArray(options.avoid.move)?options.avoid.move.join():null;
 // Rated strengths stay fixed for a match; unranked presets and old saves are unchanged.
 const strength=options.strength;
 const adaptive=[400,500,600,700,800,900,1000,1100,1200,1250,1325,1400,1450].includes(strength);
 const blend=adaptive?({700:.10,800:.25,900:.40,1000:.60,1100:.80}[strength]||0):0;
 let noviceStrength=600;
 if(adaptive){
  if(strength<1200){level=blend>0&&rng()<blend?1:0;noviceStrength=strength;}
  else level=strength<=1250?1:strength<=1400?2:3;
 }
 let profile=AI_PROFILES[level]||AI_PROFILES[1];
 if(adaptive&&(strength===1250||strength===1400)){
  const upper=AI_PROFILES[level+1];profile={...profile,depth:Math.round((profile.depth+upper.depth)/2),work:profile.work.map((w,i)=>Math.round((w+upper.work[i])/2)),ms:Math.round((profile.ms+upper.ms)/2)};
 }
 if(adaptive&&blend>0&&level===1)profile={...profile,depth:3,work:profile.work.map(w=>Math.round(w*(.35+.65*blend))),ms:Math.round(profile.ms*(.35+.65*blend))};
 const counts=new Map(),pv=new Map(),historyOrder=new Map(),killers=new Map();let nodes=0,work=0,aborted=false,depthDone=0,cutoffs=0;
 // Cache only position-local computations, never search scores or repetition-dependent outcomes.
 // Each choose() owns its bounded caches, so no cross-match or rule-version state leaks.
 const cacheEnabled=options.cache!==false,childCache=new Map(),evalCache=new Map();
 let cachedChildren=0,childHits=0,evalHits=0;
 function staticValue(b,side){
  if(!cacheEnabled)return evaluate(b,side,level);
  const k=key(b,side);if(evalCache.has(k)){evalHits++;return evalCache.get(k)}
  const value=evaluate(b,side,level);if(evalCache.size<24000)evalCache.set(k,value);return value;
 }
 function children(b,side){
  const k=cacheEnabled?key(b,side):null;
  if(cacheEnabled&&childCache.has(k)){childHits++;return childCache.get(k)}
  const list=moves(b,side).map(m=>{work++;return {m,r:apply(b,m)}});
  if(cacheEnabled&&cachedChildren+list.length<=12000){childCache.set(k,list);cachedChildren+=list.length}
  return list;
 }
 const budget=Number.isFinite(options.workLimit)?Math.max(0,Math.min(profile.work[aiSize],options.workLimit)):profile.work[aiSize],limit=profile.ms;
 for(let k of g.keys)counts.set(k,(counts.get(k)||0)+1);
 function visit(k,d){let v=(counts.get(k)||0)+d;if(v)counts.set(k,v);else counts.delete(k)}
 function terminal(r,next,ply){
  if(r.win)return r.win===1?winScore-ply:-winScore+ply;
  if((counts.get(key(r.b,next))||0)>=repeatCount-1)return repeatLoss?winScore-ply:0;
  if(!hasMove(r.b,next))return next===1?-winScore+ply:winScore-ply;
  return null;
 }
 function ordered(b,side,ply=0){
  let k=b.indexOf(3),preferred=pv.get(key(b,side));
  return children(b,side).map(({m,r})=>{
   let v=r.win?(r.win===side?1e7:-1e7):r.cap.length*220;
   if(side===2&&b[m[0]]===3)v+=16*(aiGoalDist[m[0]]-aiGoalDist[m.at(-1)])+20*exits(r.b,m.at(-1));
   else if(side===1)v+=2*(dist(m[0],k)-dist(m.at(-1),k));
   if(level>=2&&ply>0){const mk=side+':'+m.join(',');v+=Math.min(1800,historyOrder.get(mk)||0);if(killers.get(ply)?.includes(mk))v+=2600}
   if(preferred&&m.join()===preferred.join())v+=1e6;
   return {m,r,order:v};
  }).sort((a,b)=>b.order-a.order||a.m[0]-b.m[0]||a.m[1]-b.m[1]);
 }
 // Novice has a separate policy: simple local goals, broad move variety and imperfect awareness.
 if(level===0){
  const list=ordered(g.b,s);if(!list.length)return null;
  const wins=list.filter(o=>{const t=terminal(o.r,3-s,1);return t!==null&&t*sign>=winScore-100});
  if(wins.length)return {m:wins[Math.floor(rng()*wins.length)].m,nodes:work,depth:1,safety:false};
  const attentive=rng()<(noviceStrength===600?.55:Math.max(.10,Math.min(.96,.55+(noviceStrength-600)/1000)));
  const oldK=g.b.indexOf(3);
  let safeCount=0;
  for(const o of list){
   const b=o.r.b,k=b.indexOf(3),p=g.b[o.m[0]];
   let value=o.r.cap.length*65;
   if(s===1){value+=3*(dist(o.m[0],oldK)-dist(o.m[1],oldK));value+=N[k].filter(i=>S[b[i]]===1).length*7}
   else if(p===3){value+=9*(aiGoalDist[oldK]-aiGoalDist[k])+dest(b,k).length*2}
   else {value+=Math.max(0,3-dist(o.m[1],k))*3}
   const term=terminal(o.r,3-s,1);
   o.loss=term!==null&&term*sign< -winScore+100;
   if(attentive&&term===null){
    const nk=key(b,3-s);visit(nk,1);
    // Look for immediate defeat, but do not optimize opponent capture replies.
    for(const m of moves(b,3-s)){const r=apply(b,m);work++;const t=terminal(r,s,2);if(t!==null&&t*sign<=-winScore+100){o.loss=true;break}}
    visit(nk,-1);
   }
   if(!o.loss)safeCount++;
   // Do not prefer a repetition draw over playing on, but avoid repeated shuffling.
   value-=(counts.get(key(b,3-s))||0)*18;
   o.novice=value;
  }
  const candidates=attentive&&safeCount?list.filter(o=>!o.loss):list;
  const best=Math.max(...candidates.map(o=>o.novice));
  const band=Math.max(35,85-(noviceStrength-600)*.10),temperature=Math.max(18,45-(noviceStrength-600)*.05);
  let pool=candidates.filter(o=>o.novice>=best-band);if(avoid){const alternatives=pool.filter(o=>o.m.join()!==avoid&&o.novice>=best-10);if(alternatives.length)pool=pool.filter(o=>o.m.join()!==avoid)}
  const weights=pool.map(o=>Math.exp((o.novice-best)/temperature));
  let pick=rng()*weights.reduce((a,b)=>a+b,0),chosen=pool[pool.length-1];
  for(let i=0;i<pool.length;i++){pick-=weights[i];if(pick<=0){chosen=pool[i];break}}
  return {m:chosen.m,nodes:work,depth:1,safety:attentive,safeMoves:attentive?safeCount:undefined,legalMoves:list.length};
 }
 // Root candidates are all legal moves; mandatory safety pass checks every legal reply.
 const root=ordered(g.b,s);
 if(!root.length)return null;
 for(const o of root){
  o.term=terminal(o.r,3-s,1);
  if(o.term!==null&&o.term*sign>=winScore-100)return {m:o.m,nodes:work,depth:1,safety:true};
 }
 let safeCount=0;
 for(const o of root){
  o.loss=o.term!==null&&o.term*sign< -winScore+100;
  o.replyCap=0;
  o.static=o.term!==null?o.term*sign:staticValue(o.r.b,3-s)*sign;
  if(o.term===null){
   const nk=key(o.r.b,3-s);visit(nk,1);
   for(const {r} of children(o.r.b,3-s)){
    const t=terminal(r,s,2);
    if(t!==null&&t*sign<=-winScore+100){o.loss=true;break}
    o.replyCap=Math.max(o.replyCap,r.cap.length);
   }
   visit(nk,-1);
  }
  if(!o.loss)safeCount++;
  o.quick=o.static-o.replyCap*(s===1?110:200);
 }
 let candidates=(safeCount?root.filter(o=>!o.loss):root).sort((a,b)=>b.quick-a.quick||b.order-a.order);
 // Exact proof for a king exit on the next white turn after EVERY legal
 // black reply. A repetition draw, a black win, or any blocking reply
 // refutes the proof. This is independent of the optional minimax budget.
 // On 7x7 examine all candidates; on larger boards bound the extra work.
 const forkStart=Date.now(),forkBase=work;
 const forkLimit=[0,45000,100000,220000][level];
 const forkMs=[0,650,1200,2200][level];
 const forkExpired=()=>(aiSize>0||magpie)&&(work-forkBase>=forkLimit||Date.now()-forkStart>=forkMs);
 function kingCanExit(b){const k=b.indexOf(3);return k>=0&&dest(b,k).some(goal)}
 function forkAfterWhite(b){
  if(!kingCanExit(b))return false;
  const k=key(b,1);visit(k,1);
  try{
   // Try blocking/capturing moves first, without excluding any reply.
   const king=b.indexOf(3),replies=moves(b,1);
   replies.sort((a,z)=>dist(a[1],king)-dist(z[1],king));
   for(const m of replies){
    if(forkExpired())return null;
    const r=apply(b,m);work++;
    const t=terminal(r,2,3);
    if(t!==null){if(t>=0)return false;continue}
    if(!kingCanExit(r.b))return false;
   }
   return replies.length>0;
  }finally{visit(k,-1)}
 }
 function whiteForkThreat(b,kingOnly=false){
  const k=key(b,2);visit(k,1);
  try{
   const king=b.indexOf(3);
   if(king<0)return false;
   // Medium checks king moves. Hard and Impossible also check sacrifices
   // and ordinary defender moves that open a path for the king.
   const km=berserk?moves(b,2).filter(m=>m[0]===king):dest(b,king).map(j=>[king,j]);
   const list=kingOnly||level===1?km:km.concat(moves(b,2).filter(m=>m[0]!==king));
   for(const m of list){
    if(forkExpired())return null;
    const r=apply(b,m);work++;
    const t=terminal(r,1,2);
    if(t!==null){if(t< -winScore+100)return true;continue}
    const v=forkAfterWhite(r.b);
    if(v===null)return null;
    if(v)return true;
   }
   return false;
  }finally{visit(k,-1)}
 }
 // Three white moves: a king approach followed by a forced exit fork.
 // The two-move check alone cannot detect the reported game.
 function whiteDeepThreat(b){
  const k=key(b,2);visit(k,1);
  try{
   const king=b.indexOf(3);
   if(king<0)return false;
   const list=berserk?moves(b,2).filter(m=>m[0]===king):dest(b,king).map(j=>[king,j]);
   for(const m of list){
    if(forkExpired())return null;
    const r=apply(b,m);work++;
    const t=terminal(r,1,2);
    if(t!==null){if(t< -winScore+100)return true;continue}
    const nk=key(r.b,1);visit(nk,1);
    let forced=true;
    try{
     const replies=moves(r.b,1);
     replies.sort((a,z)=>dist(a[1],m[1])-dist(z[1],m[1]));
     for(const a of replies){
      if(forkExpired())return null;
      const q=apply(r.b,a);work++;
      const term=terminal(q,2,3);
      if(term!==null){if(term>=0){forced=false;break}continue}
      const v=whiteForkThreat(q.b,true);
      if(v===null)return null;
      if(!v){forced=false;break}
     }
    }finally{visit(nk,-1)}
    if(forced)return true;
   }
   return false;
  }finally{visit(k,-1)}
 }
 let forkRejected=0,forkUnknown=0;
 if(safeCount){
  if(s===1){
   const keep=[];
   for(const o of candidates){
    const v=o.term===null?whiteForkThreat(o.r.b):false;
    if(v===true){forkRejected++;continue}
    if(v===null)forkUnknown++;
    keep.push(o);
   }
   // If all choices are forced losses, continue searching for resistance.
   if(keep.length)candidates=keep;
   const deepKeep=[];
   for(const o of candidates){const v=o.term===null?whiteDeepThreat(o.r.b):false;if(v===true){forkRejected++;continue}if(v===null)forkUnknown++;deepKeep.push(o)}
   if(deepKeep.length)candidates=deepKeep;
  }else{
   for(const o of candidates){
    if(o.term!==null)continue;
    const v=forkAfterWhite(o.r.b);
    if(v===true)return {m:o.m,nodes:work,depth:3,safety:true,safeMoves:safeCount,legalMoves:root.length,forcedExit:true};
    if(v===null)break;
   }
  }
 }
 // Exact, bounded AND/OR capture proof for the lone Magpie king. Unknown
 // (budget exhaustion) is not a loss and never eliminates a legal move.
 if(magpie&&s===1&&!g.b.includes(2)&&safeCount){
  const proofStart=Date.now(),proofBase=work,proofWork=[0,26000,65000,150000][level],proofMs=[0,320,650,1100][level];
  const expired=()=>work-proofBase>=proofWork||Date.now()-proofStart>=proofMs;
  function prove(b,side,remaining,ply){
   if(expired())return null;
   const list=moves(b,side),king=b.indexOf(3);
   if(!list.length)return side===2;
   if(side===1)list.sort((a,z)=>dist(a.at(-1),king)-dist(z.at(-1),king));
   let unknown=false;
   for(const m of list){
    if(expired())return null;
    const r=apply(b,m);work++;
    const next=3-side,t=terminal(r,next,ply+1);let yes;
    if(t!==null)yes=t>winScore-100;
    else if(side===1&&remaining<=1)yes=false;
    else{const k=key(r.b,next);visit(k,1);try{yes=prove(r.b,next,remaining-(side===1?1:0),ply+1)}finally{visit(k,-1)}}
    if(side===1&&yes===true)return true;
    if(side===2&&yes===false)return false;
    if(yes===null)unknown=true;
   }
   return unknown?null:side===2;
  }
  outer:for(const depth of [2,3])for(const o of candidates){
   if(expired())break outer;if(o.term!==null)continue;
   const k=key(o.r.b,2);visit(k,1);let proof;
   try{proof=prove(o.r.b,2,depth-1,1)}finally{visit(k,-1)}
   if(proof===true)return {m:o.m,nodes:work,depth:depth*2-1,safety:true,forcedCapture:true,safeMoves:safeCount,legalMoves:root.length};
  }
 }
 // Medium avoids donating soldiers to a lone king when alternatives
 // exist. Proven wins take precedence; Hard/Impossible still consider sacrifices.
 if(magpie&&level===1&&s===1&&!g.b.includes(2)&&safeCount){
  const guarded=candidates.filter(o=>o.replyCap===0||o.r.cap.length>=o.replyCap);
  if(guarded.length)candidates=guarded;
 }
 const rootPenalty=o=>Math.min(300,Math.max(0,o.replyCap-o.r.cap.length)*(magpie&&!g.b.includes(2)?135:35)+(counts.get(key(o.r.b,3-s))||0)*(repeatLoss&&s===1?0:28));
 const stats=()=>({nodes:work,depth:depthDone,safety:true,safeMoves:safeCount,legalMoves:root.length,forkRejected,forkUnknown,childHits,evalHits,cachedChildren,cutoffs});
 // Medium/hard share a guaranteed two-ply baseline, even when the optional budget is exhausted.
 // Principal variations are ordering hints only; no transposition scores across repetition histories. Cached child results are immutable; terminal checks always use current repetition counts.
 let optional=false,extraStart=0,extraWork=0;
 function exceeded(){return optional&&(work-extraWork>=budget||Date.now()-extraStart>=limit)}
 function search(b,side,depth,alpha,beta,ply){
  nodes++;if(exceeded()){aborted=true;return 0}
  if(depth===0)return staticValue(b,side);
  let best=side===1?-Infinity:Infinity,bm=null;
  const list=ordered(b,side,ply);
  if(!list.length)return side===1?-winScore+ply:winScore-ply;
  for(const o of list){
   let v=terminal(o.r,3-side,ply+1);
   if(v===null){const k=key(o.r.b,3-side);visit(k,1);v=search(o.r.b,3-side,depth-1,alpha,beta,ply+1);visit(k,-1)}
   if(aborted)return 0;
   if(side===1){if(v>best){best=v;bm=o.m}alpha=Math.max(alpha,best)}
   else{if(v<best){best=v;bm=o.m}beta=Math.min(beta,best)}
   if(alpha>=beta){
    cutoffs++;
    if(level>=2&&!o.r.cap.length&&!o.r.win){const mk=side+':'+o.m.join(',');historyOrder.set(mk,Math.min(1800,(historyOrder.get(mk)||0)+depth*depth*12));const prior=killers.get(ply)||[];killers.set(ply,[mk,...prior.filter(x=>x!==mk)].slice(0,2))}
    break;
   }
  }
  if(bm&&pv.size<30000)pv.set(key(b,side),bm);
  return best;
 }
 let best=candidates[0],score=best.quick;
 for(let depth=2;depth<=profile.depth;depth++){
  let alpha=-Infinity,beta=Infinity,cur=best,curScore=-Infinity;
  for(const o of [best,...candidates.filter(o=>o!==best)]){
   let v=o.term;
   // Constant candidate bias shifts the search window by the same amount,
   // preserving valid alpha-beta cutoffs.
   const penalty=rootPenalty(o)+(avoid===o.m.join()?0.25:0),offset=penalty*sign;
   if(v===null){const k=key(o.r.b,3-s);visit(k,1);v=search(o.r.b,3-s,depth-1,alpha+offset,beta+offset,1);visit(k,-1)}
   if(aborted)break;
   v-=offset;
   const relative=v*sign;
   if(relative>curScore){curScore=relative;cur=o}
   if(s===1)alpha=Math.max(alpha,v);else beta=Math.min(beta,v);
  }
  if(aborted)break;
  best=cur;score=curScore;depthDone=depth;
  if(Math.abs(score)>winScore-500)break;
  if(!optional){optional=true;extraStart=Date.now();extraWork=work}
 }
 return {m:best.m,...stats()};
}
function start(){let b=initial(),turn=config.firstTurn;return {b,turn,keys:[key(b,turn)],log:[],win:0,why:'',last:[],cap:[]}}
function record(g,m){if(g.win||!Array.isArray(m)||m.length<2||S[g.b[m[0]]]!==g.turn||!dest(g.b,m[0]).includes(m[1])||(!berserk&&m.length!==2))throw Error('Illegal move');let r=applyStep(g.b,m.slice(0,2));let cap=[...r.cap];for(let j=2;j<m.length;j++){if(r.win||!r.cap.length||!continuations(r.b,m[j-1]).includes(m[j]))throw Error('Illegal continuation');r=applyStep(r.b,[m[j-1],m[j]]);cap.push(...r.cap)}r.cap=[...new Set(cap)];let turn=3-g.turn,keys=[...g.keys,key(r.b,turn)],win=r.win,why=r.why;if(!win&&keys.filter(x=>x===keys[keys.length-1]).length>=repeatCount){win=repetitionWinner;why=win===1?'Повторение: поражение белых':'Троекратное повторение'}if(!win&&!hasMove(r.b,turn)){win=g.turn;why='У соперника нет ходов'}return {...r,turn,win,why,keys,last:[m[0],m.at(-1)],log:[...g.log,{s:g.turn,m,cap:r.cap.length}]}}
if(!preset&&!hasMove(setup,config.firstTurn))invalid('opening side has no legal move');
return {n,L,T,C,edge,goal,isThrone,restricted,S,name,initial,dest,moves,apply,choose,start,record,exitFort,continuations,berserk,magpie,strong,corner,throneless,rulesVersion,repeatLoss,config,officers,shield,fort,startA,startW};}

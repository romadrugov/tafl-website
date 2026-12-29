// Engine and visual marks are shared with TAFL Club Android (source commit 5a924e0472c7cd814a5cfdc497a39d2894def133).
const LandingChallenges=(()=>{
const engine=Engine("brandubh",2),positions=[{"board":"0003010001200100020100012001000200000000000001000","side":2,"goal":"escape","limit":1},{"board":"0000010000010000120000000200000320000100000100000","side":1,"goal":"capture","limit":1},{"board":"0201000001000000000000000000010003010000100020000","side":2,"goal":"escape","limit":2}];
const crown="M10 13L17 21L24 8L31 21L38 13L34 32H14Z M14 38H34",throne="M20.5 9.5Q24 6 27.5 9.5L38.5 20.5Q42 24 38.5 27.5L27.5 38.5Q24 42 20.5 38.5L9.5 27.5Q6 24 9.5 20.5Z M22 18.5Q24 16.5 26 18.5L29.5 22Q31.5 24 29.5 26L26 29.5Q24 31.5 22 29.5L18.5 26Q16.5 24 18.5 22Z",corner="M11 37V25A14 14 0 0 1 25 11H37M19 37V27A8 8 0 0 1 27 19H37";
function icon(path,kind,rotation=0){return '<svg class="'+kind+'" viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="'+(kind==='pieceIcon'?3:2.1)+'" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate('+rotation+' 24 24)"><path d="'+path+'"/></g></svg>'}
function marker(i){if(engine.isThrone(i))return icon(throne,"squareIcon throneMark");if(engine.C.includes(i)){const x=i%7,y=Math.floor(i/7),a=x===0?(y===0?0:270):(y===0?90:180);return icon(corner,"squareIcon cornerMark",a)}return ""}
function escapeMoves(b){const k=b.indexOf(3);if(k<0)return [];return engine.dest(b,k).filter(i=>engine.goal(i)).map(i=>[k,i])}
function reply(b){let best=null,score=Infinity;for(const m of engine.moves(b,1)){const r=engine.apply(b,m);const value=r.win===1?-1000:r.win===2?1000:escapeMoves(r.b).length;if(value<score){best=m;score=value}}return best}
function makeState(index){const p=positions[index];return {b:p.board.split("").map(Number),index,side:p.side,left:p.limit,done:false,success:false,last:[],cap:[]}}
function play(s,m){if(s.done||engine.S[s.b[m[0]]]!==s.side||!engine.dest(s.b,m[0]).includes(m[1]))return null;
const p=positions[s.index],r=engine.apply(s.b,m),left=s.left-1;
let n={...s,b:r.b,left,last:m,cap:r.cap,done:false,success:false};
if(p.goal==="capture"){n.done=true;n.success=r.cap.some(i=>s.b[i]===2);return {state:n,opponent:null}}
if(r.win||left===0){n.done=true;n.success=r.win===2&&engine.goal(r.b.indexOf(3));return {state:n,opponent:null}}
const q=reply(r.b);if(!q){n.done=true;return {state:n,opponent:null}}
const z=engine.apply(r.b,q),after={...n,b:z.b,last:q,cap:z.cap,done:!!z.win,success:false};return {state:n,opponent:after}
}
return {engine,positions,marker,icon,crown,makeState,play,escapeMoves,reply};
})();
if(typeof module!=="undefined")module.exports=LandingChallenges;
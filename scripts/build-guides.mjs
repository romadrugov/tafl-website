// Builds the guides (docs/learn, rules, variants, strategy, history and docs/ru/…)
// and the guides section of the ten home pages. Texts live in scripts/guides.
// Every diagram with a move is played through the game engine, so an illegal
// move or a wrong outcome stops the build. --check only compares, for CI.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const check=process.argv.includes('--check'),site='https://taflclub.com/';
const read=p=>readFileSync(p,'utf8');
const Engine=vm.runInNewContext(read('docs/assets/tafl-engine.js')+';Engine');
const stale=[];
function emit(path,text){
 if(existsSync(path)&&read(path)===text)return;
 if(check){stale.push(path);return}
 mkdirSync(path.replace(/\/[^/]+$/,''),{recursive:true});writeFileSync(path,text);console.log('wrote '+path);
}

const PAGES=['learn','rules','variants','strategy','history'],UPDATED='2026-12-29';
const L={
 en:{root:'',skip:'Skip to content',nav:{learn:'Guides',rules:'Rules',variants:'Variants',strategy:'Strategy',history:'History'},play:'Play now ↗',back:'← Back to home',updated:'Updated December 29, 2026 · TAFL Club',foot:[['privacy/','Privacy policy'],['terms/','Terms of use'],['support/','Support']],rights:'All rights reserved.',language:'Language',navigation:'Guides',black:'black',white:'white',
  corners:'Corner',edge:'Any edge',two:'2 sides',four:'4 sides',fourEdge:'4 sides, the edge counts',fourBerserk:'4 sides, or 2 commanders'},
 ru:{root:'ru/',skip:'К содержанию',nav:{learn:'Материалы',rules:'Правила',variants:'Варианты',strategy:'Стратегия',history:'История'},play:'Играть ↗',back:'← На главную',updated:'Обновлено 29 декабря 2026 г. · TAFL Club',foot:[['privacy/','Конфиденциальность'],['terms/','Условия использования'],['support/','Поддержка']],rights:'Все права защищены.',language:'Язык',navigation:'Материалы',
  corners:'Угол',edge:'Любой край',two:'С 2 сторон',four:'С 4 сторон',fourEdge:'С 4 сторон, край считается',fourBerserk:'С 4 сторон или двумя командирами'}
};
const NAMES={
 en:{brandubh:'Brandubh',ardri:'Ard Rí',magpie:'Magpie',tablut:'Tablut',copenhagen:'Copenhagen',hnefatafl:'Fetlar Hnefatafl',historical:'Historical Hnefatafl',tawlbwrdd:'Tawlbwrdd',berserk:'Berserk'},
 ru:{brandubh:'Брандуб',ardri:'Ард Ри',magpie:'Magpie',tablut:'Таблут',copenhagen:'Копенгагенский хнефатафл',hnefatafl:'Фетларский хнефатафл',historical:'Исторический хнефатафл',tawlbwrdd:'Тавлбурд',berserk:'Берсерк'}
};
// AI-TOURNAMENT-0.16.7.md in romadrugov/tafl, matchups levels-1-2, 1-3, 2-3 and
// engine-1..3 added up: black wins, white wins, draws, unfinished.
const STATS={tablut:[28,15,0,5],tawlbwrdd:[28,16,0,4],historical:[24,11,0,13],magpie:[10,33,0,5],brandubh:[7,40,0,1],ardri:[6,42,0,0],hnefatafl:[4,25,3,16],copenhagen:[3,27,0,18],berserk:[2,16,0,30]};
for(const [k,v] of Object.entries(STATS))assert.equal(v.reduce((a,b)=>a+b),48,k);

// on: pieces (1 black, 2 white, 3 king). want: [captures, winner].
const ring=Object.fromEntries(['C5','E5','B4','F4','C3','E3','D2','D7'].map(c=>[c,1]));
const BOARDS={
 start:{k:'brandubh',en:'The starting position of Brandubh. The rings mark the throne and the four corners.',ru:'Начальная позиция брандуба. Кольцами отмечены трон и четыре угла.'},
 move:{k:'brandubh',on:{B5:1,D4:3,E3:2},go:['B5','E5'],want:[0,0],en:'The black piece slides along the row from B5 to E5.',ru:'Чёрная фишка проходит по горизонтали с B5 на E5.'},
 capture:{k:'brandubh',on:{C5:1,D5:2,E7:1,D3:3},go:['E7','E5'],want:[1,0],en:'Black moves from E7 to E5 and captures the white piece on D5.',ru:'Чёрные ходят с E7 на E5 и захватывают белую фишку на D5.'},
 safe:{k:'brandubh',on:{B5:1,D5:1,C7:2,D4:3},go:['C7','C5'],want:[0,0],en:'White moves to C5, between two black pieces. Nothing is captured.',ru:'Белые встают на C5 между двумя чёрными. Захвата нет.'},
 corner:{k:'brandubh',on:{B1:2,C3:1,D4:3},go:['C3','C1'],want:[1,0],en:'The empty corner A1 helps Black: the move to C1 captures the piece on B1.',ru:'Пустой угол A1 помогает чёрным: ход на C1 захватывает фишку на B1.'},
 king:{k:'brandubh',on:{C5:3,B5:1,D7:1},go:['D7','D5'],want:[1,1],en:'The king has left the throne. Black moves to D5 and wins.',ru:'Король ушёл от трона. Чёрные ходят на D5 и побеждают.'},
 escape:{k:'brandubh',on:{A4:3,D6:1,F4:1},go:['A4','A7'],want:[0,2],en:'The king runs up the edge to the corner A7. White wins.',ru:'Король проходит вдоль края в угол A7. Белые победили.'},
 ring:{k:'brandubh',on:{...ring,D4:3,D3:2},go:['D7','D6'],want:[0,1],en:'Black moves to D6 and closes the ring. There is no way out, so Black wins without capturing the king.',ru:'Чёрные ходят на D6 и замыкают кольцо. Выхода нет, и чёрные побеждают, не захватив короля.'},
 fork:{k:'brandubh',on:{C4:3,D4:0,C6:1,B6:1,E5:1,F4:1,D1:1,E2:1,D3:2,C2:2},go:['C4','A4'],want:[0,0],fork:true,en:'The king moves to A4 and threatens both A7 and A1. Black cannot stop both.',ru:'Король идёт на A4 и грозит уйти и в A7, и в A1. Остановить обе угрозы чёрные не могут.'},
 guard:{k:'brandubh',on:{B6:1,F6:1,B2:1,F2:1,D7:1,D1:1,A4:1,G4:1,D4:3,D5:2,C4:2,E4:2,D3:2},marks:['A6','B7','F7','G6','A2','B1','F1','G2'],en:'Four black pieces stand diagonally next to the corners. The dots mark the eight entrances.',ru:'Четыре чёрные фишки стоят по диагонали от углов. Точками отмечены восемь подходов.'},
 brandubh:{k:'brandubh',en:'Brandubh: 7×7, eight attackers against four defenders and the king.',ru:'Брандуб: 7×7, восемь нападающих против четырёх защитников и короля.'},
 tablut:{k:'tablut',en:'Tablut: 9×9, sixteen attackers against eight defenders and the king.',ru:'Таблут: 9×9, шестнадцать нападающих против восьми защитников и короля.'},
 copenhagen:{k:'copenhagen',en:'Copenhagen: 11×11, twenty-four attackers against twelve defenders and the king.',ru:'Копенгагенский хнефатафл: 11×11, двадцать четыре нападающих против двенадцати защитников и короля.'},
 tawlbwrdd:{k:'tawlbwrdd',en:'Tawlbwrdd: 11×11, with the armies in a cross.',ru:'Тавлбурд: 11×11, армии стоят крестом.'}
};
const CROWN='M10 13L17 21L24 8L31 21L38 13L34 32H14Z M14 38H34';
function board(id,lang){
 const d=BOARDS[id],e=Engine(d.k,2),n=e.n,S=40,P=22,W=n*S+P*2,at=c=>(n-Number(c.slice(1)))*n+c.charCodeAt(0)-65;
 const b=d.on?Array(n*n).fill(0):Array.from(e.initial());
 for(const [c,p] of Object.entries(d.on||{}))b[at(c)]=p;
 let cap=[],from=-1,to=-1;
 if(d.go){
  [from,to]=d.go.map(at);assert(Array.from(e.moves(b,e.S[b[from]]),m=>m.join()).includes(from+','+to),id+': illegal move');
  const r=e.apply(b,[from,to]);cap=Array.from(r.cap);assert.deepEqual([cap.length,r.win],d.want,id+': outcome');
  if(d.fork)for(const m of e.moves(r.b,1)){const q=e.apply(r.b,m),k=q.b.indexOf(3);assert(q.win!==1&&k>=0&&Array.from(e.dest(q.b,k)).some(i=>e.goal(i)),id+': Black can answer with '+m)}
 }
 const x=i=>P+(i%n+.5)*S,y=i=>P+(Math.floor(i/n)+.5)*S;let s='';
 for(let i=0;i<n*n;i++)s+=`<rect class="q${(i%n+Math.floor(i/n))%2?' z':''}" x="${x(i)-S/2+1}" y="${y(i)-S/2+1}" width="${S-2}" height="${S-2}" rx="7"/>`;
 for(let i=0;i<n*n;i++){if(e.isThrone(i)||e.corner&&e.goal(i))s+=`<circle class="ring" cx="${x(i)}" cy="${y(i)}" r="13"/>`}
 for(const c of d.marks||[])s+=`<circle class="dot" cx="${x(at(c))}" cy="${y(at(c))}" r="5"/>`;
 const man=(i,p,cls='')=>`<g class="${p===1?'b':p===3?'k':'w'}${cls}" transform="translate(${x(i)} ${y(i)})"><circle r="14.5"/>${p===3?`<path d="${CROWN}" transform="scale(.42) translate(-24 -23)"/>`:''}</g>`;
 b.forEach((p,i)=>{if(p)s+=man(i,p,i===from?' from':'')});
 if(d.go){
  s+=man(to,b[from],' to');
  for(const i of cap)s+=`<path class="x" d="M${x(i)-8} ${y(i)-8}l16 16m0-16l-16 16"/>`;
  const dx=Math.sign(x(to)-x(from)),dy=Math.sign(y(to)-y(from)),ax=x(to)-dx*17,ay=y(to)-dy*17;
  s+=`<path class="go" d="M${x(from)+dx*16} ${y(from)+dy*16}L${ax} ${ay}M${ax-dx*7-dy*6} ${ay-dy*7-dx*6}L${ax} ${ay}L${ax-dx*7+dy*6} ${ay-dy*7+dx*6}"/>`;
 }
 for(let i=0;i<n;i++)s+=`<text x="${P+(i+.5)*S}" y="${W-6}">${String.fromCharCode(65+i)}</text><text x="11" y="${P+(i+.5)*S+4}">${n-i}</text>`;
 const label=d[lang].replaceAll('"','&quot;');
 return `<figure class="diagram${n>7?' big':''}"><svg viewBox="0 0 ${W} ${W}" role="img" aria-label="${label}">${s}</svg><figcaption>${d[lang]}</figcaption></figure>`;
}
function table(lang){
 const w=L[lang];return ['brandubh','ardri','magpie','tablut','copenhagen','hnefatafl','historical','tawlbwrdd','berserk'].map(k=>{
  const e=Engine(k,2),b=Array.from(e.initial()),c=e.config,count=(...p)=>b.filter(v=>p.includes(v)).length;
  const how=k==='berserk'?w.fourBerserk:c.kingCapture==='weak'?w.two:c.kingCapture==='edge'?w.fourEdge:w.four;
  return `<tr><th scope="row">${NAMES[lang][k]}</th><td>${e.n}×${e.n}</td><td>${count(1,4)} / ${count(2,5)}</td><td>${c.escape==='corners'?w.corners:w.edge}</td><td>${how}</td></tr>`}).join('');
}
const stats=lang=>Object.entries(STATS).map(([k,v])=>`<tr><th scope="row">${NAMES[lang][k]}</th>${v.map(n=>`<td>${n}</td>`).join('')}</tr>`).join('');

for(const lang of ['en','ru'])for(const page of PAGES){
 const w=L[lang],raw=read(`scripts/guides/${lang}/${page}.html`),[,title,desc,h1]=raw.match(/^<!--title:(.*?)\|desc:(.*?)\|h1:(.*?)-->/);
 const up=lang==='en'?'../':'../../',home='../',url=l=>site+L[l].root+page+'/';
 const body=raw.replace(/^<!--.*?-->\n/,'').trim().replace(/\{\{(\w+)(?::(\w+))?\}\}/g,(m,a,b)=>a==='board'?board(b,lang):a==='table'?table(lang):a==='stats'?stats(lang):PAGES.includes(a)?`../${a}/`:assert.fail(m));
 const ld={'@context':'https://schema.org','@type':'Article',headline:h1,description:desc,inLanguage:lang,datePublished:UPDATED,dateModified:UPDATED,mainEntityOfPage:url(lang),author:{'@type':'Organization',name:'TAFL Club',url:site},publisher:{'@type':'Organization',name:'TAFL Club',url:site}};
 const link=p=>`<a href="../${p}/"${p===page?' aria-current="page"':''}>${w.nav[p]}</a>`;
 emit(`docs/${w.root}${page}/index.html`,`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | TAFL Club</title><meta name="description" content="${desc}"><meta name="theme-color" content="#f8f1e5"><meta property="og:type" content="article"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url(lang)}"><link rel="canonical" href="${url(lang)}"><link rel="alternate" hreflang="en" href="${url('en')}"><link rel="alternate" hreflang="ru" href="${url('ru')}"><link rel="alternate" hreflang="x-default" href="${url('en')}"><link rel="icon" href="${up}assets/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="${up}assets/site.css"><link rel="stylesheet" href="${up}assets/guides.css"><script type="application/ld+json">${JSON.stringify(ld)}</script></head><body class="guide"><a class="skip" href="#main">${w.skip}</a><header class="top"><div class="wrap top-inner"><a class="brand" href="${home}"><img src="${up}assets/icon.svg" alt="" width="42" height="42">TAFL Club</a><nav class="nav" aria-label="${w.navigation}">${PAGES.map(link).join('')}<a class="play" href="https://play.taflclub.com/">${w.play}</a></nav><nav class="langs" aria-label="${w.language}"><a href="${up}${page}/" lang="en"${lang==='en'?' aria-current="page"':''}>EN</a><a href="${up}ru/${page}/" lang="ru"${lang==='ru'?' aria-current="page"':''}>RU</a></nav></div></header><main id="main" class="wrap doc"><a class="link" href="${home}">${w.back}</a><h1>${h1}</h1><p class="updated">${w.updated}</p><article>
${body}
</article></main><footer class="foot"><div class="wrap foot-row"><div><a class="brand" href="${home}"><img src="${up}assets/icon.svg" alt="" width="42" height="42">TAFL Club</a><small>© 2026 TAFL Club. ${w.rights}</small></div><nav class="foot-links" aria-label="Footer">${w.foot.map(([h,t])=>`<a href="../${h}">${t}</a>`).join('')}</nav></div></footer></body></html>
`);
}

// The home pages: one section before the waitlist and one footer link.
const HOME={
 en:['How the game works','Tafl is a duel between unequal armies. Black has twice as many pieces and surrounds the board. White has a king in the centre and a few defenders.','Every piece moves in a straight line, like a rook in chess. You capture an enemy by closing it between two of your own pieces.','White wins when the king escapes, to a corner or to the edge depending on the variant. Black wins by capturing him or by closing a ring around all white pieces.',['How to play','Nine variants','Strategy','History'],'Guides'],
 ru:['Как устроена игра','Тафл — это поединок неравных армий. У чёрных вдвое больше фишек, и они окружают доску. У белых король в центре и несколько защитников.','Все фишки ходят по прямой, как ладья в шахматах. Чтобы захватить врага, зажми его между двумя своими фишками.','Белые побеждают, когда король вырвался: в угол или к краю, это зависит от варианта. Чёрные побеждают, если захватили его или замкнули кольцо вокруг всех белых.',['Правила','Девять вариантов','Стратегия','История'],'Материалы'],
 es:['Cómo funciona el juego','Tafl es un duelo entre ejércitos desiguales. Las negras tienen el doble de fichas y rodean el tablero. Las blancas tienen un rey en el centro y unos pocos defensores.','Todas las fichas se mueven en línea recta, como la torre en el ajedrez. Para capturar a un rival hay que encerrarlo entre dos fichas propias.','Las blancas ganan cuando el rey escapa a una esquina o al borde, según la variante. Las negras ganan si lo capturan o si cierran un anillo alrededor de todas las blancas.',['Reglas','Nueve variantes','Estrategia','Historia'],'Guías'],
 de:['So funktioniert das Spiel','Tafl ist ein Duell ungleicher Armeen. Schwarz hat doppelt so viele Steine und umstellt das Brett. Weiß hat einen König in der Mitte und wenige Verteidiger.','Alle Steine ziehen gerade, wie der Turm im Schach. Du schlägst einen Gegner, indem du ihn zwischen zwei eigenen Steinen einschließt.','Weiß gewinnt, wenn der König entkommt, je nach Variante in eine Ecke oder an den Rand. Schwarz gewinnt, wenn er ihn fängt oder alle weißen Steine einkreist.',['Regeln','Neun Varianten','Strategie','Geschichte'],'Anleitungen'],
 fr:['Comment se joue une partie','Le tafl oppose deux armées inégales. Les noirs ont deux fois plus de pions et encerclent le plateau. Les blancs ont un roi au centre et quelques défenseurs.','Tous les pions avancent en ligne droite, comme la tour aux échecs. Pour capturer un adversaire, il faut le prendre entre deux de ses propres pions.','Les blancs gagnent quand le roi s’échappe, vers un coin ou vers le bord selon la variante. Les noirs gagnent s’ils le capturent ou s’ils encerclent toutes les pièces blanches.',['Règles','Neuf variantes','Stratégie','Histoire'],'Guides'],
 sv:['Så fungerar spelet','Tafl är en duell mellan två olika stora arméer. Svart har dubbelt så många pjäser och omringar brädet. Vit har en kung i mitten och några försvarare.','Alla pjäser går rakt, som tornet i schack. Du slår en motståndare genom att stänga in den mellan två egna pjäser.','Vit vinner när kungen flyr, till ett hörn eller till kanten beroende på variant. Svart vinner genom att fånga honom eller genom att omringa alla vita pjäser.',['Regler','Nio varianter','Strategi','Historia'],'Guider'],
 nb:['Slik fungerer spillet','Tafl er en duell mellom to ulike hærer. Svart har dobbelt så mange brikker og omringer brettet. Hvit har en konge i midten og noen få forsvarere.','Alle brikker går rett fram, som tårnet i sjakk. Du slår en motstander ved å stenge den inne mellom to av dine egne brikker.','Hvit vinner når kongen slipper unna, til et hjørne eller til kanten avhengig av varianten. Svart vinner ved å fange ham eller ved å omringe alle de hvite brikkene.',['Regler','Ni varianter','Strategi','Historie'],'Guider'],
 da:['Sådan fungerer spillet','Tafl er en duel mellem to ulige hære. Sort har dobbelt så mange brikker og omringer brættet. Hvid har en konge i midten og nogle få forsvarere.','Alle brikker går lige ud, som tårnet i skak. Du slår en modstander ved at lukke den inde mellem to af dine egne brikker.','Hvid vinder, når kongen slipper væk, til et hjørne eller til kanten afhængigt af varianten. Sort vinder ved at fange ham eller ved at omringe alle de hvide brikker.',['Regler','Ni varianter','Strategi','Historie'],'Guider'],
 pl:['Na czym polega gra','Tafl to pojedynek nierównych armii. Czarne mają dwa razy więcej pionów i otaczają planszę. Białe mają króla na środku i kilku obrońców.','Wszystkie piony poruszają się po linii prostej, jak wieża w szachach. Aby zbić przeciwnika, zamknij go między dwoma własnymi pionami.','Białe wygrywają, gdy król ucieknie do rogu albo do krawędzi, zależnie od wariantu. Czarne wygrywają, gdy go schwytają albo otoczą wszystkie białe piony.',['Zasady','Dziewięć wariantów','Strategia','Historia'],'Poradniki'],
 uk:['Як влаштована гра','Тафл — це двобій нерівних армій. Чорні мають удвічі більше фішок і оточують дошку. У білих король у центрі та кілька захисників.','Усі фішки ходять по прямій, як тура в шахах. Щоб захопити ворога, затисни його між двома своїми фішками.','Білі перемагають, коли король вирвався в кут або до краю, залежно від варіанта. Чорні перемагають, якщо захопили його або замкнули кільце навколо всіх білих.',['Правила','Дев’ять варіантів','Стратегія','Історія'],'Матеріали']
};
for(const [lang,[head,...rest]] of Object.entries(HOME)){
 const path=`docs/${lang==='en'?'':lang+'/'}index.html`,[a,b,c,names,label]=rest,own=lang==='en'||lang==='ru',to=p=>(own?'':'../')+p+'/',tag=own?'':' (English)',hl=own?'':' hreflang="en"',up=lang==='en'?'':'../';
 const section=`<!--guides--><section class="shell home-guides" id="guides"><h2>${head}</h2><div class="home-guides-text"><p>${a}</p><p>${b}</p><p>${c}</p></div><nav aria-label="${label}">${['rules','variants','strategy','history'].map((p,i)=>`<a href="${to(p)}"${hl}>${names[i]}${tag}</a>`).join('')}</nav></section><!--/guides-->\n`;
 const css=`<!--guides-css--><link rel="stylesheet" href="${up}assets/home-guides.css"><!--/guides-css-->`,foot=`<!--guides-foot--><a href="${to('learn')}"${hl}>${label}${tag}</a><!--/guides-foot-->`;
 let html=read(path).replace(/<!--(guides(?:-\w+)?)-->[\s\S]*?<!--\/\1-->\n?/g,'');
 const put=(anchor,text)=>{assert.equal(html.split(anchor).length,2,path+' '+anchor);html=html.replace(anchor,()=>text)};
 put('<section class="join" id="join">',section+'<section class="join" id="join">');
 put('</head>',css+'</head>');
 const nav=html.match(/<footer class="shell footer">[\s\S]*?<nav[^>]*>/)[0];put(nav,nav+foot);
 emit(path,html);
}

// Sitemap: keep the other addresses, list the guides once each.
let map=read('docs/sitemap.xml').replace(/<url><loc>[^<]*\/(?:learn|rules|variants|strategy|history)\/<\/loc>.*?<\/url>\n/g,'');
map=map.replace('</urlset>',['en','ru'].flatMap(l=>PAGES.map(p=>`<url><loc>${site}${L[l].root}${p}/</loc><lastmod>${UPDATED}</lastmod></url>\n`)).join('')+'</urlset>');
emit('docs/sitemap.xml',map);
if(stale.length){console.error('Run node scripts/build-guides.mjs. Out of date: '+stale.join(', '));process.exit(1)}
console.log('Guides are up to date, all diagrams verified by the engine.');

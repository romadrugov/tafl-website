import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import vm from 'node:vm';
for(const path of ["docs/index.html","docs/ru/index.html","docs/es/index.html","docs/de/index.html","docs/fr/index.html","docs/sv/index.html","docs/nb/index.html","docs/da/index.html","docs/pl/index.html","docs/uk/index.html"]){const s=readFileSync(path,'utf8');assert.equal((s.match(/data-cell="/g)||[]).length,49);assert.equal((s.match(/name="platform"/g)||[]).length,1);assert.match(s,/name="consent" required/);assert.doesNotMatch(s,/github\.com|\.apk|Illustration of the starting position/);assert.match(s,/id="join"/);assert.match(s,/id="challenge"/);assert.match(s,/href="(?:\.\.\/)?privacy\//)}
const js=readFileSync('docs/assets/landing.js','utf8');new vm.Script(js);assert.match(js,/data.ok===true/);assert.match(js,/credentials:"omit"/);assert.doesNotMatch(js,/service_role|SUPABASE_SERVICE_ROLE_KEY/);
console.log('Landing locale, board, form and privacy contract passed.');

const E=vm.runInNewContext(readFileSync('docs/assets/tafl-engine.js','utf8')+'\n'+readFileSync('docs/assets/landing-challenges.js','utf8')+'\nLandingChallenges');
const a=E.makeState(0),b=E.makeState(1),c=E.makeState(2);assert.equal(E.positions.length,3);assert.deepEqual(Array.from(E.escapeMoves(a.b),m=>Array.from(m)),[[3,0]]);assert.equal(E.play(a,[3,0]).state.success,true);assert.equal(E.play(b,[11,18]).state.success,true);assert.equal(E.play(b,[11,12]).state.success,false);assert.equal(E.escapeMoves(c.b).length,0);
const winning=E.engine.moves(c.b,2).filter(m=>{const r=E.engine.apply(c.b,m);return !r.win&&E.engine.moves(r.b,1).length&&E.engine.moves(r.b,1).every(q=>{const z=E.engine.apply(r.b,q);return !z.win&&E.escapeMoves(z.b).length})});assert.deepEqual(Array.from(winning,m=>Array.from(m)),[[33,34]]);const r=E.play(c,[33,34]);assert(r.opponent);assert.equal(E.play(r.opponent,E.escapeMoves(r.opponent.b)[0]).state.success,true);
for(const path of ["docs/index.html","docs/ru/index.html","docs/es/index.html","docs/de/index.html","docs/fr/index.html","docs/sv/index.html","docs/nb/index.html","docs/da/index.html","docs/pl/index.html","docs/uk/index.html"]){const s=readFileSync(path,'utf8');assert.match(s,/data-theme="light"/);assert.equal((s.match(/data-theme-choice="/g)||[]).length,2);assert.doesNotMatch(s,/href="#challenge"|href="delete-account\/"|Brandubh <span/)}console.log('Three verified engine puzzles, theme and minimal navigation passed.');
for(const path of ["docs/index.html","docs/ru/index.html","docs/es/index.html","docs/de/index.html","docs/fr/index.html","docs/sv/index.html","docs/nb/index.html","docs/da/index.html","docs/pl/index.html","docs/uk/index.html"]){const s=readFileSync(path,'utf8');assert.match(s,/id="challenge-success"[^>]*hidden/);assert.equal((s.match(/id="next-challenge"/g)||[]).length,1);assert.match(s,/id="success-join" href="https:\/\/play\.taflclub\.com\/" hidden/)}

for(const path of ["docs/index.html","docs/ru/index.html","docs/es/index.html","docs/de/index.html","docs/fr/index.html","docs/sv/index.html","docs/nb/index.html","docs/da/index.html","docs/pl/index.html","docs/uk/index.html"]){const s=readFileSync(path,'utf8');assert.doesNotMatch(s,/id="challenge-count"|value="web"/);assert.doesNotMatch(s,/id="reset"|class="challenge-bottom"/);assert.match(s,/id="challenge-failure"[^>]*hidden/);assert.equal((s.match(/id="challenge-retry"/g)||[]).length,1)}assert.match(js,/selected=-1/);assert.match(js,/const won=!locked&&state.done&&state.success/);

assert.match(js,/const lost=!locked&&state.done&&!state.success/);assert.match(js,/board.inert=won\|\|lost/);

for(const path of ["docs/index.html","docs/ru/index.html","docs/es/index.html","docs/de/index.html","docs/fr/index.html","docs/sv/index.html","docs/nb/index.html","docs/da/index.html","docs/pl/index.html","docs/uk/index.html"]){
 const html=readFileSync(path,'utf8');
 assert.equal(html.split('href="https://play.taflclub.com/"').length-1,3);
 assert.equal(html.split('href="https://play.google.com/store/apps/details?id=com.taflclub"').length-1,2);
 assert(html.includes('href="#join" data-platform="ios"'));
 assert(html.includes('type="hidden" name="platform" value="ios"'));
}
// Exercise the real submit handler with an isolated transport. Never write test emails.
for(const locale of ["en","ru","es","de","fr","sv","nb","da","pl","uk"]){
 let chosen=[],sent=[],events={},field={},message={classList:{toggle(){}}};
 const form={addEventListener:(k,h)=>events[k]=h,querySelector:()=>field,reportValidity:()=>true,reset:()=>{chosen=[]}};
 const document={getElementById:id=>({waitlist:form,'form-status':message,submit:{}}[id]),querySelectorAll:()=>[]};
 const FormData=class{getAll(){return chosen}get(k){return {email:'test@example.invalid',consent:'on',website:''}[k]}};
 const fetch=async(_,req)=>{sent.push(JSON.parse(req.body));return {ok:true,json:async()=>({ok:true})}};
 vm.runInNewContext(js.slice(js.indexOf('const copy='),js.indexOf('const locale='))+'\nconst words=copy[locale];\n'+js.slice(js.indexOf('const form='),js.indexOf('})();',js.indexOf('const form='))),
 {locale,document,FormData,fetch,AbortSignal,URLSearchParams,location:{search:'?utm_source=direct'}});
 for(const platforms of [[],['web'],['android','ios'],['android'],['ios']]){
  chosen=platforms;
  await events.submit({preventDefault(){}});
  if(platforms.length===1&&platforms[0]!=='web')assert(message.textContent.includes(platforms[0]==='ios'?'iOS':'Android'));
 }
 assert.deepEqual(sent.map(x=>x.platforms),[['android'],['ios']]);
 assert(sent.every(x=>x.consent&&x.locale===locale));
}
console.log('Web links and isolated Android/iOS submissions passed in ten locales.');

const languages=["en","ru","es","de","fr","sv","nb","da","pl","uk"];
const url=lang=>'https://taflclub.com/'+(lang==='en'?'':lang+'/');
const sitemap=readFileSync('docs/sitemap.xml','utf8');
for(const lang of languages){const html=readFileSync('docs/'+(lang==='en'?'':lang+'/')+'index.html','utf8');assert(html.includes('<html lang="'+lang+'"'));assert(html.includes('rel="canonical" href="'+url(lang)+'"'));assert(html.includes('hreflang="x-default" href="'+url('en')+'"'));assert(sitemap.includes('<loc>'+url(lang)+'</loc>'));for(const other of languages){assert(html.includes('rel="alternate" hreflang="'+other+'" href="'+url(other)+'"'));}assert.equal((html.match(/aria-current="page"/g)||[]).length,1);}
const copies=vm.runInNewContext(js.slice(js.indexOf('const copy='),js.indexOf('const locale='))+';copy');const puzzles=vm.runInNewContext(js.slice(js.indexOf('const puzzleCopy='),js.indexOf('const ui='))+';puzzleCopy');for(const lang of languages){assert.deepEqual(Object.keys(copies[lang]).sort(),Object.keys(copies.en).sort());assert.deepEqual(Object.keys(puzzles[lang]).sort(),Object.keys(puzzles.en).sort());assert.equal(puzzles[lang].titles.length,3);assert.equal(puzzles[lang].goals.length,3);}
console.log('Ten languages, reciprocal hreflang, self-canonicals, sitemap and translated puzzle copy passed.');

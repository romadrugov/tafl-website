// Guides: enough text, unique heads, and no dead internal links or anchors on the whole site.
import assert from 'node:assert/strict';import {readFileSync,readdirSync,existsSync} from 'node:fs';import {posix} from 'node:path';
const files=readdirSync('docs',{recursive:true}).filter(f=>f.endsWith('.html')),read=f=>readFileSync('docs/'+f,'utf8'),titles=new Set(),descriptions=new Set();
for(const f of files){
 const html=read(f);
 for(const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(/^(?:https?:|mailto:)/.test(href))continue;
  const [path,hash]=href.replace(/\?[^#]*/,'').split('#');
  let target=path?posix.join('/',path[0]==='/'?'':posix.dirname(f),path):'/'+f;if(target.endsWith('/'))target+='index.html';
  assert(existsSync('docs'+target),f+' links to missing '+href);
  if(hash)assert(read(target.slice(1)).includes('id="'+hash+'"'),f+' links to missing #'+hash);
 }
}
for(const root of ['','ru/'])for(const page of ['learn','rules','variants','strategy','history']){
 const html=read(root+page+'/index.html'),title=html.match(/<title>(.*?)<\/title>/)[1],desc=html.match(/name="description" content="(.*?)"/)[1];
 const words=html.match(/<article>([\s\S]*)<\/article>/)[1].replace(/<svg[\s\S]*?<\/svg>/g,'').replace(/<[^>]+>/g,' ').split(/\s+/).filter(Boolean).length;
 assert(words>=(page==='learn'?200:500),root+page+' is too short: '+words);console.log(root+page,words,'words');
 assert(!titles.has(title)&&!descriptions.has(desc));titles.add(title);descriptions.add(desc);assert.doesNotMatch(html,/\{\{/);
}
assert.equal(readFileSync('docs/ads.txt','utf8').trim(),readFileSync('docs/app-ads.txt','utf8').trim());
console.log('Guides, internal links and ads.txt passed.');

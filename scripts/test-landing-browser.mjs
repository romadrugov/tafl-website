import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('docs'),types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'};
const server=createServer((req,res)=>{try{const pathname=new URL(req.url,'http://localhost').pathname;const path=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!path.startsWith(root+'/'))throw Error();res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'});res.end(readFileSync(path))}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||undefined});mkdirSync('landing-preview',{recursive:true});
try{
 for(const lang of ['en','ru','es'])for(const [w,h] of [[1440,900],[768,1024],[390,844],[320,740]]){
  const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url+(lang==='en'?'/':'/'+lang+'/'));
  assert.equal(await page.locator('.cell').count(),49);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+lang+' '+w);
  assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  await page.locator('[data-theme-choice="dark"]').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(w===1440||w===390)await page.screenshot({path:'landing-preview/'+lang+'-'+w+'-dark.png',fullPage:true});
  await page.locator('[data-theme-choice="light"]').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
  const cell=i=>page.locator('.cell[data-cell="'+i+'"]');
  assert(await cell(0).evaluate(e=>e.classList.contains('legal')));
  await cell(0).click();assert(await page.locator('#challenge-success').isVisible());assert(await page.locator('#next-challenge').isVisible());assert(await page.locator('#board').evaluate(e=>e.inert));assert(await page.locator('#next-challenge').evaluate(e=>document.activeElement===e));if(w===1440||w===390)await page.screenshot({path:'landing-preview/'+lang+'-'+w+'-success.png',fullPage:true});await page.locator('#next-challenge').click();assert(!(await page.locator('#challenge-success').isVisible()));
  await cell(11).click();await cell(18).click();assert.equal(await cell(17).locator('.piece').count(),0);await page.locator('#next-challenge').click();
  assert.equal(await page.locator('#challenge-count').textContent(),'3 / 3');
  await cell(33).click();await cell(34).click();await page.waitForFunction(()=>document.querySelector('#board').getAttribute('aria-busy')==='false');
  await cell(34).click();const exit=page.locator('.cell.goal.legal').first();await exit.click();assert(await page.locator('#challenge-success').isVisible());assert(await page.locator('#success-join').isVisible());assert(!(await page.locator('#next-challenge').isVisible()));assert.equal(await page.locator('#success-join').getAttribute('href'),'#join');await page.locator('#success-again').click();assert.equal(await page.locator('#challenge-count').textContent(),'1 / 3');
  await page.locator('#reset').click();assert(!(await page.locator('#next-challenge').isVisible()));
  await cell(1).click();assert(!(await page.locator('#challenge-success').isVisible()));assert(await page.locator('#challenge-retry').isVisible());await page.locator('#challenge-retry').click();assert(!(await page.locator('#challenge-retry').isVisible()));
  await page.locator('[data-theme-choice="dark"]').click();await cell(0).click();assert(await page.locator('#challenge-success').isVisible());if(w===1440||w===390)await page.screenshot({path:'landing-preview/'+lang+'-'+w+'-dark-success.png',fullPage:true});await page.locator('#reset').click();assert(!(await page.locator('#challenge-success').isVisible()));await page.locator('[data-theme-choice="light"]').click();
  let calls=0;
  await page.route('**/functions/v1/tafl-waitlist',async route=>{calls++;const data=route.request().postDataJSON();assert.deepEqual(data.platforms,['android','ios']);assert.equal(data.locale,lang);assert.equal(data.consent,true);assert.equal(data.email,'qa@example.invalid');await route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}',headers:{'Access-Control-Allow-Origin':'*'}})});
  await page.locator('#submit').click();assert.equal(calls,0);
  await page.locator('input[value="android"]').check();await page.locator('input[value="ios"]').check();await page.locator('#email').fill('qa@example.invalid');await page.locator('[name="consent"]').check();
  await page.locator('#submit').click();await page.waitForFunction(()=>document.querySelector('#email').value==='');assert.equal(calls,1);assert.deepEqual(errors,[]);
  await page.goto(url+(lang==='en'?'/':'/'+lang+'/'));if(w===1440||w===390)await page.screenshot({path:'landing-preview/'+lang+'-'+w+'.png',fullPage:true});await page.close();
 }
 console.log('12 responsive browser checks: three puzzles and both themes, form validation, submission, no overflow.');
}finally{await browser.close();server.close()}

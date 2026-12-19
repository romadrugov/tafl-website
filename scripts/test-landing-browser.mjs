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
 for(const lang of ["en","ru","es","de","fr","sv","nb","da","pl","uk"])for(const [w,h] of [[1440,900],[768,1024],[390,844],[320,740]]){
  const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:w===1440||w===390?'no-preference':'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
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
  assert.equal(await page.locator('.cell.sel,.cell.legal').count(),0);assert.equal(await page.locator('#challenge-count').count(),0);assert.equal(await page.locator('input[name="platform"]').count(),2);await cell(3).click();assert(await cell(0).evaluate(e=>e.classList.contains('legal')));
  await cell(0).click();if(w===1440||w===390){assert(!(await page.locator('#challenge-success').isVisible()));assert.equal(await page.locator('#board').getAttribute('aria-busy'),'true')}await page.locator('#challenge-success').waitFor({state:'visible'});assert(await page.locator('#next-challenge').isVisible());assert(await page.locator('#board').evaluate(e=>e.inert));assert(await page.locator('#next-challenge').evaluate(e=>document.activeElement===e));if(w===1440||w===390)await page.screenshot({path:'landing-preview/'+lang+'-'+w+'-success.png',fullPage:true});await page.locator('#next-challenge').click();assert(!(await page.locator('#challenge-success').isVisible()));
  await cell(11).click();await cell(18).click();await page.locator('#challenge-success').waitFor({state:'visible'});assert.equal(await cell(17).locator('.piece').count(),0);await page.locator('#next-challenge').click();
  assert.equal(await cell(33).locator('.king').count(),1);
  await cell(33).click();await cell(34).click();await page.waitForFunction(()=>document.querySelector('#board').getAttribute('aria-busy')==='false');
  await cell(34).click();const exit=page.locator('.cell.goal.legal').first();await exit.click();await page.locator('#challenge-success').waitFor({state:'visible'});assert(await page.locator('#success-join').isVisible());assert(!(await page.locator('#next-challenge').isVisible()));assert.equal(await page.locator('#success-join').getAttribute('href'),'https://play.taflclub.com/');await page.locator('#success-again').click();assert.equal(await cell(3).locator('.king').count(),1);
  assert.equal(await page.locator('#reset,.challenge-bottom').count(),0);assert(!(await page.locator('#next-challenge').isVisible()));
  await cell(3).click();await cell(1).click();if(w===1440||w===390)assert(!(await page.locator('#challenge-failure').isVisible()));await page.locator('#challenge-failure').waitFor({state:'visible'});assert(!(await page.locator('#challenge-success').isVisible()));assert(await page.locator('#board').evaluate(e=>e.inert));assert(await page.locator('#challenge-retry').evaluate(e=>document.activeElement===e));if(w===1440||w===390)await page.screenshot({path:'landing-preview/'+lang+'-'+w+'-failure.png',fullPage:true});await page.locator('#challenge-retry').click();assert(!(await page.locator('#challenge-failure').isVisible()));assert(!(await page.locator('#board').evaluate(e=>e.inert)));assert.equal(await cell(3).locator('.king').count(),1);assert.equal(await page.locator('.cell.sel,.cell.legal').count(),0);
  await page.locator('[data-theme-choice="dark"]').click();await cell(3).click();await cell(0).click();await page.locator('#challenge-success').waitFor({state:'visible'});if(w===1440||w===390)await page.screenshot({path:'landing-preview/'+lang+'-'+w+'-dark-success.png',fullPage:true});await page.locator('#next-challenge').click();assert(!(await page.locator('#challenge-success').isVisible()));await cell(11).click();await cell(12).click();await page.locator('#challenge-failure').waitFor({state:'visible'});assert(!(await page.locator('#challenge-success').isVisible()));if(w===1440||w===390)await page.screenshot({path:'landing-preview/'+lang+'-'+w+'-dark-failure.png',fullPage:true});await page.locator('#challenge-retry').click();assert.equal(await cell(11).locator('.black').count(),1);await page.locator('[data-theme-choice="light"]').click();
  let calls=0;
  await page.route('**/functions/v1/tafl-waitlist',async route=>{calls++;const data=route.request().postDataJSON();assert.deepEqual(data.platforms,[calls===1?'android':'ios']);assert.equal(data.locale,lang);assert.equal(data.consent,true);assert.equal(data.email,'qa@example.invalid');await route.fulfill({status:200,contentType:'application/json',body:'{"ok":true}',headers:{'Access-Control-Allow-Origin':'*'}})});
  await page.locator('#submit').click();assert.equal(calls,0);
  for(const os of ['android','ios']){
   await page.locator('[data-platform="'+os+'"]').click();
   assert.equal(await page.locator('input[name="platform"]:checked').inputValue(),os);
   await page.locator('#email').fill('qa@example.invalid');
   await page.locator('[name="consent"]').check();
   await page.locator('#submit').click();
   await page.waitForFunction(()=>document.querySelector('#email').value==='');
   assert((await page.locator('#form-status').textContent()).includes(os==='ios'?'iOS':'Android'));
  }
  assert.equal(calls,2);assert.deepEqual(errors,[]);
  await page.goto(url+(lang==='en'?'/':'/'+lang+'/'));if(w===1440||w===390)await page.screenshot({path:'landing-preview/'+lang+'-'+w+'.png',fullPage:true});await page.close();
 }
 console.log('40 responsive browser checks: three puzzles and both themes, form validation, submission, no overflow.');
}finally{await browser.close();server.close()}

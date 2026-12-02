import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const dir='test-results/osmosis';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const base=process.env.TEST_URL||'http://127.0.0.1:5173/';
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce',serviceWorkers:'block'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const seek=async t=>{await page.locator('#model-time').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}));},t);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert.equal(Number(await page.locator('#model-time').inputValue()),t);};
 await page.goto(base+'#models&q=tonicity');await page.locator('[data-model-entry="topic-2-7"]').click();await page.locator('#model-player-scene[data-lesson-visual="cellular-osmosis"]').waitFor();
 assert.equal(await page.locator('#model-condition option').count(),8);
 for(const c of ['normal','hypotonic','isotonic','plant-hypotonic','plant-isotonic','plant-hypertonic','regulated','pump-blocked']){
  await page.locator('#model-condition').selectOption(c);await seek(.82);await page.screenshot({path:`${dir}/${c}-desktop.png`});
 }
 await page.goto(base+'#models&q=osmoregulation');await page.locator('[data-model-entry="animation:osmoregulation"]').click();await page.locator('#model-player-scene canvas').waitFor();
 assert.equal(await page.locator('#model-condition').inputValue(),'regulated');await seek(.3);const early=await page.locator('#model-player-scene canvas').screenshot();await seek(.85);assert.notDeepEqual(await page.locator('#model-player-scene canvas').screenshot(),early);assert.match(await page.locator('#model-caption').textContent(),/pore opens/);
 await page.locator('#model-condition').selectOption('pump-blocked');await seek(1);assert.match(await page.locator('#model-caption').textContent(),/Without discharge/);
 await page.locator('#model-lesson').click();await page.locator('#lesson-panel[data-part="example"]').waitFor();assert.match(await page.locator('#process-caption').textContent(),/Freshwater/);
 for(const render of ['animation:osmoregulation','animation:plant-tonicity']){
  await page.setViewportSize({width:390,height:844});await page.goto(base+'#models&render='+render);await page.locator('#model-player-scene canvas').waitFor();await seek(.85);
  assert.ok(await page.evaluate(()=>document.querySelector('#model-library').scrollWidth<=innerWidth));await page.screenshot({path:`${dir}/${render.replace(':','-')}-phone.png`});
 }
 assert.deepEqual(errors,[]);console.log('PASS Tonicity and osmoregulation: conditions, playback, lesson navigation and responsive views');
}finally{await browser.close();}

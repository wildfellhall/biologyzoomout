import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='test-results/model-library';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],checks=[];const base='http://127.0.0.1:5173/';
try{
 const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(60000);
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const seek=async t=>{await p.locator('#model-time').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}));},t);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert.equal(Number(await p.locator('#model-time').inputValue()),t);};
 await p.goto(base);await p.locator('#home-model-search').waitFor();assert.deepEqual(await p.locator('.home-actions button').allTextContents(),['Lessons ','Zoom In ','Model Search ']);await p.screenshot({path:`${dir}/home-desktop.png`});
 await p.locator('#home-model-search').click();await p.locator('#model-query').waitFor();assert.match(p.url(),/#models/);
 await p.locator('#model-query').fill('Calvin cycle');assert.equal(await p.locator('.model-result').count(),1);await p.screenshot({path:`${dir}/search-desktop.png`});
 const before=await p.evaluate(()=>localStorage.getItem('biology-zoomout-lessons-v1'));
 await p.locator('.model-result').click();await p.locator('#model-player-scene[data-lesson-visual="cellular-photosynthesis"]').waitFor();
 assert.ok(await p.locator('#lesson-panel').isHidden());assert.equal(await p.locator('#model-play').textContent(),'Play');
 await seek(.4);const first=await p.locator('#model-player-scene canvas').screenshot();await seek(.9);assert.notDeepEqual(first,await p.locator('#model-player-scene canvas').screenshot());await p.screenshot({path:`${dir}/photosynthesis-desktop.png`});
 await p.locator('#model-stage').selectOption('1');assert.equal(Number(await p.locator('#model-time').inputValue()),.25);
 await p.locator('#model-condition').selectOption('dark');await seek(.9);assert.match(await p.locator('#model-player-scene').innerText(),/No supplied ATP/);
 await p.reload();await p.locator('#model-player-scene[data-lesson-visual="cellular-photosynthesis"]').waitFor();assert.equal(await p.locator('#model-player-title').textContent(),'Photosynthesis');
 await p.goBack();await p.locator('#model-query').waitFor();assert.equal(await p.locator('#model-query').inputValue(),'Calvin cycle');assert.equal(await p.evaluate(()=>localStorage.getItem('biology-zoomout-lessons-v1')),before);checks.push('Direct animation, compare, scrub, reload, history and unchanged lesson progress');
 for(const [query,id,model]of [['Golgi bodies','model:golgi','golgi'],['triolein','model:triolein','molecules']]){
  await p.locator('#model-query').fill(query);await p.locator(`[data-model-entry="${id}"]`).click();await p.locator(`#model-player-scene[data-model="${model}"]`).waitFor();
  if(model==='golgi'){await seek(.6);assert.ok(await p.locator('#model-time').isVisible());}else assert.ok(await p.locator('#model-time').isHidden());
  await p.screenshot({path:`${dir}/${model}-desktop.png`});await p.locator('#model-results-back').click();await p.locator('#model-query').waitFor();
 }
 await p.locator('#model-query').fill('zznomatch');assert.ok(await p.locator('.model-empty').isVisible());await p.locator('#model-clear').click();await p.locator('#model-kind').selectOption('animations');await p.locator('#model-unit').selectOption('8');assert.ok(await p.locator('.model-result').count()>0);await p.reload();assert.equal(await p.locator('#model-unit').inputValue(),'8');checks.push('Molecules, organelles, animated results, no-match state and persistent filters');
 await p.goto(base+'#models&render=unknown');assert.match(await p.locator('#model-result-count').textContent(),/unavailable/);
 for(const size of [{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
  await p.setViewportSize(size);await p.goto(base);await p.locator('#home-model-search').waitFor();const b=await p.locator('.home-actions').boundingBox();assert.ok(b.x>=0&&b.x+b.width<=size.width&&b.y+b.height<=size.height);await p.screenshot({path:`${dir}/home-${size.width}.png`});
  await p.locator('#home-model-search').click();await p.locator('#model-query').fill('DNA replication');await p.screenshot({path:`${dir}/search-${size.width}.png`});assert.ok(await p.evaluate(()=>document.querySelector('#model-library').scrollWidth<=innerWidth));
 }
 await p.setViewportSize({width:390,height:844});await p.locator('[data-model-entry="topic-6-2"]').click();await p.locator('#model-player').waitFor();await seek(.6);await p.screenshot({path:`${dir}/replication-phone.png`});assert.ok(await p.evaluate(()=>document.querySelector('#model-library').scrollWidth<=innerWidth));
 await p.locator('#model-lesson').click();await p.locator('#lesson-panel').waitFor();assert.ok(await p.locator('#model-library').isHidden());checks.push('Phone and landscape layouts, reduced motion and linked lesson');
 assert.deepEqual(errors,[]);await writeFile(`${dir}/report.json`,JSON.stringify({checks,errors},null,2));console.log(checks.join('\n'));
}finally{await browser.close();}

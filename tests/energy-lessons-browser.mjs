import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='test-results/energy-lessons';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],checks=[];
try{
 const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(60000);
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 const seek=async t=>{await p.locator('#process-range').evaluate((e,t)=>{e.value=String(t);e.dispatchEvent(new Event('input',{bubbles:true}));},t);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
 for(const topic of ['3-4','3-5']){
  await p.goto(`http://127.0.0.1:5173/#lesson=topic-${topic}&part=observe`);await p.locator('.lesson-diagram').waitFor();
  let previous;
  for(const [stage,t]of [.15,.4,.65,.9].entries()){
   await seek(t);const frame=await p.locator('#scene canvas').screenshot();if(previous)assert.notDeepEqual(frame,previous);previous=frame;
   await p.screenshot({path:`${dir}/${topic}-stage-${stage+1}.png`});
  }
  checks.push(`${topic}: four distinct 3D stages`);
  await p.locator('#lesson-next').click();
  for(const condition of topic==='3-4'?['dark','no-carbon']:['ferment','no-recycle']){
   await p.locator('#experiment-condition').selectOption(condition);await p.locator('#experiment-run').click();await seek(.9);
   await p.screenshot({path:`${dir}/${topic}-${condition}.png`});checks.push(`${topic}: ${condition} comparison`);
  }
 }
 await p.setViewportSize({width:390,height:844});
 for(const topic of ['2-10','3-4','3-5','4-2','6-3']){
  await p.goto(`http://127.0.0.1:5173/#lesson=topic-${topic}&part=observe`);await p.locator('.lesson-diagram').waitFor();await seek(.65);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:`${dir}/${topic}-phone.png`});checks.push(`${topic}: phone layout`);
 }
 await p.goto('http://127.0.0.1:5173/#lesson=topic-3-4&part=observe');await p.locator('.diagram-flow[data-compact="true"]').waitFor();await seek(.65);
 await p.setViewportSize({width:1440,height:1000});await p.locator('.diagram-flow[data-compact="false"]').waitFor();
 await p.setViewportSize({width:390,height:844});await p.locator('.diagram-flow[data-compact="true"]').waitFor();checks.push('Paused diagram reflows when crossing the phone breakpoint');
 assert.deepEqual(errors,[]);await writeFile(`${dir}/report.json`,JSON.stringify({checks,errors},null,2));console.log(checks.join('\n'));
}finally{await browser.close();}

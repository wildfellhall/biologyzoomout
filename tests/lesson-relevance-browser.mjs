import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='test-results/lesson-relevance';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[],checks=[];
try{
 const harness=await browser.newPage();
 await harness.route('**/diagram-audit',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="stylesheet" href="/src/lessons.css"><main id="diagrams"></main>'}));
 await harness.goto('http://127.0.0.1:5174/diagram-audit');
 const audit=await harness.evaluate(async()=>{
  const {courseContent}=await import('/src/course/content.js'),{sampleLab,labs}=await import('/src/course/labs.js'),{courseDiagram}=await import('/src/course/activities.js');
  const issues=[];let count=0;
  for(const c of courseContent)for(const option of labs[c.sim].options)for(const t of [0,.5,1]){
   document.querySelector('#diagrams').innerHTML=courseDiagram(c.topic,sampleLab(c.sim,t,option.id));
   const svg=document.querySelector('svg'),bounds=svg.viewBox.baseVal;
   for(const text of svg.querySelectorAll('text')){const r=text.getBBox();if(r.x<bounds.x-2||r.x+r.width>bounds.x+bounds.width+2)issues.push({topic:c.topic,condition:option.id,t,text:text.textContent,x:r.x,width:r.width});}
   count++;
  }
  return {count,issues};
 });
 await writeFile(`${dir}/diagram-audit.json`,JSON.stringify(audit,null,2));assert.deepEqual(audit.issues,[]);checks.push(`${audit.count} diagram states fit their SVG bounds`);console.log('PASS',checks.at(-1));await harness.close();
 if(process.env.DIAGRAM_ONLY)process.exitCode=0;
 else{
  const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce',serviceWorkers:'block'});p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const cases=process.env.TOPICS?.split(',')||['1-5','2-1','2-10','3-1','3-2','6-2','7-4','8-7','8-3'];
  const seek=async t=>{await p.locator('#process-range').evaluate((e,t)=>{e.value=String(t);e.dispatchEvent(new Event('input',{bubbles:true}));},t);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
  for(const topic of cases){
   await p.goto(`http://127.0.0.1:5173/#lesson=topic-${topic}&part=observe`);await p.locator('.lesson-diagram').waitFor();await seek(.55);
   assert.doesNotMatch(await p.locator('#lesson-diagram').textContent(),/Model progress/);
   await p.screenshot({path:`${dir}/${topic}-desktop.png`});
   if(topic==='1-5'){
    assert.match(await p.locator('#scene').innerText(),/Tristearin/);assert.match(await p.locator('#scene').innerText(),/Triolein/);
    await seek(.05);const first=await p.locator('#scene canvas').screenshot();await seek(.9);const last=await p.locator('#scene canvas').screenshot();assert.notDeepEqual(first,last);
    await p.locator('#lesson-next').click();await p.locator('#experiment-condition').selectOption('unsaturated');await p.locator('#experiment-run').click();await seek(1);assert.match(await p.locator('#experiment-status').textContent(),/C=C bonds per triglyceride: 3/);
   }
   checks.push(`${topic}: relevant diagram and 3D model`);console.log('PASS',checks.at(-1));
  }
  for(const molecule of ['tristearin','triolein']){
   await p.goto(`http://127.0.0.1:5173/#path=fat-storage&molecule=${molecule}&organism=animal&at=molecules`);await p.locator('#scene[data-model="molecules"]').waitFor();assert.match(await p.locator('#model-formula').textContent(),/C57H(110|104)O6/);
   await p.screenshot({path:`${dir}/${molecule}.png`});
  }
  await p.goto('http://127.0.0.1:5173/#path=fat-storage&organism=animal&at=lipid-droplet');await p.locator('#scene[data-model="lipid-droplet"]').waitFor();await p.screenshot({path:`${dir}/lipid-droplet.png`});
  await p.setViewportSize({width:390,height:844});
  for(const topic of process.env.PHONE_TOPICS?.split(',')||['1-5','2-1','3-1','8-7']){await p.goto(`http://127.0.0.1:5173/#lesson=topic-${topic}&part=observe`);await p.locator('.lesson-diagram').waitFor();await seek(.75);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.screenshot({path:`${dir}/${topic}-phone.png`});}
  await p.close();assert.deepEqual(errors,[]);await writeFile(`${dir}/report.json`,JSON.stringify({checks,errors},null,2));
 }
}finally{await browser.close();}

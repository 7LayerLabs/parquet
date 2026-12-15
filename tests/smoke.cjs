const { chromium }=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url');
(async()=>{
const b=await chromium.launch({args:["--disable-gpu","--renderer-process-limit=1"]});
try{
const p=await b.newPage({viewport:{width:1366,height:850}});
p.setDefaultTimeout(7500);
const errors=[];
p.on('pageerror',e=>errors.push(e.message.slice(0,350)));
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-400))});
p.on("response",r=>{if(r.status()>=400)errors.push(r.url().slice(0,150)+" "+r.status())});
const portable=!!process.argv[2];
const base=portable?url.pathToFileURL(path.resolve('out/Parquet.html')).toString()+'#/celtics':(process.env.BASE_URL || "http://127.0.0.1:3000")+"/celtics";
const click=(name)=>p.getByRole('button',{name,exact:true}).click();
const check=async(selector,word)=>p.locator(selector).filter({hasText:word}).first().waitFor();
const snap=async(name)=>{if(process.env.SNAPSHOTS) await p.screenshot({path:path.resolve("test-results",name+".jpg"),quality:90})};
const goto=async(s='')=>{await p.goto(base+s);await p.locator('.pq h1').waitFor();await p.waitForTimeout(250)};
if (!portable) {
  await p.goto(base.replace(/\/celtics$/,"/"));
  await check(".cover h1","Tatum");
}
await goto();
await p.addStyleTag({content:"nextjs-portal{display:none!important}"});
await click('Next story');await check('.pq h1','Davis');
await snap('davis');
await click('Next story');await check('.pq h1','Closing');
await snap('george');
await click('Next story');await check('.pq h1','Tatum');
await click('Save story — The Tatum Effect');
await p.reload();await p.locator('.cover .save[aria-pressed=true]').waitFor();
await click('Saved stories');await check('dialog .result','Tatum');
await p.locator('dialog .result .save').click();
await check('dialog','Tap the bookmark');await p.keyboard.press('Escape');
await click('Search stories');await p.locator('dialog input').fill("Cenac");
await p.locator('dialog a').first().click();await check('.story h1','Cenac');
console.log('PASS carousel, local bookmarks and search to article');
await goto(); const match = p.locator(".scoreStrip .match");
const firstGame = await match.getAttribute("href");
await click("Previous game");
assert.notEqual(await match.getAttribute("href"),firstGame);
await click("Next game");
assert.equal(await match.getAttribute("href"),firstGame);
if (await p.getByRole("button",{name:"Next game",exact:true}).isEnabled()) {
  await click("Next game");
  assert.notEqual(await match.getAttribute("href"),firstGame);
}
await click('Second chances');await check('.explain','35%');
await click('Bench scoring');await check('.explain','by 35');
await p.getByRole('link',{name:'Analytics',exact:true}).first().click();
await click("Last 10");await p.locator(".margins button").nth(9).waitFor(); await click("Season");
assert.equal(await p.locator('.margins button').count()>=26,true);
await p.locator('.margins button').first().click();await check('.form a','DET');
await p.getByRole('link',{name:'Draft Room'}).click();
await check('.sliders','Philadelphia'); await p.locator('.sliders input').first().press("End");await check('.sliders','No. 30');
console.log('PASS game navigation, stats, form and swap outcomes');
await p.setViewportSize({width:390,height:844});
await click("Open navigation");await p.locator('dialog nav').getByText('Schedule').click();
await click('Jan');await check('.inside h2','January 2027');
const overflow=async()=>{const extra=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);assert.ok(extra<=1, p.url()+' overflow '+extra)};
await overflow();
await click("Open navigation");await p.locator('dialog nav').getByText('Rumors').click();await check('.inside h1','Rumors');
await click("Open navigation");await p.locator('dialog nav').getByText('News').click();
await check('.inside h1','All stories');
const paths=await p.locator('.tile a').evaluateAll(els=>els.map(el=>el.href));
assert.equal(paths.length,10);
for(const href of paths){await p.goto(href);await p.locator('.sources a').first().waitFor();await p.locator('.storyTop img').evaluate(im=>im.decode());await overflow();}
console.log('PASS mobile nav, schedule, all 10 articles');
await goto();
for(const width of [320,360,375,390,412,520,701,768,840,841,960,1021,1024,1181,1280,1440,1920,2000]){await p.setViewportSize({width,height:900});await overflow();}
for (const [width,height] of [[375,667],[844,390],[390,844]]) {
  await p.setViewportSize({width,height}); await overflow();
}
console.log('PASS 18 widths, short phones and landscape');
await goto("/story/the-tatum-effect");
await check(".chartTabs","5 of 21");
await click("Assists");await check(".chartTabs","7 for 19 pts");
await click("Brooklyn");await check(".chartTabs","11 for 30 pts");
await click("Previous play");await check(".playNav","11/11");await click("Next play");await check(".playNav","1/11");
await click("Shots");await check(".chartTabs","10 of 24");
await p.locator(".chapters button").nth(3).click();
await p.waitForTimeout(800);
await check(".chapters button[aria-current]","Brooklyn");
await p.setViewportSize({width:2000,height:960});
await p.evaluate(()=>document.getElementById('chapter-1').scrollIntoView({behavior:"instant"}));
await snap("wide-story");
console.log("PASS play-by-play and chapters");
for (const route of ["/story/the-tatum-effect","/draft","/roster","/rumors","/story/brown-picks","/story/mckenney"]){
await goto(route);
for(const w of [320,360,414,768,941,1021,1201,1366,1920]){await p.setViewportSize({width:w,height:960});await overflow();}
}
await goto("/rumors"); await click("Davis for George");await check(".above","$2.62M");
await click("Sabonis for two");await check(".payroll","$198.80M");await check(".below","$1.63M");
await goto("/draft");
await click("Movers");await check(".pick","McKenney");
for (const label of ["Round 1","Round 2"]) {
 await click(label);
 const buttons=p.locator(".picks button");
 assert.equal(await buttons.count(),30);
 for(let i=0;i<30;i++) {
   await buttons.nth(i).click();
   await check(".pickNotes","Ranked");
   assert.equal(await p.locator(".pickNotes").count(),1);
 }
}
await click("Round 2");await check(".pick","Fears");assert.equal(await p.locator(".pick:not(.labels)").count(),30);
await click("Boston");assert.equal(await p.locator(".pick:not(.labels)").count(),2);
await p.locator(".mock input").fill("Tanner");await check(".pick","Vanderbilt");
await click("Tanner");await check(".scout","Tyler Tanner");await p.locator(".compare summary").click();await check(".compare td","76.5%");
await goto("/roster");
await p.locator(".playerFocus summary").click();await check(".playerFocus","true shooting");
await click("Long term");assert.match(await p.locator(".depth button").nth(1).innerText(), /White/);
await click("Full roster");assert.equal(await p.locator(".depth button").count(),17);
for (let i=0;i<17;i++) {await p.locator(".depth button").nth(i).click();await p.locator(".playerFocus img").evaluate(im=>im.decode())}
console.log("PASS roster profiles, draft picks, comparison and article widths");
if(errors.length)console.log('ERRORS',errors.slice(0,3));
assert.equal(errors.length,0);
} finally {await b.close()}
})();

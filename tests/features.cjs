const { chromium }=require("playwright");
const assert=require("node:assert/strict");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
(async()=>{
  const browser=await chromium.launch({args:["--disable-gpu"]});
  const portable=process.argv.includes("portable");
  const origin=process.env.BASE_URL||"http://127.0.0.1:3000";
  const base=(portable?pathToFileURL(path.resolve("out/Parquet.html")).href+"#":origin)+"/celtics";
  const page=await browser.newPage({viewport:{width:1440,height:930}});
  const errors=[];
  page.on("pageerror",err=>errors.push(err.message.slice(0,240)));
  page.on("response",r=>{if(r.status()>=400)errors.push(r.url().slice(0,120)+" "+r.status())});
  page.setDefaultTimeout(10000);
  const click=name=>page.getByRole("button",{name,exact:true}).first().click();
  const has=(selector,hasText)=>page.locator(selector).filter({hasText}).first().waitFor();
  async function open(route,selector){
    await page.goto(base+route);
    await page.locator(selector).first().waitFor();
    await page.evaluate(()=>document.fonts.ready);
  }
  try {
    await open("",".cover h1");
    await has(".headlines","Four Fives");
    await page.locator(".cover[data-art=baylor]").waitFor({timeout:14000});
    await has(".headlines","The Tatum Effect");
    await click("Pause featured stories");
    await page.locator(".cover img").evaluate(im=>im.decode());
    for(const width of [320,360,390,414,416,450,768,1024,1081,1130,1250,1366,1600]){
      await page.setViewportSize({width,height:870});
      const overlap=await page.evaluate(()=>{
        const rect=q=>document.querySelector(q).getBoundingClientRect();
        const a=rect(".actions .save"),p=rect(".pager>.circle:nth-last-child(2)"),b=rect(".autoplay");
        return a.right>p.left||(b.bottom>a.top&&b.left<a.right);
      });
      assert.ok(!overlap,"Hero controls overlap at "+width);
    }
    await page.locator(".cover .primary").click();
    await has(".story h1","Four Fives");
    assert.deepEqual(await page.locator(".fourFives b").allTextContents(),["6","8","5","5"]);
    await has(".chartTabs","9 of 12");
    await click("Assists");await has(".chartTabs","5 for 11 pts");
    await click("Light articles");await page.locator(".pq-day .prose").waitFor();
    await page.locator(".fourFives a").click();await has(".sideline","134");
    await click("Cup final");await has(".sideline","Spurs");await click("Next score");
    console.log("PASS auto-rotation, pause, feature, shot and assist data, game replay");
    await open("/ferry?q=Tatum%20vs%20White",".answers");
    await has(".answers article","Jayson Tatum vs. Derrick White");
    await click("How did 1986 end?");await has(".answers article","Rockets");
    await click("Who owns our 2028 pick?");await has(".answers article","Clippers");
    await open("/morning",".bulletin");
    assert.equal(await page.locator(".bulletin a").count(),5);
    assert.equal(await page.locator(".east>div").count(),16);
    await open("/rumors",".caseFile");await click("Domantas Sabonis");await has(".caseGrid","Fan proposal");
    await open("/history",".hxFlags");assert.equal(await page.locator(".hxFlags button").count(),18);
    await click("Banner 1, 1957");await click("Season archive");await click("Rivalry vault");await click("Trade tree");
    await open("/culture",".inside");await click("Garden guide");await click("Fan map");
    await open("/war-room",".inside");await click("Future roster");await click("Pick vault");await click("Free agency & dates");
    console.log("PASS Ferry, morning briefing, rumor sources, banners, Garden guide and War Room");
    await open("/fans",".fanColumns");
    if(portable||["127.0.0.1","localhost"].includes(new URL(origin).hostname)){
      await page.locator(".ballot button").first().click();
      await has(".ballot","Your pick");
      if(!portable){
        await page.locator(".fanRow").first().waitFor();
        await page.getByLabel("Join a city").selectOption("Boston");
        await has(".fanColumns","Boston");
        await click("Delete my votes and city");await click("Confirm deletion");
        await has("main","have been deleted");
        const profile=await (await page.request.get(origin+"/api/section?topic=profile")).json();
        assert.equal(profile.city,"");assert.equal(profile.history.length,0);
        const response=await page.request.post(origin+"/api/section",{headers:{origin},data:{topic:"winner-401910107",choice:"Celtics"}});
        assert.equal(response.status(),400);
      }
    }
    for(const route of ["fans","morning","ferry","history","culture","war-room","games?game=401910107","analytics","story/four-fives-for-55"]){
      await open("/"+route,"main h1");
      await page.waitForTimeout(140);
      for(const width of [320,375,415,768,841,1024,1081,1261,1440,1920]){
        await page.setViewportSize({width,height:900});
        const extra=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
        assert.ok(extra<=1,route+" overflow "+extra+" at "+width);
      }
    }
    assert.deepEqual(errors,[]);
    console.log("PASS fan voting and 90 responsive layouts");
  } finally { await browser.close() }
})()

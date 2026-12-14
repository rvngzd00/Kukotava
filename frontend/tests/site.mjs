// Run from the repository root with the preview and API running.
import { chromium } from "playwright";
import { createRequire } from "node:module";
import fs from "node:fs";
import assert from "node:assert/strict";
import { publicSettings } from "../../backend/lib/publicSettings.js";
import { validateProductPayload } from "../../backend/lib/validation.js";
const sharp = createRequire(new URL("../../data/package.json", import.meta.url))("sharp");
const url = process.env.QA_URL || "http://127.0.0.1:4173/";
const out = (process.env.QA_DIR || "frontend/test-results") + "/";
for (const part of ["viewports","products","transition-frames"]) fs.mkdirSync(out+part, { recursive:true });
const group = process.argv[2] || "all";
const browser = await chromium.launch({channel:"chrome",args:["--disable-features=Translate"]});
const sleep = n => new Promise(resolve => setTimeout(resolve,n));
const sizes = [[1440,900],[390,844],[1920,1080],[1280,800],[1024,768],[768,1024],[430,932],[375,812],[320,568],[700,900],[701,900]];
const results = {url, chrome:browser.version(), errors:[]};
const save = () => fs.writeFileSync(out+group+".json", JSON.stringify(results,null,2)+"\n");
const open = async (w=1440,h=900,opts={}) => {
  const page = await browser.newPage({ viewport:{width:w,height:h}, isMobile:w<=700,hasTouch:w<=700,deviceScaleFactor:1,...opts });
  // Keep the embedded map mounted without making third-party requests from automated tests.
  await page.route("https://www.google.com/**",r=>r.fulfill({body:"map test",contentType:"text/html"}));
  page.on("pageerror",err=>results.errors.push(err.message));
  page.setDefaultTimeout(5000);
  return page;
};
const go = async (page,hash="") => {
  await page.goto(url+hash,{waitUntil:"domcontentloaded",timeout:15000});
  await page.waitForSelector("#hero-product-name",{timeout:12000});
  await page.evaluate(()=>document.fonts.ready);
  await sleep(420);
};
const shot = (page,name,opts={}) => page.screenshot({path:out+name+".png",...opts});
const jump = async (p,id) => {
  await p.evaluate(id=>document.querySelector(id).scrollIntoView({behavior:"instant"}),id);
  await sleep(450);
};
const active = p=>p.locator(".nav-desktop-links [aria-current]").getAttribute("href");
const hero = ".dessert-product-stage", cup = ".beverage-vessel-stage";
const id = (p,stage=hero)=>p.locator(stage+" [data-actor]").first().getAttribute("data-actor");
const select = async (p,key,stage=hero) => {
  for(let i=0;i<5;i++){
    if(await id(p,stage)===key) { await p.evaluate(()=>document.activeElement.blur());return; }
    await p.locator(stage).press("ArrowRight");
    await sleep(790);
  }
  assert.fail(key);
};
const itemIDs = ["KUK-001","KUK-011","KUK-012","KUK-014","KUK-015"];
async function sheet(files,dest,width,cols){
  const cards = await Promise.all(files.map(file=>sharp(out+file+".png").resize(width).png().toBuffer({resolveWithObject:true})));
  const h = Math.max(...cards.map(c=>c.info.height));
  await sharp({create:{width:width*cols,height:h*Math.ceil(cards.length/cols),channels:3,background:"#faf6ee"}})
    .composite(cards.map((c,i)=>({input:c.data,left:i%cols*width,top:Math.floor(i/cols)*h}))).png().toFile(out+dest+".png");
}
const layout = p=>p.evaluate(()=> {
  const box = s=>document.querySelector(s).getBoundingClientRect();
  const button = innerWidth<1000 ? ".hamburger-btn" : ".locale";
  return {x:innerWidth, width:document.documentElement.scrollWidth, nav:box(button).right, left:box(".brand-mark-link").left,
    saucer:[box(".cup-artwork").left,box(".cup-artwork").right], y:scrollY};
});
const validate = (m,w) => assert(m.width<=w && m.x===w && m.nav<=w && m.left>=0 && m.saucer[0]>=0 && m.saucer[1]<=w,JSON.stringify(m));
async function contrast(p,selectors) {
  const boxes = await p.evaluate(sel=>sel.map(s=>{
    const el=document.querySelector(s), box=el.getBoundingClientRect();
    return {s,x:box.x,y:box.y,w:box.width,h:box.height,color:getComputedStyle(el).color};
  }),selectors);
  const css = await p.addStyleTag({content:selectors.join(",")+"{visibility:hidden!important}"});
  const {data,info} = await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({resolveWithObject:true});
  await css.evaluate(n=>n.remove());
  function lum(rgb){
    const c=rgb.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .05+.2126*c[0]+.7152*c[1]+.0722*c[2];
  }
  const scores = {};
  for(const {s,x,y,w,h,color} of boxes){
    const fg=lum(color.match(/\d+/g).map(Number));
    let min=Infinity;
    for(let i=Math.ceil(Math.max(0,y));i<Math.min(info.height,y+h);i+=2){
      for(let j=Math.ceil(Math.max(0,x));j<Math.min(info.width,x+w);j+=2){
        const idx=(i*info.width+j)*3;
        const bg=lum([data[idx],data[idx+1],data[idx+2]]);
        min=Math.min(min,Math.max(fg/bg,bg/fg));
      }
    }
    scores[s]=isFinite(min)?Number(min.toFixed(2)):null;
  }
  return scores;
}
async function viewports(){
  results.screens=[];
  for(const [w,h] of sizes){
    const p=await open(w,h);
    await go(p);
    const row={w,h,first:await id(p),layout:[]};
    results.screens.push(row);
    await p.waitForLoadState("networkidle");
    const network = await p.evaluate(()=>performance.getEntriesByType("resource").map(r=>({name:r.name.split("/").pop(),bytes:r.transferSize})));
    row.bytes=network.reduce((n,r)=>n+r.bytes,0);
    row.initialMedia=network.filter(r=>/kuk-\d|plate-|glb/.test(r.name));
    assert(!network.some(r=>r.name.endsWith(".glb")));
    if(w===390 || w===1440) row.network=network;
    await select(p,w===390?"KUK-015":"KUK-001");
    await jump(p,"#top");
    await shot(p,"viewports/hero-"+w);
    if(w===390 || w===1440) await shot(p,w===390?"after-mobile":"after-desktop");
    row.contrast=await contrast(p,[".hero-editorial-copy .category","h1",".hero-editorial-copy .description",w>=1000?".nav-desktop-links [aria-current]":".locale"]);
    row.layout.push(await layout(p));
    const height=await p.locator(".dessert-scene").evaluate(el=>el.offsetHeight);
    for(const f of [.42,.8]){
      await p.evaluate(y=>scrollTo({top:y,behavior:"instant"}),height*f);
      await sleep(440);
      row.layout.push(await layout(p));
      if(f===.42 && [1440,390].includes(w)) await shot(p,"viewports/mid-"+w);
    }
    await jump(p,"#drinks");
    await select(p,"KUK-BEV-03",cup);
    await jump(p,"#drinks");
    row.layout.push(await layout(p));
    row.drinkContrast=await contrast(p,[".beverage-editorial-copy .category","h2.beverage-title",".beverage-editorial-copy .description",".beverage-editorial-copy .price-at-cafe"]);
    await shot(p,"viewports/drink-"+w);
    if(w===1440) await shot(p,"beverage-after");
    if(row.drinkContrast[".beverage-editorial-copy .price-at-cafe"]===null){
      await jump(p,".beverage-editorial");
      Object.assign(row.drinkContrast,await contrast(p,[".beverage-editorial-copy .price-at-cafe"]));
    }
    await jump(p,"#contact");
    row.layout.push(await layout(p));
    if([1440,390,320,768].includes(w)){
      await shot(p,"viewports/footer-"+w);
      await jump(p,"#top");
      await shot(p,"viewports/full-"+w,{fullPage:true});
    }
    console.log(w,row.bytes,row.contrast,row.drinkContrast);
    for (const point of row.layout) validate(point,w);
    await p.close();
    save();
  }
}
async function drag(p,stage,dx,{touch=false,cancel=false,photo=false,dy=0,hold=0,wait=850}={}){
  const box=await p.locator(stage).boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  if(touch){
    const c=await p.context().newCDPSession(p);
    for(let i=0;i<=8;i++) await c.send("Input.dispatchTouchEvent",{type:i?"touchMove":"touchStart",touchPoints:[{x:x+dx*i/8,y:y+dy*i/8}]});
    if(hold)await sleep(hold);
    await c.send("Input.dispatchTouchEvent",{type:cancel?"touchCancel":"touchEnd",touchPoints:[]});
    await c.detach();
  } else {
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:10});
    if(hold)await sleep(hold);
    if(photo) await shot(p,"transition-frames/drag");
    await p.mouse.up();
  }
  await sleep(wait);
}
async function gestures(){
  for(const [w,h] of [[1440,900],[390,844]]){
    const touch=w<700;
    const p=await open(w,h);
    await go(p);
    assert.equal(await p.evaluate(()=>scrollY),0);
    if(touch){
      await jump(p,"#drinks");
      assert(await p.evaluate(()=>scrollY>500));
      await p.reload();
      await p.waitForSelector("#hero-product-name");
      await p.waitForLoadState("networkidle");
      assert.equal(await p.evaluate(()=>scrollY),0);
    }
    const original=await id(p);
    await drag(p,hero,-15,{touch,wait:0});
    assert.equal(await id(p),original);
    assert.equal(await p.locator(hero).getAttribute("aria-busy"),"false");
    // The outgoing pastry must continue left, even while the next file decodes.
    await p.locator(hero).evaluate(stage=>{
      const actor=stage.querySelector("[data-actor]");
      const center=el=>{const r=el.getBoundingClientRect();return r.left+r.width/2};
      window.offsets=[];
      stage.addEventListener("pointerup",()=>{
        function sample(){
          if(!actor.isConnected || Number(getComputedStyle(actor).opacity)<.15)return;
          window.offsets.push(center(actor)-center(stage));
          requestAnimationFrame(sample);
        }
        sample();
      },{once:true});
    });
    for(const dx of [-105,105]){
      // Grab again before the short drag settles, then hold past its return tween.
      await drag(p,hero,dx,{touch,hold:260,wait:20});
      assert.equal(await p.locator(hero).getAttribute("aria-busy"),"true");
      await drag(p,hero,dx,{touch,wait:0});
      await p.waitForSelector(hero+'[aria-busy="false"]');
      const expected=itemIDs[(itemIDs.indexOf(original)+(dx<0?2:0))%itemIDs.length];
      assert.equal(await id(p),expected);
      assert.equal(await p.locator(hero+" [data-actor]").count(),1);
    }
    const offsets=await p.evaluate(()=>window.offsets);
    assert(offsets.length>1 && offsets[0]<-5);
    assert(offsets.every((x,i)=>!i || x<=offsets[i-1]+1),JSON.stringify(offsets));
    await drag(p,hero,-48,{touch,dy:-110});
    assert.equal(await id(p),original);
    if(touch)assert(await p.evaluate(()=>scrollY>0));
    await p.close();
  }
}
async function motion(){
  const p=await open();
  await go(p);
  await select(p,"KUK-001");
  await p.evaluate(()=>document.activeElement.blur());
  const c=await p.context().newCDPSession(p);
  await c.send("DOM.enable");await c.send("CSS.enable");
  const {root}=await c.send("DOM.getDocument");
  results.fonts={};
  for (const selector of [".hero-editorial-copy .description","h1",".hero-editorial-copy .category"]){
    const {nodeId}=await c.send("DOM.querySelector",{nodeId:root.nodeId,selector});
    results.fonts[selector]=(await c.send("CSS.getPlatformFontsForNode",{nodeId})).fonts;
    assert(results.fonts[selector].every(f=>f.isCustomFont));
  }
  results.products=[];
  const files=[];
  const next=p.locator(".hero-arrow").last(),prev=p.locator(".hero-arrow").first();
  for(const key of itemIDs){
    assert.equal(await id(p),key);
    await p.mouse.move(6,7); await sleep(680);
    const file="products/"+key;
    await shot(p,file);files.push(file);
    const base=await p.locator(".pastry").boundingBox();
    await p.locator(hero).hover();await sleep(750);
    const zoom=await p.locator(".pastry").boundingBox();
    assert(Math.abs(zoom.width/base.width-1.035)<.003);
    await shot(p,file+"-hover");
    await p.mouse.move(6,7);
    const product={key,name:await p.locator("h1").innerText(),scale:zoom.width/base.width,scroll:[]};
    for (const f of [0,.15,.3,.45,.6]){
      await p.evaluate(f=>scrollTo({top:innerHeight*f,behavior:"instant"}),f);await sleep(490);
      product.scroll.push(await p.evaluate(()=>{
        const el=s=>document.querySelector(s), tr=s=>getComputedStyle(el(s)).transform;
        return {y:scrollY,rig:tr(".plate-rig"),plate:tr(".stage-plate"),actor:tr(".plate-rig [data-actor]"),x:el(".pastry-position").offsetLeft,top:el(".pastry-position").offsetTop};
      }));
    }
    assert(product.scroll.every(r=>r.x===product.scroll[0].x && r.top===product.scroll[0].top && r.plate==="none" && r.actor==="none"));
    assert.notEqual(product.scroll[0].rig,product.scroll[3].rig);
    results.products.push(product);save();
    await jump(p,"#top");
    await next.click();await sleep(850);
  }
  await sheet([...files,"products/KUK-011-hover"],"hero-dessert-contact-sheet",800,2);
  await drag(p,hero,-200,{photo:true});assert.equal(await id(p),"KUK-011");
  await drag(p,hero,190);assert.equal(await id(p),"KUK-001");
  await prev.click();await sleep(800);assert.equal(await id(p),"KUK-015");
  await p.locator(hero).press("ArrowRight");await sleep(800);assert.equal(await id(p),"KUK-001");
  await p.evaluate(()=>{
    window.tasks=[];
    new PerformanceObserver(list=>window.tasks.push(...list.getEntries().map(r=>r.duration))).observe({type:"longtask"});
    window.changes=[];
    const live=document.querySelector("#desserts [aria-live]");
    new MutationObserver(()=>window.changes.push(live.innerText)).observe(live,{subtree:true,characterData:true,childList:true});
  });
  const burst=async seq=>{
    await p.evaluate(seq=>seq.forEach(i=>document.querySelectorAll(".hero-arrow")[i].click()),seq);
    await sleep(1600);
    assert.equal(await p.locator(hero+" [data-actor]").count(),1);
    return id(p);
  };
  results.bursts=[];
  for(const seq of [[1,1,1,1,1],[1,0,1,0],[1,1,0,1]]){
    results.bursts.push(await burst(seq));
  }
  assert.deepEqual(results.bursts,["KUK-001","KUK-001","KUK-012"]);
  for(let i=0;i<3;i++){await next.click();await sleep(820)}
  results.warm=await p.evaluate(()=>({tasks:window.tasks,changes:window.changes}));
  assert.equal(results.warm.changes.length,9);
  await next.click();await sleep(795);
  await p.mouse.move(40,40);
  results.frames=[];
  const names=[];
  await p.evaluate(()=>{window.started=performance.now();document.querySelectorAll(".hero-arrow")[1].click()});
  for(let k=0;k<8;k++){
    const name="transition-frames/frame-"+k;
    results.frames.push(await p.evaluate(()=>({ms:Math.round(performance.now()-window.started),title:document.querySelector("h1").innerText,
      opacity:[...document.querySelectorAll("#desserts [data-actor],.hero-editorial-copy:not([aria-hidden])")].map(e=>getComputedStyle(e).opacity)})));
    await shot(p,name);names.push(name);await sleep(32);
  }
  await sheet(names,"transition-frames/sequence",485,2);
  await next.click();await sleep(100);await p.setViewportSize({width:980,height:850});await sleep(840);
  assert.equal(await id(p),"KUK-014");assert.equal(await p.locator(".pastry").count(),1);
  await p.close();
  const phone=await open(390,844,{deviceScaleFactor:3});
  await go(phone);
  const original=await id(phone);
  await drag(phone,hero,-115,{touch:true,cancel:true});assert.equal(await id(phone),original);
  await drag(phone,hero,-115,{touch:true});assert.notEqual(await id(phone),original);
  await drag(phone,hero,115,{touch:true});assert.equal(await id(phone),original);
  results.touch={original,cancel:true,left:true,right:true};
  await jump(phone,"#drinks");
  for(let i=1;i<=5;i++){
    assert.equal(await id(phone,cup),"KUK-BEV-0"+i);
    await phone.locator(cup).screenshot({path:out+"products/cup-"+i+".png"});
    await drag(phone,cup,-125,{touch:true});
  }
  await drag(phone,cup,120,{touch:true});assert.equal(await id(phone,cup),"KUK-BEV-05");
  await sheet([1,2,3,4,5].map(i=>"products/cup-"+i),"cup-sheet",430,3);
  await phone.close();
}
async function navigation(){
  const anchors=["desserts","drinks","atmosphere","about","location","contact"];
  results.navigation=[];
  for(const [w,h] of [[1440,900],[390,844]]){
    const p=await open(w,h,{reducedMotion:"reduce"});
    await go(p);
    assert.equal(await active(p),"#desserts");
    assert.equal(await p.locator('nav a[href="#top"]').count(),0);
    const map=await p.waitForSelector("iframe.map-frame");
    assert.match(await map.getAttribute("src"),/^https:\/\/www\.google\.com\/maps/);
    for(const section of anchors){
      if(w<1000) await p.locator(".hamburger-btn").click();
      const nav=w<1000?".mobile-drawer-nav":".nav-desktop-links";
      await p.locator(nav+' a[href="#'+section+'"]').click();
      await sleep(175);
      const current=await active(p);
      const top=await p.locator("#"+section).evaluate(el=>el.getBoundingClientRect().top);
      console.log(w,section,current,top);
      results.navigation.push({w,section,current,top});
      assert.equal(current,"#"+section);
      if(!["top","desserts"].includes(section)) assert(top>=66);
      if(section==="contact"){
        const trigger=p.locator(".footer-bottom button");
        await trigger.press("Enter");
        await p.waitForSelector(".privacy[open]");
        await shot(p,"viewports/privacy-"+w);
        for(const key of ["Tab","Tab","Shift+Tab","Shift+Tab"]){
          await p.keyboard.press(key);
          assert(await p.evaluate(()=>document.activeElement===document.body || !!document.activeElement.closest(".privacy")));
        }
        await p.keyboard.press("Escape");await sleep(100);
        assert(await trigger.evaluate(n=>document.activeElement===n));
      }
    }
    await p.locator(".brand-mark-link").click();await sleep(180);
    assert.equal(await active(p),"#desserts");
    assert(await map.evaluate(n=>n.isConnected));
    await p.goBack();await sleep(290);assert.equal(await active(p),"#contact");
    await p.goForward();await sleep(290);assert.equal(await active(p),"#desserts");
    for(const name of anchors){
      await go(p,"#"+name);
      await p.reload();await p.waitForSelector("#hero-product-name");await sleep(480);
      assert.equal(await active(p),"#"+name);
    }
    await jump(p,"#location");
    assert.equal(await p.locator("iframe.map-frame").count(),1);
    if(w<1000){
      await p.locator(".hamburger-btn").click();await shot(p,"viewports/drawer");
      await p.setViewportSize({width:1150,height:800});await sleep(240);
      assert(!await p.locator(".mobile-drawer").isVisible());
      assert(await p.evaluate(()=>getComputedStyle(document.body).overflow!=="hidden"));
    }
    await p.close();save();
  }
}
async function menus(){
  results.menus=[];
  for (const [w,h] of [[1440,900],[1024,768],[320,568]]){
    for(const reducedMotion of ["no-preference","reduce"]){
      const p=await open(w,h,{reducedMotion});
      await go(p);
      await p.locator(".menu-toggle").click();
      await sleep(980);
      const title=p.locator("#menu-heading");
      assert(await title.evaluate(el=>document.activeElement===el));
      const rows=p.locator(".catalog-row");
      assert.equal(await rows.count(),23);
      const counts=[];
      if(reducedMotion==="reduce")await shot(p,"viewports/menu-"+w);
      for(const row of [rows.first(),rows.last()]){
        await row.scrollIntoViewIfNeeded();
        await sleep(120);
        assert(await row.evaluate(n=>{
          const r=n.getBoundingClientRect();
          return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
        }));
      }
      const filters=p.locator(".catalog-filters button");
      assert.equal(await filters.count(),8);
      for(let i=1;i<8;i++){
        await filters.nth(i).click();
        counts.push(await rows.count());
      }
      assert.equal(counts.reduce((x,y)=>x+y),23);
      await filters.first().click();
      assert.equal(await p.locator(".catalog-serve").count(),5);
      await p.locator('[data-id="KUK-011"] .catalog-serve').click();
      await sleep(1280);assert.equal(await id(p),"KUK-011");
      assert(await p.evaluate(()=>scrollY<2 && document.activeElement.matches(".dessert-product-stage")));
      await p.locator(".menu-toggle").click();await sleep(880);
      await p.locator(".catalog-close").click();await sleep(850);
      assert(await p.locator(".menu-toggle").evaluate(n=>document.activeElement===n));
      results.menus.push({w,reducedMotion,counts});console.log(w,reducedMotion,counts);save();await p.close();
    }
  }
}
async function languages(){
  results.languages=[];
  for(const [w,h] of [[320,568],[375,812],[390,844],[430,932],[720,450],[1024,768]]){
    const p=await open(w,h,{reducedMotion:"reduce"});
    await go(p);
    for(const lang of ["lv","en","ru"]){
      await p.selectOption(".locale select",lang);
      await p.evaluate(()=>document.fonts.ready);
      await sleep(150);
      const list=[];
      for(let i=0;i<5;i++){
        await p.locator(hero).press("ArrowRight");await sleep(75);
        assert.equal(await p.locator("h1").getAttribute("lang"),lang);
        const metrics=await p.evaluate(()=>{
          const el=document.querySelector(".hero-arrow");
          return [document.querySelector("h1").innerText,Math.round(el.getBoundingClientRect().top+scrollY),
            document.querySelector("#desserts [data-actor]").dataset.actor,getComputedStyle(el).opacity];
        });
        validate(await layout(p),w);
        assert.equal(metrics[3],"1");
        list.push(metrics);
        await p.locator(".menu-toggle").scrollIntoViewIfNeeded();
        assert(await p.locator(".menu-toggle").evaluate(el=>{const r=el.getBoundingClientRect();return r.top>65 && r.bottom<=innerHeight+1}));
        await p.evaluate(()=>scrollTo(0,0));
      }
      assert.equal(new Set(list.map(m=>m[1])).size,1);
      if(w===320 || w===720)await shot(p,"viewports/"+lang+"-"+w);
      await p.locator(".menu-toggle").click();await sleep(130);
      const labels=await p.locator(".catalog-actions span").allInnerTexts();
      const status=Object.fromEntries([...new Set(labels)].map(v=>[v,labels.filter(a=>a===v).length]));
      assert.deepEqual(Object.values(status).sort((a,b)=>a-b),[2,8,13]);
      assert.equal(await p.locator('.catalog-title h3[lang="'+lang+'"]').count(),23);
      validate(await layout(p),w);
      await p.locator(".catalog-close").click();await sleep(70);
      results.languages.push({w,lang,list,status});save();
    }
    await p.reload();await p.waitForSelector('html[lang="ru"] h1');
    await p.close();console.log(w,"all languages");
  }
}
async function resilience(){
  results.retries={};
  for(const name of ["products","categories","beverages","settings"]){
    const p=await open(390,844);
    const counts={};
    await p.route("**/api/public/*",route=>{
      const resource=route.request().url().split("/").pop();
      counts[resource]=(counts[resource]||0)+1;
      if(name===resource && counts[resource]===1) return route.fulfill({status:503,body:"test"});
      return route.continue();
    });
    await go(p);
    assert(await p.locator(".fetch-error").isVisible());
    assert.equal(await p.locator("#location a[href^=tel]").count(),1);
    assert.equal(await p.locator(hero).count(),Number(name!=="products"));
    assert.equal(await p.locator(cup).count(),Number(name!=="beverages"));
    const recovered=p.waitForResponse(r=>r.url().endsWith("/api/public/"+name) && r.ok());
    await p.locator(".fetch-error button").click();
    await recovered;
    await p.waitForSelector(".fetch-error",{state:"detached"});
    await p.waitForSelector(".pastry");
    assert.equal(await p.locator(cup).count(),1);
    for(const k in counts) assert.equal(counts[k],k===name?2:1);
    results.retries[name]=counts;
    await p.close();save();
  }
  const products=(await (await fetch(url+"api/public/products")).json()).products;
  const base=products.find(x=>x.id==="KUK-011");
  const fixture=async items=>{
    const p=await open(1280,800,{reducedMotion:"reduce"});
    await p.route("**/api/public/products",r=>r.fulfill({json:{products:items}}));
    await go(p);
    return p;
  };
  const upload="/media/table/kuk-011.webp";
  const fixtures=[{...base,id:"custom",imageSlug:null,imageUrlCustom:upload},
    {...base,id:"both",imageUrlCustom:upload},products.find(x=>x.id==="KUK-014"),
    {...base,id:"unavailable",isAvailable:false},{...base,id:"prototype",isPrototypeAsset:true},
    {...base,id:"missing",imageSlug:null,media:null}];
  const q=await fixture(fixtures);
  results.media={};
  for(let n=0;n<3;n++){
    const key=await id(q);
    const src=await q.locator(".pastry").evaluate(e=>new URL(e.currentSrc).pathname);
    if(key!=="KUK-014")assert.equal(src,upload);
    results.media[key]=src;
    await q.locator(".hero-arrow").last().click();await sleep(175);
  }
  assert.deepEqual(Object.keys(results.media).sort(),["KUK-014","both","custom"]);
  await q.close();
  const text=await fixture(fixtures.slice(3));
  assert.equal(await text.locator(hero).count(),0);
  await text.locator(".menu-toggle").click();
  assert.equal(await text.locator(".catalog-row").count(),3);
  assert.equal(await text.locator(".catalog-serve").count(),0);
  await text.close();
  const p=await open(1280,800);
  await p.addInitScript(()=>{
    const ctx=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){ return type.includes("webgl")?null:ctx.call(this,type,...args) };
  });
  await p.route("**/plate-transparent.webp",r=>r.abort());
  await p.route("**/media/products/*.avif",r=>r.abort());
  await go(p);
  assert.match(await p.locator(".pastry").evaluate(n=>n.currentSrc),/webp$/);
  assert.match(await p.locator(".stage-plate").evaluate(n=>n.currentSrc),/plate-clean/);
  await shot(p,"viewports/fallback-webp");
  await p.route("**/media/products/*.webp",r=>r.abort());
  const next=p.locator(".hero-arrow").last();
  await next.click();await sleep(970);
  assert.match(await p.locator(".pastry").evaluate(n=>n.currentSrc),/png$/);
  await p.route("**/media/products/*.png",r=>r.abort());
  await next.click();await sleep(970);
  assert.equal(await p.locator(".plate-monogram").count(),1);
  assert(await p.locator(".hero-editorial-copy .hero-price").first().isVisible());
  await p.close();
  const delayed=await open();
  await go(delayed);
  const title=await delayed.locator("h1").innerText();
  await delayed.route("**/media/products/*",async r=>{await sleep(3300);await r.continue()});
  await delayed.locator(".hero-arrow").last().click();await sleep(2900);
  assert.equal(await delayed.locator("h1").innerText(),title);
  assert.equal(await delayed.locator(hero+" [data-actor]").first().evaluate(n=>getComputedStyle(n).opacity),"1");
  await sleep(1750);
  assert.notEqual(await delayed.locator("h1").innerText(),title);
  results.delayed={title,after:await delayed.locator("h1").innerText(),delayMs:3300};
  await delayed.close();
  results.fallbacks=["plate-clean PNG","WebP","PNG","monogram","no WebGL","no eligible photos","custom overrides slug"];
}
async function assets(){
  const manifest=JSON.parse(fs.readFileSync("frontend/src/data/cutouts.json","utf8"));
  results.decoded=0;
  for(const [key,images] of Object.entries(manifest)){
    for(const [variant,width] of Object.entries(images)){
      for(const type of ["avif","webp"]){
        const {info}=await sharp("frontend/public/media/products/"+key+"-"+variant+"."+type).raw().toBuffer({resolveWithObject:true});
        assert.equal(info.width,width);results.decoded++;
      }
    }
  }
  const data=await (await fetch(url+"api/public/settings")).json();
  assert.deepEqual(publicSettings({...data.settings,qa_internal:"fixture"}),data.settings);
  for(const k of ["isPublic","isActive","isAvailable","isHot","isFeatured","isPrototypeAsset"]){
    for(const v of [true,false,1,0,"false","true","0",null]){
      const {errors}=validateProductPayload({[k]:v},{isPatch:true});
      assert.equal(errors.length,Number(typeof v==="string" || v===null));
    }
  }
  const p=await open();await go(p);
  const facts=await p.evaluate(()=>JSON.parse(document.querySelector('[type="application/ld+json"]').textContent));
  assert.equal(facts.url,data.settings.website_url);
  assert.equal(facts.telephone,data.settings.contact_phone.replaceAll(" ",""));
  assert.equal(facts.email,data.settings.contact_email);
  const hours=facts.openingHoursSpecification;
  for (const h of hours) assert(data.branches[0].hoursLv.includes(h.opens+"–"+h.closes));
  const og=new URL(await p.locator('meta[property="og:image"]').getAttribute("content"));
  const r=await fetch(url+og.pathname.slice(1));assert.equal(r.status,200);assert.equal(r.headers.get("content-type"),"image/png");
  results.settings={published:Object.keys(data.settings).length,flagCases:48,ogPreview:r.status,hours:data.branches[0].hoursLv};
  await p.close();
}
async function idle(){
  results.loads=[];
  for(const [w,h,dpr] of [[390,844,1],[1440,900,1],[390,844,3],[320,568,2],[430,932,3]]){
    const p=await open(w,h,{deviceScaleFactor:dpr});
    await go(p);
    await p.waitForLoadState("networkidle");
    await sleep(600);
    const resources=await p.evaluate(()=>performance.getEntriesByType("resource").map(r=>({name:r.name.split("/").pop(),bytes:r.transferSize})));
    const bytes=resources.reduce((sum,r)=>sum+r.bytes,0);
    const sku=await id(p);
    console.log(w,h,dpr,sku,bytes);
    assert.equal(resources.filter(r=>/^kuk-\d/.test(r.name)).length,1);
    assert(!resources.some(r=>r.name.endsWith(".glb")));
    if(w<700)assert(bytes<=1500000);
    results.loads.push({w,h,dpr,sku,resources,bytes});
    await p.close();save();
  }
}
async function catalogue(){
  const p=await open(1440,900,{reducedMotion:"reduce"});
  await go(p);
  await p.locator(".menu-toggle").click();
  const rows=await p.locator(".catalog-row").evaluateAll(async rs=>{
    await Promise.all(rs.map(x=>{
      const img=x.querySelector("img");
      if(img){img.loading="eager";return img.decode()}
    }));
    return rs.map(row=>({id:row.dataset.id,title:row.querySelector("h3").textContent,
      price:row.querySelector(".catalog-title span").textContent,status:row.querySelector(".catalog-actions span").textContent,
      image:row.querySelector("img")?.src.split('/').pop()||null,hero:!!row.querySelector(".catalog-serve")}));
  });
  const data=await (await fetch(url+"api/public/products")).json();
  for(const n of rows){
    const item=data.products.find(r=>r.id===n.id);
    assert.equal(n.title,item.nameLv);
    assert.equal(n.price,new Intl.NumberFormat("lv",{style:"currency",currency:"EUR"}).format(item.priceEur));
    if(n.image) assert.equal(n.image,item.imageSlug+".webp");
    assert.equal(n.status,({listed:"Pieejams kafejnīcā",unconfirmed:"Pieejamība precizējama",sold_out:"Šobrīd izpārdots"})[item.availabilityStatus]);
  }
  results.rows=rows;
  await p.locator(".catalog-list").screenshot({path:out+'catalogue.png'});
  await p.close();
}
async function details(){
  results.spots=[];
  for(const [w,h] of sizes){
    const p=await open(w,h,{reducedMotion:"reduce"});
    await go(p);
    await jump(p,".hero-editorial-column");
    const a=await contrast(p,[".hero-arrow",".hero-editorial-copy .hero-price",".hero-editorial-copy .category"]);
    await jump(p,".water-list");
    const water=await contrast(p,[".water-list dt",".water-list dd"]);
    await jump(p,".beverage-editorial");
    const controls=await contrast(p,[".beverage-arrow"]);
    results.spots.push({w,a,water,controls});
    console.log(w,...Object.values(a),...Object.values(water),...Object.values(controls));
    if(w===1440){
      await jump(p,"#drinks");
      for(let i=1;i<=5;i++){
        await p.locator(".cup-artwork").screenshot({path:out+"products/porcelain-"+i+".png"});
        await p.locator(".beverage-arrow").last().click();await sleep(100);
      }
    }
    await p.close();save();
  }
  await sheet([1,2,3,4,5].map(i=>"products/porcelain-"+i),"cup-desktop",450,3);
}


try{
  const groups={assets,idle,details,catalogue,resilience,viewports,gestures,motion,menus,languages,navigation};
  for(const [name,test] of Object.entries(groups)){
    if(group==="all" || name===group){
      await test();assert.deepEqual(results.errors,[]);
      (results.passed??=[]).push(name);save();
    }
  }
  assert(results.passed?.length,"Unknown test group");
} finally {
  save();await browser.close();
}

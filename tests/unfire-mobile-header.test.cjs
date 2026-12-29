'use strict';
// The bar people really use: brand, TECHNOLOGY | AUDIO and the menu, from a small phone to a desktop.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.env.UNFIRE_MOBILE_HEADER_URL || 'http://127.0.0.1:8769/';
const viewports = [
  [280,653],[320,568],[375,812],[390,844],[430,932],
  [568,320],[768,1024],[844,390],[920,650],[1024,768]
];
const apart=(a,b)=>a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1;
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  try{
    for(const [width,height] of viewports){
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:2,isMobile:width<=920,hasTouch:width<=920});
      try{
        await page.goto(base,{waitUntil:'load',timeout:25000});
        await page.locator('#unfire-cookie-reject').click();
        const s=await page.evaluate(()=>{
          const bar=document.getElementById('unfire-global-bar'),r=e=>{const q=e.getBoundingClientRect();return {left:q.left,right:q.right,top:q.top,bottom:q.bottom,height:q.height}};
          const seen=[...bar.querySelectorAll('.ugb-brand,nav,summary')].filter(e=>e.offsetParent&&!e.closest('details:not([open]) nav')&&!(e.parentElement.closest('nav'))).filter(e=>e.getBoundingClientRect().height);
          return {bar:r(bar),parts:seen.map(r),over:document.documentElement.scrollWidth-innerWidth};
        });
        assert.ok(s.over<=1,`${width} horizontal overflow ${s.over}`);
        assert.ok(s.bar.height<=60,`${width} bar height ${s.bar.height}`);
        assert.ok(s.parts.length>=2);
        for(let i=0;i<s.parts.length;i++){assert.ok(s.parts[i].left>=-1&&s.parts[i].right<=width+1,`${width} part ${i} offscreen`);for(let j=i+1;j<s.parts.length;j++)assert.ok(apart(s.parts[i],s.parts[j]),`${width} parts ${i} ${j} overlap`);}
        const menu=page.locator('#unfire-global-bar details summary');
        if(await menu.isVisible()){
          const open=()=>page.locator('#unfire-global-bar details').evaluate(d=>d.open);
          await menu.click();assert.equal(await open(),true);
          const links=await page.locator('#unfire-global-bar details a').evaluateAll(a=>a.map(x=>{const q=x.getBoundingClientRect();return {left:q.left,right:q.right,top:q.top,bottom:q.bottom}}));
          assert.equal(links.length,7);
          for(let i=0;i<7;i++){assert.ok(links[i].left>=-1&&links[i].right<=width+1,`${width} link ${i} offscreen`);for(let j=i+1;j<7;j++)assert.ok(apart(links[i],links[j]),`${width} links overlap`);}
          await page.keyboard.press('Escape');assert.equal(await open(),false,'Escape closes the menu');
          await menu.click();await page.mouse.click(8,height-8);assert.equal(await open(),false,'A touch outside closes the menu');
          await menu.click();await page.locator('#unfire-global-bar details a[href="/about/"]').click();
          await page.waitForURL('**/about/');await page.goBack();assert.ok(!page.url().includes('/about/'));
        }
        // The chapter bar follows and every chapter lands below it.
        const y=await page.evaluate(()=>{document.querySelector('#work').scrollIntoView({behavior:'instant'});return [document.querySelector('.uf-steps').getBoundingClientRect().bottom,document.querySelector('#work').getBoundingClientRect().top]});
        assert.ok(y[0]>40&&y[1]>=y[0]-2,`${width} chapter hidden under the bars ${y}`);
        console.log(`PASS ${width}x${height}`);
      }finally{await page.close();}
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

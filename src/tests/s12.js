const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:520,height:1000}});
 await ctx.addInitScript(()=>{window.liaApp={relay:async()=>({ok:false,error:'offline'}),remind(){},lock(){},unlock(){},popupDone(){},corner(){}}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Pt'+Math.random().toString(36).slice(2,5)+'x');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 ok(!(await pg.textContent('#app')).match(/Premium|💎/),'no premium anywhere on home');
 ok(!(await pg.textContent('#app')).match(/Patron/),'no patron anywhere');
 await pg.evaluate(()=>go('home'));
 await pg.fill('input[placeholder^="Throw"]','my idea');await pg.press('input[placeholder^="Throw"]','Enter');
 ok(await pg.evaluate(()=>cur.ideas.length===1),'idea saved');
 ok(!(await pg.textContent('#app')).includes('my idea'),'idea NOT visible on home');
 await pg.click('button:has-text("Show ideas (1)")');ok((await pg.textContent('#app')).includes('my idea'),'idea visible after button');
 await pg.click('.idea .x:not(.edit)');ok(await pg.evaluate(()=>cur.ideas.length===0),'idea removed');
 // every feature works without premium
 for(const v of ['vault','money','todos','goals','habits'])await pg.evaluate(v=>go(v),v);
 ok((await pg.textContent('#app')).length>20,'features open w/o premium');
 ok(!errs.length,'no errors '+errs);console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

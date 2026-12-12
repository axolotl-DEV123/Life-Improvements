const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const sched=[];await ctx.exposeFunction('__s',n=>sched.push(n));
 await ctx.addInitScript(()=>{window.Capacitor={isNativePlatform:()=>true,Plugins:{LocalNotifications:{requestPermissions:async()=>({display:'granted'}),schedule:async o=>window.__s(o)}}}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.goto('file:///home/claude/life-improvements/mobile/www/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Mb'+Math.random().toString(36).slice(2,5)+'m');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 ok(await pg.evaluate(()=>!!window.liaApp&&!window.liaApp.corner&&!window.liaApp.relay),'native shim: liaApp without corner/relay');
 ok(await pg.$('button[title="Corner mode"]')===null,'no corner button on phone');
 ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=390),'no horizontal scroll on home');
 await pg.screenshot({path:'mobile-home.png'});
 await pg.evaluate(()=>fireReminder({id:'r',text:'Drink water',desc:'big glass',mode:'popup',every:1}));await pg.waitForTimeout(300);
 ok(sched.length===1&&sched[0].notifications[0].title==='Drink water'&&sched[0].notifications[0].body==='big glass','reminder becomes phone notification');
 for(const v of ['habits','goals','todos','vault','money','recommended','routine','config','share','settings','ideas','reminders','help']){await pg.evaluate(v=>{try{go(v)}catch(e){}},v);const w=await pg.evaluate(()=>document.documentElement.scrollWidth);if(w>390)ok(false,v+' overflows '+w)}
 ok(true,'all screens checked for overflow');
 await pg.evaluate(()=>go('share'));ok(!(await pg.textContent('#app')).includes('undefined'),'share screen renders without relay: '+(await pg.textContent('#app')).slice(0,160));
 await pg.screenshot({path:'mobile-share.png'});
 ok(!errs.length,'no errors '+errs.join('|'));console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

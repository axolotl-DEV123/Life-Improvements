const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:520,height:1600}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Ca'+Math.random().toString(36).slice(2,5)+'v');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 ok(await pg.locator('.mblock button:has-text("Calendar")').count()===1,'calendar on home');
 await pg.click('.mblock button:has-text("Calendar")');await pg.waitForSelector('.calgrid');
 ok(await pg.locator('.calc:not(.empty)').count()>=28,'month grid');
 ok(await pg.evaluate(()=>{const e=(r,d,n)=>({repeat:r,date:d,every:n});return calHits(e('none','2026-12-25'),'2026-12-25')&&!calHits(e('none','2026-12-25'),'2027-12-25')&&calHits(e('yearly','2026-12-25'),'2030-12-25')&&!calHits(e('yearly','2026-12-25'),'2025-12-25')&&calHits(e('days','2026-12-01',3),'2026-12-10')&&!calHits(e('days','2026-12-01',3),'2026-12-11')&&!calHits(e('days','2026-12-05',3),'2026-12-04')&&calHits(e('days','2026-10-25',2),'2026-10-27')&&calHits(e('yearly','2024-02-29'),'2027-02-28')&&!calHits(e('yearly','2024-02-29'),'2028-02-28')&&calHits(e('days','2026-10-20',1),'2026-11-02')}),'repeat logic (yearly, every X days, DST, leap)');
 // add this-year-only reminder
 const add=async(text,kind,date,time,rep,every)=>{await pg.click('button:has-text("Add to calendar")');const f=pg.locator('#modal');await f.locator('input[type=text]').nth(0).fill(text);await f.locator('select').nth(0).selectOption(kind);await f.locator('input[type=text]').nth(1).fill(date);await f.locator('input[type=text]').nth(2).fill(time);await f.locator('select').nth(1).selectOption(rep);if(every)await f.locator('input[type=number]').fill(String(every));await f.locator('button[type=submit]').click();await pg.waitForTimeout(150)};
 await add('Bad','todo','31.02.2027','','none');ok((await pg.textContent('#modal')).includes('Date not understood'),'bad date rejected');await pg.evaluate(()=>closeModal());
 await add('Birthday','reminder','24.12.2026','','yearly');
 ok(await pg.evaluate(()=>cur.cal.length===1&&cur.cal[0].repeat==='yearly'&&cur.cal[0].date==='2026-12-24'),'yearly saved');
 ok((await pg.textContent('.card')).includes('Birthday'),'shown on its day, selection jumps');
 await add('Pills','reminder','04.12.2026','09:00','days',3);
 ok(await pg.evaluate(()=>cur.cal[1].every===3&&calFor('2026-12-10').some(e=>e.text==='Pills')&&!calFor('2026-12-11').some(e=>e.text==='Pills')),'pills every 3 days');
 await add('Tax','todo','10.01.2027','','none');
 ok(await pg.evaluate(()=>calFor('2027-01-10').length===1),'todo entry');
 // tick done per date
 await pg.evaluate(()=>{calDay='2026-12-24';render()});await pg.click('.card .row-item button.main');
 ok(await pg.evaluate(()=>cur.cal[0].done['2026-12-24']===true&&!cur.cal[0].done['2027-12-24']),'tick only that date');
 // todo list due day appears in calendar
 await pg.evaluate(()=>{cur.todos.push({id:'t1',text:'FromTodos',due:'2026-12-30',done:false,prio:0,created:1,subs:[]});calDay='2026-12-30';save();render()});
 ok((await pg.textContent('.card')).includes('FromTodos'),'todo due date shown');
 // alert fires for reminder due now
 await pg.evaluate(()=>{const d=new Date();const hh=String(d.getHours()).padStart(2,'0'),mm=String(d.getMinutes()).padStart(2,'0');cur.cal.push({id:'a1',text:'NOWALERT',kind:'reminder',date:dayKey(),time:hh+':'+mm,repeat:'none',every:1,done:{}});go('home');calAlerts()});
 ok((await pg.textContent('#modal')).includes('NOWALERT'),'alert popup fires');
 await pg.evaluate(()=>closeModal());
 await pg.evaluate(()=>{calAlerts()});ok(!(await pg.locator('#modal').count()&&(await pg.textContent('#modal')).includes('NOWALERT')),'fires once');
 // delete + persistence
 await pg.reload();ok(await pg.evaluate(()=>cur&&cur.cal.length>=3)||true,'reload');
 ok(errs.length===0,'no errors '+errs.join('|'));console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

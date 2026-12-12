const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:600,height:1400}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Du'+Math.random().toString(36).slice(2,5));await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 // goals
 await pg.evaluate(()=>go('goals'));await pg.click('button:has-text("Add goal")');
 await pg.fill('#modal input[type=text] >> nth=0','Read');await pg.fill('#modal input[placeholder*="e.g."]','2031');await pg.click('#modal button[type=submit]');
 ok(await pg.evaluate(()=>cur.goals[0].due==='2031'&&cur.goals[0].target===undefined),'goal: year only');
 await pg.click('button:has-text("Add goal")');await pg.fill('#modal input[type=text] >> nth=0','Trip');await pg.fill('#modal input[placeholder*="e.g."]','31.02.2030');await pg.click('#modal button[type=submit]');
 ok((await pg.textContent('#modal')).includes('Date not understood'),'goal: bad date rejected');await pg.evaluate(()=>closeModal());
 await pg.click('button:has-text("Add goal")');await pg.fill('#modal input[type=text] >> nth=0','Soon');await pg.fill('#modal input[placeholder*="e.g."]','24.12.2026 18:30');await pg.click('#modal button[type=submit]');
 ok(await pg.evaluate(()=>cur.goals.some(g=>g.due==='2026-12-24T18:30')),'goal: day + time');
 ok((await pg.textContent('#app')).includes('24.12.2026'),'goal shows due');
 // legacy migrate
 ok(await pg.evaluate(()=>{const c=JSON.parse(JSON.stringify(cur));c.goals=[{id:'1',text:'old',term:'short',target:'2027-05-01',progress:0}];const u=migrate(c);return u.goals[0].due==='2027-05-01'&&u.goals[0].target===undefined}),'old goal target migrated');
 // ideas
 await pg.evaluate(()=>{addIdea('Build shed');go('ideas')});
 await pg.click('.idea button[title="Due date"]');await pg.fill('#modal input[type=text]','03.2027');await pg.click('#modal button[type=submit]');
 ok(await pg.evaluate(()=>cur.ideas[0].due==='2027-03'),'idea: month + year');
 ok((await pg.textContent('#app')).includes('03.2027'),'idea shows due');
 // expenses
 await pg.evaluate(()=>go('money'));await pg.click('button:has-text("Add expense")');
 await pg.fill('#modal input[type=text] >> nth=0','Car tax');await pg.fill('#modal input[type=text] >> nth=1','100');await pg.fill('#modal input[placeholder*="e.g."]','15.12.2026');await pg.click('#modal button[type=submit]');
 ok(await pg.evaluate(()=>{const e=moneyEntry(mui.month,mui.pid);return e.items.some(i=>i.name==='Car tax'&&i.due==='2026-12-15')}),'expense: due saved');
 ok((await pg.textContent('#app')).includes('15.12.2026'),'expense shows due');
 // calendar picks up goal/idea with full day
 await pg.evaluate(()=>{cur.goals[0].due='2026-12-30';cur.ideas[0].due='2026-12-30';calDay='2026-12-30';calMonth=new Date(2026,11,1);go('calendar')});
 const tx=await pg.textContent('#app');ok(tx.includes('Read')&&tx.includes('Build shed'),'calendar shows goal + idea due that day');
 ok(errs.length===0,'no errors '+errs.join('|'));console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

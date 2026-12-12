const { chromium } = require('playwright');
let f=0;const ok=(c,m)=>{if(!c)f++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:520,height:900}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
await pg.goto('file:///home/claude/life-improvements/index.html');
await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','A');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
await pg.click('text=Routine');
const add=async(name,days)=>{await pg.click('text=+ Add routine step');await pg.fill('#modal input[type=text]',name);
 await pg.evaluate(d=>document.querySelectorAll('#modal .daypick input').forEach((c,i)=>{c.checked=d.includes(i);c.dispatchEvent(new Event('change'))}),days);await pg.click('#modal button[type=submit]')};
await add('Gym',[0,2]);await add('Study',[1]);await add('Run',[5,6]);
ok(JSON.stringify(await pg.evaluate(()=>cur.routine.items.map(i=>i.text+':'+i.days)))==='["Gym:0,2","Study:1","Run:5,6"]','steps saved with days');
const txt=async()=> (await pg.textContent('#app')).replace(/\s+/g,' ');
for(const [i,exp,not] of [[0,'Gym','Study'],[1,'Study','Gym'],[2,'Gym','Run'],[5,'Run','Gym'],[3,'No routine steps yet','Gym']]){
 await pg.click(`.daytabs .btn >> nth=${i}`);const s=await txt();ok(s.includes(exp)&&!s.includes(not),`day ${i} shows ${exp}`)}
// tick only today
const wd=await pg.evaluate(()=>weekday());await pg.evaluate(w=>{cur.routine.items.push({id:'q',text:'Today thing',time:'',days:[w]});go('routine')},wd);
await pg.click('.row-item .main:has-text("Today thing")');ok((await txt()).includes('☑ Today thing'),'tick today'); 
while(await pg.$('.row-item .main:has-text("☐")'))await pg.click('.row-item .main:has-text("☐")');
ok(await pg.evaluate(()=>routineStats().full),'stats full when all of today ticked');
// edit step days
await pg.click('.daytabs .btn >> nth=0');await pg.click('.row-item .edit >> nth=0');await pg.evaluate(()=>{document.querySelectorAll('#modal .daypick input')[3].checked=true;document.querySelectorAll('#modal .daypick input')[3].dispatchEvent(new Event('change'))});await pg.click('#modal button[type=submit]');
ok(await pg.evaluate(()=>cur.routine.items[0].days.join())==='0,2,3','edit days');
// old data migration
await pg.evaluate(()=>{delete cur.routine.items[1].days;save()});await pg.reload();await pg.waitForSelector('.score');ok(await pg.evaluate(()=>cur.routine.items[1].days.length)===7,'old steps migrate to every day');
// midnight
await pg.evaluate(()=>{go('routine');window.__r=0;const o=render;window.render=()=>{window.__r++;return o()};lastDayKey='old';tick()});ok(await pg.evaluate(()=>window.__r)>=1,'midnight rerender');
await pg.screenshot({path:'s4.png'});
ok(errs.length===0,'no errors '+errs);await b.close();process.exit(f?1:0)})();

const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:520,height:1400}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Tm'+Math.random().toString(36).slice(2,5)+'w');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 const P=(s)=>pg.evaluate(s=>parseDue(s),s), T=s=>pg.evaluate(s=>parseTime(s),s);
 const y=new Date().getFullYear();
 ok((await P('24.12.2027 14:30')).val==='2027-12-24T14:30','full');
 ok((await P('24.12.2027')).val==='2027-12-24','day month year');
 ok((await P('12.2027')).val==='2027-12','month year');
 ok((await P('2027')).val==='2027','year only');
 ok((await P('24.12.')).val===y+'-12-24','day.month = this year');
 ok((await P('14:30')).val===(await pg.evaluate(()=>dayKey()))+'T14:30','time only = today');
 ok((await P('2pm')).val===(await pg.evaluate(()=>dayKey()))+'T14:00','2pm');
 ok((await P('24.12.2027 2:30 PM')).val==='2027-12-24T14:30','AM/PM in date');
 ok((await P('')).val==='','empty ok');
 for(const bad of ['31.02.2027','13.13.2027','abc','25:00','2027 14:30','99.2027','12.12.12'])ok(!(await P(bad)).ok,'rejects '+bad);
 ok(await T('12am')==='00:00'&&await T('12pm')==='12:00'&&await T('11:59 pm')==='23:59'&&await T('13pm')===null&&await T('7:60')===null,'parseTime am/pm edge cases');
 // lateness of partial dates
 ok(await pg.evaluate(()=>isLate({due:'2020'})&&!isLate({due:'2099'})&&isLate({due:'2020-05'})&&!isLate({due:dayKey()})&&!isLate({due:'2099-01-01T10:00'})),'isLate with partial dates');
 // setting
 await pg.evaluate(()=>go('settings'));await pg.selectOption('label:has-text("Time format") select','12');
 ok(await pg.evaluate(()=>fmtTime('00:00')==='12:00 AM'&&fmtTime('12:00')==='12:00 PM'&&fmtTime('23:59')==='11:59 PM'&&fmtTime('09:05')==='9:05 AM'),'12h display');
 await pg.selectOption('label:has-text("Time format") select','24');ok(await pg.evaluate(()=>fmtTime('23:59')==='23:59'),'24h display');
 // routine with 12h
 await pg.evaluate(()=>{cur.settings.time12=true;save();go('routine')});
 await pg.click('text=+ Add routine step');await pg.fill('#modal input[type=text] >> nth=0','Meds');await pg.fill('#modal input[placeholder="2:30 PM"]','8:15 pm');await pg.click('#modal button[type=submit]');
 ok(await pg.evaluate(()=>cur.routine.items.some(i=>i.text==='Meds'&&i.time==='20:15')),'routine time saved as 20:15');
 ok((await pg.textContent('#app')).includes('8:15 PM'),'shown as 8:15 PM');
 await pg.click('text=+ Add routine step');await pg.fill('#modal input[type=text] >> nth=0','Bad');await pg.fill('#modal input[placeholder="2:30 PM"]','99:99');await pg.click('#modal button[type=submit]');ok((await pg.textContent('#modal')).includes('Time not understood'),'bad time rejected');await pg.evaluate(()=>closeModal());
 // todos: partial due via form, subtasks level
 await pg.evaluate(()=>go('todos'));
 const add=async(n,d)=>{await pg.click('button:has-text("+ Add")');await pg.fill('#modal input[type=text] >> nth=0',n);await pg.fill('#modal input[type=text] >> nth=1',d);await pg.click('#modal button[type=submit]')};
 await add('Year goal','2027');await add('Bad one','nope');ok((await pg.textContent('#modal')).includes('not understood'),'bad due rejected');await pg.evaluate(()=>closeModal());
 ok(await pg.evaluate(()=>cur.todos.some(x=>x.text==='Year goal'&&x.due==='2027')),'year-only due saved');ok((await pg.textContent('#app')).includes('2027'),'year shown');
 await add('No date','');ok(await pg.evaluate(()=>cur.todos.some(x=>x.text==='No date'&&x.due==='')),'due optional');
 // subtasks hidden until button
 await pg.click('.row-item:has-text("Year goal") button.subs');ok((await pg.textContent('#app')).includes('No sub-tasks yet'),'opens subtask level');
 await add('Step 1','');await pg.click('.row-item:has-text("Step 1") button.subs');await add('Step 1a','');
 ok(await pg.evaluate(()=>cur.todos.find(x=>x.text==='Year goal').subs[0].subs[0].text==='Step 1a'),'nested stored');
 await pg.click('button:has-text("Up")');ok((await pg.textContent('#app')).includes('Step 1')&&!(await pg.textContent('#app')).includes('Step 1a'),'up shows level above, deeper hidden');
 await pg.click('.crumbs button:text-is("ToDo\'s")');ok(!(await pg.textContent('#app')).includes('Step 1'),'root shows no sub-tasks inline');ok((await pg.textContent('#app')).includes('(0/2)'),'progress count on parent');
 ok(!errs.length,'no errors '+errs);console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

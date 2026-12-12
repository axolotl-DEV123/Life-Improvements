const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:520,height:1400}});
 await ctx.addInitScript(()=>{window.liaApp={relay:async()=>({ok:false,error:'offline'}),remind(){},lock(){},unlock(){},popupDone(){},corner(){}}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Hb'+Math.random().toString(36).slice(2,5)+'z');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 await pg.click('text=🌱 Habits');await pg.waitForSelector('text=No habits yet.');
 const add=async(n,k,st)=>{await pg.click('text=+ Add habit');await pg.fill('#modal input[type=text]',n);await pg.selectOption('#modal select',k);if(st)await pg.fill('#modal input[type=datetime-local]',st);await pg.click('#modal button[type=submit]')};
 await add('Read','train');
 // start 3 days + 2 hours ago
 const ago=await pg.evaluate(()=>localIso(Date.now()-(3*864e5+2*36e5)));
 await add('Smoking','quit',ago);
 ok(await pg.evaluate(()=>cur.habits.length===2),'2 habits');
 // set start in future rejected
 await pg.click('text=+ Add habit');await pg.fill('#modal input[type=text]','Future');await pg.selectOption('#modal select','quit');await pg.fill('#modal input[type=datetime-local]','2099-01-01T10:00');await pg.click('#modal button[type=submit]');ok((await pg.textContent('#modal')).includes('future'),'future start rejected');await pg.evaluate(()=>closeModal());
 // units
 ok((await pg.textContent('#app')).includes('3 days'),'3 days shown');
 await pg.click('button:has-text("Show time in")');ok((await pg.textContent('#app')).includes('74 hours'),'hours: 74 (got '+(await pg.textContent('.big-text:has-text("clean")'))+')');
 await pg.click('button:has-text("Show time in")');ok((await pg.textContent('#app')).includes('4,440 minutes')||(await pg.textContent('#app')).includes('4.440 minutes')||/4[.,]?4\d\d minutes/.test(await pg.textContent('#app')),'minutes');
 await pg.click('button:has-text("Show time in")');ok(/seconds/.test(await pg.textContent('.big-text:has-text("clean")')),'seconds');
 const s1=await pg.textContent('[data-since]');await pg.waitForTimeout(2200);const s2=await pg.textContent('[data-since]');ok(s1!==s2,'seconds tick live '+s1+' -> '+s2);
 await pg.click('button:has-text("Show time in")');ok(/weeks/.test(await pg.textContent('.big-text:has-text("clean")')),'weeks');
 await pg.evaluate(()=>{cur.settings.habitUnit='days';save();render()});
 // set start
 await pg.click('.card:has-text("Smoking") button:has-text("Set start")');await pg.fill('#modal input[type=datetime-local]',await pg.evaluate(()=>localIso(Date.now()-10*864e5)));await pg.click('#modal button[type=submit]');
 ok((await pg.textContent('#app')).includes('10 days'),'set start -> 10 days');
 // about to slip: counter untouched
 const before=await pg.evaluate(()=>cur.habits[1].since);
 await pg.click('button:has-text("About to slip")');const first=await pg.textContent('#modal .big-text');ok(first.length>5&&!/smok/i.test(first),'suggestion shown, does not mention habit: '+first);
 await pg.click('#modal button:has-text("Another one")');const second=await pg.textContent('#modal .big-text');ok(second!==first,'another one differs');
 await pg.click('#modal button:has-text("Done, I am good")');
 ok(await pg.evaluate(b=>cur.habits[1].since===b,before),'counter untouched by slip help');
 // slip resets, best kept
 await pg.click('button:has-text("Slipped")');await pg.click('#modal .btn.danger');
 ok(await pg.evaluate(()=>Date.now()-cur.habits[1].since<5000&&cur.habits[1].bestMs>9.9*864e5),'slip resets, best 10d kept');
 // train + ice
 await pg.click('button:has-text("Mark as done today")');ok(await pg.evaluate(()=>trainStats(cur.habits[0]).streak===1),'streak 1');
 // simulate 6 previous consecutive days -> earn ice on 7th (today already counted as 1): build state: log days -1..-5, sinceIce=5, then untick/tick today
 await pg.evaluate(()=>{const x=cur.habits[0];delete x.log[dayKey()];for(let i=1;i<=6;i++)x.log[shiftDay(-i)]=1;x.sinceIce=6;x.ice=0;x.checked=shiftDay(-1);save();render()});
 await pg.click('button:has-text("Mark as done today")');
 ok(await pg.evaluate(()=>cur.habits[0].ice===1&&cur.habits[0].sinceIce===0),'7 in a row earns 1 ice');
 // miss yesterday-gap: remove yesterday log & set checked to 2 days ago etc: simulate we skipped yesterday (2 days ago logged), today not yet
 await pg.evaluate(()=>{const x=cur.habits[0];x.log={};x.frozen={};x.log[shiftDay(-2)]=1;x.log[shiftDay(-3)]=1;x.ice=1;x.checked=shiftDay(-2);save();render()});
 ok(await pg.evaluate(()=>{const x=cur.habits[0];return x.ice===0&&x.frozen[shiftDay(-1)]===1}),'missed day used 1 ice, yesterday frozen');
 ok(await pg.evaluate(()=>trainStats(cur.habits[0]).streak===2),'streak saved by ice (2 logged days still counted)');
 // no ice: streak breaks
 await pg.evaluate(()=>{const x=cur.habits[0];x.log={};x.frozen={};x.log[shiftDay(-3)]=1;x.ice=0;x.checked=shiftDay(-3);save();render()});
 ok(await pg.evaluate(()=>trainStats(cur.habits[0]).streak===0),'no ice: streak broken');
 // max 2 ice
 await pg.evaluate(()=>{const x=cur.habits[0];x.log={};x.frozen={};for(let i=1;i<=6;i++)x.log[shiftDay(-i)]=1;x.sinceIce=6;x.ice=2;x.checked=shiftDay(-1);save();render()});
 await pg.click('button:has-text("Mark as done today")');ok(await pg.evaluate(()=>cur.habits[0].ice===2),'ice capped at 2');

 // positive habit with start in the past gets backfilled + running time + set start
 await pg.evaluate(()=>{cur.habits=[];save();go('habits')});
 await pg.click('text=+ Add habit');await pg.fill('#modal input[type=text]','Meditate');await pg.selectOption('#modal select','train');await pg.fill('#modal input[type=datetime-local]',await pg.evaluate(()=>localIso(Date.now()-15*864e5)));await pg.click('#modal button[type=submit]');
 ok(await pg.evaluate(()=>{const x=cur.habits[0];return Object.keys(x.log).length===15&&x.ice===2&&x.sinceIce===1}),'train start 15 days ago -> 15 logged days, 2 ice');
 ok((await pg.textContent('#app')).includes('Running for: 15 days'),'running for 15 days');
 await pg.click('button:has-text("Show time in")');ok((await pg.textContent('#app')).includes('Running for: 360 hours')||/Running for: 3[56]\d hours/.test(await pg.textContent('#app')),'unit switch applies to positive habit');
 await pg.evaluate(()=>{cur.settings.habitUnit='days';save();render()});
 await pg.click('.card:has-text("Meditate") button:has-text("Set start")');await pg.fill('#modal input[type=datetime-local]',await pg.evaluate(()=>localIso(Date.now()-20*864e5)));await pg.click('#modal button[type=submit]');
 ok(await pg.evaluate(()=>Object.keys(cur.habits[0].log).length===20),'set start 20 days ago backfills to 20');
 ok(await pg.$('.card:has-text("Meditate") button:has-text("About to slip")')===null,'no slip button on positive habit');
 // custom slip texts
 await pg.click('button:has-text("My texts")');
 await pg.fill('#modal input[type=text]','Pet the cat for two minutes');await pg.click('#modal button:has-text("+")');ok(await pg.evaluate(()=>cur.slipTexts.length===1),'custom slip text saved');
 await pg.evaluate(()=>closeModal());
 await pg.evaluate(()=>{cur.habits.push({id:'q',name:'Q',kind:'quit',since:Date.now()-1e6,bestMs:0,saves:0});cur.slipTexts=[{id:'z',text:'ONLY CUSTOM'}];DISTRACT.length=0;save();go('habits')});
 await pg.click('.card:has-text("Q") button:has-text("About to slip")');ok((await pg.textContent('#modal .big-text'))==='ONLY CUSTOM','custom text is in the rotation');await pg.evaluate(()=>closeModal());
 // migration of old data
 await pg.evaluate(()=>{cur.habits=[{id:'o',name:'Old',kind:'quit',since:'2026-11-01',best:5},{id:'p',name:'OldT',kind:'train',log:{},best:0}];migrate(cur);save();go('habits')});
 ok(await pg.evaluate(()=>typeof cur.habits[0].since==='number'&&cur.habits[0].bestMs===5*864e5&&cur.habits[1].frozen&&cur.habits[1].ice===0),'old habits migrate');
 await pg.screenshot({path:'habits.png'});
 ok(!errs.length,'no errors '+errs);console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

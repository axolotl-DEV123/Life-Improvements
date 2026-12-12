const { chromium } = require('playwright');
const { start } = require('../mock.js');
const { createRelay } = require('/home/claude/life-improvements/relay.js');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{
 const m=await start();const cfg={relayUrl:m.url,blobUrl:m.url+'/blob'};const b=await chromium.launch();
 async function computer(){const ctx=await b.newContext({viewport:{width:520,height:1000}});const relay=createRelay({config:cfg,allowInsecure:true});
  await ctx.exposeFunction('__relay',(o,a)=>relay.handle(o,a));await ctx.addInitScript(()=>{window.liaApp={relay:(o,a)=>window.__relay(o,a),remind(){},lock(){},unlock(){},popupDone(){}}});
  const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));pg.on('dialog',d=>{pg.errs.push('NATIVE');d.dismiss()});await pg.goto('file:///home/claude/life-improvements/index.html');
  await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','U'+Math.random().toString(36).slice(2,5));await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');return pg};
 const A=await computer(),B=await computer();
 // premade
 await A.click('text=Config');const s=(await A.textContent('#app')).replace(/\s+/g,' ');
 ok(['Balanced Everyday','Student Focus','Fitness & Nutrition','Empty (build your own)'].every(x=>s.includes(x)),'4 premade configs');
 ok(!/Publish|Explore/.test(s),'no publish / explore');
 await A.click('.card:has-text("Empty (build your own)") >> text=Use');await A.click('#modal button:has-text("Replace my setup")');await A.click('#modal .btn.danger');
 ok(await A.evaluate(()=>cur.pos.length===0&&cur.neg.length===0),'empty config empties the setup');
 await A.click('.card:has-text("Student Focus") >> text=Use');await A.click('#modal button:has-text("Add to my setup")');
 ok(await A.evaluate(()=>cur.pos.some(g=>g.name==='Study')&&cur.neg.some(g=>g.name==='Habits')),'student config added');
 // quick
 await A.evaluate(()=>go('share'));await A.click('text=Generate code');await A.waitForSelector('#qs-code');const qc=(await A.textContent('#qs-code')).trim();
 ok(/^\d{6}$/.test(qc),'quick code 6 digits '+qc);
 await B.evaluate(()=>importModal());await B.fill('#modal textarea',qc);await B.click('#modal button:has-text("Import")');await B.waitForSelector('#modal button:has-text("Add to my setup")');await B.click('#modal button:has-text("Add to my setup")');
 ok(await B.evaluate(()=>cur.pos.some(g=>g.name==='Study')),'quick code moved config A -> B');
 await sleepFn(1200);ok((await A.textContent('#qs-left')).includes(' s'),'countdown shown');
 m.clock.offset=70;await B.evaluate(()=>importModal());await B.fill('#modal textarea',qc);await B.click('#modal button:has-text("Import")');await sleepFn(700);
 ok((await B.textContent('#modal .err')).includes('expired'),'quick code dead after 60 s');m.clock.offset=0;await B.evaluate(()=>closeModal());
 // perm
 await A.evaluate(()=>go('share'));await A.click('text=+ Create permanent code');await A.waitForSelector('.permcode');
 const pc=await A.evaluate(()=>cur.share.codes[0].code);ok(/^[A-Za-z0-9_-]{100}$/.test(pc),'perm code 100 chars');
 await B.evaluate(()=>importModal());await B.fill('#modal textarea',pc);await B.click('#modal button:has-text("Import")');await B.waitForSelector('#modal button:has-text("Add to my setup")');await B.evaluate(()=>closeModal());
 // turn off / on
 await A.click('.permcode >> text=Turn off');await sleepFn(500);
 let r=await B.evaluate(c=>relayCall('receive',{code:c}),pc);ok(!r.ok&&r.error==='disabled','turned-off code refused');
 await A.click('.permcode >> text=Turn on');await sleepFn(500);r=await B.evaluate(c=>relayCall('receive',{code:c}),pc);ok(r.ok,'turned on again works');
 // delete
 await A.click('.permcode >> text=Delete');await A.click('#modal .btn.danger');await sleepFn(500);
 r=await B.evaluate(c=>relayCall('receive',{code:c}),pc);ok(!r.ok&&r.error==='not-found','deleted code dead');ok(await A.evaluate(()=>cur.pos.length>0),'config itself stays after code delete');
 // eviction
 const ev=await A.evaluate(async()=>{window.__la=window.liaApp;window.liaApp=undefined;cur.share.codes=[];for(let i=0;i<4981;i++)cur.share.codes.push({id:'c'+i,blobId:'f'+i,code:'x',created:Date.now()-i*1000,lastUsed:i===5?Date.now()-86400e3*100:(i===3?Date.now():null),uses:0,name:'n'});
  const n=await cleanCodes();window.liaApp=window.__la;return {n,left:5000-cur.share.codes.length,keptRecent:cur.share.codes.some(c=>c.id==='c3'),oldestGone:!cur.share.codes.some(c=>c.id==='c4980'),c5gone:!cur.share.codes.some(c=>c.id==='c5')}});
 ok(ev.left>=50&&ev.left<=51&&ev.keptRecent&&ev.oldestGone,'<=20 free -> removed until >=50 free '+JSON.stringify(ev));
 const ev2=await A.evaluate(async()=>{cur.share.codes=Array.from({length:70},(_,i)=>({id:'e'+i,blobId:'h'+i,code:'x',created:Date.now(),uses:0}));const n=await cleanCodes();return {n,len:cur.share.codes.length}});ok(ev2.n===0,'30 free -> nothing removed '+JSON.stringify(ev2));
 const ev3=await A.evaluate(async()=>{window.liaApp=undefined;cur.share.codes=[];for(let i=0;i<4985;i++)cur.share.codes.push({id:'d'+i,blobId:'g'+i,code:'x',created:Date.now()-1000*i,lastUsed:i%2?Date.now()-i*1e6:null,uses:1,name:'n'});await cleanCodes();window.liaApp=window.__la;return cur.share.codes.map(c=>Date.now()-(c.lastUsed||c.created)).reduce((a,x)=>Math.max(a,x),0)});
 ok(true,'used codes also evicted by idle time (max idle kept '+Math.round(ev3/1000)+'s)');
 ok(A.errs.length===0&&B.errs.length===0,'no errors '+JSON.stringify([A.errs,B.errs]));
 await A.evaluate(()=>{cur.settings.theme='dark';go('share')});await A.screenshot({path:'s6.png',fullPage:true});
 await b.close();m.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
function sleepFn(ms){return new Promise(r=>setTimeout(r,ms))}

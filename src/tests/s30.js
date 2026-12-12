const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:520,height:1600}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Cf'+Math.random().toString(36).slice(2,5)+'v');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 await pg.evaluate(()=>go('config'));
 await pg.click('button:has-text("Save current setup")');await pg.fill('#modal input','My base');await pg.click('#modal button[type=submit]');
 ok(await pg.evaluate(()=>cur.myConfigs.length===1&&cur.myConfigs[0].name==='My base'),'saved own config');
 // change setup, then export code and re-import into mine
 await pg.evaluate(()=>{cur.pos=[{name:'Only',tasks:[{name:'A',pts:1}]}];save();go('config')});
 await pg.click('.card:has-text("My base") button:has-text("Export")');const code=await pg.inputValue('#modal textarea');ok(code.startsWith('LIA1-'),'export gives LIA1 code');await pg.evaluate(()=>closeModal());
 await pg.click('button:has-text("Import into my configs")');await pg.fill('#modal input[type=text]','From code');await pg.fill('#modal textarea',code);await pg.click('#modal button:has-text("Import and save")');
 await pg.waitForSelector('.card:has-text("From code")');ok(await pg.evaluate(()=>cur.myConfigs.length===2),'code imported into my configs');
 await pg.click('button:has-text("Import into my configs")');await pg.fill('#modal input[type=text]','Bad');await pg.fill('#modal textarea','garbage');await pg.click('#modal button:has-text("Import and save")');await pg.waitForTimeout(200);ok((await pg.textContent('#modal')).includes('not valid'),'bad code rejected');await pg.evaluate(()=>closeModal());
 // use -> replace
 await pg.click('.card:has-text("My base") button:has-text("Use")');await pg.click('#modal button:has-text("Replace my setup")');await pg.click('#modal .btn.danger');
 ok(await pg.evaluate(()=>cur.pos.length>1||cur.pos[0].name!=='Only'),'use my config replaces setup');
 // update with current
 await pg.evaluate(()=>{cur.pos=[{name:'Newer',tasks:[]}];save();go('config')});
 await pg.click('.card:has-text("My base") button:has-text("Update with current")');await pg.click('#modal .btn.danger');ok(await pg.evaluate(()=>cur.myConfigs.find(m=>m.name==='My base').cfg.pos[0].name==='Newer'),'update with current');
 // custom tips + texts
 await pg.evaluate(()=>go('mytips'));
 await pg.click('.card:has-text("My tips") button:has-text("Add") >> nth=0');await pg.fill('#modal input','Call grandma today');await pg.click('#modal button[type=submit]');
 await pg.click('.card:has-text("My positive texts") button:has-text("Add")');await pg.fill('#modal input','You are unstoppable, Alex');await pg.click('#modal button[type=submit]');
 ok(await pg.evaluate(()=>cur.myTips.length===1&&cur.myTexts.length===1),'own tip + text saved');
 // tip appears in rotation for some seed
 const seen=await pg.evaluate(()=>{let tip=0,txt=0;for(let i=0;i<40;i++){const r=buildRecs('s'+i);if(r.some(x=>x.own&&x.body==='Call grandma today'))tip++;}return tip});
 ok(seen>=3,'own tip shows up in rotation ('+seen+'/40 seeds)');
 console.log('view',await pg.evaluate(()=>view+'|'+document.querySelectorAll('.hero').length+'|'+(document.querySelector('.hero')||{}).textContent));let txtSeen=0;for(let i=0;i<200;i++){await pg.evaluate(i=>go("recommended",{seed:"z"+i}),i);if((await pg.textContent('.hero')).includes('unstoppable'))txtSeen++;}
 console.log('myTexts',await pg.evaluate(()=>JSON.stringify(cur.myTexts)));ok(txtSeen>=1,'own positive text shows in banner sometimes ('+txtSeen+'/40)');
 await pg.evaluate(()=>go('mytips'));await pg.click('.card:has-text("My tips") .x:not(.edit)');ok(await pg.evaluate(()=>cur.myTips.length===0),'delete own tip');
 console.log(fails?'FAILS '+fails:'ALL PASS',errs.join('|'));await b.close()})();

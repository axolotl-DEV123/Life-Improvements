const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const pg=await (await b.newContext({viewport:{width:600,height:1400}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Cf'+Math.random().toString(36).slice(2,5));await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 // setup: custom menu, hotkey task + gradient
 await pg.evaluate(()=>{cur.pos=[{id:'g1',name:'Fit',tasks:[{id:'t1',name:'Run',levels:[{label:'a',pts:2},{label:'b',pts:4}]}]}];cur.menu.pos.pos={x:10,y:300,w:30,h:60};cur.menu.over.neg={grad:['#FF0000','#0000FF']};cur.hotkeys[0]={label:'Run',a:{k:'task',type:'pos',gid:'g1',tid:'t1',li:1},grad:['#00FF00','#0000FF']};cur.hotkeys[1]={label:'X',a:{k:'task',type:'pos',gid:'gone',tid:'gone',li:0}};save();go('config')});
 ok(await pg.evaluate(()=>{const s=snapshotParts(['menu']);return s.hasGroups===false&&s.menu&&!s.hotkeys&&s.pos.length===0}),'snapshot only menu');
 // save form with only menu
 await pg.click('button:has-text("Save current setup")');
 await pg.fill('#modal input[type=text]','Menu only');
 const boxes=pg.locator('#modal input[type=checkbox]');ok(await boxes.count()===3,'3 part boxes');
 await boxes.nth(0).uncheck();await boxes.nth(2).uncheck();await pg.click('#modal button[type=submit]');
 const m=await pg.evaluate(()=>cur.myConfigs[0]);ok(m&&m.cfg.menu&&!m.cfg.hotkeys&&m.cfg.hasGroups===false,'saved menu only');
 // none selected rejected
 await pg.click('button:has-text("Save current setup")');await pg.fill('#modal input[type=text]','Nope');
 for(let i=0;i<3;i++)await pg.locator('#modal input[type=checkbox]').nth(i).uncheck();await pg.click('#modal button[type=submit]');
 ok((await pg.textContent('#modal')).includes('Select at least one'),'needs one part');await pg.evaluate(()=>closeModal());
 // save all
 await pg.click('button:has-text("Save current setup")');await pg.fill('#modal input[type=text]','All');await pg.click('#modal button[type=submit]');
 const all=await pg.evaluate(()=>cur.myConfigs[0].cfg);ok(all.pos.length===1&&all.menu&&all.hotkeys&&all.hotkeys[0].a.gname==='Fit'&&all.hotkeys[1]===null,'all saved, hotkeys by name, dead one dropped');
 // wipe and apply only menu from All
 await pg.evaluate(()=>{cur.menu=defaultMenu();cur.hotkeys=cur.hotkeys.map(()=>null);cur.pos=[];save();go('config')});
 await pg.locator('.card:has(h3:text-is("All")) button:has-text("Use")').click();
 const bx=pg.locator('#modal input[type=checkbox]');ok(await bx.count()===3,'use dialog lists 3 parts');
 await bx.nth(0).uncheck();await bx.nth(2).uncheck();await pg.click('#modal button:has-text("Add to my setup")');
 ok(await pg.evaluate(()=>cur.menu.pos.pos&&cur.menu.pos.pos.x===10&&cur.pos.length===0&&cur.hotkeys[0]===null),'only menu applied');
 // apply groups+hotkeys: hotkey resolves to new ids
 await pg.evaluate(()=>go('config'));await pg.locator('.card:has(h3:text-is("All")) button:has-text("Use")').click();
 await pg.locator('#modal input[type=checkbox]').nth(1).uncheck();await pg.click('#modal button:has-text("Add to my setup")');
 ok(await pg.evaluate(()=>{const s=cur.hotkeys[0];const g=cur.pos.find(x=>x.name==='Fit');return s&&g&&s.a.gid===g.id&&s.a.tid===g.tasks[0].id&&s.a.li===1&&s.grad.length===2}),'hotkey re-linked to imported task');
 // export code roundtrip keeps parts
 ok(await pg.evaluate(()=>{const c=decodeCfg(encodeCfg(cfgOfSource('m:'+cur.myConfigs.find(x=>x.name==='Menu only').id)));return c&&c.hasGroups===false&&c.menu&&!c.hotkeys}),'LIA1 code keeps parts');
 ok(await pg.evaluate(()=>{const c=decodeCfg(encodeCfg({pos:[],neg:[],hotkeys:[{label:'x',a:{k:'evil'}},{label:'ok',a:{k:'go',v:'calendar'}},{label:'<b>',a:{k:'go',v:'../x'}}]}));return c.hotkeys[0]===null&&c.hotkeys[1].a.v==='calendar'&&c.hotkeys[2]===null}),'hotkey sanitizing');
 ok(await pg.evaluate(()=>decodeCfg(encodeCfg({pos:[{name:'A',tasks:[]}],neg:[]})).hasGroups===true),'old-style code still groups');
 ok(errs.length===0,'no errors '+errs.join('|'));console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

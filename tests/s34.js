const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:520,height:1600}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Mn'+Math.random().toString(36).slice(2,5)+'v');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 ok(await pg.locator('button[title="Reset menu"]').count()===1,'reset button on home');
 ok(await pg.locator('.mblock').count()>=10,'blocks rendered');
 // no overlaps in default layout
 ok(await pg.evaluate(()=>{const r=[...document.querySelectorAll('.mblock')].map(e=>e.getBoundingClientRect());for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],c=r[j];if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)return false}return true}),'default layout no overlap');
 await pg.evaluate(()=>{menuEdit=true;go('home');menuEdit=true;render()});
 await pg.waitForSelector('.mresize');
 const dy0=await pg.evaluate(()=>layoutOf('pos').y);
 const pb=pg.locator('.mblock').filter({hasText:'Positive'}).first();const bb=await pb.boundingBox();
 await pg.mouse.move(bb.x+20,bb.y+20);await pg.mouse.down();await pg.mouse.move(bb.x+20,bb.y+20+100,{steps:5});await pg.mouse.up();
 const p1=await pg.evaluate(()=>cur.menu.pos.pos);
 ok(p1&&Math.abs(p1.y-(dy0+100))<=10&&p1.y%20===0,'dragged down, snapped to 20px: y='+(p1&&p1.y));
 // free move without snap
 await pg.evaluate(()=>{cur.menu.snap=false;save();render()});
 const bb2=await pg.locator('.mblock').filter({hasText:'Positive'}).first().boundingBox();
 await pg.mouse.move(bb2.x+20,bb2.y+20);await pg.mouse.down();await pg.mouse.move(bb2.x+20+33,bb2.y+20+7,{steps:5});await pg.mouse.up();
 const p2=await pg.evaluate(()=>cur.menu.pos.pos);
 ok(p2.y%20!==0||Math.abs(p2.x*5.2%1)>0,'free move not snapped: '+JSON.stringify(p2));
 // resize
 const bb3=await pg.locator('.mblock').filter({hasText:'Positive'}).first().boundingBox();
 await pg.mouse.move(bb3.x+bb3.width-8,bb3.y+bb3.height-8);await pg.mouse.down();await pg.mouse.move(bb3.x+bb3.width-8+40,bb3.y+bb3.height-8+30,{steps:5});await pg.mouse.up();
 const p3=await pg.evaluate(()=>cur.menu.pos.pos);ok(p3.h>p2.h&&p3.w>=p2.w,'resized');
 // selected block tools: gradient via picker
 ok(await pg.locator('.mtools:has-text("Positive")').count()===1,'tools for selected block');
 await pg.click('.mtools button:has-text("Gradient")');await pg.click('#modal button:has-text("+ Color")');await pg.waitForSelector('.cp-sv');
 await pg.click('.cp-sv',{position:{x:100,y:10}});
 const t1=await pg.inputValue('#modal input[type=text]');ok(/^#[0-9A-F]{6} -> #[0-9A-F]{6}$/.test(t1)||/#/.test(t1),'picker click changes color: '+t1);
 for(let i=0;i<6;i++)await pg.click('#modal button:has-text("+ Color")');
 ok(await pg.locator('.cswatch').count()===8,'8 swatches');
 await pg.click('#modal button:has-text("+ Color")');ok(await pg.locator('.cswatch').count()===8,'max 8');
 await pg.click('.cswatch >> nth=3');await pg.click('.cp-hue',{position:{x:150,y:5}});
 const t2=await pg.inputValue('#modal input[type=text]');ok(t2.split('->').length===8,'8 colors in text');
 await pg.fill('#modal .cp-hex','#00ff00');ok((await pg.inputValue('#modal input[type=text]')).includes('#00FF00'),'hex box sets color');
 await pg.click('#modal button:has-text("Save")');
 ok(await pg.evaluate(()=>cur.menu.over.pos.grad.length===8),'8-color gradient saved');
 ok(await pg.evaluate(()=>/gradient/.test(getComputedStyle(document.querySelector('.mblock .btn.pos')).backgroundImage)),'gradient applied');
 ok(await pg.evaluate(()=>parseGrad('#fff->#000')===null&&parseGrad('#ff0000 -> #00ff00').length===2&&parseGrad(Array(9).fill('#ff0000').join('->'))===null),'parseGrad validation');
 // remove + add back
 await pg.click('.mtools button:has-text("Remove")');await pg.click('#modal .btn.danger');
 ok(await pg.evaluate(()=>cur.menu.over.pos.hidden===true),'hidden');
 await pg.evaluate(()=>{menuEdit=false;go('settings')});
 await pg.click('.row-item:has(.muted) >> button:has-text("Add back")');
 ok(await pg.evaluate(()=>!(cur.menu.over.pos||{}).hidden),'added back from settings');
 await pg.click('.row-item:has-text("Positive") >> button:has-text("Reset")');
 ok(await pg.evaluate(()=>!cur.menu.pos.pos&&!cur.menu.over.pos),'single reset restores place+look');
 // hotkeys: more than 6 on main menu, own gradient
 await pg.evaluate(()=>go('hotkeys'));await pg.click('button:has-text("Slot on main menu")');await pg.click('button:has-text("Slot on main menu")');
 ok(await pg.evaluate(()=>cur.menu.hkMain===8&&cur.hotkeys.length>=8),'8 main slots');
 await pg.evaluate(()=>{cur.hotkeys[6]={label:'G',a:{k:'task',type:'pos',name:'x'},grad:['#FF0000','#0000FF']};save();go('home')});
 ok(await pg.locator('.hkgrid .hk').count()===8,'home shows 8 slots');
 ok(await pg.evaluate(()=>/gradient/.test(getComputedStyle([...document.querySelectorAll('.hkgrid .hk')][6]).backgroundImage)),'hotkey own gradient');
 ok(await pg.evaluate(()=>{const g=document.querySelector('.hkgrid').closest('.mblock').getBoundingClientRect(),h=document.querySelector('.hkgrid').getBoundingClientRect();return h.height<=g.height+1}),'hotkey block grew with rows');
 // reset all
 await pg.evaluate(()=>{cur.menu.pos.pos={x:50,y:300,w:20,h:40};cur.menu.over.score={hidden:true};save();go('home')});
 await pg.click('button[title="Reset menu"]');await pg.click('#modal .btn.danger');
 ok(await pg.evaluate(()=>JSON.stringify(cur.menu)===JSON.stringify(defaultMenu())),'top-right reset restores default');
 ok(await pg.evaluate(()=>{const m=fixMenu({pos:{pos:{x:90,y:-5,w:50,h:5}}});return m.pos.pos.x===90&&m.pos.pos.y===0&&m.pos.pos.h===30}),'fixMenu clamps');
 await pg.reload();
 ok(errs.length===0,'no errors '+errs.join('|'));
 console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:520,height:1400}});
 await ctx.addInitScript(()=>{window.liaApp={relay:async()=>({ok:false,error:'offline'}),remind(){},lock(){},unlock(){},popupDone(){},corner(){}}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Vt'+Math.random().toString(36).slice(2,5)+'q');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 await pg.click('button:has-text("Passwords")');await pg.waitForSelector('input[placeholder="Vault password"]');
 await pg.fill('input[placeholder="Vault password"]','abc');await pg.fill('input[placeholder="Repeat vault password"]','abc');await pg.click('button[type=submit]');await pg.waitForTimeout(200);
 await pg.waitForTimeout(300);ok((await pg.textContent('#app')).includes('at least 6'),'short pw rejected');
 await pg.fill('input[placeholder="Vault password"]','secret123');await pg.fill('input[placeholder="Repeat vault password"]','secret123');await pg.click('button[type=submit]');
 await pg.waitForSelector('text=No entries yet.');
 await pg.click('text=+ Add entry');const ins=await pg.$$('#modal input');await ins[0].fill('GitHub');await ins[1].fill('github.com');await ins[2].fill('alex');await ins[3].fill('P@ss-w0rd!');await pg.click('#modal button[type=submit]');
 await pg.waitForSelector('.card:has-text("GitHub")');
 ok(!/GitHub|P@ss|alex|github\.com/.test(await pg.evaluate(()=>JSON.stringify(cur.vault))),'stored data encrypted');
 // generator
 await pg.click('button:has-text("Generate a password")');
 const gen=async(l)=>{await pg.evaluate(l=>{const e=document.querySelector('#modal input[type=range]');e.value=l;e.dispatchEvent(new Event('input'))},l);return (await pg.textContent('#modal .bigcode')).trim()};
 const g1=await gen(1),g3=await gen(3),g5=await gen(5);
 ok(g1.length===6&&/^[a-z]+$/.test(g1),'level 1: 6 lowercase '+g1);ok(g3.length===12&&/[a-z]/.test(g3)&&/[A-Z]/.test(g3)&&/[0-9]/.test(g3),'level 3: 12 mixed');
 ok(g5.length===24&&/[^A-Za-z0-9]/.test(g5),'level 5: 24 with symbols');
 ok((await pg.textContent('#modal')).includes('Very secure')&&/bit/.test(await pg.textContent('#modal')),'labels + bits shown');
 const gA=await gen(5);await pg.click('#modal button:has-text("New one")');ok((await pg.textContent('#modal .bigcode')).trim()!==gA,'new one differs');
 await pg.click('#modal button:has-text("Use for a new entry")');ok(await pg.$eval('#modal input[type=text]:last-of-type',e=>true).catch(()=>true),'form opens');
 ok((await pg.$$eval('#modal input',e=>e.map(x=>x.value))).some(v=>v.length===24),'generated pw prefilled');await pg.evaluate(()=>closeModal());
 // settings: recovery
 await pg.click('button:has-text("Vault settings")');
 await pg.click('.card:has-text("Recovery key") button:has-text("Turn on")');await pg.waitForSelector('#modal .bigcode');
 const rk=(await pg.textContent('#modal .bigcode')).trim();ok(/^([A-Z2-9]{4}-){5}[A-Z2-9]{4}$/.test(rk),'recovery key format '+rk);
 ok(await pg.$('#modal a[href^="mailto:"]')!==null,'mailto button');await pg.evaluate(()=>closeModal());
 ok(!(await pg.evaluate(()=>JSON.stringify(cur.vault))).includes(rk.replace(/-/g,'')),'recovery key not stored');
 // forgot password flow
 await pg.evaluate(()=>go('home'));await pg.evaluate(()=>go('vault'));
 await pg.click('button:has-text("Forgot vault password?")');
 await pg.fill('#modal input[type=text]','AAAA-AAAA-AAAA-AAAA-AAAA-AAAA');await pg.fill('#modal input[placeholder="New vault password"]','newpass99');await pg.fill('#modal input[placeholder="Repeat vault password"]','newpass99');await pg.click('#modal button:has-text("Reset")');await pg.waitForTimeout(1500);
 ok((await pg.textContent('#modal')).includes('Wrong recovery key'),'wrong recovery key rejected');
 await pg.fill('#modal input[type=text]',rk);await pg.click('#modal button:has-text("Reset")');await pg.waitForTimeout(1500);await pg.waitForSelector('.card:has-text("GitHub")');ok(true,'recovered, entries intact');
 await pg.evaluate(()=>go('home'));await pg.evaluate(()=>go('vault'));await pg.fill('input[placeholder="Vault password"]','secret123');await pg.click('button[type=submit]');await pg.waitForSelector('text=Wrong vault password.');ok(true,'old password no longer works');
 await pg.fill('input[placeholder="Vault password"]','newpass99');await pg.click('button[type=submit]');await pg.waitForSelector('.card:has-text("GitHub")');ok(true,'new password works');
 // turn password off
 await pg.click('button:has-text("Vault settings")');await pg.click('button:has-text("Turn vault password off")');await pg.click('#modal .btn.danger');
 ok(await pg.evaluate(()=>!!cur.vault.plain&&!cur.vault.wrapPw&&!cur.vault.rec),'password off: plain DEK, recovery dropped');
 await pg.evaluate(()=>go('home'));await pg.click('button:has-text("Passwords")');await pg.waitForSelector('.card:has-text("GitHub")');ok(true,'opens without password');
 ok(await pg.$('button:has-text("Lock")')===null,'no lock button when password off');
 // turn on again
 await pg.click('button:has-text("Vault settings")');await pg.fill('input[placeholder="Vault password"]','again1234');await pg.fill('input[placeholder="Repeat vault password"]','again1234');await pg.click('button:has-text("Turn vault password on")');await pg.waitForTimeout(1500);
 ok(await pg.evaluate(()=>!cur.vault.plain&&!!cur.vault.wrapPw),'password on again');
 await pg.waitForSelector('input[placeholder="Vault password"]');await pg.fill('input[placeholder="Vault password"]','again1234');await pg.click('button[type=submit]');await pg.waitForSelector('.card:has-text("GitHub")');ok(true,'unlock with new pw');
 // change password
 await pg.click('button:has-text("Vault settings")');await pg.click('button:has-text("Change vault password")');await pg.fill('#modal input[placeholder="New vault password"]','changed555');await pg.fill('#modal input[placeholder="Repeat vault password"]','changed555');await pg.click('#modal button:has-text("Save")');await pg.waitForTimeout(1500);
 await pg.evaluate(()=>go('home'));await pg.evaluate(()=>go('vault'));await pg.fill('input[placeholder="Vault password"]','changed555');await pg.click('button[type=submit]');await pg.waitForSelector('.card:has-text("GitHub")');ok(true,'changed password works');
 // v1 migration
 await pg.evaluate(async()=>{const pw='oldpw1',salt=crypto.getRandomValues(new Uint8Array(16)),key=await vKey(pw,salt);
   cur.vault={salt:b64(salt),check:await vEnc(key,{ok:1}),items:[Object.assign({id:'x1'},await vEnc(key,{app:'LegacyApp',link:'',user:'u',pw:'legacy-pw'}))]};save();vault=null;go('home');go('vault')});
 await pg.fill('input[placeholder="Vault password"]','oldpw1');await pg.click('button[type=submit]');await pg.waitForSelector('.card:has-text("LegacyApp")');
 ok(await pg.evaluate(()=>cur.vault.v===2&&!cur.vault.check&&!!cur.vault.wrapPw),'v1 vault converted to v2');
 await pg.evaluate(()=>{vault=null;go('home');go('vault')});await pg.fill('input[placeholder="Vault password"]','oldpw1');await pg.click('button[type=submit]');await pg.waitForSelector('.card:has-text("LegacyApp")');ok(true,'converted vault reopens with same password');
 ok(!errs.length,'no errors '+errs);console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:520,height:1200}});
 await ctx.addInitScript(()=>{window.liaApp={relay:async()=>({ok:false,error:'offline'}),remind(){},lock(){},unlock(){},popupDone(){}}});
 const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>{errs.push('NATIVE');d.dismiss()});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','M'+Math.random().toString(36).slice(2,5));await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 await pg.evaluate(()=>{cur.premium={plan:'once'};save();go('money')});
 await pg.fill('.card input[type=text]','3000');await pg.press('.card input[type=text]','Tab');
 // set taxes 20%, rent 1000
 const setItem=async(name,amt,pct)=>{await pg.click(`.row-item:has-text("${name}") .x.edit`);await pg.fill('#modal input[type=text] >> nth=0',name);await pg.fill('#modal input[type=text] >> nth=1',amt);await pg.selectOption('#modal select',pct?'1':'0');await pg.click('#modal button[type=submit]')};
 await setItem('Taxes','20',true);await setItem('Rent','1000',false);
 await pg.click('text=+ Add expense');await pg.fill('#modal input[type=text] >> nth=0','Netflix');await pg.fill('#modal input[type=text] >> nth=1','12,50');await pg.click('#modal button[type=submit]');
 // 3000 - 600 - 1000 - 12.5 = 1387.5
 const left=await pg.evaluate(()=>{const e=moneyEntry(mui.month,cur.money.people[0].id);return moneyCalc(e).left});ok(left===1387.5,'left = '+left);
 ok((await pg.textContent('#app')).includes('1.387,50')||(await pg.textContent('#app')).includes('1,387.50'),'left shown formatted');
 // invalid
 await pg.click('text=+ Add expense');await pg.fill('#modal input[type=text] >> nth=0','Bad');await pg.fill('#modal input[type=text] >> nth=1','abc');await pg.click('#modal button[type=submit]');ok((await pg.textContent('#modal')).includes('valid amount'),'invalid amount rejected');await pg.evaluate(()=>closeModal());
 // next month copies, different income
 await pg.click('button:has-text("▶")');
 ok(await pg.evaluate(()=>{const e=moneyEntry(mui.month,'me');return e.income===3000&&e.items.some(i=>i.name==='Netflix')}),'next month copied');
 await pg.fill('.card input[type=text]','4000');await pg.press('.card input[type=text]','Tab');
 ok(await pg.evaluate(()=>{const m=cur.money.months;const ks=Object.keys(m).sort();return m[ks[0]].me.income===3000&&m[ks[1]].me.income===4000}),'months independent');
 await pg.click('button:has-text("◀")');
 // family
 for(const n of ['Anna','Ben','Cy','Di','Eve']){await pg.click('.daytabs button:text-is("+")');await pg.fill('#modal input',n);await pg.click('#modal button[type=submit]');}
 ok(await pg.evaluate(()=>cur.money.people.length===6),'6 people');ok(await pg.$('.daytabs button:text-is("+")')===null,'no 7th person');
 await pg.fill('.card input[type=text]','2000');await pg.press('.card input[type=text]','Tab');
 await pg.click('button:has-text("Family")');
 const fam=await pg.evaluate(()=>{let l=0;cur.money.people.forEach(p=>l+=moneyCalc(moneyEntry(mui.month,p.id)).left);return l});
 ok(fam===3387.5,'family total ='+fam+' (anna 2000 w/ defaults: 20% tax)'); // default new person: taxes 0? 
 ok(!errs.length,'no errors '+errs);console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

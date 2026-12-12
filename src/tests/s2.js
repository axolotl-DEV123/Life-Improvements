const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:520,height:1050}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file:///home/claude/life-improvements/index.html');
await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','A');await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
const r=await pg.evaluate(()=>['.btn.pos','.btn.neg','.btn.fire','.btn-teal','.hk','.btn.small','.btn-cyan'].map(s=>{const e=document.querySelector(s);if(!e)return s+':missing';const c=getComputedStyle(e);return s+' '+c.borderTopWidth+' '+c.backgroundRepeat+' '+c.animationName+' '+c.backgroundSize}));
console.log(r.join('\n'));
await pg.screenshot({path:'s2-dark.png'});await pg.waitForTimeout(3500);await pg.screenshot({path:'s2-dark2.png'});
await pg.evaluate(()=>{cur.settings.theme='light';render()});await pg.screenshot({path:'s2-light.png'});
console.log('errs',errs);await b.close()})();

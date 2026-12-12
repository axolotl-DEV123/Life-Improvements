const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:520,height:1500}});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Sh'+Math.random().toString(36).slice(2,5));await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 await pg.evaluate(()=>{menuEdit=true;menuSel='pos';render()});await pg.screenshot({path:'menu-edit.png'});
 await pg.click('.mtools button:has-text("Gradient")');await pg.click('#modal button:has-text("+ Color")');await pg.screenshot({path:'picker.png'});await b.close()})();

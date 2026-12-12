const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:724,height:1000}});
 await pg.goto('file:///home/claude/life-improvements/index.html');
 await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]','Sh'+Math.random().toString(36).slice(2,5));await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');
 await pg.screenshot({path:'home2.png'});await b.close()})();

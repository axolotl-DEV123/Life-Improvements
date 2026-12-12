// friends v2: two/three real app instances talk through the real relay.js with a fake ntfy
const { createRelay } = require('/home/claude/life-improvements/relay.js');
const { chromium } = require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log(c?'PASS':'FAIL',m)};
const topics={};let clock=1000;
const fakeFetch=async(url,init={})=>{const u=new URL(url);const topic=u.pathname.split('/')[1];
 if(init.method==='POST'){(topics[topic]=topics[topic]||[]).push({event:'message',time:clock++,message:init.body});return{ok:true,status:200,headers:new Map()}}
 return{ok:true,status:200,headers:{get:()=>null},text:async()=>(topics[topic]||[]).map(m=>JSON.stringify(m)).join('\n')}};
const relay=createRelay({fetch:fakeFetch});
(async()=>{
 const b=await chromium.launch();
 const mk=async name=>{const ctx=await b.newContext({viewport:{width:600,height:1400}});await ctx.exposeFunction('__relay',(op,args)=>relay.handle(op,args));await ctx.addInitScript(()=>{window.liaApp={relay:(op,args)=>window.__relay(op,args)}});
  const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push(e.message));await pg.goto('file:///home/claude/life-improvements/index.html');
  await pg.click('text=No account yet? Sign up');await pg.fill('input[type=text]',name);await pg.fill('input[type=password]','abcd');await pg.click('button[type=submit]');await pg.waitForSelector('.score');pg.nm=name;return pg};
 const sfx=Math.random().toString(36).slice(2,6);
 const A=await mk('Ali'+sfx),B=await mk('Bob'+sfx),C=await mk('Cat'+sfx),E=await mk('Eve'+sfx);
 const open=async p=>{await p.evaluate(()=>{ctx={};go('friends')});await p.waitForTimeout(400)};
 const refresh=async p=>{await p.evaluate(()=>refreshFriends());await p.waitForTimeout(300)};
 // A requests B
 await A.evaluate(()=>{cur.score=77;applyDelta(5,'Secret task');cur.friends.share=true;save()});
 await open(A);await A.evaluate(n=>addFriend(n),B.nm);await A.waitForTimeout(500);
 ok(await A.evaluate(()=>cur.friends.list[0].state)==='sent','A: request sent');
 // nothing readable before accept: B sees request only
 await open(B);await refresh(B);
 ok(await B.evaluate(()=>cur.friends.reqs.length===1&&cur.friends.reqs[0].from)===('Ali'+sfx),'B: request arrived');
 ok((await B.textContent('#app')).includes('wants to be your friend'),'B: request shown with accept button');
 ok(await B.evaluate(()=>cur.friends.list.length)===0,'B: not friends yet, nothing shared');
 ok(!JSON.stringify(topics).includes('Secret task'),'no plaintext in relay');
 await B.click('button:has-text("Accept")');await B.waitForTimeout(700);
 ok(await B.evaluate(()=>cur.friends.list[0].state)==='ok','B: accepted');
 await refresh(A);ok(await A.evaluate(()=>cur.friends.list[0].state)==='ok','A: sees acceptance');
 // A shares, B reads
 await A.evaluate(()=>{cur.friends.pub.at=0;friendTick()});await A.waitForTimeout(800);
 await refresh(B);
 const t1=await B.textContent('#app');ok(t1.includes('82')&&t1.includes('Secret task'),'B sees A score + action');
 ok(!JSON.stringify(topics).includes('Secret task')&&!JSON.stringify(topics).includes('"score"'),'relay holds only encrypted data');
 await refresh(A);ok(!(await A.textContent('#app')).includes('Score:'),'A sees nothing of B (B not sharing)');
 await B.evaluate(()=>{cur.score=5;cur.friends.share=true;cur.friends.acts=false;cur.friends.pub.at=0;save();friendTick()});await B.waitForTimeout(800);
 await refresh(A);const t2=await A.textContent('#app');ok(t2.includes('Score:')&&t2.includes('5'),'A sees B score after B shares');
 ok(await A.evaluate(()=>cur.friends.list[0].last.acts===null),'B hid actions');
 // safety codes match
 await refresh(A);await refresh(B);
 const ca=await A.evaluate(()=>cur.friends.list[0].code),cb=await B.evaluate(()=>cur.friends.list[0].code);ok(/^\d{3} \d{3}$/.test(ca)&&ca===cb,'safety codes equal: '+ca);
 // Eve cannot read: even knowing both names and the topics
 await E.evaluate(async([a,b2])=>{const k=await relayCall('friendKeygen');const r=await relayCall('friendRead',{priv:k.data.priv,pub:cur.myfake||k.data.pub});window.__r=r},[A.nm,B.nm]);
 ok(await E.evaluate(()=>window.__r.ok&&window.__r.data.length===0),'outsider reads nothing');
 // spoofed answer from wrong name ignored
 await open(C);await C.evaluate(n=>addFriend(n),A.nm);await C.waitForTimeout(500);
 const cid=await C.evaluate(()=>cur.friends.list[0].id);
 await E.evaluate(async([to,id])=>{const k=await relayCall('friendKeygen');await relayCall('friendSend',{to,msg:{t:'acc',id,from:'someoneelse',pub:k.data.pub}})},[C.nm,cid]);
 await refresh(C);ok(await C.evaluate(()=>cur.friends.list[0].state)==='sent','spoofed accept from another name ignored');
 // decline
 await refresh(A);ok(await A.evaluate(()=>cur.friends.reqs.length)===1,'A got C request');
 await open(A);await A.click('button:has-text("Decline")');await A.waitForTimeout(500);
 await refresh(C);ok(await C.evaluate(()=>cur.friends.list[0].state)==='declined','C sees declined');
 ok(await A.evaluate(()=>cur.friends.list.length)===1,'declined person not added');
 // remove
 await A.evaluate(()=>removeFriend(cur.friends.list[0]));await A.waitForTimeout(500);
 await refresh(B);ok(await B.evaluate(()=>cur.friends.list.length)===0,'B loses A after removal');
 // validation
 await open(A);await A.click('button:has-text("Add friend")');await A.fill('#modal input[type=text]','ali'+sfx);await A.click('#modal button[type=submit]');
 ok((await A.textContent('#modal')).includes('That is you'),'cannot add self');
 for(const p of [A,B,C,E])if(p.errs.length)console.log('ERRS',p.nm,p.errs);
 ok([A,B,C,E].every(p=>p.errs.length===0),'no page errors');
 console.log(fails?'FAILS '+fails:'ALL PASS');await b.close()})();

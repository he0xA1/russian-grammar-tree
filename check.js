// node check.js: data sanity (ids, examples, every pair of topics reachable without the trunk)
const assert=require("assert"),{TOPICS,LINKS,SENTENCES}=require("./data.js");
const ids=new Set(TOPICS.map(t=>t[0]));assert.equal(ids.size,TOPICS.length);
const adj={};ids.forEach(i=>adj[i]=[]);const seen=new Set;
for(const t of TOPICS){assert(t[1]===null||ids.has(t[1]),t[0]);assert(t[5].length>=2&&t[5].length%2===0,"examples "+t[0]);
 if(t[6])t[6].forEach(r=>assert.equal(r.length,t[6][0].length,"table "+t[0]));
 if(t[1]&&t[1]!=="grammar"){adj[t[0]].push(t[1]);adj[t[1]].push(t[0])}
 for(const w of [t[2],...t[5].filter((_,i)=>i%2==0),...(t[6]||[]).flat()])for(const x of w.replace(/[\[\]]/g,"").split(/[\s,.;:!?()\/-]+/)){
  const v=(x.match(/[аеёиоуыэюя]/gi)||[]).length;if(v>1&&!/['ё]/i.test(x))console.log("no stress:",t[0],x);
  if(/[^аеиоуыэюя]'/i.test(x))console.log("bad stress:",t[0],x)}}
for(const [a,b,w] of LINKS){assert(ids.has(a)&&ids.has(b)&&w,a+"-"+b);const k=[a,b].sort().join();assert(!seen.has(k),"dup "+k);seen.add(k);adj[a].push(b);adj[b].push(a)}
const linked=new Set(LINKS.flatMap(l=>l.slice(0,2)));for(const i of ids)if(i!=="grammar"&&!linked.has(i))console.log("no cross link:",i);
const q=["cases"],got=new Set(q);while(q.length)for(const n of adj[q.shift()])if(!got.has(n)){got.add(n);q.push(n)}
assert.equal(got.size,ids.size-1);
SENTENCES.forEach(s=>s[1].forEach(w=>w[1].forEach(i=>assert(ids.has(i),i))));
console.log(TOPICS.length,"topics",LINKS.length,"links ok");
const {EXAMS}=require("./exams.js");let qn=0;
for(const i of ids){const limb=!TOPICS.find(t=>t[0]===i)[1]||TOPICS.find(t=>t[0]===i)[1]==="grammar";assert.equal(!!EXAMS[i],!limb,"exam list "+i);if(limb)continue;
 assert.equal(EXAMS[i].length,5,i);const taught=TOPICS.find(t=>t[0]===i)[5].map(x=>x.replace(/[\[\]{}]/g,""));
 for(const q of EXAMS[i]){qn++;const p=q.split("|");assert.equal(p.length,3,q);assert.equal((p[0].match(/\{[^{}]+\}/g)||[]).length,1,q);
  if(taught.includes(p[0].replace(/[{}]/g,"")))console.log("already an example:",i,p[0]);
  if(!/^(stress|reduction|voicing|hard-soft)$/.test(i))for(const x of (p[0]+" "+p[2]).replace(/[{}]/g,"").split(/[\s,.;:!?()\/-]+/)){
   if((x.match(/[аеёиоуыэюя]/gi)||[]).length>1&&!/['ё]/i.test(x))console.log("no stress:",i,x);if(/[^аеиоуыэюя]'/i.test(x))console.log("bad stress:",i,x)}}}
for(const i in EXAMS)assert(ids.has(i),i);
console.log(qn,"exam questions ok");
const {TRICKY}=require("./tricky.js");let tn=0;
for(const i in TRICKY){assert(ids.has(i),i);for(const t of TRICKY[i]){tn++;assert.equal(t.length,2,i);for(const x of t.join(" ").replace(/[\[\]]/g,"").split(/[\s,.;:!?()\/+-]+/)){
 if((x.match(/[аеёиоуыэюя]/gi)||[]).length>1&&!/['ё]/i.test(x))console.log("no stress:",i,x);if(/[^аеиоуыэюя]'/i.test(x)&&/[а-я]/i.test(x))console.log("bad stress:",i,x)}}}
console.log(tn,"exceptions; without any:",[...ids].filter(i=>!TRICKY[i]).join(" "));

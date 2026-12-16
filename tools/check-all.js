// Base-wide check of all questions: long options, structure, repeated options, wrong options
// containing the answer, tags, repeated questions, same answer with a similar question.
// Usage (repo root): node tools/check-all.js report.txt
const vm=require("vm"),fs=require("fs");const c={};c.window=c;vm.createContext(c);
for(const f of fs.readdirSync("data/questions"))vm.runInContext(fs.readFileSync("data/questions/"+f,"utf8"),c);
const all=[];for(const t in c.QUESTIONS)for(const q of c.QUESTIONS[t])all.push(q);
const norm=s=>String(s).toLowerCase().replace(/ё/g,"е").replace(/[«»"'.,!?()\-–—:;]/g," ").replace(/\s+/g," ").trim();
const out={long:[],struct:[],dupopt:[],contains:[],tags:[],dupq:[],sameAnsSim:[]};
const seenQ=new Map();
for(const q of all){
  const id=`[${q.categories[0]} ${q.knownBy}] ${q.question} → ${q.correct}`;
  const W=q.wrong||{};
  for(const l of [1,2,3])if(!Array.isArray(W[l])||W[l].length!==3)out.struct.push(id+" level "+l);
  const opts=[q.correct,...[1,2,3].flatMap(l=>W[l]||[])];
  for(const o of opts)if(String(o).length>28)out.long.push(id+" :: "+o);
  const n=opts.map(norm);const set=new Set();for(const x of n){if(set.has(x))out.dupopt.push(id+" :: "+x);set.add(x);}
  const nc=norm(q.correct);
  for(const l of [1,2,3])for(const w of W[l]||[]){const nw=norm(w);if(nw.length>=3&&nc.length>=3&&nw!==nc&&(nw.includes(nc)||nc.includes(nw)))out.contains.push(id+` :: w${l} ${w}`);}
  if(!q.tags||!q.tags.length||q.tags.some(t=>/[а-яё]/i.test(t)))out.tags.push(id+" :: "+(q.tags||[]).join(","));
  const k=norm(q.question);if(seenQ.has(k))out.dupq.push(id+" == "+seenQ.get(k));else seenQ.set(k,id);
}
// same-answer pairs with similar question
const stop=new Set("какой какая какое какие как кто что в на из у с и по для к о от до за под это из этих называется называют называли называлась зовут звали был была было были самый самая самое году год".split(" "));
const words=s=>new Set(norm(s).split(" ").filter(w=>w.length>2&&!stop.has(w)).map(w=>w.slice(0,5)));
const byA=new Map();for(const q of all){const a=norm(q.correct).replace(/^(из|в|на) /,"");(byA.get(a)||byA.set(a,[]).get(a)).push(q);}
for(const [a,qs] of byA)if(qs.length>1)for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++){const A=words(qs[i].question),B=words(qs[j].question);let inter=0;for(const w of A)if(B.has(w))inter++;const sim=inter/Math.min(A.size,B.size||1);if(sim>=0.5)out.sameAnsSim.push(`${sim.toFixed(2)} | [${qs[i].categories[0]} ${qs[i].knownBy}] ${qs[i].question} || [${qs[j].categories[0]} ${qs[j].knownBy}] ${qs[j].question} → ${qs[i].correct}`);}
for(const k in out){console.log(`== ${k}: ${out[k].length}`);}
fs.writeFileSync(process.argv[2],Object.entries(out).map(([k,v])=>`== ${k} (${v.length})\n`+v.join("\n")).join("\n\n"));

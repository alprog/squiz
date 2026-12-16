// For each candidate answer: show old questions with the same answer, and old question texts naming it.
const vm=require('vm'),fs=require('fs');const c={};c.window=c;vm.createContext(c);
for(const f of fs.readdirSync('data/questions').filter(f=>f.endsWith(".js")))vm.runInContext(fs.readFileSync('data/questions/'+f,'utf8'),c);
const old=Object.values(c.QUESTIONS).flat();
const n=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[«»"]/g,'').trim();
const stem=w=>w.length<=4?w:w.slice(0,Math.max(4,w.length-2));
for(const a of process.argv.slice(2)){const out=[];
 for(const o of old){if(n(o.correct)===n(a))out.push('  = '+o.question);
  else{const aw=n(a).split(/[^a-zа-я0-9]+/).filter(w=>w.length>=3);const qw=n(o.question).split(/[^a-zа-я0-9]+/);
   if(aw.length&&aw.every(x=>qw.some(w=>w.startsWith(stem(x))&&Math.abs(w.length-x.length)<=3)))out.push('  ~ '+o.question);}}
 console.log(a+(out.length?'\n'+out.slice(0,6).join('\n'):'  OK'));}

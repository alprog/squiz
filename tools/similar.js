// Finds old questions most similar to each new question (stem overlap), to catch reworded duplicates.
const vm=require('vm'),fs=require('fs');const c={};c.window=c;vm.createContext(c);
for(const f of fs.readdirSync('data/questions').filter(f=>f.endsWith(".js")))vm.runInContext(fs.readFileSync('data/questions/'+f,'utf8'),c);
const old=Object.values(c.QUESTIONS).flat();
const st=s=>new Set(s.toLowerCase().replace(/ё/g,'е').split(/[^a-zа-я0-9]+/).filter(w=>w.length>3&&!/^(как|какой|какая|какое|какие|называется|называют|называются|зовут|звали|который|которая|которые|когда|чтобы|этого|самый|самая)$/.test(w)).map(w=>w.slice(0,5)));
const O=old.map(q=>({q,s:st(q.question)}));
fs.readFileSync(process.argv[2],'utf8').split('\n').filter(Boolean).forEach((l,i)=>{const f=l.split('|');const s=st(f[2]);let best=null,b=0;
 for(const o of O){let n=0;for(const w of s)if(o.s.has(w))n++;const j=n/Math.min(s.size,o.s.size||1);if(j>b){b=j;best=o;}}
 if(b>=0.5)console.log(`${(b).toFixed(2)} ${i+1} ${f[2]} [${f[4]}]\n     ${best.q.question} [${best.q.correct}]`);});

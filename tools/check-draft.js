// Draft line: known|cats|question|tags|correct|w1;w1;w1|w2..|w3..
const fs=require('fs');const c={},t={};let n=0;
for(const l of fs.readFileSync(process.argv[2],'utf8').split('\n')){if(!l.trim()||l[0]==='#')continue;
 const f=l.split('|');if(f.length!==8){console.log('F',l);continue}n++;
 c[f[0]]=(c[f[0]]||0)+1;const top=f[1].split(',')[0];t[top]=(t[top]||0)+1;
 const w=[f[5],f[6],f[7]].map(x=>x.split(';'));const all=w.flat();
 if(w.some(x=>x.length!==3)||new Set(all).size!==9||all.includes(f[4]))console.log('W',l.slice(0,90));
 if(/[A-Z]/.test(f[3])||/[а-я]/i.test(f[3]))console.log('TAG',f[3]);
 for(const a of [f[4],...all])if(a.length>28)console.log('LONG',a);}
console.log(n,JSON.stringify(c));console.log(JSON.stringify(t));

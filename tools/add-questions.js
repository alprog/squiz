// Merges draft lines into data/questions/<topic>.js, keeping the file sorted by knownBy (descending).
const vm=require('vm'),fs=require('fs');const [topic,draft]=process.argv.slice(2);
const f=`data/questions/${topic}.js`;const src=fs.readFileSync(f,'utf8');
const c={};c.window=c;vm.createContext(c);vm.runInContext(src,c);
let qs=[...c.QUESTIONS[topic]];
for(const l of fs.readFileSync(draft,'utf8').split('\n').filter(Boolean)){const [k,cats,question,tags,correct,w1,w2,w3]=l.split('|');
 if(cats.split(',')[0]!==topic)throw new Error('topic '+l);
 qs.push({knownBy:+k,categories:cats.split(','),question,tags:tags.split(','),correct,wrong:{1:w1.split(';'),2:w2.split(';'),3:w3.split(';')}});}
if(process.argv[4])qs=require(require('path').resolve(process.argv[4]))(qs);
const sorted=qs.map((q,i)=>[q,i]).sort((a,b)=>b[0].knownBy-a[0].knownBy||a[1]-b[1]).map(x=>x[0]);
const q=s=>"'"+String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'";const arr=a=>'['+a.map(q).join(', ')+']';
const head=src.slice(0,src.indexOf(`QUESTIONS.${topic} = [`));
let s=head+`QUESTIONS.${topic} = [\n`;let last=null;
for(const x of sorted){if(x.knownBy!==last){s+=`  // Known by ${x.knownBy}%\n`;last=x.knownBy;}
 s+=`  {\n    knownBy: ${x.knownBy},\n    categories: ${arr(x.categories)},\n    question: ${q(x.question)},\n    tags: ${arr(x.tags)},\n    correct: ${q(x.correct)},\n    wrong: {\n      1: ${arr(x.wrong[1])},\n      2: ${arr(x.wrong[2])},\n      3: ${arr(x.wrong[3])},\n    },\n  },\n`;}
fs.writeFileSync(f,s+'];\n');console.log(topic,c.QUESTIONS[topic].length,'->',sorted.length);

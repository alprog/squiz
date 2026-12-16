// Builds data/events/events.js from pipe drafts: year|month|knownBy|topics|place|event|tags
const fs=require('fs');const out='data/events/events.js';
const era=y=>y<500?'ancient':y<1500?'medieval':y<1900?'modernAge':y<2000?'century20':'century21';
let ev=[];
if(fs.existsSync(out)){const c={};c.window=c;require('vm').runInNewContext(fs.readFileSync(out,'utf8'),c);ev=c.EVENTS;}
const seen=new Set(ev.map(e=>e.event));
for(const f of process.argv.slice(2))for(const l of fs.readFileSync(f,'utf8').split('\n').filter(Boolean)){
  const [y,m,k,t,p,e,tg]=l.split('|');if(!tg)throw new Error('bad line '+l);
  if(seen.has(e))throw new Error('dup '+e);seen.add(e);
  const cats=[...t.split(','),era(+y),...(p?[p]:[]),'real'];
  const o={year:+y};if(+m)o.month=+m;Object.assign(o,{knownBy:+k,categories:cats,event:e,tags:tg.split(',')});ev.push(o);}
ev.sort((a,b)=>a.year-b.year||(a.month||0)-(b.month||0));
const q=s=>"'"+String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'";
const body=ev.map(e=>`  { year: ${e.year}, ${e.month?`month: ${e.month}, `:''}knownBy: ${e.knownBy}, categories: [${e.categories.map(q).join(', ')}], event: ${q(e.event)}, tags: [${e.tags.map(q).join(', ')}] },`).join('\n');
fs.mkdirSync('data/events',{recursive:true});
fs.writeFileSync(out,`// Dated events for the "which came first" mini-game.
// year: negative means BC. month: 1-12, only where it is reliably known (needed for close pairs).
// knownBy: rough share of players (%) who can place the event in the right decade (century for old events).
// categories: topic(s), era, place (optional), 'real' — same scheme as questions. tags: English, for images.
window.EVENTS = [
${body}
];
`);console.log('events',ev.length);

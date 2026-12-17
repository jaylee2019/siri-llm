import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
let s=readFileSync('trial/search/request.js','utf8');
function patch(a,b){assert.equal(s.split(a).length,2,a);s=s.replace(a,()=>b)}
// Reuse the upstream bounded session store. Discard images before persistence.
patch('io=3600*1e3,Vn=6,Yn=24,Qn=24e3,Zn=24e5','io=600000,Vn=3,Yn=12,Qn=12000,Zn=0');
function context(url,messages,feature){
 const id=Vt(url);
 const session={id:id||Pe(),resumed:!!id};
 if(feature!=='chat')return {session,messages};
 const last=messages.filter(m=>m.role==='user').at(-1);
 const phrase=last?.parts.filter(p=>p.type==='text').map(p=>p.text).join(' ').trim()||'';
 if(/^清[空除](?:所有)?(?:聊天)?上下文[。！!？?]*$/.test(phrase)){
  try{ro([]);return {session,messages,local:'已清空本模块的对话上下文。'}}
  catch{return {session,messages,local:'清空失败，请检查小火箭存储。'}}
 }
 const now=Date.now();
 const all=Object.entries(ao());
 const valid=all.filter(([k,v])=>Number.isFinite(v?.t)&&now>=v.t&&now-v.t<io&&Array.isArray(v.messages));
 if(all.length!==valid.length){try{ro(valid)}catch{}}
 if(messages.some(m=>m.role==='assistant'))return {session,messages};
 const resume=/^继续上次(?:对话)?[，,：:。\s]*/.exec(phrase);
 const matching=valid.find(([k])=>k===id);
 const hit=matching||(resume&&valid.sort((a,b)=>b[1].t-a[1].t)[0]);
 if(!hit&&resume)return {session,messages,local:'没有可继续的近期对话，请重新说明问题。'};
 if(resume&&last.parts.length===1&&phrase.length>resume[0].length)
  last.parts[0].text=phrase.slice(resume[0].length);
 return {session,messages:[...(hit?hit[1].messages:[]),...messages]};
}
const start=s.indexOf('function fr(e,t){'),end=s.indexOf('function gr(',start);
assert(start>0&&end>start);
s=s.slice(0,start)+context.toString()+s.slice(end);
patch('let{session:a,messages:c}=fr(globalThis.$request?.url,n.messages),l=nt(o),p=Date.now(),u=l.ok?', 'let{session:a,messages:c,local:localReply}=context(globalThis.$request?.url,n.messages,i),l=nt(o),p=Date.now(),u=localReply?{ok:true,kind:"text",text:localReply}:l.ok?');
patch('u.ok){let E=l.vision?c:ce(c,ae);void 0}', 'u.ok&&!localReply&&i==="chat"){lo(a.id,[...ce(c,ae),{role:"assistant",parts:[{type:"text",text:u.text}]}])}');
writeFileSync('trial/context/request.js',s);

import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const store=new Map(), calls=[], key='mock-key-00000000-1234';
const panel='https://oauth2-open.qianwen.com';
const ask='https://prod-yabuli.qianwen.com/v1/sessions/responses';
const body=JSON.stringify({input:[{type:'message',message:{role:'user',content:[{type:'text',text:'trial marker 139'}]}}]});
async function run(url,data,token){
 let web=url.startsWith(panel);
 let result=await new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('timeout')),2200);
 vm.runInNewContext(readFileSync('trial/'+(web?'web':'request')+'.js','utf8'),{
 $rocket:'2.2.93',$script:{type:'http-request',name:'test',startTime:Date.now()},
 $persistentStore:{read:k=>store.get(k)??null,write:(v,k)=>{store.set(k,v);return true}},
 $request:{url,method:data?'POST':'GET',headers:token?{'x-siri-token':token}:{},body:data},
 $httpClient:{post:(req,cb)=>{calls.push(req);cb(null,{status:200,headers:{'content-type':'application/json'}},JSON.stringify({choices:[{message:{content:'sample-answer'}}]}))}},
 $notification:{post(){}},$done:x=>{clearTimeout(timer);resolve(x.response)},console:{log(){}}
 },{timeout:1200})
 });
 return result;
}
const entry=await run(panel+'/gateway/oauth/banned');
assert.equal(entry.status,302);
const dest=new URL(entry.headers.Location);
const token=dest.searchParams.get('t');
const save=dest.origin+dest.pathname+'api/save';
assert.equal((await run(save,'{}','bad')).status,401);
assert.equal((await run(dest.href)).status,200);
let saved=await run(save,JSON.stringify({set:{Provider:'openai',OpenAIKey:key,OpenAIModel:'gpt-test'}}),token);
assert.equal(saved.status,200,saved.body.slice(0,120));
assert(!saved.body.includes(key));
let reply=await run(ask,body);
assert.equal(calls.length,1,reply?.body?.slice(0,180));
assert.equal(calls[0].url,'https://api.openai.com/v1/chat/completions');
assert.equal(calls[0].headers.Authorization,'Bearer '+key);
assert.equal(JSON.parse(calls[0].body).model,'gpt-test');
assert(calls[0].body.includes('trial marker 139'));
assert(reply.body.includes('sample-answer'));
assert(!JSON.stringify([...store]).match(/trial marker 139|sample-answer/));
assert.equal((await run(ask,'broken')).status,422);
store.set('JayTrialSettings',JSON.stringify({Provider:'relay',RelayKey:key,RelayURL:'https://example.org/v1',RelayModel:'dummy'}));
await run(ask,body);
assert.equal(calls.length,1);
console.log('OK panel, auth, masking, GPT chat, no history, invalid input, relay blocked');


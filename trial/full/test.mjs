import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const store=new Map(), calls=[], key='mock-key-00000000-1234';
const panel='https://oauth2-open.qianwen.com';
const ask='https://prod-yabuli.qianwen.com/v1/sessions/responses';
const body=JSON.stringify({input:[{type:'message',message:{role:'user',content:[{type:'text',text:'trial marker 139'}]}}]});
const fake = Buffer.alloc(33);
fake.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]);fake.writeUInt32BE(48,16);fake.writeUInt32BE(48,20);
const b64=fake.toString('base64');
let draw=false, badUrl=false;
function mock(req,cb){
 calls.push(req);
 const content=draw?{content:null,tool_calls:[{type:'function',function:{name:'generate_image',arguments:JSON.stringify({prompt:'a penguin',use_input_images:true})}}]}:{content:'sample-answer'};
 const result=req.url.includes('/images/')?{data:[badUrl?{url:'https://example.org/test.png'}:{b64_json:b64}]}:{choices:[{message:content}]};
 cb(null,{status:200,headers:{'content-type':'application/json'}},JSON.stringify(result));
}
async function run(url,data,token){
 let web=url.startsWith(panel);
 let result=await new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('timeout')),2200);
 vm.runInNewContext(readFileSync('trial/full/'+(web?'web':url===ask?'request':'image')+'.js','utf8'),{
 $rocket:'2.2.93',$script:{type:'http-request',name:'test',startTime:Date.now()},
 $persistentStore:{read:k=>store.get(k)??null,write:(v,k)=>{store.set(k,v);return true}},
 $request:{url,method:data?'POST':'GET',headers:token?{'x-siri-token':token}:{},body:data},
 $httpClient:{post:mock,get:mock},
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
let saved=await run(save,JSON.stringify({set:{Provider:'relay',RelayURL:'https://example.org/v1',EnableCompose:'0',EnableVision:'0',OpenAIKey:key,OpenAIModel:'gpt-test'}}),token);
assert.equal(saved.status,200,saved.body.slice(0,120));
assert(!saved.body.includes(key));
let reply=await run(ask,body);
assert.equal(calls.length,1,reply?.body?.slice(0,180));
assert.equal(calls[0].url,'https://api.openai.com/v1/chat/completions');
assert.equal(calls[0].headers.Authorization,'Bearer '+key);
assert.equal(JSON.parse(calls[0].body).model,'gpt-6-luna');
assert(calls[0].body.includes('trial marker 139'));
assert(reply.body.includes('sample-answer'));
assert(!JSON.stringify([...store]).match(/trial marker 139|sample-answer/));
assert.equal((await run(ask,'broken')).status,422);

const chat=JSON.parse(calls[0].body);
assert.equal(chat.reasoning_effort,'none');
assert(chat.tools.some(t=>t.function?.name==='generate_image'));
function request(group,content){
 return JSON.stringify({configuration:{response_configuration_group_id:group},input:[{type:'message',message:{role:'user',content}}]});
}
const text={type:'text',text:'write a note'};
const photo={type:'image_url',image_url:{url:'data:image/png;base64,'+b64}};
const composed=await run(ask,request('compose_none',[text]));
assert(composed.body.includes('sample-answer'));
assert(!JSON.parse(calls.at(-1).body).tools);
const vision=await run(ask,request('siri.visualIntelligenceCamera',[photo]));
assert(vision.body.includes('sample-answer'));
assert(calls.at(-1).body.includes(b64));
assert(!JSON.parse(calls.at(-1).body).tools);
draw=true;
for(const edit of [false,true]){
 const img=await run(ask,request('siri.multimodal.noRTI',edit?[text,photo]:[text]));
 const req=calls.at(-1);
 assert.equal(req.url,'https://api.openai.com/v1/images/'+(edit?'edits':'generations'));
 assert.equal(JSON.parse(req.body).model,'gpt-image-2.6-sunburst');
 assert.equal(JSON.parse(req.body).output_format,'jpeg');
 const url=img.body.match(/https:\/\/yabuli-sh-prod[^" ]+?\.png/)?.[0];
 assert(url,img.body.slice(-180));
 const local=await run(url);
 assert.equal(local.status,200);
 assert(Buffer.from(local.body).equals(fake));
 assert.equal(local.headers['Cache-Control'],'private, no-store');
}
badUrl=true;
await run(ask,body);
assert.equal(calls.length,9);
assert(calls.every(c=>c.url.startsWith('https://api.openai.com/v1/')&&c['auto-redirect']===false));
assert.equal([...store].filter(([k,v])=>k.startsWith('JayTrialImage_')&&v.length).length,1);
assert(!store.has('JayTrialSessions'));
badUrl=false;
const draft={Provider:'relay',RelayURL:'https://example.org/v1',ImageProvider:'relay',ImageModel:'not-real'};
const tested=await run(save.replace('/save','/draw'),JSON.stringify({values:draft,prompt:'test'}),token);
assert.equal(tested.status,200);
assert.equal(JSON.parse(tested.body).ok,true,tested.body.slice(0,160));
assert.equal(calls.at(-1).url,'https://api.openai.com/v1/images/generations');
assert.equal(JSON.parse(calls.at(-1).body).model,'gpt-image-2.6-sunburst');
assert(calls.every(c=>c.headers.Authorization==='Bearer '+key));
console.log('OK: panel, auth, key masking, provider lock, chat, compose, vision, image generation/edit, local image, blocked URL and no session storage');

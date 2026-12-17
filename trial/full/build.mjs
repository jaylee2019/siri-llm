// Run with node trial/full/build.mjs from fork root. Targets upstream 1.7.0 only.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function only(s,from,to){
 assert.equal(s.split(from).length,2,'Unexpected bundle: '+from);
 return s.replace(from,()=>to);
}
for(const kind of ['request','web','image']){
 let s=readFileSync('dist/SiriLLM.'+kind+'.js','utf8');
 // Reuse trial key, isolate image data from the upstream version.
 s=s.replace(/"SiriLLM(Settings|Sessions|PanelToken|Image_)?"/g,(_,x)=>'"JayTrial'+(x||'')+'"');
 const locked='Provider:"openai",OpenAIModel:"gpt-6-luna",ImageProvider:"openai",ImageModel:"gpt-image-2.6-sunburst",EnableChat:"1",EnableVision:"1",EnableCompose:"1",EnableAccount:"0",WebSearch:"0",LogLevel:"OFF",Timeout:"110"';
 if(kind!=='image'){
  const args=kind==='request'?'...et(globalThis.$argument),...nr()':'...xr(globalThis.$argument),...Ze()';
  s=only(s,args,args+','+locked);
 }
 // Do not allow other runtimes to bypass the Shadowrocket client guard.
 s=s.replaceAll('globalThis.$task.fetch(', '(()=>Promise.reject(Error("disabled")))(')
    .replaceAll('globalThis.fetch(', '(()=>Promise.reject(Error("disabled")))(');
 s=only(s,'globalThis.$httpClient[o](e,',`((o,e,cb)=>{
 const ok= (o==="post" && ["https://api.openai.com/v1/chat/completions","https://api.openai.com/v1/images/generations","https://api.openai.com/v1/images/edits"].includes(e.url)) ||
           (o==="get" && e.url==="https://api.openai.com/v1/models");
 if(!ok || typeof globalThis.$rocket==="undefined")return cb("GPT: endpoint blocked");
 e["auto-redirect"]=false;
 return globalThis.$httpClient[o](e,cb)
 })(o,e,`);
 if(kind==='image'){
  s=only(s,'D(z().LogLevel)','D("OFF")');
  s=only(s,'public, max-age=86400','private, no-store');
  s=only(s,'T({})}}H();','T({response:{status:404,headers:{},body:de}})}}H();');
 }
 if(kind==='web'){
  s=only(s,'draw:55','draw:105');
  s=only(s,'return{...ue(),...t}}function Ei','return{...ue(),...t,'+locked+'}}function Ei');
 }
 if(kind==='request'){
  s=only(s,'Ln=5,Mn=6','Ln=1,Mn=4');
  s=only(s,'t.some(s=>s.role==="assistant")?[]:co(o)','[]');
  s=only(s,'lo(a.id,[...E,{role:"assistant",parts:[{type:"text",text:u.text}]}])','void 0');
  const start=s.indexOf('if(!n)return S.warn('), end=s.indexOf('let{mode:r,contentKey:s,feature:i}=n;',start);
  assert(start>0 && end>start);
  s=s.slice(0,start)+'if(!n)return t({response:{status:422,headers:{"Content-Type":"text/plain"},body:"Unrecognized request"}});'+s.slice(end);
  const k=s.lastIndexOf('}catch(o){S.error(F(o)),e||uo(');
  assert(k>0 && s.endsWith('}}go();})();\n'));
  s=s.slice(0,k)+'}catch(o){t({response:{status:502,headers:{"Content-Type":"text/plain"},body:"GPT trial failed"}})}}go();})();\n';
 }
 writeFileSync('trial/full/'+kind+'.js',s);
}


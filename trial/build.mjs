// Run with node trial/build.mjs from fork root. Targets upstream 1.7.0 only.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function only(s,from,to){
 assert.equal(s.split(from).length,2,'Unexpected bundle: '+from);
 return s.replace(from,()=>to);
}
for(const kind of ['request','web']){
 let s=readFileSync('dist/SiriLLM.'+kind+'.js','utf8');
 // Isolate settings, panel auth and stats from existing installations.
 s=s.replace(/"SiriLLM(Settings|Sessions|PanelToken)?"/g,(_,x)=>'"JayTrial'+(x||'')+'"');
 const defaults='Provider:"openai",EnableVision:"0",EnableCompose:"0",EnableAccount:"0",WebSearch:"0",ImageProvider:"",LogLevel:"OFF"';
 const args=kind==='request'?'...et(globalThis.$argument),...nr()':'...xr(globalThis.$argument),...Ze()';
 s=only(s,args,defaults+','+args+',ImageProvider:"",LogLevel:"OFF"');
 // Restrict Shadowrocket HTTP client to exact OpenAI endpoints. No proxy URLs.
 s=only(s,'globalThis.$httpClient[o](e,',`((o,e,cb)=>{
 if(!((o==="post"&&e.url==="https://api.openai.com/v1/chat/completions")||
      (o==="get"&&e.url==="https://api.openai.com/v1/models")))return cb("GPT trial: endpoint blocked");
 e["auto-redirect"]=false;
 return globalThis.$httpClient[o](e,cb)
 })(o,e,`);
 if(kind==='request'){
  s=only(s,'t.some(s=>s.role==="assistant")?[]:co(o)','[]');
  s=only(s,'lo(a.id,[...E,{role:"assistant",parts:[{type:"text",text:u.text}]}])','void 0');
  const start=s.indexOf('if(!n)return S.warn('), end=s.indexOf('let{mode:r,contentKey:s,feature:i}=n;',start);
  assert(start>0 && end>start);
  s=s.slice(0,start)+'if(!n)return t({response:{status:422,headers:{"Content-Type":"text/plain"},body:"Unrecognized request"}});'+s.slice(end);
  const k=s.lastIndexOf('}catch(o){S.error(F(o)),e||uo(');
  assert(k>0 && s.endsWith('}}go();})();\n'));
  s=s.slice(0,k)+'}catch(o){t({response:{status:502,headers:{"Content-Type":"text/plain"},body:"GPT trial failed"}})}}go();})();\n';
 }
 writeFileSync('trial/'+kind+'.js',s);
}


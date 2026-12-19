// Public opt-in signup; no account creation, list access, email or other privileged operations.
const origins=new Set(["https://taflclub.com","https://www.taflclub.com"]);
const platforms=new Set(["android","ios","web"]),locales=new Set(["en","ru","es","de","fr","sv","nb","da","pl","uk"]),sources=new Set(["threads","instagram","reddit","facebook","x","discord","telegram","google","direct"]);
Deno.serve(async req=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"content-type, authorization, apikey"}:{})};
 const reply=(code:number,ok=false)=>new Response(JSON.stringify({ok}),{status:code,headers});
 if(!origins.has(origin))return reply(403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST"||!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return reply(405);
 try{
  // Bound request body before parsing.
  const reader=req.body?.getReader();if(!reader)return reply(400);
  let bytes=0;const chunks:Uint8Array[]=[];
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>2048){await reader.cancel();return reply(413)}chunks.push(value)}
  const raw=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){raw.set(chunk,offset);offset+=chunk.length}
  const data=JSON.parse(new TextDecoder().decode(raw));
  if(!data||typeof data!=="object"||Array.isArray(data)||typeof data.email!=="string"||data.consent!==true||typeof data.website!=="string"||!Array.isArray(data.platforms)||data.platforms.length<1||data.platforms.length>3||!data.platforms.every((p:unknown)=>typeof p==="string"&&platforms.has(p))||!locales.has(data.locale)||!sources.has(data.source))return reply(400);
  if(data.website)return reply(400);
  const email=data.email.trim().toLowerCase();if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return reply(400);
  const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),url=Deno.env.get("SUPABASE_URL");if(!key||!url)return reply(503);
  // Best-effort gateway address bucket; a separate global cap remains authoritative.
  const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"unknown").trim().slice(0,128);
  const hkey=await crypto.subtle.importKey("raw",new TextEncoder().encode(key),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const hash=Array.from(new Uint8Array(await crypto.subtle.sign("HMAC",hkey,new TextEncoder().encode("waitlist:"+ip))),b=>b.toString(16).padStart(2,"0")).join("");
  const r=await fetch(url+"/rest/v1/rpc/tafl_waitlist_join",{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({p_email:email,p_android:data.platforms.includes("android"),p_ios:data.platforms.includes("ios"),p_web:data.platforms.includes("web"),p_locale:data.locale,p_source:data.source,p_bucket:hash}),signal:AbortSignal.timeout(7000)});
  if(!r.ok)return reply(503);
  return (await r.json())===true?reply(200,true):reply(429);
 }catch{return reply(400)}
});

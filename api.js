// الاتصال بقاعدة البيانات الخارجية (Supabase)
async function supa(path,{method='GET',token,headers={},body}={}){
 const r=await fetch(CARD.supabaseUrl+path,{method,cache:'no-store',body,headers:{apikey:CARD.supabaseKey,...(token?{Authorization:'Bearer '+token}:{}),...headers}});
 const text=await r.text();let data=null;try{data=text?JSON.parse(text):null}catch{}
 if(r.status===429)throw Error('انتظر قليلًا ثم أعد المحاولة.');
 if(!r.ok){const code=data&&(data.error_code||data.code);
 const e=Error(code==='invalid_credentials'?'رمز الدخول غير صحيح.':code==='P0429'?'انتظر قليلًا ثم أعد المحاولة.':'تعذّر الاتصال بقاعدة البيانات. حاول مرة أخرى.');e.code=code;throw e}
 return data
}
const asJson=data=>({headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
async function signIn(password){
 return (await supa('/auth/v1/token?grant_type=password',{method:'POST',...asJson({email:CARD.slug+'@groom.invalid',password})})).access_token
}
async function api(method,data){
 if(method==='send'){
 await supa('/rest/v1/rpc/send_wish',{method:'POST',...asJson({p_event:CARD.slug,p_id:data.id,p_guest:data.guest,p_message:data.message,p_attendance:data.attendance})});
 return {saved:true}
 }
 const token=await signIn(data.password),rows=[];
 for(;;){
 const page=await supa('/rest/v1/wedding_replies?select=guest,message,attendance,created&event=eq.'+CARD.slug+'&order=created.desc,id&limit=500&offset='+rows.length,{token});
 rows.push(...page);if(page.length<500)return {rows}
 }
}
async function storedMedia(){
 const rows=await supa('/rest/v1/wedding_events?select=media&slug=eq.'+CARD.slug);
 return rows[0]?.media||{}
}
const fileURL=path=>CARD.supabaseUrl+'/storage/v1/object/public/wedding-media/'+path;
// الملف المرفوع من لوحة العريس له الأولوية، وإلا فملفات مجلد media
const present=path=>path?fetch(path,{method:'HEAD'}).then(r=>r.ok?path:'').catch(()=>''):'';
async function mediaSettings(){
 const wait=new Promise(done=>setTimeout(done,2500,{}));
 const stored=await Promise.race([storedMedia().catch(()=>({})),wait]),out={};
 for(const kind of ['intro','music','voice'])out[kind]=stored[kind]===undefined?await present(CARD.media[kind]):stored[kind]?fileURL(stored[kind]):'';
 return out
}
async function saveMedia(kind,file,password){
 const token=await signIn(password),media=await storedMedia(),old=media[kind];
 let path=false;
 if(file){
 path=CARD.slug+'/'+kind+'-'+Date.now()+(kind==='intro'?'.mp4':'.mp3');
 await supa('/storage/v1/object/wedding-media/'+path,{method:'POST',token,headers:{'Content-Type':kind==='intro'?'video/mp4':'audio/mpeg','cache-control':'max-age=31536000'},body:file})
 }
 const saved=await supa('/rest/v1/wedding_events?slug=eq.'+CARD.slug,{method:'PATCH',token,headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({media:{...media,[kind]:path}})});
 if(!saved?.length)throw Error('تعذر الحفظ');
 if(old)await supa('/storage/v1/object/wedding-media/'+old,{method:'DELETE',token}).catch(()=>{});
 return path?fileURL(path):''
}

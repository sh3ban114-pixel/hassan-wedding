'use strict';
function reader(payload){
 const get=id=>document.getElementById(id);
 const add=(root,tag,value)=>{const el=document.createElement(tag);el.textContent=value;root.append(el);return el};
 const date=t=>new Date(t).toLocaleString('ar-SA-u-ca-gregory',{timeZone:'Asia/Riyadh',dateStyle:'medium',timeStyle:'short'});
 const lock=()=>{get('page').replaceChildren();get('page').hidden=true;get('gate').hidden=false;get('login').reset();get('error').textContent=''};
 window.addEventListener('pagehide',lock);
 get('login').onsubmit=async e=>{
 e.preventDefault();const button=get('go');button.disabled=true;
 get('error').textContent='جاري فتح الملف…';
 try{
 if(!window.crypto?.subtle){get('error').textContent='افتح الملف في متصفح حديث أو عبر HTTPS.';return}
 const data=await unlock(payload,get('pass').value);
 const page=get('page');page.replaceChildren();
 const exit=add(page,'button','إقفال الملف');exit.onclick=lock;
 if(data.photo){const img=add(page,'img','');img.alt='العريس';img.src=data.photo}
 add(page,'h1',data.backup?'نسخة الردود الاحتياطية':data.heading);
 add(page,'h3',data.dateLine);
 const days=Math.floor((Date.now()-Date.parse(data.day+'T00:00:00+03:00'))/86400000);
 if(!data.backup&&days>0)add(page,'p','مضى على ليلة الزواج '+days+' يومًا');
 const rows=data.rows;
 add(page,'h2',data.backup?'جميع الردود':'كلمات من الأحبّة');
 add(page,'p','التهاني '+rows.filter(x=>x.message).length+'  •  تأكيدات الحضور '+data.yes+'  •  الردود '+data.count);
 add(page,'small','حُفظت في '+date(data.created));
 if(data.backup){
 const download=add(page,'button','تنزيل البيانات بصيغة JSON دون تشفير');
 download.onclick=()=>{if(!confirm('سيتمكن أي شخص معه ملف JSON من قراءة الردود. هل تريد تنزيله؟'))return;
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));link.download='replies.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)}
 }
 if(!rows.length)add(page,'p','لا توجد تهانٍ نصية في هذه النسخة.');
 for(const x of rows){
 const card=add(page,'article','');add(card,'h3',x.guest);
 if(x.message)add(card,'p',x.message);
 add(card,'small',(data.backup?x.attendance+' • ':'')+date(x.created))
 }
 get('login').reset();get('gate').hidden=true;page.hidden=false;window.scrollTo(0,0)
 }catch{get('error').textContent='تعذّر فتح الملف. تحقق من كلمة المرور وسلامة الملف.'}finally{button.disabled=false}
 }
}
function makePage(payload,font,backup){
 const title=backup?'نسخة الردود الاحتياطية':'ذكريات ليلة العمر';
 return `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:; script-src 'unsafe-inline'; form-action 'none'; base-uri 'none'"><title>${title}</title>
<style>@font-face{font-family:D;src:url(${font})}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at top,#34394c,#151824) fixed;color:#fff5df;font:18px/1.85 Tahoma,Arial;text-align:center}main{width:min(92%,650px);margin:auto;padding:6vh 0}#gate,article{border:1px solid #ddb77966;padding:26px 18px;background:#262937;border-radius:22px;margin:20px 0}#gate{margin-top:10vh;border-top:4px double #debe84;padding-block:55px}article{white-space:pre-wrap;overflow-wrap:anywhere}h1,h2,h3,button{color:#e4c68b;font-family:D,Tahoma;font-weight:400;margin:12px 0;line-height:1.5}h1{font-size:clamp(28px,6vw,43px)}h3{font-size:22px}input,button{display:block;font-size:17px;padding:12px 22px;border-radius:25px;margin:18px auto;max-width:100%;border:1px solid #dfc184}input{background:#191b29;color:white}button{background:#efd5a4;color:#222535;cursor:pointer}img{width:190px;mask-image:linear-gradient(black 70%,transparent)}small{color:#cfbea4}p{margin:10px 0}</style>
<main><div id="gate">✦<h1>${title}</h1><form id="login"><label>كلمة مرور الملف<input id="pass" required type="password"></label><button id="go">فتح الملف</button><p role="status" id="error"></p></form></div><div id="page" hidden></div></main>
<script>${derive.toString()}\n${unlock.toString()}\n(${reader.toString()})(${JSON.stringify(payload)})<\/script></html>`
}
async function asset(path,type){
 const response=await fetch(path);
 if(!response.ok)throw Error('تعذّر تحميل عناصر التصميم. حاول مرة أخرى.');
 return 'data:'+type+';base64,'+encode64(new Uint8Array(await response.arrayBuffer()))
}
let session=0;
function cleanup(){
 const a=$('#retry');if(a.href)URL.revokeObjectURL(a.href);a.removeAttribute('href');a.hidden=true;
 $('#secret').value=$('#repeat').value=$('#notice').textContent='';session++
}
$('#logout').addEventListener('click',cleanup);
async function createCopy(backup){
 const pass=$('#secret').value,note=$('#notice'),a=$('#retry'),current=session;
 if(!key||$('#board').hidden)return;
 if(!crypto.subtle){note.textContent='افتح اللوحة في متصفح حديث عبر HTTPS.';return}
 if(pass.trim().length<12||pass===key){note.textContent='اختر كلمة مرور من 12 حرفًا على الأقل تختلف عن رمز دخول العريس.';return}
 if(pass!==$('#repeat').value){note.textContent='كلمتا المرور غير متطابقتين.';return}
 $('#backup').disabled=$('#memories').disabled=true;
 if(a.href)URL.revokeObjectURL(a.href);a.hidden=true;
 note.textContent='جاري جلب أحدث الردود وتشفيرها…';
 try{
 const [{rows},font,photo]=await Promise.all([api('inbox',{password:key}),asset('fonts/display-bold.woff2','font/woff2'),backup?null:asset(CARD.photos.groom,'image/webp')]);
 if(!rows.length)throw Error('لم تصلك ردود بعد. يمكنك التصدير بعد وصول أول رد.');
 const wishes=rows.filter(x=>x.message).map(({guest,message,created})=>({guest,message,created}));
 const payload=await seal({heading:CARD.groom+' '+CARD.groomFamily,dateLine:CARD.hijri+'  ✦  '+CARD.gregorian,day:CARD.dinnerAt.slice(0,10),backup,photo,created:Date.now(),count:rows.length,yes:rows.filter(x=>x.attendance==='أؤكد حضوري').length,rows:backup?rows:wishes},pass);
 if(current!==session)return;
 const file=new Blob([makePage(payload,font,backup)],{type:'text/html;charset=utf-8'});
 a.href=URL.createObjectURL(file);a.download=backup?CARD.slug+'-backup-'+Date.now()+'.html':'index.html';a.hidden=false;a.click();
 note.textContent=backup?'جهزت النسخة المشفّرة لجميع الردود ('+rows.length+').':'جهز موقع الذكريات وفيه '+wishes.length+' تهنئة. احتفظ بكلمة المرور منفصلة عن الملف.';
 $('#secret').value=$('#repeat').value='';
 }catch(err){if(current===session)note.textContent=report(err)}finally{$('#backup').disabled=$('#memories').disabled=false}
}
$('#backup').onclick=()=>createCopy(true);
$('#memories').onclick=()=>createCopy(false);

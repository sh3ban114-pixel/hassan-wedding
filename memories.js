// صفحة الذكرى: تفتح النسخة المشفّرة المحفوظة في memory/data.json
const $=s=>document.querySelector(s);
const form=$('#unlock'),out=$('output');
const fmt=t=>new Date(t).toLocaleString('ar-SA-u-ca-gregory',{timeZone:'Asia/Riyadh',dateStyle:'medium',timeStyle:'short'});
async function load(password){
 const r=await fetch('memory/data.json',{cache:'no-store'});
 if(r.ok){
 try{return await unlock(await r.json(),password)}
 catch(e){throw e.name==='OperationError'?Error('رمز الدخول غير صحيح.'):e}
 }
 if(r.status!==404)throw Error('تعذّر فتح الذكرى. حاول مرة أخرى.');
 if(Date.now()<Date.parse(CARD.memoryAt))throw Error('تُحفظ الذكرى هنا تلقائيًا بعد ليلة الزواج.');
 return {created:Date.now(),live:true,...await api('inbox',{password})}
}
function show(data){
 const rows=data.rows,wishes=rows.filter(x=>x.message);
 $('.keep').textContent=CARD.groom+' '+CARD.groomFamily;
 $('#when').textContent=CARD.hijri+'　✦　'+CARD.gregorian;
 const days=Math.floor((Date.now()-Date.parse(CARD.dinnerAt.slice(0,10)+'T00:00:00+03:00'))/86400000);
 $('#since').textContent=days>0?'مضى على ليلة الزواج '+days+' يومًا':'';
 $('#stats').innerHTML='<span><b>'+rows.length+'</b>الردود</span><span><b>'+wishes.length+'</b>التهاني</span><span><b>'+rows.filter(x=>x.attendance==='أؤكد حضوري').length+'</b>تأكيد الحضور</span>';
 $('#rows').replaceChildren(...rows.map(x=>{
 const item=document.createElement('article');
 for(const [tag,value] of [['h3',x.guest],['p',x.message],['small',x.attendance+' • '+fmt(x.created)]]){if(!value)continue;const n=document.createElement(tag);n.textContent=value;item.append(n)}
 return item}));
 $('#saved').textContent=data.live?'عرض مباشر من قاعدة البيانات':'حُفظت تلقائيًا في '+fmt(data.created);
 form.reset();form.hidden=true;$('#book').hidden=false
}
form.onsubmit=async e=>{
 e.preventDefault();const btn=form.querySelector('button');btn.disabled=true;out.textContent='لحظة من فضلك…';
 try{show(await load(form.elements.password.value));out.textContent=''}
 catch(err){out.textContent=err instanceof TypeError?'تعذّر الاتصال بالموقع. تحقق من الشبكة وأعد المحاولة.':err.message}
 finally{btn.disabled=false}
};
const lock=()=>{$('#rows').replaceChildren();$('#book').hidden=true;form.hidden=false;form.reset()};
$('#close').onclick=lock;addEventListener('pagehide',lock);

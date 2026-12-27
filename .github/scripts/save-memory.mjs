// يحفظ الردود مشفّرة في memory/data.json بعد انتهاء الزواج
import fs from 'node:fs';
import vm from 'node:vm';
globalThis.window=globalThis;
for(const f of ['config.js','api.js','vault.js'])vm.runInThisContext(fs.readFileSync(f,'utf8'),{filename:f});
const file='memory/data.json',exists=fs.existsSync(file);
const stop=(message,code=0)=>{console.log((code?'::error::':'')+message);process.exit(code)};
const pass=process.env.GROOM_PASSWORD||'';
if(!pass)stop('أضف السر GROOM_PASSWORD من Settings ← Secrets and variables ← Actions',1);
if(pass.trim().length<12)stop('رمز العريس يجب ألا يقل عن 12 حرفًا، لأن ملف الذكرى المشفّر منشور للعامة',1);
let rows;
try{rows=(await api('inbox',{password:pass})).rows}
catch(e){stop('تعذّر جلب الردود: '+e.message,exists?0:1)}
if(Date.now()<Date.parse(CARD.memoryAt)&&process.env.SAVE_NOW!=='true')stop('الاتصال سليم. تُحفظ الذكرى تلقائيًا بعد '+CARD.memoryAt);
if(!rows.length)stop('لا توجد ردود لحفظها بعد');
if(exists){
 let old=null;try{old=await unlock(JSON.parse(fs.readFileSync(file,'utf8')),pass)}catch{}
 if(old&&old.rows.length>rows.length)stop('الذكرى المحفوظة أكمل من قاعدة البيانات، فلم تُستبدل');
 if(old&&JSON.stringify(old.rows)===JSON.stringify(rows))stop('الذكرى محفوظة ولا جديد')
}
fs.mkdirSync('memory',{recursive:true});
fs.writeFileSync(file,JSON.stringify(await seal({created:Date.now(),rows},pass)));
console.log('تم حفظ الذكرى مشفّرة');

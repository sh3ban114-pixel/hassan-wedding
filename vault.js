// تشفير وفك تشفير ملفات الذكرى
'use strict';
function encode64(data){
 let s='';
 for(let i=0;i<data.length;i+=24576)s+=String.fromCharCode(...data.subarray(i,i+24576));
 return btoa(s)
}
async function derive(pass,salt){
 const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(data,pass){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(pass,salt),new TextEncoder().encode(JSON.stringify(data)));
 return [salt,iv,new Uint8Array(ciphertext)].map(encode64)
}
async function unlock(data,pass){
 const [salt,iv,ct]=data.map(s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)));
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv},await derive(pass,salt),ct);
 return JSON.parse(new TextDecoder().decode(bytes))
}

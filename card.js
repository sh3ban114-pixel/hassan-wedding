// يضع بيانات config.js في الصفحة
(function(){
 const C=window.CARD;
 const fill=t=>t.replace(/\{(\w+)\}/g,(m,k)=>C[k]??m);
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=fill(el.dataset.t));
 document.querySelectorAll('[data-alt]').forEach(el=>el.alt=fill(el.dataset.alt));
 document.querySelectorAll('[data-photo]').forEach(el=>el.src=C.photos[el.dataset.photo]);
 document.querySelectorAll('[data-t="{host2}"],[data-t="{starts}"]').forEach(el=>el.hidden=!el.textContent);
 document.title=fill(document.documentElement.dataset.title);
 const map=document.querySelector('#map');if(map)map.href=C.map;
 const time=document.querySelector('.calendar');if(time)time.dateTime=C.dinnerAt.slice(0,10);
 const phones=document.querySelector('#phones');
 if(phones){for(const n of C.phones){const a=document.createElement('a');a.href='tel:'+n;a.textContent=n.replace(/^(\d{3})(\d{3})(\d{4})$/,'$1 $2 $3');phones.append(a)}phones.hidden=!C.phones.length}
 const cast=document.querySelector('.cast');
 if(cast){
 for(const [role,name,photo] of C.stars){
 const f=document.createElement('figure'),i=new Image(),c=document.createElement('figcaption'),s=document.createElement('small');
 i.src=photo;i.alt=role+' '+name;s.textContent=role;c.append(s,name);f.append(i,c);cast.append(f)
 }
 if(!C.stars.length){document.querySelector('#stars').remove();const a=document.querySelector('#toStars');a.id='toWishes';a.href='#wishes';a.textContent='هنّئ العريس　↓'}
 }
})();

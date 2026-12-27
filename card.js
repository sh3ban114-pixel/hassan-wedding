// يضع بيانات config.js في الصفحة
(function(){
 const C=window.CARD;
 const fill=t=>t.replace(/\{(\w+)\}/g,(m,k)=>C[k]??m);
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=fill(el.dataset.t));
 document.querySelectorAll('[data-alt]').forEach(el=>el.alt=fill(el.dataset.alt));
 document.querySelectorAll('[data-photo]').forEach(el=>el.src=C.photos[el.dataset.photo]);
 document.title=fill(document.documentElement.dataset.title);
 const map=document.querySelector('#map');if(map)map.href=C.map;
 const time=document.querySelector('.calendar');if(time)time.dateTime=C.dinnerAt.slice(0,10);
 const phones=document.querySelector('#phones');
 if(phones){for(const n of C.phones){const a=document.createElement('a');a.href='tel:'+n;a.textContent=n.replace(/^(\d{3})(\d{3})(\d{4})$/,'$1 $2 $3');phones.append(a)}phones.hidden=!C.phones.length}
})();

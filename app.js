const $=s=>document.querySelector(s);
if(window.IntersectionObserver){
 document.body.classList.add('motion');
 const view=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');view.unobserve(e.target)}}));
 document.querySelectorAll('section').forEach(s=>{
 [...s.children].forEach((el,i)=>el.style.setProperty('--delay',i*.12+'s'));
 s.querySelectorAll('label,.duo img,.cast figure').forEach((el,i)=>el.style.setProperty('--delay',(.22+i*.16)+'s'));view.observe(s)
 })
}
if($('#cover')){
 function enter(){
 const cover=$('#cover'),first=$('#father');
 if(!$('#chapters').hidden)return first.scrollIntoView();
 cover.classList.add('play');$('#chapters').hidden=false;
 try{let a=new AudioContext(),b=a.createBuffer(1,a.sampleRate*.7,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*.06*Math.sin(Math.PI*i/d.length)**2;let n=a.createBufferSource(),f=a.createBiquadFilter();f.frequency.value=2200;n.buffer=b;n.connect(f).connect(a.destination);n.start()}catch{}
 setTimeout(()=>first.scrollIntoView(),matchMedia('(prefers-reduced-motion: reduce)').matches?0:1900)
 }
 $('#letter').onclick=$('#open').onclick=enter;
 if(['#father','#invitation','#event','#stars','#wishes'].includes(location.hash)){$('#chapters').hidden=false;$(location.hash).scrollIntoView()}
 function tick(){
 let n=Math.ceil((Date.parse(CARD.dinnerAt)-Date.now())/1000);
 $('#clock').innerHTML=n<=0?'بارك الله لهما وجمع بينهما في خير':[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map((x,i)=>'<span><b>'+String(x).padStart(2,'0')+'</b>'+['يوم','ساعة','دقيقة','ثانية'][i]+'</span>').join('')
 }tick();setInterval(tick,1000);
 // بعد انتهاء الزواج يتحول قسم التهاني إلى ذكرى. للمعاينة قبل الموعد: ?preview=memory
 function turn(){
 if(Date.now()<Date.parse(CARD.memoryAt)&&!location.search.includes('preview=memory'))return;
 const box=$('#wishes');box.querySelector('.line').textContent=CARD.hijri;box.querySelector('h2').textContent='ذكريات ليلة العمر';
 box.querySelector(':scope>p').hidden=$('#reply').hidden=true;$('#thanks').hidden=false;$('#toWishes').textContent='ذكريات ليلة العمر　↓'
 }turn();setInterval(turn,60000)
}
const form=$('form'),out=$('output');
let key='',sendId=null;
function report(e){return e instanceof TypeError?'تعذّر الاتصال بالموقع. تحقق من الشبكة وأعد المحاولة.':e.message}
form.onsubmit=async e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(form));out.textContent='لحظة من فضلك…';
 const btn=form.querySelector('button');btn.disabled=true;
 try{
 if(form.id==='reply'){
 if(!data.guest.trim()||(!data.message.trim()&&data.attendance==='تهنئة فقط'))throw Error('اكتب اسمك وتهنئتك أو اختر حالة الحضور.');
 sendId??=crypto.randomUUID();const result=await api('send',{...data,id:sendId});if(result.saved){sendId=null;form.reset();out.textContent='وصلت رسالتك إلى صفحة '+CARD.groom+' الخاصة. شكرًا لك!'}
 }else{key=data.password;await refresh();form.reset();form.hidden=true;$('#board').hidden=false;out.textContent=''}
 }catch(err){out.textContent=report(err)}finally{btn.disabled=false}
};
async function refresh(){
 const {rows}=await api('inbox',{password:key});
 const yes=rows.filter(x=>x.attendance==='أؤكد حضوري').length;
 const wishes=rows.filter(x=>x.message).length;
 $('#stats').innerHTML='<span><b>'+rows.length+'</b>الردود</span><span><b>'+wishes+'</b>التهاني</span><span><b>'+yes+'</b>تأكيد الحضور</span>';
 $('#state').textContent=rows.length?'':'لم تصلك رسائل بعد.';
 $('#rows').replaceChildren();
 for(const x of rows){
 const item=document.createElement('article');
 for(const [tag,value] of [['h3',x.guest],['p',x.message],['small',x.attendance+' • '+new Date(x.created).toLocaleString('ar-SA',{timeZone:'Asia/Riyadh'})]]){
 const node=document.createElement(tag);node.textContent=value;item.append(node)}
 $('#rows').append(item)
 }
}
if($('#logout')){
 $('#refresh').onclick=()=>refresh().catch(e=>$('#state').textContent=report(e));
 $('#logout').onclick=()=>{key='';$('#rows').replaceChildren();$('#board').hidden=true;form.hidden=false;form.reset()};
 window.addEventListener('pagehide',()=>$('#logout').click())
}

if($('#intro')){
 const layer=$('#intro'),video=layer.querySelector('video'),button=$('#music');
 const sound=new Audio(),begin=$('#begin'),hear=$('#hear');
 sound.loop=true;sound.preload='auto';video.muted=true;
 const voice=new Audio(),listen=$('#listen');
 let ctx,gain,played=false,watcher;
 function prepareMix(){
 if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
 try{
 ctx=new (window.AudioContext||window.webkitAudioContext)();
 gain=ctx.createGain();gain.connect(ctx.destination);
 ctx.createMediaElementSource(sound).connect(gain);
 ctx.createMediaElementSource(voice).connect(ctx.destination);
 ctx.resume().catch(()=>{})
 }catch{gain=null}
 }
 function lower(active){
 const target=active ? .13 : 1;
 if(gain){gain.gain.setTargetAtTime(target,ctx.currentTime,active ? .06 : .25)}
 else sound.volume=target
 }
 let cue=0,follow=false;
 const cues=CARD.cues;
 const cancelFollow=()=>{follow=false};
 for(const type of ['wheel','touchmove','keydown'])window.addEventListener(type,cancelFollow,{passive:true});
 document.querySelectorAll('#chapters a').forEach(a=>a.addEventListener('click',cancelFollow));
 voice.ontimeupdate=()=>{
 if(voice.paused||!follow||cue>=cues.length||voice.currentTime<cues[cue][0])return;
 const selector=cues[cue++][1],el=$(selector);
 if(selector==='#invitation'||selector==='#event')el.scrollIntoView({block:'start'});
 else{
 const bounds=el.getBoundingClientRect();
 if(bounds.bottom>innerHeight-50||bounds.top<0)el.scrollIntoView({block:'center'});
 el.classList.add('narrated');setTimeout(()=>el.classList.remove('narrated'),selector==='#venue'?3200:11500)
 }
 };
 function stopVoice(){voice.pause();lower(false);listen.textContent='إعادة سماع الدعوة'}
 function playVoice(){
 if(!voice.src)return;
 prepareMix();voice.currentTime=0;cue=0;follow=true;
 voice.play().catch(()=>{lower(false);listen.textContent='استمع للدعوة'})
 }
 voice.onplaying=()=>{$('#stopRead').hidden=false;lower(true);listen.textContent='إيقاف التعليق'};
 voice.onpause=voice.onended=voice.onerror=()=>{$('#stopRead').hidden=true;lower(false);listen.textContent='إعادة سماع الدعوة'};
 document.getElementById("stopRead").onclick=stopVoice;
 listen.onclick=()=>{played=true;if(voice.paused)playVoice();else stopVoice()};
 function setupVoice(id){
 if(!id)return;
 voice.crossOrigin='anonymous';voice.src=id;voice.preload='auto';listen.hidden=false;
 if(!window.IntersectionObserver)return;
 watcher=new IntersectionObserver(([e])=>{
 if(e.intersectionRatio>=.65&&!played){
 played=true;
 if(!(manual&&(sound.paused||sound.muted)))playVoice()
 }
 },{threshold:[0,.65]});
 watcher.observe($('#spoken'))
 }
 let closed=false,started=false,manual=false;
 function closeIntro(){
 if(closed)return;
 closed=true;video.pause();layer.classList.add('leaving');
 setTimeout(()=>layer.hidden=true,650);$('main').inert=false;
 document.body.classList.remove('screening');
 if(!location.hash)$('#open').focus({preventScroll:true})
 }
 $('#skip').onclick=closeIntro;video.onended=closeIntro;video.onerror=closeIntro;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!layer.hidden)closeIntro()});
 function update(){
 const on=!sound.paused&&!sound.muted;
 button.textContent=on?'Ⅱ　إيقاف الموسيقى':'♫　تشغيل الموسيقى';
 hear.textContent=on?'كتم الموسيقى':'تشغيل الموسيقى';
 button.setAttribute('aria-pressed',String(on))
 }
 sound.onplay=sound.onpause=sound.onvolumechange=update;
 hear.onclick=()=>{manual=true;sound.muted=!sound.muted;if(sound.paused){sound.muted=false;sound.play().catch(update)}update()};
 button.onclick=()=>{prepareMix();manual=true;if(!sound.paused&&!sound.muted){sound.pause();if(!voice.paused)stopVoice();}else{sound.muted=false;sound.play().catch(update)}update()};
 function startMusic(){prepareMix();if(!manual&&sound.src&&sound.paused)sound.play().catch(update)}
 $('#open').addEventListener('click',startMusic);$('#letter').addEventListener('click',startMusic);
 async function playIntro(){
 if(closed||started)return;
 started=true;begin.hidden=true;
 try{
 if(sound.src&&!sound.error)await sound.play();
 }catch(e){
 if(e.name==='NotAllowedError'&&!closed){started=false;begin.hidden=false;return}
 }
 if(closed)return;
 hear.hidden=!sound.src;update();
 try{await video.play()}catch{if(!closed){sound.pause();sound.currentTime=0;started=false;begin.hidden=false;hear.hidden=true}}
 }
 begin.onclick=playIntro;
 if(location.hash)layer.hidden=true;else{$('main').inert=true;document.body.classList.add('screening')}
 mediaSettings().then(m=>{
 setupVoice(m.voice);
 if(m.music){sound.crossOrigin='anonymous';sound.src=m.music;button.hidden=false}
 if(m.intro&&!closed&&!location.hash&&$('#chapters').hidden){
 video.preload='auto';video.src=m.intro;
 video.addEventListener('canplay',playIntro,{once:true});
 video.load();setTimeout(()=>{if(!started&&!closed)begin.hidden=false},2800)
 }else closeIntro()
 }).catch(closeIntro)
}
if($('#media')){
 const panel=$('#media');
 panel.ontoggle=async()=>{
 if(!panel.open)return;
 let current={};try{current=await mediaSettings()}catch{}
 panel.querySelectorAll('[data-kind]').forEach(box=>{
 const kind=box.dataset.kind,field=box.querySelector('input'),player=box.querySelector('video,audio'),save=box.querySelector('.btn'),del=box.querySelector('.link'),note=box.querySelector('p');
 function preview(url){player.pause();player.hidden=!url;if(url)player.src=url;else{player.removeAttribute('src');player.load()}}
 del.hidden=!current[kind];
 if(!field.files.length)preview(current[kind]||'');
 field.onchange=()=>{const file=field.files[0];if(!file)return;preview(URL.createObjectURL(file));note.textContent='معاينة قبل الحفظ'};
 async function update(remove){
 const file=field.files[0];
 if(remove&&!confirm('إزالة الملف من الدعوة؟'))return;
 if(!remove&&(!file||file.size>50*1024*1024||!file.size||!file.name.toLowerCase().endsWith(kind==='intro'?'.mp4':'.mp3')||player.error)){note.textContent='اختر ملفًا صالحًا بالصيغة والحجم المحددين';return}
 save.disabled=del.disabled=true;note.textContent='جاري الحفظ…';
 try{
 const url=await saveMedia(kind,remove?null:file,key);
 field.value='';del.hidden=remove;preview(url);note.textContent=remove?'تمت الإزالة':'تم الحفظ في الدعوة';
 }catch{note.textContent='تعذر الحفظ. تحقق من الملف واتصالك ثم أعد المحاولة.'}
 finally{save.disabled=del.disabled=false}
 }
 save.onclick=()=>update(false);del.onclick=()=>update(true)
 })
 };
 $('#logout').addEventListener('click',()=>{panel.open=false;panel.querySelectorAll('audio,video').forEach(x=>x.pause());panel.querySelectorAll('input').forEach(x=>x.value='')})
}

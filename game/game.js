"use strict";
const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=items=>{
 let a=items.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
};
let ctx,muted=false;
const builtIn=playlist.map(x=>'music/'+x),uploads=new Map();
let current='',upcoming=[];
const bg=new Audio('music/01.mp3');
bg.loop=true;
let home=true,intro=false;
function music(inMenu){
 $('finale').hidden=true;
 delete man.dataset.mark;
 document.body.classList.remove('won','lost','closing');
 home=inMenu;intro=!home;document.body.classList.toggle('home',home);
 bg.pause();bg.loop=home;
 current=home?'music/01.mp3':builtIn[0];
 upcoming=shuffle([...builtIn.slice(1),...uploads.keys()]);
 bg.src=current;showTracks();
 levels();startSound()
}
bg.ontimeupdate=levels;
function fade(){if(intro&&!bg.paused&&bg.currentTime<5){levels();requestAnimationFrame(fade)}else levels()}
bg.onplaying=fade;
function levels(){bg.volume=$('volume').value/100*(!intro?1:.04+.96*Math.min(1,(bg.currentTime||0)/5));bg.muted=muted}
levels();
function startSound(){
 if(muted)return;
 ctx??=new AudioContext();ctx.resume();if(bg.paused)bg.play().catch(()=>{});
}
function nextTrack(){
 if(home)return;
 if(!upcoming.length){
  upcoming=shuffle([...builtIn,...uploads.keys()]);
  if(upcoming.length>1&&upcoming[0]===current)upcoming.push(upcoming.shift())
 }
 current=upcoming.shift();intro=false;bg.src=current;
 levels();showTracks();startSound()
}
bg.onended=nextTrack;
$('volume').oninput=levels;
$('sound').onclick=()=>{
 muted=!muted;levels();$('waves').setAttribute('d',muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19');startSound()
};
document.addEventListener('click',e=>{if(!e.target.closest('#sound'))startSound()});
const panel=$('track');
panel.style.cssText='font:14px/1.5 monospace;overflow-wrap:anywhere';
$('pick').textContent='Добавить свои треки';
function showTracks(){
 panel.replaceChildren();
 function row(name,label,action){
  const line=document.createElement('span'),title=document.createElement('span'),btn=document.createElement('button');
  line.style.cssText='display:flex;align-items:center;gap:12px;margin:8px 0';
  title.style.flex='1';title.textContent=name;
  btn.style.cssText='width:auto;margin:0;padding:7px 10px';btn.textContent=label;
  btn.onclick=action;btn.setAttribute('aria-label',label+' — '+name);line.append(title,btn);panel.append(line)
 }
 if(!home)row('▶ '+(uploads.get(current)?.name||decodeURIComponent(current.slice(6))),'Далее',nextTrack);
 panel.append('Свои треки играют вперемешку с игровыми до закрытия или обновления страницы.');
 if(uploads.size)row('Добавлено — '+uploads.size,'Убрать все',()=>removeTracks([...uploads.keys()]));
 for(const [url,f] of uploads)row(f.name,'Убрать',()=>removeTracks([url]))
}
function removeTracks(urls){
 const removed=new Set(urls);
 for(const url of removed)uploads.delete(url);
 upcoming=upcoming.filter(t=>!removed.has(t));
 if(removed.has(current))nextTrack();else showTracks();
 for(const url of removed)URL.revokeObjectURL(url)
}
$('pick').onclick=()=>$('files').click();
$('files').onchange=e=>{
 for(const file of e.target.files){
  if([...uploads.values()].some(f=>f.name===file.name&&f.size===file.size&&f.lastModified===file.lastModified))continue;
  const url=URL.createObjectURL(file);
  uploads.set(url,file);upcoming.push(url)
 }
 upcoming=shuffle(upcoming);e.target.value='';showTracks()
};
showTracks();
function noise(duration,freq,amp,delay=0){
 if(!ctx||muted)return;
 const b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+delay;
 s.buffer=b;f.frequency.value=freq;g.gain.setValueAtTime(amp*$('effects').value/100,t);g.gain.linearRampToValueAtTime(0,t+duration);
 s.connect(f).connect(g).connect(ctx.destination);s.start(t)
}
function cock(){noise(.095,3400,.6);noise(.12,1250,.72,.14);noise(.05,6700,.34,.19)}
let hp,round,ammo,pool,pile,card,misses,busy=false;
const man=$('man'),statusBox=$('status'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const idleSheet=new Image();
idleSheet.fetchPriority='low';idleSheet.src='idle.png';
const sheets=['dealer.png','idle.png','forms.png','verdict.png','reading.png','surprise.png'];
const decoded=new Map();
function prepareImage(src){
 if(!decoded.has(src)){
  const img=new Image();img.src=src;
  decoded.set(src,img.decode().then(()=>true,()=>false))
 }
 return decoded.get(src)
}
const gestures=[
 [[1,110],[4,1050],[1,120]],
 [[5,1450],[1,180]],
 [[1,150],[6,390],[7,1750],[6,250],[1,140]],
 [[1,140],[0,180],[1,120]]
];
let idleTimer,queue=[],previous=-1;
// Only props may cross the desk edge. All other poses stay behind it.
const deskProps={9:'sheet',12:'stamp',13:'book',14:'book',15:'book',16:'lift'};
function frame(n){
 $('seat').dataset.prop=deskProps[n]||'';
 man.style.backgroundImage='url("'+sheets[Math.floor(n/4)]+'")';
 man.style.backgroundPosition=(n%2?'100%':'0')+' '+(n%4>1?'100%':'0')
}
function pose(n){
 clearTimeout(idleTimer);
 frame(n);
 if(!busy&&!n&&!reduce)idleTimer=setTimeout(gesture,1900+Math.random()*1800)
}
function gesture(){
 if(busy||reduce||document.hidden||document.querySelector('dialog[open]'))return;
 if(!idleSheet.naturalWidth){pose(0);return}
 if(!queue.length){
  queue=shuffle(gestures.map((_,i)=>i));
  if(queue.at(-1)===previous)queue.unshift(queue.pop())
 }
 previous=queue.pop();
 const frames=gestures[previous];
 let i=0;
 function next(){
  if(busy)return;
  if(i===frames.length){pose(0);return}
  const [n,duration]=frames[i++];
  frame(n);idleTimer=setTimeout(next,duration)
 }
 next()
}
function resumeIdle(){
 if(busy)return;
 clearTimeout(idleTimer);frame(0);
 if(!document.hidden&&!document.querySelector('dialog[open]'))pose(0)
}
document.addEventListener('visibilitychange',resumeIdle);
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('toggle',resumeIdle));
pose(0);
const labs=$('labs');
let maxHP=5,blinkTimer;
for(let n=1;n<=6;n++){
 const label=document.createElement('label'),box=document.createElement('input');
 box.type='checkbox';box.name='lab';box.value=n;
 box.setAttribute('aria-label','Лабораторная № '+n);
 label.append('№ '+n,box);$('choices').append(label)
}
function health(){
 $('count').textContent=hp[1]+'/'+maxHP;
 ['you','him'].forEach((id,j)=>{
  const capacity=j?maxHP:5;
  $(id).setAttribute('aria-label',hp[j]+' из '+capacity+' HP');
  $(id).replaceChildren(...Array.from({length:capacity},(_,i)=>{
   const h=document.createElement('i');
   if(i>=hp[j])h.className='dead';
   if(i>=5)h.classList.add('extra');
   return h
  }))
 })
}
function previewHP(){
 const checked=labs.querySelectorAll(':checked').length;
 maxHP=5+checked;hp=[5,maxHP];health();
 $('bonus').textContent='Никита — '+maxHP+' HP'
}
labs.onchange=()=>{previewHP();noise(.08,2650,.25)};
function smile(){
 pose(10);
 if(!reduce)blinkTimer=setTimeout(()=>{
  pose(11);blinkTimer=setTimeout(smile,145)
 },2400+Math.random()*1900)
}
async function declaration(){
 labs.reset();previewHP();
 pose(1);
 await prepareImage('forms.png');
 prepareImage('reading.png');prepareImage('surprise.png');
 prepareReload();
 if(!reduce){
  pose(8);noise(.35,1700,.23);await wait(640);
  pose(9);noise(.28,2600,.24);await wait(540)
 }
 smile();labs.hidden=false;
 await new Promise(resolve=>{
  labs.onsubmit=e=>{
   e.preventDefault();previewHP();labs.inert=true;
   clearTimeout(blinkTimer);resolve()
  }
 });
 await readLabs(maxHP-5)
}
const reactions=[
 'Всё сам? Тогда ты мне сейчас поможешь с проверкой.',
 'Одну? Дай угадаю, ту самую, где надо было установить PostgreSQL?',
 'Две… А у кого списывал? Просто почерк знакомый.',
 'Ровно половина. Любишь баланс, я смотрю.',
 'Четыре?! А две остальные кому дал списать?',
 'Пять?! Погоди. А что случилось с шестой?',
 'ВСЕ ШЕСТЬ?!'
];
async function reactToLabs(count){
 const panel=$('labReaction'),shock=count===6;
 panel.classList.toggle('shock',shock);
 $('labQuote').textContent=reactions[count];
 if(shock){
  const marks=document.createElement('span');
  marks.textContent='5?!';$('labQuote').append(document.createElement('br'),'И ХОЧЕШЬ ОЦЕНКУ\u00a0',marks)
 }
 const face=[20,23,20,23,21,22,22][count];
 panel.querySelector('.lecturerFace').style.backgroundPosition=(face%2?'82%':'17%')+' '+(face>21?'74%':'9%');
 const ready=await prepareImage('surprise.png');
 if(ready&&!reduce&&count>=4){
  pose(20);await wait(420);
  if(count>=5){pose(21);await wait(320)}
 }
 $('readingLine').hidden=true;
 pose(ready?face:10);
 if(shock&&!reduce){
  noise(.22,155,.63);noise(.075,1850,.32);
  man.animate([{scale:'1.19'},{scale:'1.06'},{scale:'1.11'},{scale:'1'}],{duration:380,easing:'steps(6)'})
 }
 const grin=ready&&!reduce&&count>=4?setTimeout(()=>pose(23),850):null;
 await new Promise(resolve=>{
  panel.addEventListener('close',resolve,{once:true});
  panel.showModal()
 });
 clearTimeout(grin)
}
async function countLabs(available){
 const names=['Первая…','Вторая…','Третья…','Четвёртая…','Пятая…','Шестая?!'];
 const line=$('readingLine');
 line.hidden=false;
 for(const [i,name] of names.entries()){
  if(available)pose(reduce?18:[16,17,18,17,18,18][i]);
  $('labIndex').textContent=(i+1)+' / 6';
  $('labNames').textContent=names.slice(0,i+1).join(' ');
  if(!reduce&&i%2===0)noise(.16,1900,.1);
  await wait([600,540,470,410,660,350][i])
 }
}
async function readLabs(count){
 const available=await prepareImage('reading.png');
 if(!reduce){
  pose(9);noise(.35,2400,.24);
  await labs.animate([
   {transform:'none'},
   {transform:'translate(-4%,-16%) scale(.62) rotate(3deg)'},
   {transform:'translate(-5%,-38%) scale(.32) rotate(5deg)',opacity:.15}
  ],{duration:320,easing:'steps(6)'}).finished
 }
 labs.hidden=true;labs.inert=false;labs.onsubmit=null;
 if(count===6){
  await countLabs(available)
 }else{
  if(available&&!reduce){
   pose(16);await wait(340);
   pose(17);noise(.26,2000,.14);await wait(580);
   pose(18);await wait(420)
  }
  pose(available?(count>0&&count<4?19:18):8);
  await wait(reduce?500:950);
 }
 await reactToLabs(count);
 if(!reduce){
  noise(.22,1800,.18);
  pose(1);await wait(260)
 }
}
let practical=false,hintTimer;
const cues=[
 'Дай определение, потом приведи пример из магазина.',
 'Какую операцию в этой модели проще всего выполнить?',
 'Попробуй объяснить на двух строках. Где могут возникнуть дубликаты?',
 'Какие данные придётся менять сразу в нескольких строках?',
 'Вспомни, что придётся обновлять при каждой вставке.',
 'Представь, что два клиента одновременно меняют один остаток.',
 'Оценка числа строк и фактическое число могут отличаться.',
 'Кто выполняет команду и к какому объекту нужен доступ?',
 'Что произойдёт, если между узлами пропадёт связь?',
 'Возьми студента и его группу. Как бы ты записал этот факт?',
 'Подумай, кто запускает этот код и в какой момент.'
];
function stopHints(){clearTimeout(hintTimer);$('aside').hidden=true;$('guide').hidden=true}
$('aside').onclick=stopHints;
function deal(){
 if(!pile.length)pile=shuffle(pool);
 card=pile.pop();round++;
 if(!ammo.length)ammo=shuffle([1,1,1,0,0,0]);
 let live=ammo.filter(Boolean).length,blank=ammo.length-live;
 $('ammo').innerHTML='БОЕВЫХ '+live+' <span>'+'<em class="live"></em>'.repeat(live)+'<em></em>'.repeat(blank)+'</span> '+blank+' ХОЛОСТЫХ';
 $('num').textContent='БИЛЕТ № '+String(round).padStart(2,'0');
 $('subject').textContent=practical?card.title:topics[card.t-1];
 $('reveal').textContent=practical?'Открыть редактор SQL':'Сверить ответ';
 $('play').querySelector('footer').hidden=practical;
 if(practical)practice.prepare(card);
 stopHints();
 hintTimer=setTimeout(()=>{
  const line='НИКИТА  /  '+(practical?card.hint:cues[card.t-1]);
  $('aside').textContent=line;$('aside').hidden=false;
  if(practical){$('guide').textContent=line;$('guide').hidden=false}
 },25000);
 $('question').textContent=card.q;
 $('question').style.fontSize=card.q.length>83?'clamp(15px,2.4dvh,22px)':'';
 $('play').hidden=false;statusBox.hidden=true;busy=false;pose(0);noise(.23,2100,.24)
}
async function reset(list,initialization){
 stopHints();busy=true;music(false);$('play').hidden=true;$('menu').disabled=true;
 pool=list;pile=[];ammo=[];round=0;misses=[];
 await declaration();
 prepareImage('player.png');
 await reloadGun();
 if(initialization){
  message('ЗАГРУЗКА SQL…');
  const error=await initialization;
  if(error){
   $('back').click();$('menu').disabled=false;
   $('loading').textContent='База недоступна. Повтори загрузку через сайт. '+error.message;
   $('loading').hidden=false;return
  }
  statusBox.hidden=true
 }
 $('menu').disabled=false;deal()
}
function message(s){statusBox.textContent=s;statusBox.hidden=false}

function gunFrame(n){
 $('gun').hidden=n<0;
 $('gun').dataset.frame=n
}
async function ending(won){
 const mark=won?'ЗАЧЁТ':'НЕЗАЧЁТ';
 statusBox.hidden=true;pose(won?1:10);
 document.body.classList.add(won?'won':'lost');
 $('seal').textContent=mark;
 await prepareImage('verdict.png');
 if(!reduce){
  await wait(540);
  pose(12);noise(.46,1700,.28);await wait(640);
  pose(13);await wait(won?550:850);
  pose(14);noise(.16,560,1.4);noise(.08,2400,.47,.02);
  $('scene').animate({transform:['translateY(0)','translateY(1.2%)','translateY(0)']},170);
  await wait(300);
 }
 pose(15);man.dataset.mark=mark;
 if(!reduce)await wait(1050);
 $('finale').hidden=false;
 if(!reduce){
  noise(.48,1850,.29);await wait(740);
  delete man.dataset.mark;pose(won?5:10);
  await wait(1380);
  document.body.classList.add('closing');
  if(!won){noise(.48,170,1.15);noise(.4,125,.9,.57)}
  await wait(won?680:1250)
 }
 finish()
}
async function fire(correct){
 if(home||busy||document.querySelector('dialog[open]'))return;
 stopHints();busy=true;startSound();$('play').hidden=true;$('menu').disabled=true;
 const target=correct?1:0,hit=ammo.pop();
 if(!correct)misses.push(card);
 message(correct?'ВАШ ВЫСТРЕЛ':'ХОД НИКИТЫ');
 pose(1);await wait(230);cock();
 if(correct){
  gunFrame(0);pose(0);await wait(250);gunFrame(1);await wait(230);gunFrame(2)
 }else{pose(2);await wait(480);pose(3)}
 await wait(670);
 if(hit){
 hp[target]--;health();if(hp[target]===2)prepareImage('verdict.png');
 noise(.13,6800,.95);noise(.46,880,1.8);noise(1,240,2.3);
 if(!reduce){
 $('flash').animate([{background:'#ffde9e',opacity:.83},{background:correct?'#ffe2a6':'#b00',opacity:.42,offset:.21},{opacity:0}],440);
 $('scene').animate({transform:['translateY(0)','translateY(4%)','translate(-1%,-2%)','translateY(1%)','translateY(0)']},310);
 if(correct){
  gunFrame(3);
  man.animate([{transform:'none'},{transform:'translateY(9%) rotate(9deg)'},{transform:'none'}],{duration:480,easing:'steps(6)'})
 }
 else $('damage').animate([{opacity:1},{opacity:0}],1200)
 }
 if(correct)pose(1);
 message(correct?'БОЕВОЙ  /  НИКИТА −1':'БОЕВОЙ  /  ВЫ −1')
 }else{noise(.07,5200,.5);noise(.14,1250,.38,.04);message('ХОЛОСТОЙ')}
 if(correct){
  await wait(155);gunFrame(2);await wait(135);gunFrame(1);await wait(105);gunFrame(0);await wait(105);gunFrame(-1)
 }else{await wait(500);pose(2)}
 if(hp.includes(0)){await ending(correct);$('menu').disabled=false;return}
 await wait(420);pose(1);await wait(400);
 $('menu').disabled=false;
 if(!ammo.length){$("menu").disabled=true;await reloadGun();$("menu").disabled=false}
 deal()
}
function finish(){
 statusBox.hidden=true;$('result').textContent=hp[1]?'НЕЗАЧЁТ':'ЗАЧЁТ';
 $('stats').textContent='Верных ответов — '+(round-misses.length)+' из '+round;
 $('errors').replaceChildren(...misses.map(c=>{
 let d=document.createElement('details'),s=document.createElement('summary');s.textContent=c.q;d.append(s,c.a);return d
 }));
 $('review').hidden=!misses.length;$('end').showModal()
}
$('topic').add(new Option('Все темы · '+cards.length,'0'));
topics.forEach((t,i)=>$('topic').add(new Option(t,i+1)));
$('menu').onclick=()=>{if(!busy)$('settings').showModal()};
$('reveal').onclick=()=>{
 if(practical){$('sqlExam').showModal();$('query').focus();return}
 stopHints();$('prompt').textContent=card.q;$('text').textContent=card.a;$('answer').showModal();$('answer').scrollTop=0
};
document.querySelectorAll('.close,.closeBottom').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('bad').onclick=()=>fire(false);$('good').onclick=()=>fire(true);
$('end').oncancel=e=>e.preventDefault();
$('review').onclick=()=>{$('end').close();reset([...new Set(misses)])};
function restart(){document.querySelector('dialog[open]')?.close();if(practical)return reset(practice.tasks);let t=+$('topic').value;reset(t?cards.filter(c=>c.t===t):cards)}
$('again').onclick=$('restart').onclick=restart;
document.onkeydown=e=>{
 if(home||busy||e.repeat||document.querySelector('dialog[open]'))return;
 if(practical){if(e.code==='KeyR')$('reveal').click();return}
 if(e.code==='Digit1')fire(false);if(e.code==='Digit2')fire(true);
 if(e.code==='KeyR')$('reveal').click()
};
$('begin').onclick=restart;
$('beginSQL').onclick=()=>{
 $('loading').hidden=true;practical=true;$('topic').parentElement.hidden=true;
 reset(practice.tasks,practice.load().catch(err=>err))
};
$('options').onclick=$('menu').onclick;
$('back').onclick=$('exit').onclick=()=>{
 document.querySelector('dialog[open]')?.close();busy=false;stopHints();practical=false;practice.dispose();$('topic').parentElement.hidden=false;
 $('play').hidden=true;statusBox.hidden=true;pose(0);music(true)
};
$('settings').addEventListener('beforetoggle',()=>{
 $('restart').textContent=home?'Начать теорию':'Начать заново'
});
document.addEventListener('pointerdown',e=>{if(home&&!e.target.closest('#begin,#restart,#sound'))startSound()});
document.addEventListener('keydown',e=>{if(home&&!e.repeat)startSound()});
bg.play().catch(()=>{});





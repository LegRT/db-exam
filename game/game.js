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
 document.body.classList.remove('won','lost');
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
idleSheet.src='idle.png';
const gestures=[
 [[1,110],[4,1050],[1,120]],
 [[5,1450],[1,180]],
 [[1,150],[6,390],[7,1750],[6,250],[1,140]],
 [[1,140],[0,180],[1,120]]
];
let idleTimer,queue=[],previous=-1;
function frame(n){
 man.style.backgroundImage=n>=4?'url("idle.png")':'';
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
function health(){
 ['you','him'].forEach((id,j)=>$(id).replaceChildren(...Array.from({length:5},(_,i)=>{
 const h=document.createElement('i');if(i>=hp[j])h.className='dead';return h
 })))
}
function deal(){
 if(!pile.length)pile=shuffle(pool);
 card=pile.pop();round++;
 if(!ammo.length)ammo=shuffle([1,1,1,0,0,0]);
 let live=ammo.filter(Boolean).length,blank=ammo.length-live;
 $('ammo').innerHTML='БОЕВЫХ '+live+' <span>'+'<em class="live"></em>'.repeat(live)+'<em></em>'.repeat(blank)+'</span> '+blank+' ХОЛОСТЫХ';
 $('num').textContent='БИЛЕТ № '+String(round).padStart(2,'0');
 $('subject').textContent=topics[card.t-1];
 $('question').textContent=card.q;
 $('question').style.fontSize=card.q.length>83?'clamp(15px,2.4dvh,22px)':'';
 $('play').hidden=false;statusBox.hidden=true;busy=false;pose(0);noise(.23,2100,.24)
}
async function reset(list){
 busy=true;music(false);$('play').hidden=true;$('menu').disabled=true;
 hp=[5,5];pool=list;pile=[];ammo=[];round=0;misses=[];health();await reloadGun();$('menu').disabled=false;deal()
}
function message(s){statusBox.textContent=s;statusBox.hidden=false}
const weapon=new Image();
weapon.src='player.png';
function gunFrame(n){
 $('gun').hidden=n<0;
 $('gun').dataset.frame=n
}
async function ending(won){
 statusBox.hidden=true;pose(1);
 document.body.classList.add(won?'won':'lost');
 $('finale').hidden=false;
 if(!reduce){
  if(won){
   noise(.4,1700,.24,.25);noise(.15,560,1.3,1.15);noise(.08,2400,.45,1.16)
  }else{
   noise(.5,150,1.4);noise(.45,130,1.2,.65);noise(.33,105,1,1.38)
  }
  await wait(won?2250:2550)
 }
 finish()
}
async function fire(correct){
 if(home||busy||document.querySelector('dialog[open]'))return;
 busy=true;startSound();$('play').hidden=true;$('menu').disabled=true;
 const target=correct?1:0,hit=ammo.pop();
 if(!correct)misses.push(card);
 message(correct?'ВАШ ВЫСТРЕЛ':'ХОД ЛЕКТОРА');
 pose(1);await wait(230);cock();
 if(correct){
  gunFrame(0);pose(0);await wait(250);gunFrame(1);await wait(230);gunFrame(2)
 }else{pose(2);await wait(480);pose(3)}
 await wait(670);
 if(hit){
 hp[target]--;health();noise(.13,6800,.95);noise(.46,880,1.8);noise(1,240,2.3);
 if(!reduce){
 $('flash').animate([{background:'#ffde9e',opacity:.83},{background:correct?'#ffe2a6':'#b00',opacity:.42,offset:.21},{opacity:0}],440);
 $('scene').animate({transform:['translateY(0)','translateY(4%)','translate(-1%,-2%)','translateY(1%)','translateY(0)']},310);
 if(correct){
  gunFrame(3);
  man.animate([{transform:'none'},{transform:'translateY(9%) rotate(9deg)'},{transform:'none'}],{duration:480,easing:'steps(6)'})
 }
 else $('flash').animate([{boxShadow:'inset 0 0 19vw #b30c00'},{boxShadow:'inset 0 0 0 transparent'}],1200)
 }
 if(correct)pose(1);
 message(correct?'БОЕВОЙ  /  ЛЕКТОР −1':'БОЕВОЙ  /  ВЫ −1')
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
 $('prompt').textContent=card.q;$('text').textContent=card.a;$('answer').showModal();$('answer').scrollTop=0
};
document.querySelectorAll('.close,.closeBottom').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('bad').onclick=()=>fire(false);$('good').onclick=()=>fire(true);
$('end').oncancel=e=>e.preventDefault();
$('review').onclick=()=>{$('end').close();reset([...new Set(misses)])};
function restart(){document.querySelector('dialog[open]')?.close();let t=+$('topic').value;reset(t?cards.filter(c=>c.t===t):cards)}
$('again').onclick=$('restart').onclick=restart;
document.onkeydown=e=>{
 if(home||busy||e.repeat||document.querySelector('dialog[open]'))return;
 if(e.code==='Digit1')fire(false);if(e.code==='Digit2')fire(true);
 if(e.code==='KeyR')$('reveal').click()
};
$('begin').onclick=restart;
$('options').onclick=$('menu').onclick;
$('back').onclick=$('exit').onclick=()=>{
 document.querySelector('dialog[open]')?.close();busy=false;
 $('play').hidden=true;statusBox.hidden=true;pose(0);music(true)
};
$('settings').addEventListener('beforetoggle',()=>{
 $('restart').textContent=home?'Начать экзамен':'Начать заново'
});
document.addEventListener('pointerdown',e=>{if(home&&!e.target.closest('#begin,#restart,#sound'))startSound()});
document.addEventListener('keydown',e=>{if(home&&!e.repeat)startSound()});
bg.play().catch(()=>{});





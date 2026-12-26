"use strict";
const $=id=>document.getElementById(id),wait=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=items=>{
 let a=items.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
};
let ctx,muted=false,tracks=playlist.map(x=>'music/'+x),index=0;
const bg=new Audio('music/01.mp3');
bg.loop=true;
let home=true,intro=false;
function music(inMenu){
 home=inMenu;intro=!home;document.body.classList.toggle('home',home);
 index=0;bg.pause();bg.loop=home;bg.src=home?'music/01.mp3':tracks[0];
 levels();startSound()
}
bg.ontimeupdate=levels;
function fade(){if(!home&&index===0&&!bg.paused&&bg.currentTime<5){levels();requestAnimationFrame(fade)}else levels()}
bg.onplaying=fade;
function levels(){bg.volume=$('volume').value/100*(!intro?1:.04+.96*Math.min(1,(bg.currentTime||0)/5));bg.muted=muted}
levels();
function startSound(){
 if(muted)return;
 ctx??=new AudioContext();ctx.resume();if(bg.paused)bg.play().catch(()=>{});
}
bg.onended=()=>{intro=false;index=(index+1)%tracks.length;bg.src=tracks[index];startSound()};
$('volume').oninput=levels;
$('sound').onclick=()=>{
 muted=!muted;levels();$('waves').setAttribute('d',muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19');startSound()
};
document.addEventListener('click',e=>{if(!e.target.closest('#sound'))startSound()});
$('pick').onclick=()=>$('files').click();
$('files').onchange=e=>{
 if(!e.target.files.length)return;
 tracks.forEach(t=>{if(t.startsWith('blob:'))URL.revokeObjectURL(t)});
 tracks=Array.from(e.target.files,f=>URL.createObjectURL(f));if(!home)music(false);$('track').textContent='Загружено треков — '+tracks.length;startSound()
};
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
function pose(n){man.style.backgroundPosition=(n%2?'100%':'0')+' '+(n>1?'100%':'0')}
setInterval(()=>{if(!busy&&!document.querySelector('dialog[open]')){pose(1);setTimeout(()=>{if(!busy)pose(0)},230)}},4100);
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
async function fire(correct){
 if(home||busy||document.querySelector('dialog[open]'))return;
 busy=true;startSound();$('play').hidden=true;$('menu').disabled=true;
 const target=correct?1:0,hit=ammo.pop();
 if(!correct)misses.push(card);
 message(correct?'ВАШ ВЫСТРЕЛ':'ХОД ЛЕКТОРА');
 pose(1);await wait(230);cock();
 if(correct){$('gun').hidden=false;pose(0)}else pose(2);
 await wait(480);if(!correct)pose(3);
 await wait(670);
 if(hit){
 hp[target]--;health();noise(.13,6800,.95);noise(.46,880,1.8);noise(1,240,2.3);
 if(!reduce){
 $('flash').animate([{background:'#ffde9e',opacity:.83},{background:correct?'#ffe2a6':'#b00',opacity:.42,offset:.21},{opacity:0}],440);
 $('scene').animate({transform:['translateY(0)','translateY(4%)','translate(-1%,-2%)','translateY(1%)','translateY(0)']},310);
 if(correct)man.animate([{transform:'none'},{transform:'translateY(9%) rotate(9deg)'},{transform:'none'}],{duration:760,easing:'steps(6)'});
 else $('flash').animate([{boxShadow:'inset 0 0 19vw #b30c00'},{boxShadow:'inset 0 0 0 transparent'}],1200)
 }
 if(correct)pose(1);
 message(correct?'БОЕВОЙ  /  ЛЕКТОР −1':'БОЕВОЙ  /  ВЫ −1')
 }else{noise(.07,5200,.5);noise(.14,1250,.38,.04);message('ХОЛОСТОЙ')}
 await wait(500);$('gun').hidden=true;if(!correct)pose(2);
 await wait(420);pose(1);await wait(400);
 $('menu').disabled=false;
 if(hp.includes(0)){finish();return}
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





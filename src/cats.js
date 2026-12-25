let catLayer=null,catMusic=null,catTimeout=null
function stopCatParty(){
 clearTimeout(catTimeout)
 catLayer?.remove()
 catLayer=null
 if(catMusic){catMusic.pause();catMusic.currentTime=0;catMusic=null}
}
function startCatParty(){
 stopCatParty()
 const order=A.cats.map((_,i)=>i)
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 const layer=document.createElement('div')
 layer.className='cat-storm'
 layer.setAttribute('aria-hidden','true')
 layer.style.setProperty('--cat-cols',matchMedia('(max-width: 700px)').matches?'4':'6')
 for(const [slot,i] of order.entries()){
  const picture=document.createElement('img')
  picture.src=A.cats[i]
  picture.alt=''
  picture.decoding='async'
  picture.style.setProperty('--cat-delay',Math.round(slot*85+Math.random()*140)+'ms')
  picture.style.setProperty('--cat-tilt',(Math.random()*12-6).toFixed(1)+'deg')
  layer.append(picture)
 }
 document.body.append(layer)
 catLayer=layer
 catMusic=new Audio(A.catMarch)
 catMusic.volume=.75
 const music=catMusic
 music.onended=()=>{if(catMusic===music)stopCatParty()}
 music.play().catch(()=>{if(catMusic===music)toast('Не удалось воспроизвести звук.')})
 catTimeout=setTimeout(stopCatParty,13500)
}

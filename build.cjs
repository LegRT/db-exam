const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8').replaceAll('\r','')
const src=k=>read('src/'+k)
const data={}
for(const file of fs.readdirSync('src').sort()){
 if(file.endsWith('.txt')||file.endsWith('.sql'))data[file.split('.')[0]]=src(file).trim()
}
// Keep the Markdown file authoritative. Only selected lines go into the offline build.
const kbLines=read('10_KB.md').split('\n')
data.kbQuotes={}
function kbLine(n){
 const line=kbLines[Number(n)-1]
 if(!line?.trim())throw Error('Нет определения в 10_KB.md, строка '+n)
 return line
}
for(const row of data.definitions.split('\n')){
 const [,selection]=row.split('|')
 if(!selection)continue
 for(const n of selection.split(','))data.kbQuotes[n]=kbLine(n)
}
const kbUrl=data.sources.split('\n').find(s=>s.startsWith('kb|')).split('|')[2]
data.knowledge=data.knowledge.replace(/^\{\{kb:([\d,]+)\}\}$/gm,(_,refs)=>{
 const ns=refs.split(',')
 const links=ns.map(n=>'[строка '+n+']('+kbUrl+'?plain=1#L'+n+')')
 const label=Number(ns[0])>=682?'Из нового конспекта · Маятин':'Из нового конспекта'
 return ['> **'+label+'** · '+links.join(' · '),...ns.map(kbLine)].join('\n')
})
const assets=JSON.parse(read('index.html').split('<script type="application/json" id="assets">')[1].split('</script>')[0])
assets.cats=fs.readdirSync('cats_pics').filter(name=>/\.(?:jpe?g|png)$/i.test(name)).sort().map(name=>'data:image/'+(name.toLowerCase().endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync('cats_pics/'+name).toString('base64'))
if(assets.cats.length<2)throw Error('Нужно хотя бы две фотографии котов')
assets.catMarch='data:audio/mp4;base64,'+fs.readFileSync('cat-march.m4a').toString('base64')
if(process.argv[2]==='--media'){
 const {slides,figures}=JSON.parse(read(process.argv[3]))
 if(slides.length!==11||slides.flat().length!==254||Object.keys(figures).length!==42)throw Error('Неполный комплект иллюстраций')
 Object.assign(assets,{slides,figures})
}
if(process.argv[2]==='--worker'){
 const js=fs.readFileSync(process.argv[3])
 new Function(js.toString())
 assets.worker=js.toString('base64')
}
const lectureCount=data.lectures.split('\n').length
assets.refs=Object.fromEntries(Object.entries(assets.refs).filter(([id])=>+id<=lectureCount))
assets.slides=assets.slides.slice(0,lectureCount)
if(fs.existsSync('src/objection_sprites.json')){
 assets.objSprites=JSON.parse(src('objection_sprites.json'))
}
if(fs.existsSync('chiks')){
 assets.chiks={}
 for(const file of fs.readdirSync('chiks').sort()){
  const m=file.match(/^Frame (\d+)\.svg$/)
  if(m){
   const svg=fs.readFileSync('chiks/'+file,'utf8').replace(/(<svg[^>]*>)\s*<rect width="\d+" height="\d+" fill="white"\/>/,'$1')
   assets.chiks[m[1]]=Buffer.from(svg,'utf8').toString('base64')
  }
 }
}
// Use the same task IDs and names as the portable SQL lab.
const {tasks}=require('./sqlwars-lab/materials.mjs').material()
data.labTasks=tasks.map(({id,topic,name})=>({id,topic,name}))
const pack=JSON.stringify(assets)
const safe=s=>s.replaceAll('<','\\u003c')
const css=assets.font.map((f,i)=>"@font-face{font-family:Manrope;src:url(data:font/woff2;base64,"+f+") format('woff2');font-weight:200 800;font-display:swap;unicode-range:"+(i?"U+0400-052F,U+2116":"U+0000-03ff,U+2000-206F,U+20AC")+"}").join('')+(fs.existsSync('src/neon.woff2')?"@font-face{font-family:'Nothing You Could Do';src:url(data:font/woff2;base64,"+fs.readFileSync('src/neon.woff2').toString('base64')+") format('woff2');font-weight:400;font-display:swap}":"")
const themeBoot="(function(){var t='dark';try{t=localStorage.getItem('db-prep-theme')||'dark'}catch(e){}document.documentElement.dataset.theme=t;var d=document.getElementById('theme-dark'),l=document.getElementById('theme-light');if(t==='light'){if(d)d.media='not all';if(l)l.media='all'}})()"
const html='<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>Базы данных · Подготовка к экзамену</title><style>'+css+'</style><style id="theme-dark">'+src('style.css')+src('cats.css')+'</style><style id="theme-light" media="not all">'+src('light.css')+src('cats.css')+'</style><style>'+src('atlas.css')+src('algorithms.css')+src('start.css')+src('practicum.css')+'</style><script>'+themeBoot+'</script></head><body><aside id="side"></aside><div id="shell"><header id="bar"></header><main id="root"></main></div><dialog id="modal"></dialog><div id="toast" role="status"></div><script type="application/json" id="assets">'+safe(pack)+'</script><script>const RAW='+safe(JSON.stringify(data))+';\n'+['state','practice','visual','cleanslides','theory','reference','guides','jsonb','views','tickets','flappy','focus','sprint','cheat','match','detective','millionaire','objection','cats','atlas','algorithms','start','practicum','main'].map(x=>src(x+'.js')).join('\n')+'</script></body></html>'
new Function(html.split('<script>').pop().split('</script>')[0])
require('./pack-game.cjs')(assets,data)
fs.writeFileSync('index.html',html)
console.log('index.html · '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB')

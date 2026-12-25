const fs=require('node:fs')
const vm=require('node:vm')
const assert=require('node:assert/strict')

const html=fs.readFileSync('index.html','utf8')
const assets=JSON.parse(html.split('id="assets">')[1].split('</script>')[0])
const files=fs.readdirSync('cats_pics').filter(name=>/\.(?:jpe?g|png)$/i.test(name))
assert.equal(assets.cats.length,files.length)
assert.equal(new Set(assets.cats).size,files.length)
assert.match(assets.catMarch,/^data:audio\/mp4;base64,/)
assert.match(html,/data-act="catparty"/)

const layers=[],timers=[],sounds=[]
const element=()=>({children:[],style:{setProperty(){}},setAttribute(){},append(child){this.children.push(child)},remove(){this.removed=true}})
const context={
 A:assets,Math,
 document:{createElement:element,body:{append(layer){layers.push(layer)}}},
 matchMedia:()=>({matches:false}),
 Audio:class{constructor(src){assert.equal(src,assets.catMarch);sounds.push(this)}play(){this.played=true;return Promise.resolve()}pause(){this.paused=true}},
 setTimeout(fn,ms){timers.push({fn,ms});return timers.length},clearTimeout(){},toast(){throw Error('Audio playback failed')}
}
vm.createContext(context)
vm.runInContext(fs.readFileSync('src/cats.js','utf8'),context)
vm.runInContext('startCatParty()',context)
assert.equal(layers[0].children.length,files.length)
assert.equal(new Set(layers[0].children.map(image=>image.src)).size,files.length)
assert.equal(timers[0].ms,13500)
assert(sounds[0].played)
vm.runInContext('startCatParty()',context)
assert(layers[0].removed&&sounds[0].paused)
sounds[0].onended()
assert(!layers[1].removed)
sounds[1].onended()
assert(layers[1].removed&&sounds[1].paused)
console.log('OK · cats: '+files.length+' unique photos per launch, restart and cleanup')

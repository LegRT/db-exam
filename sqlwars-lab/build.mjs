import { gzipSync } from 'node:zlib'
import { build, transform } from 'esbuild'
import { readFileSync as read, writeFileSync as write, mkdirSync, copyFileSync as copy } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { execFileSync } from 'node:child_process'
import { material } from './materials.mjs'

const dist = 'dist'
mkdirSync(dist, { recursive: true })
const assets = JSON.parse(read('../index.html','utf8').split('id="assets">')[1].split('</script>')[0])
const content = material()
const data = { ...content, icons: assets.icons }
const plugin = {
  name: 'materials',
  setup(builder) {
    builder.onResolve({filter: /^course$/}, () => ({ path:'course', namespace:'local' }))
    builder.onLoad({filter: /.*/, namespace:'local'}, () => ({ contents: JSON.stringify(data), loader:'json' }))
  }
}
await build({
  entryPoints: ['src/lab.js','src/worker.js'], bundle:true, format:'esm',
  outdir:dist, external:['node:*'], target:'chrome120', plugins:[plugin], minify:false, legalComments:'inline'
})
const staticFiles=['manifest.json','lab.html','lab.css','inject.js','action.js','icon16.png','icon32.png','icon48.png','icon128.png']
for (const name of staticFiles)
  copy('src/'+name, dist+'/'+name)
for (const name of ['pglite.wasm','initdb.wasm','pglite.data'])
  copy('node_modules/@electric-sql/pglite/dist/'+name, dist+'/'+name)
for (const range of ['cyrillic','latin'])
  copy('node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-'+range+'-wght-normal.woff2',dist+'/'+range+'.woff2')

copy('node_modules/@fontsource/share-tech-mono/files/share-tech-mono-latin-400-normal.woff2',dist+'/share.woff2')
copy('node_modules/@fontsource-variable/orbitron/files/orbitron-latin-wght-normal.woff2',dist+'/orbitron.woff2')

const pkg = JSON.parse(read('package-lock.json','utf8'))
const licenses = [read('../LICENSE','utf8'),assets.license.slice(assets.license.indexOf('\nLucide'))]
for (const [dir, entry] of Object.entries(pkg.packages)) {
  if (!dir || entry.dev || dir.endsWith('pglite')) continue
  licenses.push(dir.slice(13)+' '+entry.version, read(dir+'/LICENSE','utf8'))
}
write(dist+'/LICENSES.txt',licenses.join('\n\n'))
// A clean in-memory cluster starts exercises without running initdb on every check.
const db = await PGlite.create()
const archive = await db.dumpDataDir('gzip')
await db.close()
write(dist+'/empty.tar.gz',new Uint8Array(await archive.arrayBuffer()))
const files=[...staticFiles,'lab.js','worker.js','share.woff2','orbitron.woff2','cyrillic.woff2','latin.woff2','pglite.wasm','initdb.wasm','pglite.data','empty.tar.gz','LICENSES.txt']
execFileSync('zip',['-q','-X','-FS','../SQLWars-Lab.zip',...files],{cwd:dist})
// The portable application opens from file://. It never fetches modules, fonts or WASM.
const bin = name=>read(dist+'/'+name)
const utf = name=>bin(name).toString('utf8')
const escapeScript = text=>text.replace(/<\/script/gi,'<\\/script')
const css = utf('lab.css').replace(/url\(([\w.-]+\.woff2)\)/g,(_,name)=>'url(data:font/woff2;base64,'+bin(name).toString('base64')+')')
const payload = Object.fromEntries(['pglite.wasm','initdb.wasm','pglite.data','empty.tar.gz'].map(name=>[
  name,(name.endsWith('.gz')?bin(name):gzipSync(bin(name),{level:9})).toString('base64')
]))
const portableWorker=await transform(utf('worker.js'),{
  format:'iife', define:{'import.meta.url':'self.location.href'},minify:true
})
const src = 'self.localFiles='+JSON.stringify(payload)+';\n'+portableWorker.code
const page = utf('lab.html')
  .replace('<link rel="stylesheet" href="lab.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="lab.js"></script>',()=>[
    '<script type="text/plain" id="local-worker">'+escapeScript(src)+'</script>',
    '<script type="text/plain" id="licenses">'+escapeScript(utf('LICENSES.txt'))+'</script>',
    '<script type="module">'+escapeScript(utf('lab.js'))+'</script>'
  ].join('\n'))
write('SQLWars.html',page)
console.log('Готово: dist/ и SQLWars-Lab.zip для Chrome, SQLWars.html для остальных браузеров')

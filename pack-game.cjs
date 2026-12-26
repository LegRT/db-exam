const fs=require('node:fs')
const {gzipSync}=require('node:zlib')

// Keep the SQL game independent of the offline reader's slides, audio and notes.
function packGame({worker,blobs},{labs,schema,extra,courses}){
 if(!worker||blobs.length!==3||!labs||!schema||!extra||!courses)throw Error('Missing course fixtures')
 fs.writeFileSync('game/course.json',JSON.stringify({labs,schema,extra,courses},null,1)+'\n')
 fs.writeFileSync('game/postgres.bin',gzipSync(JSON.stringify({worker,blobs}),{level:6}))
}
module.exports=packGame
if(require.main===module){
 const html=fs.readFileSync('index.html','utf8')
 packGame(JSON.parse(html.split('id="assets">')[1].split('</script>')[0]),JSON.parse(html.match(/const RAW=([^\r\n]+);/)[1]))
}

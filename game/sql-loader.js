// Unpack the course engine away from the UI thread, then hand over to its message handler.
self.onmessage=async({data})=>{
 try{
  const response=await fetch('postgres.bin')
  if(!response.ok)throw Error('PostgreSQL HTTP '+response.status)
  const stream=response.body.pipeThrough(new DecompressionStream('gzip'))
  const {worker,blobs}=await new Response(stream).json()
  const bytes=typeof Uint8Array.fromBase64==='function'
   ? Uint8Array.fromBase64(worker)
   : Uint8Array.from(atob(worker),c=>c.charCodeAt(0))
  const url=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}))
  try{importScripts(url)}finally{URL.revokeObjectURL(url)}
  await self.onmessage({data:{init:[...blobs,...data.init]}})
 }catch(e){postMessage({error:e.message})}
}

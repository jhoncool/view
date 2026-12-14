// Existing installations update at this URL. New viewers never register a worker.
const worker=self                                       ;
worker.addEventListener('install',event=>event.waitUntil(worker.skipWaiting()));
worker.addEventListener('activate',event=>event.waitUntil((async()=>{
 const prefix='fm1:'+worker.registration.scope+':';
 try{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith(prefix)).map(key=>caches.delete(key)));
 }finally{
  await worker.registration.unregister();
 }
})()));

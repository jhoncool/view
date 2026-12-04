// Generated inventory is scoped to one viewer release and this installation.


const worker = self                                       ;
const files=["./assets/boot-BWjUHO9J.js", "./assets/crops-service-electric-bb25bee8a707a016.svg", "./assets/crops-service-sewer-489d522e3a911d59.svg", "./assets/crops-service-water-f51ccbec54151286.svg", "./assets/experience-f9cc9d450bd2dc43.json", "./assets/facts-c0bb2c5c95867631.json", "./assets/floor-CxdGLpv2.js", "./assets/foundation-771331f840721638.json", "./assets/foundation-plan-d71bd079fa47429a.pdf", "./assets/images-embeds-1-194065355d7ef5da.svg", "./assets/images-house_2-7-92b997d81741cfe4.svg", "./assets/images-house_2-8-77e49d644ca92a57.svg", "./assets/masonry-ui-CJhVPk-C.js", "./assets/material-ledger-f2a22a503ee2c8a1.json", "./assets/materials-ui-OZwHJ5L7.js", "./assets/project-catalog-3ca41084c5b2bb03.json", "./assets/rebar-CPOB0mP6.js", "./assets/renderer-C3QmyMWc.js", "./assets/revision-embeds-1-eb691be6f8f3b7f1.svg", "./assets/revision-house_2-7-ec09c7f8091ad4fa.svg", "./assets/roof-ui-CG5GeHRV.js", "./assets/scans-embeds-1-cc5a12a4cbb18199.webp", "./assets/scans-house_2-7-569e508b2e86ed7c.webp", "./assets/scans-house_2-8-c2b5aab3b76f2988.webp", "./assets/services-5560051db82c559c.json", "./assets/services-ui-Xs4ekUaE.js", "./assets/shared-68e6qPtS.js", "./assets/shared-CrnPn5M3.js", "./assets/shared-DfvfUo-h.js", "./assets/sheets-ui-CpILJ8_B.js", "./assets/viewer-BY2AYBr2.css", "./assets/workspace-3M4OBPNe.js", "data/house/print-sheets/embeds-01-A3.pdf", "data/house/print-sheets/house_2-07-A3.pdf", "data/house/print-sheets/house_2-08-A3.pdf", "data/house/print-sheets/scans/embeds-01.webp", "data/house/print-sheets/scans/house_2-07.webp", "data/house/print-sheets/scans/house_2-08.webp", "data/house/revised-sheets/embeds-01-straight-A3.pdf", "data/house/revised-sheets/house_2-07-straight-A3.pdf", "index.html"],cacheName='fm1:'+worker.registration.scope+':'+"bd9de3fdc35cf5a227c89470f3bf59e9be408b9d65386dacfd4cd03d34190dd7";
const url=(file        )=>new URL(file,worker.registration.scope).href;
const readyKey=url('.fm-ready');
worker.addEventListener('install',event=>event.waitUntil(worker.skipWaiting()));
worker.addEventListener('activate',event=>event.waitUntil(worker.clients.claim()));
worker.addEventListener('message',event=>{
 const port=event.ports[0];
 if(!port||!['status','save'].includes(event.data))return;
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(cacheName);
   if(event.data==='save'){
    // addAll commits the complete inventory atomically, including the shell.
    await cache.addAll(files.map(file=>new Request(url(file),{cache:'reload'})));
    await cache.put(readyKey,new Response('ready'));
    for(const key of await caches.keys()){
     if(key.startsWith('fm1:'+worker.registration.scope+':')&&key!==cacheName)await caches.delete(key);
    }
   }
   port.postMessage({ready:!!await cache.match(readyKey)});
  }catch{port.postMessage({error:true});}
 })());
});
worker.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(worker.registration.scope))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const path=new URL(event.request.url).pathname;
  const shell=event.request.mode==='navigate'&&[url(''),url('index.html')].some(address=>new URL(address).pathname===path);
  const key=shell?url('index.html'):event.request;
  const hit=await cache.match(key);
  if(hit)return hit;
  try{return await fetch(event.request);}
  catch(error){
   // Keep a previously saved stage usable while a new release awaits download.
   for(const previous of await caches.keys()){
    if(!previous.startsWith('fm1:'+worker.registration.scope+':')||previous===cacheName)continue;
    const fallback=await (await caches.open(previous)).match(key);
    if(fallback)return fallback;
   }
   throw error;
  }
 })());
});

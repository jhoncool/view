// A single pointer publishes a complete, verified snapshot, including its shell.





const worker=self                                       ;
const files=[{"path":"./assets/boot-B1yYvZsC.js","size":27825,"hash":"4ac9c3c7e2f9f09abb86d65b9b1a408ab57e7750cc7085f98912967963aafcff","scan":false},{"path":"./assets/crops-ar-eave-2b5cbfba46e61b4d.svg","size":114621,"hash":"2b5cbfba46e61b4dca77b137049b60aea657845af2ed1fdccc04f4c2501f4c8e","scan":false},{"path":"./assets/crops-ar-ridge-2352f354db10860d.svg","size":114621,"hash":"2352f354db10860d611e63694d7a7b0e0c452c611d26b44ea0b16a17c8cd2aa2","scan":false},{"path":"./assets/crops-service-electric-bb25bee8a707a016.svg","size":142949,"hash":"bb25bee8a707a016b41e2ac6d2f41c03b9db25d2d641df196f90ba96cbd4c7af","scan":false},{"path":"./assets/crops-service-sewer-489d522e3a911d59.svg","size":226623,"hash":"489d522e3a911d5969e5a8043823b5b9c4691d2d760d63c7070ceab4b1042b1c","scan":false},{"path":"./assets/crops-service-water-f51ccbec54151286.svg","size":226624,"hash":"f51ccbec5415128614934e98eefc456e037e82cbbfcc6ebd44a51930ac17d008","scan":false},{"path":"./assets/experience-f9cc9d450bd2dc43.json","size":725572,"hash":"f9cc9d450bd2dc43e4a9052d162ecdfc50f9d872e24b97f0f3501a95ee65056d","scan":false},{"path":"./assets/facts-c0bb2c5c95867631.json","size":849660,"hash":"c0bb2c5c9586763144acc957deb062d9b8b960aee802e233124c947c2821903c","scan":false},{"path":"./assets/floor-CxdGLpv2.js","size":21813,"hash":"62de7b0eabfda212b656e4b15944a5c0dacf247473c7c0467982036d4564f994","scan":false},{"path":"./assets/foundation-771331f840721638.json","size":1210732,"hash":"771331f8407216381eb4e6959b63dd7e8f25f571db1e636489d6aa8f40223894","scan":false},{"path":"./assets/foundation-plan-7d6cc824a868ee38.pdf","size":58776,"hash":"7d6cc824a868ee38ae6884637f1155d9ae9db041df97bb287e035fe693136256","scan":false},{"path":"./assets/images-embeds-1-194065355d7ef5da.svg","size":142905,"hash":"194065355d7ef5dae0877918d3040d5cb484ca1ea63f85528f2924253805fd5d","scan":false},{"path":"./assets/images-house_1-12-2c8e94c022961530.svg","size":114575,"hash":"2c8e94c0229615301f2a7e02136de83d8badc2b22458f749c2bfe5b71d3ff34b","scan":false},{"path":"./assets/images-house_2-10-794fd783f658844c.svg","size":102238,"hash":"794fd783f658844c680c4613808d9b2eb30bc6bcbcfc1ee6d38ebcbdd52adbbd","scan":false},{"path":"./assets/images-house_2-11-3edcf982aeb40cd8.svg","size":26936,"hash":"3edcf982aeb40cd8f789a02b64f2ac86c6ad4417ec63d13316051325b1d76066","scan":false},{"path":"./assets/images-house_2-20-cd1659248636da0b.svg","size":138312,"hash":"cd1659248636da0bd3fc2ecce7928f47a519e0bf89ddf37f52a9f8f0c4fba7db","scan":false},{"path":"./assets/images-house_2-6-308ddd4dd59a7609.svg","size":26740,"hash":"308ddd4dd59a7609c265cabb8691126a2dfeaef37e1758a0d4611fc90accd0f7","scan":false},{"path":"./assets/images-house_2-7-92b997d81741cfe4.svg","size":226578,"hash":"92b997d81741cfe4140c641ca50362bd524637392ad3f44f316994632991d62d","scan":false},{"path":"./assets/images-house_2-8-77e49d644ca92a57.svg","size":758808,"hash":"77e49d644ca92a572a6c163f30043defa999af4cfc5bda3a97f657837d1f4ec2","scan":false},{"path":"./assets/images-house_2-9-335add95d5c3b0ef.svg","size":42193,"hash":"335add95d5c3b0ef0f03335bb74f6148608f2aaf45b1ab8030edac10026ddcd3","scan":false},{"path":"./assets/masonry-ui-CJhVPk-C.js","size":10742,"hash":"ba26f4155c9f51e0daaad743a1447b46716023ae38085f6f417359bef8282849","scan":false},{"path":"./assets/material-ledger-f2a22a503ee2c8a1.json","size":1869622,"hash":"f2a22a503ee2c8a143e10882e532366f25235ede48a82c736a679be2246ce676","scan":false},{"path":"./assets/materials-ui-Cmbn3ZWr.js","size":17611,"hash":"9e2809afe4c318d2e93449f6267fc6e075f0e6a3f1c93af6995d39453c8024f5","scan":false},{"path":"./assets/project-catalog-b50bf0a91b4f7ae1.json","size":81924,"hash":"b50bf0a91b4f7ae1f7a4abf7717be7f6b735e2b50a0e1145d7ca1a3e6c696d9a","scan":false},{"path":"./assets/rebar-CPOB0mP6.js","size":24440,"hash":"25cfb3d96f2f69fbef0553ab449b6856cbeff22b3a3100bfc4d1002951572316","scan":false},{"path":"./assets/renderer-B3gwnUaP.js","size":34912,"hash":"46e92c5cbcdfcc29b2fe9fb3816bdb225db415aeabba6933f103248d0e6f6fe8","scan":false},{"path":"./assets/revision-embeds-1-eb691be6f8f3b7f1.svg","size":138753,"hash":"eb691be6f8f3b7f17209acfb2e76e0fdb50e45697f71fd84fe391e18e78cab99","scan":false},{"path":"./assets/revision-house_2-10-a6e0850a4213c652.svg","size":82786,"hash":"a6e0850a4213c6525ee15c431480b152f7a98d82668b877adcd8f33f395f047e","scan":false},{"path":"./assets/revision-house_2-11-d223ecf9f627f17f.svg","size":30321,"hash":"d223ecf9f627f17fde3a0c4f0d35ca6f2ae2094dd1fc925a59712e069649e288","scan":false},{"path":"./assets/revision-house_2-7-ec09c7f8091ad4fa.svg","size":227554,"hash":"ec09c7f8091ad4fa6ab743e31e12305408b4c621d0deacdb0e7fc3eff47de89e","scan":false},{"path":"./assets/revision-house_2-9-29fee895f379fcf6.svg","size":52326,"hash":"29fee895f379fcf6d58af1e6608e5925eaf1d65a864f1642a7b54b2730dd3a42","scan":false},{"path":"./assets/roof-ui-CG5GeHRV.js","size":8333,"hash":"04fa006d18c1a44b96de63d3a3c8175ce0e4166399bf7e53e6ea52936ab4b4a0","scan":false},{"path":"./assets/scans-embeds-1-cc5a12a4cbb18199.webp","size":41488,"hash":"cc5a12a4cbb1819953eb5e7a6e44ce906fcaffdd74737cac6e8a3b64e9d9a69f","scan":false},{"path":"./assets/scans-house_1-12-f828115495a72c4d.webp","size":141276,"hash":"f828115495a72c4dcee68eb5e376a3a57a4ba4a9586a414053503c67aa48b992","scan":false},{"path":"./assets/scans-house_2-10-d442cc616146035a.webp","size":68334,"hash":"d442cc616146035ab1f2b1b060951672b5f2c46a0c68d56447df32ff6851a0bc","scan":false},{"path":"./assets/scans-house_2-11-2a2fcbee3d6ffc45.webp","size":57694,"hash":"2a2fcbee3d6ffc450f4dcc9a4a8f4f4e6eedad0adad08772c671d59b9f36bcfe","scan":false},{"path":"./assets/scans-house_2-20-7417b09e51b271b6.webp","size":92358,"hash":"7417b09e51b271b60ad0304ea299ce7d4403d37bc8a7edb43c5ec5d52ff936a5","scan":false},{"path":"./assets/scans-house_2-6-d3302a29db66ab7f.webp","size":130446,"hash":"d3302a29db66ab7fc304fff3d5943221bfd49388671f5e432b2c1a6adafa37d6","scan":false},{"path":"./assets/scans-house_2-7-569e508b2e86ed7c.webp","size":96892,"hash":"569e508b2e86ed7c7240a8993b353462841ef49cc7fb3bd74897fd78a3bcf04d","scan":false},{"path":"./assets/scans-house_2-8-c2b5aab3b76f2988.webp","size":91410,"hash":"c2b5aab3b76f2988da082515feca332ba2fa3ed24ea625d1eee7e62f4169cd54","scan":false},{"path":"./assets/scans-house_2-9-354b830ae6043470.webp","size":73972,"hash":"354b830ae6043470d86384dd6096fbbebf210784a17220ec05907b3f9ab465b0","scan":false},{"path":"./assets/services-5560051db82c559c.json","size":6843,"hash":"5560051db82c559c65e1ecc937216cbc80385fdf3921db09d8826d3009313db4","scan":false},{"path":"./assets/services-ui-Xs4ekUaE.js","size":9114,"hash":"b518654729788314f6ba55c630aa3cc24f10b338bde3b125decda94b58f831b8","scan":false},{"path":"./assets/shared-Ca3XCtgi.js","size":7441,"hash":"c275385ae2e7b33810fc72226f7567e5e170cc07a52d71d3920d7e4e5163688c","scan":false},{"path":"./assets/shared-CrnPn5M3.js","size":14278,"hash":"1994d70b0fddd88d247534344a2138b639155544e641a91de3d7b3460e079dd2","scan":false},{"path":"./assets/shared-DfvfUo-h.js","size":986,"hash":"02397cfd17b8a9a6ef99ae1436b9f4379e22deba0e1f9f0028906c19fecd541d","scan":false},{"path":"./assets/sheets-ui-Bn_EZv_-.js","size":6508,"hash":"8e15d883fe2632df066b3ea144d4a5ddb4fd4aac7cbdc298ffd51a9485c83492","scan":false},{"path":"./assets/thumb-large-embeds-1-eb503f9a957cf5c0.webp","size":30422,"hash":"eb503f9a957cf5c0f60f4886a45750fdaba0f095ff99c486b8640706e00bdb7a","scan":false},{"path":"./assets/thumb-large-house_1-12-058728fdcc9c6826.webp","size":56634,"hash":"058728fdcc9c6826ba53e33c911e0ad9b4eb4583cc2904a8c01ba95c13337bf6","scan":false},{"path":"./assets/thumb-large-house_2-10-b87b457a226dae86.webp","size":28874,"hash":"b87b457a226dae862752a2b523138f5a9d6dc39f6b1ee868836682613486d74d","scan":false},{"path":"./assets/thumb-large-house_2-11-fc1d2360503c7d4b.webp","size":23192,"hash":"fc1d2360503c7d4b49e78d828e7b30854ba7b27f5cd94fb25e9d20851216e9cf","scan":false},{"path":"./assets/thumb-large-house_2-20-066c36f10772af12.webp","size":43608,"hash":"066c36f10772af128b7360e41b924f58c590fc8e899f074ec272f389fd985ba9","scan":false},{"path":"./assets/thumb-large-house_2-6-fe676778e05d17e8.webp","size":56722,"hash":"fe676778e05d17e8e27df062c47875e6572dd5c765fc3a630684d2241af12255","scan":false},{"path":"./assets/thumb-large-house_2-7-47d5f1a933e25c9b.webp","size":51566,"hash":"47d5f1a933e25c9bd1c0092095ac93ae5741bb8199520f625516fa6e2e46abc9","scan":false},{"path":"./assets/thumb-large-house_2-8-d35cc53400ad87d0.webp","size":35862,"hash":"d35cc53400ad87d0f4c582ae69f75598763b528a65d72debaaeb7f637662c05f","scan":false},{"path":"./assets/thumb-large-house_2-9-10aec0f7163dda51.webp","size":35374,"hash":"10aec0f7163dda515bf945cb567f6bf1f43192035fc6e3008ada01d00e1efd2d","scan":false},{"path":"./assets/thumbs-de2e5feb2e6fbdf4.json","size":3284,"hash":"de2e5feb2e6fbdf43693df0159ad47b079ecaab4b24b5e22104ed8d47a1b339b","scan":false},{"path":"./assets/viewer-fIwnDDLk.css","size":160120,"hash":"575b04141ac27f8c8480a460ac4cba19731e19a741e8a6dd596cdfb1dbf49a52","scan":false},{"path":"./assets/workspace-Ct6Pwm9Z.js","size":1366369,"hash":"de11a305eaa59d2c4f8f4e9542ea2bf15a8684a8db1f918f6d9a6c7818dd8982","scan":false},{"path":"data/house/print-sheets/embeds-01-A3.pdf","size":105796,"hash":"f83cd742127c0c21feb499e492d43919d71fa698c1d4b96104c9031c934bc6f3","scan":false},{"path":"data/house/print-sheets/house_1-12-A3.pdf","size":100810,"hash":"86e4283a696ea6f6d1c924d8337efc165c4fd604e8c7124cdd0dbaff9ed01b79","scan":false},{"path":"data/house/print-sheets/house_2-06-A3.pdf","size":85392,"hash":"170218aed7dade3de88de403b6b60f9715031196ea4b4b1a325a8bde7dd277f5","scan":false},{"path":"data/house/print-sheets/house_2-07-A3.pdf","size":104044,"hash":"a6c4885c942394ac3bab6f089b95cbf6ae119cac893331abbf9ef7511df567b7","scan":false},{"path":"data/house/print-sheets/house_2-08-A3.pdf","size":286554,"hash":"6e345f4f9c6d26bf13d7fa5a4d9fcfd5b7d760fb159ebf1b4225ec9e229f0d75","scan":false},{"path":"data/house/print-sheets/house_2-09-A3.pdf","size":85691,"hash":"0b46f7e95193256857f7d1935bec34dedb942ed0c3d958cfa9e87d289b437d6b","scan":false},{"path":"data/house/print-sheets/house_2-10-A3.pdf","size":90746,"hash":"7fb131880c480308dd64d06a2066a06846cbab729190980fcfaceb624700d057","scan":false},{"path":"data/house/print-sheets/house_2-11-A3.pdf","size":82498,"hash":"d7a67d69761716aea6e3c48bdea85d453f16b7e4510be309f515d7f812c8326c","scan":false},{"path":"data/house/print-sheets/house_2-20-A3.pdf","size":96097,"hash":"51fd9ee2b11e8b950cdce53d434fcd0928ee3ca80d42740b8a215336f31866d8","scan":false},{"path":"data/house/print-sheets/scans/embeds-01.webp","size":195878,"hash":"66540eef473866462bd0ba804d55bdc5b05d06a1325c1791ecc7af6a8a748b16","scan":true},{"path":"data/house/print-sheets/scans/house_1-12.webp","size":706006,"hash":"39777f5dc94814b2c12bde949873f4591cfe2b5b7946219370defe2745a240a3","scan":true},{"path":"data/house/print-sheets/scans/house_2-06.webp","size":441218,"hash":"14712ebf25c64a5a058b3c5fda49f7eee4af3ca1efdd1b12b102df8c868ddb1b","scan":true},{"path":"data/house/print-sheets/scans/house_2-07.webp","size":251928,"hash":"65989114fec1f3af63cb7634fde2051fdb77ee665ff14435a423a10278a19de7","scan":true},{"path":"data/house/print-sheets/scans/house_2-08.webp","size":220954,"hash":"c11820ed2efc902ac6f80ddf067e9f8cfc7512510cc6f7ceee284ba92dece1a0","scan":true},{"path":"data/house/print-sheets/scans/house_2-09.webp","size":172152,"hash":"590b5a561e9ffa560fee3aa5064a5bd79ede80359a8ecc2821470353112e890a","scan":true},{"path":"data/house/print-sheets/scans/house_2-10.webp","size":160702,"hash":"33a9222a5fe4435d2a732d31fa95ea0f624c212609fedf22a672a2060a901b83","scan":true},{"path":"data/house/print-sheets/scans/house_2-11.webp","size":143094,"hash":"ddaf3a20f278606bdc11ec6a8cca49273f49ed8c1645761254a802356db35115","scan":true},{"path":"data/house/print-sheets/scans/house_2-20.webp","size":593950,"hash":"8fefadaf517e2b2ef9811fdebdb87b9710fcc47b1a7631fa3f00c0d02d26f6b5","scan":true},{"path":"data/house/revised-sheets/embeds-01-straight-A3.pdf","size":104968,"hash":"7758f414807174db5be5ba2e19fc13a205c978d6289e8493533f99c2f857df10","scan":false},{"path":"data/house/revised-sheets/house_2-07-straight-A3.pdf","size":104608,"hash":"9a4a0b3d3c4be63c6a7c2e05dbfdb5ad99b0b4b5f1f285c34b07e0762588b52c","scan":false},{"path":"data/house/revised-sheets/house_2-09-straight-A3.pdf","size":86235,"hash":"33657f61998e67d8ec09c86c565ecd5b02dc91cf294dc9ec3cc700f8365242a4","scan":false},{"path":"data/house/revised-sheets/house_2-10-straight-A3.pdf","size":89762,"hash":"58affe0e82b11552ce6647e36f10234bff3cbf74aaad66ead48e44eb34e1bcbf","scan":false},{"path":"data/house/revised-sheets/house_2-11-straight-A3.pdf","size":81885,"hash":"9e359dacb42c35d6a32de10afaf9a45173f45141787e76122306cbd1e8d40b06","scan":false},{"path":"index.html","size":870,"hash":"d1bf0a21d1755ff6d837b1cff17f7c03735e1fc004f1122d0d3ec6fb85017bd2","scan":false}],version="5c0ee8460d994b5923df9fb9e105dd48577bcf4354344f996c49cc3b5af4fecb";
const scope=worker.registration.scope,prefix='fm1:'+scope+':';
const url=(file       )=>new URL(file,scope).href;
const pointer=url('.fm-pack');
async function inventory()                   {
 const result=await caches.match(pointer,{cacheName:prefix+'index'});
 return result?result.json():{};
}
async function verify(item       ,response         ){
 const data=await response.arrayBuffer();
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
 if(data.byteLength!==item.size||Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('')!==item.hash)
  throw Error('Не совпадает контрольная сумма');
}
async function check(pack         ){
 if(!await caches.has(pack.name))return "хранилище пакета";
 const cache=await caches.open(pack.name);
 const keys=new Set((await cache.keys()).map(key=>key.url));
 for(const item of pack.files){
  const key=url(item.path);
  if(!keys.has(key))return item.path;
  try{await verify(item,(await cache.match(key)) );}catch{return item.path;}
 }
}
async function save(scans        ){
 const old=await inventory();
 const active         ={version,name:prefix+crypto.randomUUID(),date:new Date().toISOString(),files:files.filter(f=>scans||!f.scan)};
 const cache=await caches.open(active.name);
 let path='';
 try{
  for(const item of active.files){
   path=item.path;
   const response=await fetch(url(path),{cache:'no-store',signal:AbortSignal.timeout(45000)});
   if(!response.ok)throw Error('HTTP '+response.status);
   await verify(item,response.clone());
   await cache.put(url(path),response);
  }
  const missing=await check(active);
  if(missing){path=missing;throw Error('Ошибка чтения');}
  const previous=old.active&&!await check(old.active)?old.active:old.previous;
  await (await caches.open(prefix+'index')).put(pointer,new Response(JSON.stringify({active,previous})));
  for(const stale of [old.active,old.previous]){
   if(stale&&stale!==previous)await caches.delete(stale.name).catch(()=>false);
  }
 }catch(error){
  await caches.delete(active.name);
  throw Error(path+' · '+(error instanceof Error?error.message:String(error)));
 }
}
worker.addEventListener('install',event=>event.waitUntil(worker.skipWaiting()));
worker.addEventListener('activate',event=>event.waitUntil(worker.clients.claim()));
let saving                        ;
worker.addEventListener('message',event=>{
 const port=event.ports[0],action=event.data?.action;
 if(!port||!['status','save','check'].includes(action))return;
 event.waitUntil((async()=>{
  try{
   if(action==='save'){
    if(saving)throw Error('Уже идёт загрузка');
    saving=save(event.data.scans).finally(()=>{saving=undefined;});
    await saving;
   }
   const {active}=await inventory();
   const missing=active&&action!=='save'?await check(active):undefined;
   const size=(list         )=>list.reduce((n,f)=>n+f.size,0);
   port.postMessage({version,base:size(files.filter(f=>!f.scan)),extra:size(files.filter(f=>f.scan)),
    missing,saved:active&&{version:active.version,date:active.date,count:active.files.length,
     size:size(active.files),scans:active.files.some(f=>f.scan)}});
  }catch(error){port.postMessage({error:error instanceof Error?error.message:String(error)});}
 })());
});
worker.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(scope))return;
 event.respondWith((async()=>{
  const {active,previous}=await inventory().catch(()          =>({}));
  const shell=request.mode==='navigate'&&[scope,url('index.html')].includes(request.url.split(/[?#]/)[0]);
  const key=shell?url('index.html'):request.url;
  // Never fill a hole with another release's bytes, even for fixed PDF paths.
  // Older open tabs still request their content-addressed files after an update.
  if(previous&&key.startsWith(url('assets/'))&&previous.files.some(f=>url(f.path)===key)&&
   !active?.files.some(f=>url(f.path)===key)){
   const prior=await caches.match(key,{cacheName:previous.name});
   if(prior)return prior;
  }
  const item=active?.files.find(f=>url(f.path)===key);
  if(active&&item){
   const hit=await caches.match(key,{cacheName:active.name});
   if(hit)return hit;
   if(previous?.files.some(f=>f.hash===item.hash&&url(f.path)===key)){
    const backup=await caches.match(key,{cacheName:previous.name});
    if(backup)return backup;
   }
   const result=await fetch(request);
   await verify(item,result.clone());
   return result;
  }
  try{return await fetch(request);}
  catch(error){
   // Migration from the original addAll worker, before the first new save.
   if(!active)for(const name of await caches.keys()){
    if(!name.startsWith(prefix)||!await caches.match(url('.fm-ready'),{cacheName:name}))continue;
    const hit=await caches.match(key,{cacheName:name});
    if(hit)return hit;
   }
   throw error;
  }
 })());
});

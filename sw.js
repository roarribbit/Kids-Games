const V='kids-games-30020cccc2';
const FILES=["./", "./lincoln/", "./lily/", "./index.html", "./lily/audio/lines.json", "./lily/audio/pack.mp3", "./lily/fonts/baloo-600.woff2", "./lily/fonts/baloo-800.woff2", "./lily/icon-180.png", "./lily/icon-192.png", "./lily/icon-512.png", "./lily/index.html", "./lily/manifest.webmanifest", "./lincoln/audio/lines.json", "./lincoln/audio/pack.mp3", "./lincoln/fonts/baloo-600.woff2", "./lincoln/fonts/baloo-800.woff2", "./lincoln/icon-180.png", "./lincoln/icon-192.png", "./lincoln/icon-512.png", "./lincoln/index.html", "./lincoln/manifest.webmanifest"];
const SIZES={"./index.html": 1735, "./lily/audio/lines.json": 34289, "./lily/audio/pack.mp3": 7038744, "./lily/fonts/baloo-600.woff2": 19496, "./lily/fonts/baloo-800.woff2": 18632, "./lily/icon-180.png": 7185, "./lily/icon-192.png": 7993, "./lily/icon-512.png": 25045, "./lily/index.html": 76046, "./lily/manifest.webmanifest": 375, "./lincoln/audio/lines.json": 24885, "./lincoln/audio/pack.mp3": 5058078, "./lincoln/fonts/baloo-600.woff2": 19496, "./lincoln/fonts/baloo-800.woff2": 18632, "./lincoln/icon-180.png": 7229, "./lincoln/icon-192.png": 7661, "./lincoln/icon-512.png": 24921, "./lincoln/index.html": 53010, "./lincoln/manifest.webmanifest": 382, "./": 1735, "./lincoln/": 53010, "./lily/": 76046};
const TOTAL=FILES.reduce((a,f)=>a+(SIZES[f]||0),0);
async function post(m){try{(await self.clients.matchAll({includeUncontrolled:true,type:'window'})).forEach(c=>c.postMessage(m))}catch(e){}}
async function grab(f,add){const r=await fetch(f,{cache:'no-cache'});if(!r.ok)throw new Error('missing '+f);const type=r.headers.get('content-type')||'';
  if(!r.body){const b=await r.blob();add(b.size);return new Response(b,{headers:{'content-type':type}})}
  const rd=r.body.getReader(),parts=[];for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);add(value.length)}
  return new Response(new Blob(parts,{type}),{headers:{'content-type':type}})}
async function status(){const c=await caches.open(V);let have=0;for(const f of FILES)if(await c.match(f))have++;return{t:'status',v:V,ready:have===FILES.length,have,n:FILES.length}}
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(V);let done=0,last=0;const q=[...FILES];
  const tick=force=>{const n=Date.now();if(force||n-last>200){last=n;post({t:'progress',v:V,done:Math.min(done,TOTAL),total:TOTAL})}};
  const work=async()=>{while(q.length){const f=q.shift();if(await c.match(f)){done+=SIZES[f]||0;tick();continue}
    let got=0;const res=await grab(f,n=>{got+=n;done+=n;tick()});await c.put(f,res);done+=Math.max(0,(SIZES[f]||0)-got);tick()}};
  try{await Promise.all([work(),work(),work()])}catch(err){post({t:'failed',v:V});throw err}
  done=TOTAL;tick(true);await self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('kids-games-')&&k!==V).map(k=>caches.delete(k)));await self.clients.claim();post(await status())})())});
self.addEventListener('message',e=>{if(e.data==='status')e.waitUntil(status().then(m=>e.source&&e.source.postMessage(m)))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok&&new URL(e.request.url).origin===location.origin)c.put(e.request,n.clone());return n}))))});

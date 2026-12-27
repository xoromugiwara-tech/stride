const id='stride-muscle-map-v23';
const files=['./','./index.html','./importer.js','./cloud.js','./kitchen.js','./coaching.js','./movement.js','./mobile.js','./pulse.js','./diary.js','./sculpt.js','./progression.js','./navigation.js','./app.js','./model.js','./basket.js','./menus.js','./food.js','./style.css',"./catalog.js","./gym.js","./atlas.js","./studio.js","./journal.js","./actions.js","./atlas.css","./pace.css","./Barlow.ttf","./sprint.webp","./anatomy.png",'./meal.webp','./icon.png','./small.png','./Display.ttf','./Manrope.ttf','./app.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(id).then(c=>c.addAll(files))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('stride-')&&k!==id).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 if(!files.some(f=>new URL(f,self.registration.scope).href===e.request.url)||e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!r.redirected){const copy=r.clone();caches.open(id).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request)))
});

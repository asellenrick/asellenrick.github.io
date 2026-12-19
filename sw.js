// The previous site at this address saved itself in visitors' browsers.
// Their browsers check this file for updates; this version clears that old
// copy, removes itself and reloads the page. The current site never uses it.
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())await caches.delete(key)
 await self.registration.unregister()
 for(const page of await self.clients.matchAll({type:'window'}))page.navigate(page.url)
})()))

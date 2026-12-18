// Retire the previous offline shell on the next online update. Only its
// versioned caches belong to this release. Leave local work and accounts alone.
const retire = `
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim()
  for (const name of await caches.keys()) {
    if (name.startsWith('aquarius-computer-')) await caches.delete(name)
  }
  await self.registration.unregister()
})()))
`

export function paused(request: Request): Response | undefined {
  const {hostname,pathname}=new URL(request.url)
  if (hostname!=='computer.aquariuslab.org') return
  if (pathname==='/sw.js') {
    return new Response(request.method==='HEAD'?null:retire,{
      headers:{'content-type':'text/javascript; charset=utf-8','cache-control':'no-store'},
    })
  }
  if (/^\/(?:api|auth|signout|httpc-shell|wisp|privacy|terms)(?:\/|$)/.test(pathname)) return
  return new Response(null,{
    status:302,headers:{location:'https://aquariuslab.org/','cache-control':'no-store'},
  })
}

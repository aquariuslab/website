import { expect, it } from 'vitest'
import worker from '../src/worker/index'
import type { Env } from '../src/worker/env'
import { paused } from '../src/worker/paused'

const request = (s:string)=>new Request('https://computer.aquariuslab.org'+s)
it('returns documents to the cover without forwarding parameters',async()=>{
  for(const path of ['/','/index.html','/?visualizer=1','/components/','/visualizer/','/assets/main.js','/manifest.webmanifest']){
    const r=await worker.fetch(request(path),{} as Env)
    expect(r.status).toBe(302)
    expect(r.headers.get('location')).toBe('https://aquariuslab.org/')
    expect(r.headers.get('cache-control')).toBe('no-store')
  }
  for(const path of ['/auth','/api/me','/signout','/terms','/privacy','/wisp/']){
    expect(paused(request(path))).toBeUndefined()
  }
})
it('releases only the old offline shell',async()=>{
  const r=await worker.fetch(request('/sw.js'),{} as Env)
  const source=await r.text()
  expect(r.headers.get('content-type')).toContain('javascript')
  expect(source).toContain("name.startsWith('aquarius-computer-')")
  expect(source).toContain('registration.unregister()')
})

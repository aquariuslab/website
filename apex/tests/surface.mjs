import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bindSurface} from '../surface.mjs'
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
const stage=read('stage.mjs')
assert.doesNotMatch(stage,/document\.documentElement\.replaceChildren|location\.(reload|assign|replace)\(/)
const css=read('surface.css')
assert.match(css,/#aq-surface > #stage\s*\{width:100%;height:100%;min-height:0\}/)
assert.ok(read('site/index.html').includes('id="aq-surface"'))
const win=new EventTarget(),vv=new EventTarget()
const style=new Map(),plane={style:{setProperty:(k,v)=>style.set(k,v)},isConnected:true,hasAttribute:()=>true}
const root={clientWidth:0},area={},env={large:0,standalone:false}
Object.assign(globalThis,{
  window:win,document:{documentElement:root},screen:area,location:{hash:''},
  innerHeight:0,scrollY:0,CSS:{supports:()=>true},addEventListener:win.addEventListener.bind(win),
  matchMedia:q=>({get matches(){return q.includes('coarse')||env.standalone}}),
  scrollTo:(_,y)=>{globalThis.scrollY=Math.round(y)},
  getComputedStyle:()=>({minHeight:env.large+'px'})
})
win.visualViewport=vv
const transfer=bindSurface(plane)
for(const [width,height,bars] of [[430,932,117],[402,874,120],[390,844,0],[477,961,126],[932,430,42]]){
  Object.assign(area,{width,height})
  root.clientWidth=width
  env.large=height-bars
  for(const scale of [1,.99999994,1.125]){
    vv.scale=scale
    for(const visible of [env.large,height*.4,0,env.large]){
      globalThis.innerHeight=visible
      vv.dispatchEvent(new Event('resize'))
      assert.equal(Math.max(env.large,parseFloat(style.get('--panel'))),height)
      assert.equal(scrollY,width<height?Math.round(bars/2):0)
    }
  }
  env.standalone=true
  win.dispatchEvent(new Event('pageshow'))
  assert.equal(scrollY,0)
  env.standalone=false
  root.clientWidth=Math.floor(width/2)
  win.dispatchEvent(new Event('resize'))
  assert.equal(style.get('--panel'),'0px')
  assert.equal(scrollY,0)
}
// Private Safari can expose the same screen dimensions on different phones.
// A status-bar tap should leave the same plane beneath the system controls.
Object.assign(area,{width:414,height:896})
vv.scale=1
for(const [width,large,panel] of [[402,754,871],[430,815,931]]){
  root.clientWidth=width;env.large=large
  win.dispatchEvent(new Event('resize'))
  assert.equal(style.get('--panel'),panel+'px')
  for(const type of ['scroll','scrollend']){
    scrollY=0
    win.dispatchEvent(new Event(type))
    assert.equal(scrollY,0)
    await new Promise(done=>setTimeout(done,530))
    assert.equal(scrollY,Math.round((panel-large)/2))
  }
}
// Leave from the cover, rotate, return, then enter again from the article.
Object.assign(area,{width:430,height:932})
root.clientWidth=430;env.large=815;scrollY=0
win.dispatchEvent(new Event('resize'))
assert.ok(scrollY>0)
transfer(true)
root.clientWidth=932;env.large=430
win.dispatchEvent(new Event('resize'))
plane.hasAttribute=()=>false
transfer(false)
assert.equal(scrollY,0)
scrollY=1450
transfer(true);scrollY=0;transfer(false)
assert.equal(scrollY,1450)
console.log('resident plane survived orientation, zoom, keyboard, split view and standalone')

await import('./display.mjs')

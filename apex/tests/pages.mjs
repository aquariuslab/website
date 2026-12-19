import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pageRoute,pages,paperSlugs} from '../src/pages.mjs'

const root = 'aquariuslab.org'
const route = (path,host=root) => pageRoute(new URL('https://'+host+path+'?keep=1&k=x%2Fy'))
const records=JSON.parse(readFileSync(new URL('../../shared/site.json',import.meta.url))).pages
const config=readFileSync(new URL('../wrangler.toml',import.meta.url),'utf8')
const paths=new Map([...pages,...['water','beach','brot','fluid','computer','boot','bench','account','visualizer'].map(k=>[k,'/'+k])])
for(const [name,asset] of paths){
 const host=name+'.'+root
 for(const site of [root,'www.'+root]){
   for(const suffix of ['', '/', '.html', '/index.html']){
    assert.deepEqual(route(asset.replace(/\/$/,'')+suffix,site),['computer','visualizer'].includes(name)?{location:'https://'+root+'/',temporary:true}:{location:'https://'+host+'/?keep=1&k=x%2Fy'})
   }
 }
 if(pages.has(name)){
   assert.ok(config.includes('pattern = "'+host+'"'))
   assert.equal(records[name].url,'https://'+host+'/')
   assert.deepEqual(route('/',host),{asset})
   const source=readFileSync(new URL('../site'+asset+(asset.endsWith('/')?'index.html':'.html'),import.meta.url),'utf8')
   assert.ok(source.includes('rel="canonical" href="'+records[name].url+'"'))
   assert.ok(!/href="(?:https:\/\/aquariuslab\.org)?\/(?:terms|privacy|research|donate|blog|water|beach|brot|fluid)(?:\/|")/.test(source))
 }
}
for(const slug of paperSlugs){
 const rhost='research.'+root
 assert.deepEqual(route('/'+slug+'/',rhost),{asset:'/papers/'+slug+'/'})
 assert.deepEqual(route('/'+slug,rhost),{location:'https://'+rhost+'/'+slug+'/?keep=1&k=x%2Fy'})
 assert.deepEqual(route('/'+slug+'/',root),{location:'https://'+rhost+'/'+slug+'/?keep=1&k=x%2Fy'})
 const doc=readFileSync(new URL('../site/papers/'+slug+'/index.html',import.meta.url),'utf8')
 assert.ok(doc.includes('rel="canonical" href="https://'+rhost+'/'+slug+'/"'))
}
for(const path of ['/','/research.json','/plato.pdf','/jolt.pdf','/install.sh','/api/lnurlp/callback','/.well-known/lnurlp/donate','/fonts/a.woff2','/waterfall','/aquarius-01.aq'])assert.deepEqual(route(path),{})
assert.equal(route('/%66luid/').location,'https://fluid.aquariuslab.org/?keep=1&k=x%2Fy')
assert.equal(route('/%ff/').status,400)
console.log('canonical hosts, legacy bookmarks, previews, documents, papers ('+paperSlugs.size+'), assets and donation endpoints passed')

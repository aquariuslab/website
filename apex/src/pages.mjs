// A document has one public host. Keys on the right are private lookups
// in the worker's asset binding, never public document locations.
const apex = 'aquariuslab.org'
export const pages = new Map([
  ['research', '/research'], ['donate', '/donate'],
  ['terms', '/terms'], ['privacy', '/privacy'], ['blog', '/blog/'],
  ['plato', '/blog/plato-from-inference-to-innerface/'],
  ['jolt', '/blog/jolt-from-warehouse-to-generator/']
])
export const paperSlugs = new Set([
  'benchtop-prototype',
  'draft-lmtlssss-softspace',
  'draft-lmtlssss-liquidlight',
  'draft-lmtlssss-exact-state-contraction',
  'bip-shared-state-mining',
  'winding-and-mirrored',
  'the-unifier',
  'affine-cycles',
  'amplitude-elimination',
  'damped-recurrences',
  'cyclic-shift-energies',
  'two-stage-addition',
  'bounded-tap-span',
  'three-bit-boundary',
  'affine-fibers-fibonacci',
  'cascaded-addition',
  'ordered-carry-frontiers',
  'twenty-signed-products',
  'two-sparse-binary-operators',
  'exact-nonnegative-rank',
  'generating-functions-softspace',
  'computational-closure-recursion',
  'principia-computandi-monadica',
  'ars-hermetica-computandi',
  'wolfram-rule-derivation'
])
const hosts = new Map([...pages].map(([name, asset]) => [name + '.' + apex, asset]))
const former = new Map()
for (const [name, asset] of pages) former.set(asset.replace(/\/$/, ''), name)
for (const name of [...pages.keys(), 'water', 'beach', 'brot', 'fluid', 'computer',
                    'account', 'bench', 'boot', 'visualizer']) former.set('/' + name, name)

export function pageRoute(url) {
  const {hostname, search} = url
  let path
  try { path = decodeURIComponent(url.pathname).replace(/\/{2,}/g, '/') }
  catch { return {status:400} }
  const asset = hosts.get(hostname)
  const key = path.replace(/\/$/, '').replace(/\/index(?:\.html)?$|\.html$/i, '').toLowerCase()
  const page = former.get(key)
  if (page === 'computer' || page === 'visualizer') return {location:'https://' + apex + '/', temporary:true}
  if (page) return {location: 'https://' + page + '.' + apex + '/' + search}
  if (key.startsWith('/')) {
    const slug = key.slice(1)
    if (paperSlugs.has(slug)) {
      const target = 'research.' + apex
      if (hostname !== target || url.pathname !== '/' + slug + '/') {
        return {location: 'https://' + target + '/' + slug + '/' + search}
      }
      return {asset: '/papers/' + slug + '/'}
    }
  }
  if (!key) {
    const host = asset ? hostname : apex
    if (hostname !== host || url.pathname !== '/') return {location:'https://' + host + '/' + search}
    if (asset) return {asset}
  }
  if (hostname === 'www.' + apex) return {location:'https://' + apex + url.pathname + search}
  return {}
}

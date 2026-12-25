// A document has one public host. Keys on the right are private lookups
// in the worker's asset binding, never public document locations.
const apex = 'aquariuslab.org'
export const pages = new Map([
  ['research', '/research'], ['donate', '/donate'],
  ['terms', '/terms'], ['privacy', '/privacy'], ['blog', '/blog/']
])
export const paperSlugs = new Set([
  'benchtop-prototype',
  'draft-lmtlssss-softspace',
  'draft-lmtlssss-liquidlight',
  'draft-lmtlssss-glean',
  'draft-lmtlssss-exact-state-contraction',
  'bip-shared-state-mining',
  'revertere-harmonia',
  'ternary-braiding-of-ordered-dimensions',
  'hyper-organization-via-bijective-abilitesophi',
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
const externalReaders = new Map([
  ['/leanonme', 'https://git.colony.technology/leanonme'],
  ['/draft-lmtlssss-highwayman', 'https://git.colony.technology/highwayman']
])
const hosts = new Map([...pages].map(([name, asset]) => [name + '.' + apex, asset]))
const former = new Map()
for (const [name, asset] of pages) former.set(asset.replace(/\/$/, ''), name)
for (const name of [...pages.keys(), 'water', 'beach', 'brot', 'fluid', 'smoke', 'computer',
                    'account', 'bench', 'boot', 'visualizer']) former.set('/' + name, name)

const RETIRED_BLOG_KEYS = new Set([
  '/blog/jolt-from-warehouse-to-generator',
  '/blog/plato-from-inference-to-innerface',
  '/jolt',
  '/plato',
  '/jolt-from-warehouse-to-generator',
  '/plato-from-inference-to-innerface'
])

export function pageRoute(url) {
  const {hostname, search} = url
  let path
  try { path = decodeURIComponent(url.pathname).replace(/\/{2,}/g, '/') }
  catch { return {status:400} }
  const lowerPath = path.toLowerCase()
  const key = path.replace(/\/$/, '').replace(/\/index(?:\.html)?$|\.html$/i, '').toLowerCase()

  // Retired jolt installer -> canonical /pulsar/install.sh (HTTP 301)
  if (lowerPath === '/jolt/install.sh' || (hostname === 'jolt.' + apex && lowerPath === '/install.sh')) {
    return {location: 'https://' + apex + '/pulsar/install.sh' + search, redirectStatus: 301}
  }
  // Retired jolt & plato monographs and subdomains -> unified /blog/pulsar (HTTP 301)
  if (hostname === 'jolt.' + apex || hostname === 'plato.' + apex || RETIRED_BLOG_KEYS.has(key)) {
    return {location: 'https://' + apex + '/blog/pulsar' + search, redirectStatus: 301}
  }
  // Unified pulsar monograph served directly at https://aquariuslab.org/blog/pulsar (HTTP 200)
  if (key === '/blog/pulsar' || (hostname === 'blog.' + apex && key === '/pulsar')) {
    if (hostname !== apex) {
      return {location: 'https://' + apex + '/blog/pulsar' + search, redirectStatus: 301}
    }
    return {asset: '/blog/pulsar/'}
  }
  if (key === '/pulsar') {
    return {location: 'https://' + apex + '/blog/pulsar' + search, redirectStatus: 301}
  }

  // Published reader paths can originate on the catalogue host or the apex.
  if (hostname === 'research.' + apex && path === '/research.json') {
    return {location: 'https://' + apex + path + search}
  }
  if ((hostname === apex || hostname === 'research.' + apex) && externalReaders.has(key)) {
    return {location: externalReaders.get(key)}
  }
  const asset = hosts.get(hostname)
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

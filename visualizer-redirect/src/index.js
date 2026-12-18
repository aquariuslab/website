// During development, keep private route parameters off the cover.
export function redirectTarget() {
  return 'https://aquariuslab.org/'
}

export default {
  fetch() {
    return new Response(null, {
      status: 302,
      headers: {location: redirectTarget(), 'cache-control': 'no-store'},
    })
  },
}

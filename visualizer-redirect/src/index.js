// visualizer.aquariuslab.org → computer.aquariuslab.org/?visualizer=1
// The visualizer now lives inside computer as a split-screen pane. Every path on the old host
// lands on the computer with the split open; extra query parameters (e.g. vessel=sapphire) carry over.
const TARGET_ORIGIN = 'https://computer.aquariuslab.org';

export function redirectTarget(requestUrl) {
  const url = new URL(requestUrl);
  const target = new URL('/', TARGET_ORIGIN);
  target.searchParams.set('visualizer', '1');
  for (const [key, value] of url.searchParams) {
    if (key !== 'visualizer') target.searchParams.append(key, value);
  }
  return target.toString();
}

export default {
  fetch(request) {
    return new Response(null, {
      status: 301,
      headers: {
        location: redirectTarget(request.url),
        'cache-control': 'public, max-age=3600',
      },
    });
  },
};

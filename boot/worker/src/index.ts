import italic from '../public/fonts/newsreader-italic.woff2';
import roman from '../public/fonts/newsreader-roman.woff2';
import budmax from '../public/fonts/budmax-058.woff2';
import faviconSvg from '../public/favicon.svg';
import faviconIco from '../public/favicon.ico';
import favicon16 from '../public/favicon-16.png';
import favicon32 from '../public/favicon-32.png';
import icon192 from '../public/icon-192.png';
import icon512 from '../public/icon-512.png';
import appleTouchIcon from '../public/apple-touch-icon.png';
import vendorMd from '../../VENDOR.md';
import receiptData from '../../boot/receipt.json';

import { BootStreamDO, type Env } from './bootStreamDO';
import { renderBootNotFoundPage, renderBootPage } from './page';
import { BOOT_LLMS_TXT, BOOT_ROBOTS_TXT, BOOT_SITEMAP_XML } from './shared/researchAssets';

export { BootStreamDO };

function serveBinary(data: ArrayBuffer, contentType: string): Response {
  return new Response(data, {
    status: 200,
    headers: {
      'content-type': contentType,
      'cache-control': 'public, max-age=604800, immutable',
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const p = url.pathname;

    if (p === '/' || p === '/index.html') {
      return renderBootPage();
    }
    if (p === '/fonts/budmax-058.woff2') return serveBinary(budmax, 'font/woff2');
    if (p === '/fonts/newsreader-roman.woff2') return serveBinary(roman, 'font/woff2');
    if (p === '/fonts/newsreader-italic.woff2') return serveBinary(italic, 'font/woff2');
    if (p === '/favicon.svg') {
      return new Response(faviconSvg, {
        status: 200,
        headers: {
          'content-type': 'image/svg+xml; charset=utf-8',
          'cache-control': 'public, max-age=604800, immutable',
        },
      });
    }
    if (p === '/favicon.ico') return serveBinary(faviconIco, 'image/x-icon');
    if (p === '/favicon-16.png') return serveBinary(favicon16, 'image/png');
    if (p === '/favicon-32.png') return serveBinary(favicon32, 'image/png');
    if (p === '/icon-192.png') return serveBinary(icon192, 'image/png');
    if (p === '/icon-512.png') return serveBinary(icon512, 'image/png');
    if (p === '/apple-touch-icon.png') return serveBinary(appleTouchIcon, 'image/png');

    if (p === '/vendor.md') {
      return new Response(vendorMd, {
        status: 200,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'public, max-age=300',
          'x-content-type-options': 'nosniff',
        },
      });
    }

    if (p === '/receipt.json') {
      return new Response(JSON.stringify(receiptData, null, 2) + '\n', {
        status: 200,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'public, max-age=300',
          'x-content-type-options': 'nosniff',
        },
      });
    }

    if (p === '/llms.txt' || p === '/sitemap.xml' || p === '/robots.txt') {
      const body =
        p === '/llms.txt'
          ? BOOT_LLMS_TXT
          : p === '/sitemap.xml'
            ? BOOT_SITEMAP_XML
            : BOOT_ROBOTS_TXT;
      const contentType =
        p === '/sitemap.xml'
          ? 'application/xml; charset=utf-8'
          : 'text/plain; charset=utf-8';
      return new Response(body, {
        status: 200,
        headers: {
          'content-type': contentType,
          'cache-control': 'public, max-age=300',
          'x-content-type-options': 'nosniff',
        },
      });
    }

    if (p.startsWith('/api/')) {
      const id = env.BOOT_STREAM.idFromName('primary');
      const stub = env.BOOT_STREAM.get(id);
      return stub.fetch(request);
    }

    if (p === '/health') {
      return Response.json({ ok: true, service: 'aquarius-boot' });
    }

    return renderBootNotFoundPage(p);
  },
};

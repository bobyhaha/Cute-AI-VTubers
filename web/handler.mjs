// build.mjs prepends the immutable release metadata, HTML and exact asset paths.
// Returning null leaves the rest of the site to its existing request handler.
const vtDeny = "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
const vtBase = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), display-capture=()',
  'Content-Security-Policy': vtDeny,
  'Cache-Control': 'no-store'
};

async function vtRead(asset) {
  // Neither the incoming URL nor any request headers enter the upstream request.
  const response = await fetch(vtOrigin + asset.path, {method:'GET', redirect:'manual'});
  if (response.status !== 200 || response.redirected) {
    await response.body?.cancel();
    return null;
  }
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength !== asset.size) return null;
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const hex = Array.from(digest, n => n.toString(16).padStart(2, '0')).join('');
  return hex === asset.hash ? bytes : null;
}

export async function vtuberRequest(request) {
  const {origin,pathname} = new URL(request.url);
  if (origin !== 'https://cookharder.com' ||
      !(pathname === '/vtubers' || pathname.startsWith('/vtubers/'))) return null;
  if (pathname === '/vtubers/api/talk') return null;
  const head = request.method === 'HEAD';
  const respond = (status, body, fields) => new Response(head ? null : body, {
    status, headers:{...vtBase, 'Content-Type':'text/plain; charset=utf-8', ...fields}
  });
  const page = vtPages.get(pathname.endsWith('/') ? pathname.slice(0,-1) : pathname);
  const asset = vtAssets.get(pathname) || vtCovers.get(pathname);
  if (!page && !asset) return respond(404, 'Not Found');
  if (request.method !== 'GET' && !head) return respond(405, 'Method Not Allowed', {Allow:'GET, HEAD'});

  if (page) {
    return respond(200, page.html, {
      'Content-Type':'text/html; charset=utf-8',
      'Content-Length':String(page.size),
      'Cache-Control':'public, max-age=0, must-revalidate, no-transform',
      'Content-Security-Policy':page.policy,
      'Permissions-Policy':page.studio
        ? 'camera=(self), microphone=(self), geolocation=(), display-capture=()'
        : vtBase['Permissions-Policy']
    });
  }
  const source = request.headers.get('origin');
  if (source && source !== origin) return respond(403, 'Forbidden');
  let bytes;
  try {
    if (asset.encoded) {
      const str = atob(asset.encoded);
      bytes = new Uint8Array(str.length);
      for (let i=0; i<str.length; i++) bytes[i]=str.charCodeAt(i);
    } else bytes = await vtRead(asset);
  } catch { bytes = null; }
  if (!bytes) return respond(502, 'Asset unavailable');
  return respond(200, bytes, {
    'Content-Type':asset.type,
    'Content-Length':String(asset.size),
    'Cache-Control':'public, max-age=3600, no-transform',
    ETag:'"sha256-'+asset.hash+'"'
  });
}

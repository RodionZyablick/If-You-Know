import terminal from '../.build/gift-api.mjs';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/terminal/')) return terminal.fetch(request, env, ctx);

    const gifted = url.searchParams.has('gift');
    if (url.pathname === '/' || url.pathname === '/index.html') {
      url.pathname = gifted ? '/terminal.html' : '/index.html';
    }
    const asset = await env.ASSETS.fetch(new Request(url, request));
    const response = new Response(asset.body, asset);
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('X-Frame-Options', 'DENY');
    const authoring = url.pathname === '/terminal.html' && !gifted;
    response.headers.set('Permissions-Policy', 'camera=(), geolocation=(), microphone=' + (authoring ? '(self)' : '()'));
    if (url.pathname.endsWith('.html') || url.pathname === '/sw.js') response.headers.set('Cache-Control', 'no-store');
    if (gifted) response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return response;
  },
  scheduled: terminal.scheduled
};

import type { IncomingMessage, ServerResponse } from 'node:http';
type Request = IncomingMessage & {
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
};
export default async function handler(req: Request, res: ServerResponse) {
  const backend = process.env.BACKEND_URL;
  if (!backend) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'The API deployment has not been configured.' }));
    return;
  }
  const path = Array.isArray(req.query.path) ? req.query.path.join('/') : req.query.path || '';
  if (!/^[\w%/\-\u1000-\u109f\u4e00-\u9fff]*$/u.test(path) || path.includes('..')) {
    res.writeHead(400);
    res.end();
    return;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 40000);
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (process.env.API_PROXY_SECRET) headers['X-TN-Proxy'] = process.env.API_PROXY_SECRET;
    for (const name of ['cookie', 'origin', 'x-requested-with', 'accept']) {
      const value = req.headers[name];
      if (typeof value === 'string') headers[name] = value;
    }
    // Rate limits on Render use the visitor's address through this trusted Vercel proxy.
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') headers['x-forwarded-for'] = forwarded.split(',')[0]!.trim();
    let body: string | undefined;
    if (!['GET', 'HEAD'].includes(req.method || 'GET')) {
      if (req.body !== undefined)
        body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      else {
        const chunks: Buffer[] = [];
        let size = 0;
        for await (const chunk of req) {
          size += Buffer.byteLength(chunk);
          if (size > 1048576) {
            res.writeHead(413);
            res.end();
            return;
          }
          chunks.push(Buffer.from(chunk));
        }
        body = Buffer.concat(chunks).toString();
      }
      if (Buffer.byteLength(body) > 1048576) {
        res.writeHead(413);
        res.end();
        return;
      }
    }
    const response = await fetch(`${backend.replace(/\/$/, '')}/api/${path}`, {
      method: req.method,
      headers,
      body,
      signal: controller.signal,
      redirect: 'error',
    });
    res.statusCode = response.status;
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    const cookies = response.headers.getSetCookie();
    if (cookies.length) res.setHeader('Set-Cookie', cookies);
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'The service is temporarily unavailable. Please try again.' }));
  } finally {
    clearTimeout(timeout);
  }
}

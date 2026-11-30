import { NextRequest, NextResponse } from 'next/server';
import zlib from 'zlib';
import { promisify } from 'util';

const BACKEND_URL = (process.env.BACKEND_INTERNAL_URL || 'https://digital-menu-la22.onrender.com').replace(/\/+$/, '');
const backendOrigin = new URL(BACKEND_URL);

const gunzip = promisify(zlib.gunzip);
const brotliDecompress = promisify(zlib.brotliDecompress);
const inflate = promisify(zlib.inflate);

const FORWARDED_REQUEST_HEADERS = new Set([
  'host',
  'connection',
  'content-length',
  'transfer-encoding',
  'accept-encoding',
  'x-forwarded-host',
  'x-forwarded-proto',
  'x-forwarded-for',
]);

async function proxy(
  request: NextRequest,
  context: { params: { path?: string[] } }
): Promise<NextResponse> {
  const pathSegments = context.params.path || [];
  const pathname = pathSegments.map((segment) => encodeURIComponent(segment)).join('/');
  const target = `${BACKEND_URL}/api/${pathname}${request.nextUrl.search}`;

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (FORWARDED_REQUEST_HEADERS.has(key.toLowerCase())) return;
    headers.set(key, value);
  });
  headers.set('host', backendOrigin.host);
  headers.set('x-forwarded-host', backendOrigin.host);
  headers.set('x-forwarded-proto', backendOrigin.protocol.replace(':', ''));

  const method = request.method.toUpperCase();
  const body =
    method === 'GET' || method === 'HEAD' ? undefined : await request.arrayBuffer();

  const backendResponse = await fetch(target, {
    method,
    headers,
    body,
    cache: 'no-store',
    redirect: 'manual',
  });

  const responseHeaders = new Headers();
  backendResponse.headers.forEach((value, key) => {
    const lowerKey = key.toLowerCase();
    if (lowerKey === 'transfer-encoding' || lowerKey === 'content-encoding' || lowerKey === 'content-length' || lowerKey === 'set-cookie') {
      return;
    }
    responseHeaders.set(key, value);
  });

  const setCookies = backendResponse.headers.getSetCookie?.() ?? [];
  for (const cookie of setCookies) {
    responseHeaders.append('set-cookie', cookie);
  }

  const rawBody = await backendResponse.arrayBuffer();
  const contentEncoding = (backendResponse.headers.get('content-encoding') || '').toLowerCase().trim();
  let responseBody: ArrayBuffer = rawBody;
  if (contentEncoding === 'br') {
    const decompressed = await brotliDecompress(Buffer.from(rawBody));
    responseBody = decompressed.buffer.slice(decompressed.byteOffset, decompressed.byteOffset + decompressed.byteLength);
  } else if (contentEncoding === 'gzip' || contentEncoding === 'x-gzip') {
    const decompressed = await gunzip(Buffer.from(rawBody));
    responseBody = decompressed.buffer.slice(decompressed.byteOffset, decompressed.byteOffset + decompressed.byteLength);
  } else if (contentEncoding === 'deflate') {
    const decompressed = await inflate(Buffer.from(rawBody));
    responseBody = decompressed.buffer.slice(decompressed.byteOffset, decompressed.byteOffset + decompressed.byteLength);
  }

  return new NextResponse(responseBody, {
    status: backendResponse.status,
    statusText: backendResponse.statusText,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;

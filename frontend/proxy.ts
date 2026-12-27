import { NextResponse, type NextRequest } from 'next/server';

/** /ky/... показывает ту же страницу на кыргызском. Язык страницы получают из заголовка x-lang. */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone(), headers = new Headers(request.headers);
  const ky = url.pathname === '/ky' || url.pathname.startsWith('/ky/');
  headers.set('x-lang', ky ? 'ky' : 'ru');
  if (!ky) return NextResponse.next({ request: { headers } });
  url.pathname = url.pathname.slice(3) || '/';
  return NextResponse.rewrite(url, { request: { headers } });
}
export const config = { matcher: ['/((?!_next|api|media|images|fonts|revalidate|.*\\.[a-z0-9]+$).*)'] };

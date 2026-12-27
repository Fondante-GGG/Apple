import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';

/** Django вызывает этот адрес после правок в админке. */
export async function POST(request: Request) {
  const want = Buffer.from(process.env.REVALIDATE_SECRET ?? ''), got = Buffer.from(request.headers.get('x-revalidate-secret') ?? '');
  if (!want.length || want.length !== got.length || !timingSafeEqual(want, got)) return Response.json({ ok: false }, { status: 403 });
  revalidateTag('catalog', { expire: 0 });
  return Response.json({ ok: true });
}

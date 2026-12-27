import { BACKEND } from '@/lib/api';

/** Передаёт заявку в Django; браузеру не нужен прямой доступ к бэкенду. */
export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > 50_000) return Response.json({}, { status: 413 });
  try {
    const res = await fetch(`${BACKEND}/api/requests/`, {
      method: 'POST', body, cache: 'no-store', signal: AbortSignal.timeout(10_000),
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': request.headers.get('x-forwarded-for') ?? '' },
    });
    return new Response(await res.text(), { status: res.status, headers: { 'Content-Type': 'application/json' } });
  } catch { return Response.json({}, { status: 502 }); }
}

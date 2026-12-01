import { NextResponse } from 'next/server';

// Último push público: solo el repo y la fecha. GitHub admite 60 peticiones/hora sin clave; con 10 min de caché sobran.
const EVENTOS = 'https://api.github.com/users/IsDerky/events/public?per_page=50';
const CACHE = { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600' };

interface Evento {
  type: string;
  created_at: string;
  repo: { name: string };
}

export async function GET() {
  try {
    const res = await fetch(EVENTOS, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio' },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const push = ((await res.json()) as Evento[]).find((e) => e.type === 'PushEvent');

    return NextResponse.json(push ? { repo: push.repo.name.split('/')[1], fecha: push.created_at } : {}, { headers: CACHE });
  } catch (error) {
    console.error('GitHub events:', error);

    return NextResponse.json({});
  }
}

import { NextResponse, type NextRequest } from 'next/server';

// `?lang=es|en` fija el idioma de esa petición y lo guarda en la cookie.
// Así cada idioma tiene su propia URL (para Google, el sitemap y los enlaces compartidos)
// sin meter el idioma en la ruta.
const IDIOMAS = ['es', 'en'];

export function proxy(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get('lang');
  if (!lang || !IDIOMAS.includes(lang)) return NextResponse.next();

  const headers = new Headers(request.headers);
  headers.set('x-locale', lang);
  const res = NextResponse.next({ request: { headers } });
  if (request.cookies.get('locale')?.value !== lang) {
    res.cookies.set('locale', lang, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  }

  return res;
}

export const config = {
  // Todo menos la API y _next. Sin ?lang= no hace nada, así que en el resto no cuesta.
  // (Ojo con excluir los ficheros por extensión: el punto escapado se pierde y acaba excluyendo todo.)
  matcher: ['/((?!api|_next).*)'],
};

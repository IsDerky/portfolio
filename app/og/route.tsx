import { ImageResponse } from 'next/og';
import { ETIQUETAS, SERIES, TEXTOS, buscar, fechaLarga, type Idioma } from '@/lib/blog';
import { minutos } from '@/content/blog';

// Imagen para compartir (Open Graph) de una entrada del blog, o del blog entero sin ?slug.
// /og?slug=honeypot&lang=es · 1200×630
export const dynamic = 'force-dynamic';

const TAM = { width: 1200, height: 630 };

// Poppins desde Google Fonts, recortada a los caracteres que salen en la imagen.
// Si falla, ImageResponse usa su fuente por defecto y la imagen sale igual.
async function poppins(peso: number, texto: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Poppins:wght@${peso}&text=${encodeURIComponent(texto)}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];

    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const idioma: Idioma = q.get('lang') === 'es' ? 'es' : 'en';
  const slug = q.get('slug');
  const e = slug ? buscar(slug) : undefined;
  if (slug && !e) return new Response('Not found', { status: 404 });

  const t = TEXTOS[idioma];
  const titulo = e ? e[idioma].titulo : t.titulo;
  const entradilla = e ? e[idioma].entradilla : t.descripcion;
  const serie = e?.serie ? `${SERIES[e.serie.id][idioma]} · ${e.serie.n} ${t.de} ${SERIES[e.serie.id].total}` : '';
  const etiquetas = e ? e.tags.map((k) => ETIQUETAS[k][idioma]) : [];
  const meta = e ? `${fechaLarga(e.fecha, idioma)} · ${minutos(e.slug, idioma)} ${t.min}` : 'Alex (Derkyu)';

  const todo = ['derkyu.com/blog', titulo, entradilla, serie, meta, ...etiquetas].join(' ');
  const [semi, normal] = await Promise.all([poppins(600, todo), poppins(400, todo)]);
  const fonts = [
    ...(semi ? [{ name: 'Poppins', data: semi, weight: 600 as const, style: 'normal' as const }] : []),
    ...(normal ? [{ name: 'Poppins', data: normal, weight: 400 as const, style: 'normal' as const }] : []),
  ];

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#0f0f0f', color: '#f5f5f5', fontFamily: 'Poppins' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: '#8a8a8a' }}>
          <span>derkyu.com/blog</span>
          {serie ? <span style={{ color: '#d4d4d4' }}>{serie}</span> : null}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', fontSize: titulo.length > 50 ? 60 : 72, fontWeight: 600, lineHeight: 1.15, letterSpacing: -1 }}>{titulo}</div>
          <div style={{ display: 'flex', fontSize: 28, color: '#a3a3a3', lineHeight: 1.45 }}>{entradilla}</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {etiquetas.map((x) => (
              <span key={x} style={{ fontSize: 22, padding: '6px 18px', borderRadius: 999, background: 'rgba(255,255,255,0.08)', color: '#d4d4d4' }}>{x}</span>
            ))}
          </div>
          <span style={{ fontSize: 24, color: '#8a8a8a' }}>{meta}</span>
        </div>
      </div>
    ),
    { ...TAM, fonts, headers: { 'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' } },
  );
}

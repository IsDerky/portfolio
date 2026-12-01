import type { MetadataRoute } from 'next';
import { publicadas } from '@/lib/blog';
import { projects } from '@/lib/projects';
import { WEB, idiomas } from '@/lib/seo';

// Las entradas programadas entran el día de su fecha, igual que en /blog
export const dynamic = 'force-dynamic';

export default function sitemap(): MetadataRoute.Sitemap {
  const entradas = publicadas();
  const pagina = (ruta: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: `${WEB}${ruta}`,
    ...(lastModified && { lastModified }),
    alternates: { languages: idiomas(ruta) },
  });

  return [
    pagina('/'),
    pagina('/works'),
    ...projects.map((p) => pagina(`/works/${p.id}`)),
    pagina('/blog', entradas[0]?.fecha),
    ...entradas.map((e) => pagina(`/blog/${e.slug}`, e.fecha)),
    pagina('/about'),
  ];
}

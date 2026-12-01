import type { Contenido } from '@/components/blog/Prosa';
import * as ansible from './ansible-publico-privado';
import * as wireguard from './wireguard-servicios-internos';
import * as monitorizar from './monitorizar-sin-volverse-loco';
import * as honeypot from './honeypot';
import * as docker from './docker-ufw-puertos';
import * as copias from './copias-local-nube';
import * as ram from './ram-defectuosa';
import * as rack from './rack-12u';
import * as ia from './programar-con-ia';
import * as kyu from './kyu-terminal';

// Texto de cada entrada por slug (los datos van en lib/blog.ts)
export const CONTENIDO: Record<string, { es: Contenido; en: Contenido }> = {
  'ansible-publico-privado': ansible,
  'wireguard-servicios-internos': wireguard,
  'monitorizar-sin-volverse-loco': monitorizar,
  honeypot,
  'docker-ufw-puertos': docker,
  'copias-local-nube': copias,
  'ram-defectuosa': ram,
  'rack-12u': rack,
  'programar-con-ia': ia,
  'kyu-terminal': kyu,
};

// Palabras de un trozo de JSX: el texto y las props (tablas, cajas, figuras…), no los nombres de las etiquetas
const palabras = (n: unknown): number => {
  if (typeof n === 'string') return n.split(/\s+/).filter(Boolean).length;
  if (Array.isArray(n)) return n.reduce((s: number, x) => s + palabras(x), 0);
  if (n && typeof n === 'object' && 'props' in n) {
    const props = (n as { props: Record<string, unknown> }).props;
    return Object.entries(props).reduce((s, [k, v]) => (k === 'className' || k === 'id' || k === 'href' || k === 'slug' ? s : s + palabras(v)), 0);
  }

  return 0;
};

const PALABRAS_POR_MINUTO = 200;

// Minutos de lectura, contados sobre el texto de la entrada en ese idioma
export const minutos = (slug: string, idioma: 'es' | 'en'): number => {
  const c = CONTENIDO[slug]?.[idioma];

  return c ? Math.max(1, Math.round(palabras(c.cuerpo) / PALABRAS_POR_MINUTO)) : 1;
};

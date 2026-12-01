import type { Metadata } from 'next';

export const WEB = 'https://derkyu.com';

const RSS = { 'application/rss+xml': [{ url: `${WEB}/rss.xml`, title: 'Blog - Alex (Derkyu)' }] };

// URL de una página en un idioma: el idioma va en ?lang= (lo lee proxy.ts)
export const urlIdioma = (ruta: string, idioma: 'es' | 'en') => `${WEB}${ruta}?lang=${idioma}`;

export const idiomas = (ruta: string) => ({ es: urlIdioma(ruta, 'es'), en: urlIdioma(ruta, 'en'), 'x-default': `${WEB}${ruta}` });

// canonical y hreflang de una página. Repite el RSS del layout porque `alternates` no se mezcla, se sustituye.
export const alternativas = (ruta: string, idioma: 'es' | 'en'): Metadata['alternates'] => ({
  canonical: urlIdioma(ruta, idioma),
  languages: idiomas(ruta),
  types: RSS,
});

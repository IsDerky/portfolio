'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Car, Code2, Gamepad2, Icon, Music, Tv } from 'lucide-react';
import { motorRacingHelmet, soccerBall } from '@lucide/lab';
import { useLocale, useTranslations } from 'next-intl';
import { Duke390, SkylineR34 } from '@/components/Vehiculos';
import { poppins } from '@/lib/fonts';
import { cn } from '@/lib/utils';

// Datos fijos
const MOTO = 'KTM 390 Duke';
const SERIE = 'The Last of Us';
const COCHE = 'Nissan Skyline R34';
const EQUIPO = 'FC Barcelona';
const JUEGO = 'GTA VI';

const hace = (fecha: string, idioma: string): string => {
  const min = Math.round((new Date(fecha).getTime() - Date.now()) / 60_000);
  const rtf = new Intl.RelativeTimeFormat(idioma, { numeric: 'auto', style: 'short' });
  if (min > -60) return rtf.format(min, 'minute');
  if (min > -60 * 24) return rtf.format(Math.round(min / 60), 'hour');

  return rtf.format(Math.round(min / 1440), 'day');
};

// Pide un JSON al montar; si falla se queda en null y la tarjeta enseña solo el nombre
function useJson<T>(url: string): T | null {
  const [data, setData] = useState<T | null>(null);
  useEffect(() => {
    const ctl = new AbortController();
    fetch(url, { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => {});

    return () => ctl.abort();
  }, [url]);

  return data;
}

// Con ratón, el detalle aparece al pasar por encima; en táctil se ve siempre
const DETALLE = 'transition-all duration-300 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0';
// Icono inclinado, que se inclina hacia el otro lado con el ratón
const ICONO = 'absolute top-3 right-3 text-fg-primary/40 -rotate-12 transition-all duration-500 ease-out group-hover:rotate-12 group-hover:scale-110 group-hover:text-fg-primary/70';
const ICONO_DIBUJO = cn(ICONO, 'hidden [@media(hover:hover)]:block group-hover:opacity-0');

// Icono que al pasar el ratón se pinta con un degradado (los <linearGradient> de Degradados).
// Son dos copias encima: la normal se apaga y la de color se enciende, porque el trazo no se puede
// animar de un color a un degradado.
type PintaIcono = (p: { className: string; color?: string }) => ReactNode;
const IconoColor = ({ icono, degradado, enColor }: { icono: PintaIcono; degradado?: string; enColor?: PintaIcono }) => {
  const encendido = 'absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100';
  return (
    <span className="absolute top-3 right-3 block size-[18px] -rotate-12 transition-transform duration-500 ease-out group-hover:rotate-12 group-hover:scale-110">
      {icono({ className: 'absolute inset-0 text-fg-primary/40 transition-opacity duration-500 group-hover:opacity-0' })}
      {enColor ? enColor({ className: cn(encendido, 'text-fg-primary/90') }) : icono({ className: encendido, color: `url(#${degradado})` })}
    </span>
  );
};

// Balón con los paños rellenos: el pentágono del centro en grana y los cinco de alrededor en blau.
// Mismos vértices que el soccerBall de @lucide/lab; las costuras van encima en claro.
const BLAU = '#004D98';
const GRANA = '#A50044';
const PENTAGONO: [number, number][] = [[11.9, 6.7], [16.9, 10.4], [15, 16.3], [8.8, 16.3], [6.9, 10.3]];
const BORDE: [number, number][] = [[11.9, 2], [21.4, 8.8], [17.9, 20], [6, 20], [2.6, 8.7]];
const p = ([x, y]: [number, number]) => `${x} ${y}`;
const PANOS = PENTAGONO.map((v, i) => {
  const j = (i + 1) % 5;
  return `M${p(v)} L${p(BORDE[i])} A10 10 0 0 1 ${p(BORDE[j])} L${p(PENTAGONO[j])} Z`;
});
const BalonBarca = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" width={18} height={18} className={className} aria-hidden="true">
    {PANOS.map((d) => <path key={d} d={d} fill={BLAU} />)}
    <path d={`M${PENTAGONO.map(p).join(' L')} Z`} fill={GRANA} />
    <g fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      {soccerBall.map(([tag, attrs]) => tag === 'circle'
        ? <circle key={attrs.key} cx={attrs.cx} cy={attrs.cy} r={attrs.r} />
        : <path key={attrs.key} d={attrs.d} />)}
    </g>
  </svg>
);

const Degradados = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
    <defs>
      {/* GTA VI: rosa a azul, en diagonal */}
      <linearGradient id="hobby-gta" gradientUnits="userSpaceOnUse" x1="2" y1="4" x2="22" y2="20">
        <stop offset="0" stopColor="#FF4FA0" />
        <stop offset="0.5" stopColor="#B05CFF" />
        <stop offset="1" stopColor="#2FB8FF" />
      </linearGradient>
    </defs>
  </svg>
);

const Punto = () => <span className="inline-block w-1.5 h-1.5 rounded-full bg-fg-primary mr-1.5 align-middle motion-safe:animate-pulse" />;

// Con ratón, el dibujo entra rodando y sustituye al icono; en táctil se ve siempre
const DIBUJO = 'absolute right-3 top-1/2 -translate-y-1/2 transition-all duration-500 ease-out [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:translate-x-4 group-hover:opacity-100 group-hover:translate-x-0';

interface TarjetaProps {
  nombre: string;
  /** Va junto al nombre en táctil; con ratón lo sustituye al pasar por encima */
  nota?: string;
  icono: ReactNode;
  className?: string;
  children?: ReactNode;
}

const Tarjeta = ({ nombre, nota, icono, className, children }: TarjetaProps) => (
  <div
    className={cn('relative p-3 h-14 md:h-16 rounded-lg border border-fg-primary/20 hover:border-fg-primary/35 hover:shadow-lg hover:shadow-black/30 transition-all duration-300 group overflow-hidden', className)}
    role="listitem"
  >
    <span className={`${poppins.className} relative block truncate text-xs md:text-sm font-medium leading-tight text-fg-secondary`}>
      <span className={cn('inline-block transition-opacity duration-300', nota && '[@media(hover:hover)]:group-hover:opacity-0')}>{nombre}</span>
      {nota && <span className={`inline-block ml-1.5 text-[11px] font-normal text-fg-muted [@media(hover:hover)]:absolute [@media(hover:hover)]:left-0 [@media(hover:hover)]:top-0 [@media(hover:hover)]:ml-0 [@media(hover:hover)]:text-[13px] [@media(hover:hover)]:font-medium [@media(hover:hover)]:text-fg-secondary [@media(hover:hover)]:first-letter:uppercase ${DETALLE}`}>{nota}</span>}
    </span>
    {icono}
    {children && (
      <span className={`${poppins.className} relative block truncate text-[11px] leading-snug mt-0.5 text-fg-muted ${DETALLE}`}>
        {children}
      </span>
    )}
  </div>
);

export default function HobbyGrid() {
  const t = useTranslations('moreInfo.hobbies');
  const idioma = useLocale();
  const spotify = useJson<{ isPlaying: boolean; title?: string; artist?: string }>('/api/spotify');
  const commit = useJson<{ repo?: string; fecha?: string }>('/api/github');

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3" role="list">
      <Degradados />
      <Tarjeta
        nombre={t('bikes')}
        className="col-span-2"
        icono={<><Icon iconNode={motorRacingHelmet} size={18} className={ICONO_DIBUJO} /><Duke390 className={cn(DIBUJO, 'w-[68px] md:w-[76px]')} /></>}
      >
        {MOTO}
      </Tarjeta>
      <Tarjeta nombre={t('music')} icono={<Music size={18} className={ICONO} />}>
        {spotify?.title && (
          <span title={`${spotify.title} · ${spotify.artist}`}>{spotify.isPlaying && <Punto />}{spotify.title} · {spotify.artist}</span>
        )}
      </Tarjeta>

      <Tarjeta nombre={t('series')} icono={<Tv size={18} className={ICONO} />}>{SERIE}</Tarjeta>
      <Tarjeta
        nombre={t('cars')}
        nota={t('dreamCar')}
        className="col-span-2"
        icono={<><Car size={18} className={ICONO_DIBUJO} /><SkylineR34 className={cn(DIBUJO, 'w-[90px]')} /></>}
      >
        {COCHE}
      </Tarjeta>

      <Tarjeta
        nombre={t('football')}
        icono={<IconoColor icono={(p) => <Icon iconNode={soccerBall} size={18} {...p} />} enColor={BalonBarca} />}
      >
        {EQUIPO}
      </Tarjeta>
      <Tarjeta nombre={t('games')} icono={<IconoColor degradado="hobby-gta" icono={(p) => <Gamepad2 size={18} {...p} />} />}>{JUEGO}</Tarjeta>
      <Tarjeta nombre={t('code')} className="col-span-2 md:col-span-1" icono={<Code2 size={18} className={ICONO} />}>
        {commit?.fecha && <span title={commit.repo}>{hace(commit.fecha, idioma)}</span>}
      </Tarjeta>
    </div>
  );
}

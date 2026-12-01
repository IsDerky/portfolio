'use client';

import { useState } from 'react';
import { MODELO, type AjustesModelo } from '@/lib/modelo';

// Panel para afinar el modelo del hero. Solo en desarrollo, con /?ajustar.
// «Copiar» deja en el portapapeles los valores para lib/modelo.ts.
type Campo = { k: keyof AjustesModelo; nombre: string; min: number; max: number; paso: number; unidad?: string };
const CAMPOS: Campo[] = [
  { k: 'elevacion', nombre: 'Inclinación (elevación)', min: 0, max: 60, paso: 0.5, unidad: '°' },
  { k: 'bajar', nombre: 'Bajar / subir', min: -0.6, max: 0.6, paso: 0.01 },
  { k: 'escala', nombre: 'Tamaño', min: 0.5, max: 1.5, paso: 0.01 },
  { k: 'azimut', nombre: 'Hacia dónde mira al acabar', min: -180, max: 180, paso: 1, unidad: '°' },
  { k: 'vueltas', nombre: 'Vueltas de la entrada', min: 0, max: 6, paso: 0.25 },
  { k: 'duracion', nombre: 'Duración de la entrada', min: 0.5, max: 6, paso: 0.1, unidad: ' s' },
  { k: 'giroLento', nombre: 'Velocidad del giro lento', min: 0, max: 8, paso: 0.1 },
];

export default function AjustesModelo() {
  const [v, setV] = useState<AjustesModelo>({ ...MODELO });
  const [copiado, setCopiado] = useState(false);

  const cambiar = (k: keyof AjustesModelo, n: number) => {
    setV((a) => ({ ...a, [k]: n }));
    window.__kyuModelo?.aplicar({ [k]: n });
  };
  const restablecer = () => { setV({ ...MODELO }); window.__kyuModelo?.aplicar({ ...MODELO }); };
  const texto = JSON.stringify(v, null, 2);
  const copiar = async () => {
    await navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[100] w-80 rounded-xl border border-fg-primary/20 bg-surface-2/95 p-4 text-xs text-fg-secondary shadow-2xl backdrop-blur">
      <div className="mb-3 flex items-center justify-between">
        <strong className="text-sm text-fg-primary">Ajustar modelo</strong>
        <span className="text-fg-muted">solo en desarrollo</span>
      </div>
      <div className="space-y-2.5">
        {CAMPOS.map((c) => (
          <label key={c.k} className="block">
            <span className="flex justify-between">
              <span>{c.nombre}</span>
              <span className="font-mono text-fg-primary">{v[c.k]}{c.unidad ?? ''}</span>
            </span>
            <input
              type="range"
              min={c.min}
              max={c.max}
              step={c.paso}
              value={v[c.k]}
              onChange={(e) => cambiar(c.k, Number(e.target.value))}
              className="mt-1 w-full accent-fg-primary"
            />
          </label>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <button type="button" onClick={() => window.__kyuModelo?.repetir()} className="rounded-md border border-fg-primary/20 px-2 py-1.5 hover:bg-fg-primary/10">Repetir entrada</button>
        <button type="button" onClick={restablecer} className="rounded-md border border-fg-primary/20 px-2 py-1.5 hover:bg-fg-primary/10">Restablecer</button>
        <button type="button" onClick={copiar} className="rounded-md bg-fg-primary px-2 py-1.5 font-medium text-surface-deep hover:opacity-90">{copiado ? 'Copiado' : 'Copiar'}</button>
      </div>
      <pre className="mt-3 max-h-28 overflow-auto rounded-md bg-black/30 p-2 font-mono text-[10px] text-fg-muted">{texto}</pre>
    </div>
  );
}

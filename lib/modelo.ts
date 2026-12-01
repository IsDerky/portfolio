// Cómo se presenta el modelo 3D del hero. Para afinarlo: `next dev` y abrir /?ajustar
// (panel de components/AjustesModelo.tsx, solo en desarrollo); «Copiar» da estos mismos campos.
export const MODELO = {
  /** grados sobre el horizonte desde los que mira la cámara (más = se ve más desde arriba) */
  elevacion: 26.6,
  /** grados: hacia dónde mira el modelo al acabar de cargar */
  azimut: -180,
  /** desplazamiento vertical, en fracción de la altura de su recuadro (positivo = más abajo) */
  bajar: 0.04,
  /** tamaño relativo (1 = encaja justo girando) */
  escala: 0.9,
  /** vueltas de la entrada */
  vueltas: 1.5,
  /** segundos de la entrada */
  duracion: 2.4,
  /** giro lento: 1 = una vuelta por minuto */
  giroLento: 1.6,
};

export type AjustesModelo = typeof MODELO;

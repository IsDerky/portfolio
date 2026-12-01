// Dibujos propios, en contorno, para las tarjetas de aficiones. Los colores se ven en los dos temas;
// lo negro de verdad (llantas, goma) va en gris.
const TRAZO = { fill: 'none', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
const GRIS = '#8b93a1';

// KTM 390 Duke 2026 negra y naranja: aletas, chasis, horquilla y filo del colín en naranja
const KTM = '#ff6a00';

export const Duke390 = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 168 104" className={className} aria-hidden="true" {...TRAZO}>
    {/* ruedas, basculante, guardabarros y portamatrícula */}
    <g stroke={GRIS}>
      {[32, 136].map((x) => (
        <g key={x}>
          <circle cx={x} cy="79" r="21" />
          <circle cx={x} cy="79" r="14" strokeWidth="1.4" />
          <path d={`M${x} 74V65M${x} 84v9M${x - 5} 79h-9M${x + 5} 79h9`} strokeWidth="1.4" />
          <circle cx={x} cy="79" r="4.5" strokeWidth="1.8" />
        </g>
      ))}
      <path d="M38 77 70 68" />
      <path d="M116 66q16-12 36-1" />
      <path d="M22 35 12 54" strokeWidth="2" />
    </g>
    {/* horquilla */}
    <path d="M135 74 117 33" stroke={KTM} />
    {/* motor y escape */}
    <g stroke={GRIS} strokeWidth="2">
      <path d="M72 56 103 54 109 70 99 84H70L64 72Z" />
      <circle cx="81" cy="72" r="6.5" />
      <path d="M93 60h11M94 66h13" strokeWidth="1.5" />
      <path d="M106 73q3 17-9 17H62l-9-5" />
    </g>
    {/* chasis multitubular */}
    <path d="M110 46 92 54 70 68M92 54 80 46 70 68" stroke={KTM} />
    {/* depósito, aletas, colín */}
    <path d="M72 42 80 28 104 25 116 35 104 45Z" stroke={GRIS} />
    <path d="M72 42 60 41 42 31 20 29" stroke={GRIS} />
    <path d="M20 29 38 41 62 50 76 46" stroke={KTM} />
    <path d="M88 37 118 37 127 46 111 62 100 49" stroke={KTM} />
    {/* asiento, faro, manillar y espejo */}
    <g stroke={GRIS}>
      <path d="M42 31 56 31 74 38" strokeWidth="2" />
      <path d="M115 27 125 25 134 36 127 46" />
      <path d="M116 29 104 18H97" />
      <path d="M109 22 111 12" strokeWidth="1.8" />
      <ellipse cx="110" cy="9" rx="6" ry="3" strokeWidth="1.8" />
    </g>
    <path d="M128 31 131 36 127 40" stroke={KTM} strokeWidth="2" />
  </svg>
);

// Nissan Skyline R34 de 2 Fast 2 Furious: plateado, franjas azules y neón azul debajo
const PLATA = '#a9b1bd';
const NEON = '#2f7bff';

export const SkylineR34 = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 240 88" className={className} aria-hidden="true" {...TRAZO} strokeWidth="2.6">
    {/* neón */}
    <path d="M30 82H212" stroke={NEON} strokeWidth="9" opacity=".22" />
    <path d="M36 82H206" stroke={NEON} strokeWidth="2.6" />
    {/* carrocería con los pasos de rueda */}
    <g stroke={PLATA}>
      <path d="M33 66H14Q7 66 8 58L11 47Q12 41 21 39L84 32 110 15Q115 12 122 12H153Q162 12 168 16L190 30 222 31Q229 32 230 39L231 57Q231 66 222 66H208M75 66H165" />
      <path d="M33 66a21 21 0 0 1 42 0M165 66a21 21 0 0 1 42 0" />
      {/* ventanas */}
      <path d="M94 32 114 19Q116 18 120 18H134V32ZM140 18H153Q159 18 163 21L178 32H140Z" strokeWidth="2" />
      {/* puerta, tirador y retrovisor */}
      <path d="M92 37 94 60H142V37" strokeWidth="1.5" />
      <path d="M130 42h7" />
      <path d="M93 31q-9-5-10 1" strokeWidth="2" />
      {/* alerón */}
      <path d="M208 30 211 20M221 30 224 18" />
      <path d="M194 18 231 11 234 16 200 22Z" />
      {/* faro y toma del paragolpes */}
      <path d="M14 44 34 41 32 47 13 50" strokeWidth="2" />
      <path d="M10 58H27" strokeWidth="2" />
    </g>
    {/* franjas */}
    <g stroke={NEON}>
      <path d="M40 44H82L100 52H156L166 44H226" />
      <path d="M88 60H152" strokeWidth="2" />
    </g>
    <path d="M224 37v7" stroke="#ef4444" strokeWidth="3" />
    {/* ruedas */}
    <g stroke={GRIS}>
      {[54, 186].map((x) => (
        <g key={x}>
          <circle cx={x} cy="65" r="17" />
          <circle cx={x} cy="65" r="11.5" strokeWidth="1.6" />
          <path d={`M${x} 53.5v23M${x - 10} 59.3l20 11.4M${x - 10} 70.7l20-11.4`} strokeWidth="1.6" />
        </g>
      ))}
    </g>
  </svg>
);

'use client';

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { reenieBeanie, poppins, permanentMarker } from "@/lib/fonts";
import TextType from "@/components/TextType";
import RotatingText from "@/components/RotatingText";
import Section from "@/components/layout/Section";
import CargadorModelo from "@/components/CargadorModelo";

// Kyu, la mascota, con su homelab (vóxeles). Solo en el cliente: usa WebGL.
// El spinner sale ya mientras baja three.js, no solo mientras baja el modelo.
const VoxelViewer = dynamic(() => import("@/components/VoxelViewer"), {
  ssr: false,
  loading: () => <div className="relative w-full h-full"><CargadorModelo /></div>,
});

// Panel para afinar el modelo (/?ajustar). En producción ni se incluye.
const AjustesModelo = process.env.NODE_ENV === 'development'
  ? dynamic(() => import("@/components/AjustesModelo"), { ssr: false })
  : () => null;

const sinCambios = () => () => {};
const useAjustar = () => useSyncExternalStore(
  sinCambios,
  () => process.env.NODE_ENV === 'development' && new URLSearchParams(location.search).has('ajustar'),
  () => false,
);

const ResponsiveShape = ({ className = "" }) => (
  <div className={className}>
    {/* Mobile */}
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 720 280"
      className="block md:hidden w-full h-auto drop-shadow-2xl"
      style={{ imageRendering: 'pixelated' }}
    >
      <path
        d="M 0 24 C 0 10.745 10.745 0 24 0 L 696 0 C 709.255 0 720 10.745 720 24 L 720 120 C 720 133.255 709.255 144 696 144 L 392 144 C 378.745 144 368 154.745 368 168 L 368 256 C 368 269.255 357.255 280 344 280 L 24 280 C 10.745 280 0 269.255 0 256 Z"
        className="fill-surface-2"
      />
      <rect x="392" y="168" width="328" height="112" rx="24" ry="24" className="fill-surface-2" />
    </svg>

    {/* Desktop */}
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 720 215"
      className="hidden md:block w-full h-auto drop-shadow-2xl"
      style={{ imageRendering: 'pixelated' }}
    >
      <path
        d="M 0 24 C 0 10.745 10.745 0 24 0 L 696 0 C 709.255 0 720 10.745 720 24 L 720 83.5 C 720 96.755 709.255 107.5 696 107.5 L 392 107.5 C 378.745 107.5 368 118.245 368 131.5 L 368 191 C 368 204.255 357.255 215 344 215 L 24 215 C 10.745 215 0 204.255 0 191 Z"
        className="fill-surface-2"
      />
      <rect x="392" y="131.5" width="328" height="83.5" rx="24" ry="24" className="fill-surface-2" />
    </svg>
  </div>
);

const Hero = () => {
  const ajustar = useAjustar();
  return (
    <Section className="pt-20 pb-8 md:pt-24">
      {ajustar && <AjustesModelo />}
      {/* La letra va en cqw (ancho de la tarjeta, no de la ventana): así crece a la vez que la tarjeta y sin saltos */}
      <div className="relative @container">
          <ResponsiveShape />

          <div className="absolute top-[10%] left-[8%] md:left-[7%] flex flex-col items-start">
            <div className="leading-normal text-[length:calc(11px+0.45cqw)] md:text-[length:2cqw] text-fg-primary">
              Hey! I&apos;m
            </div>
            <div className="leading-none rotate-[-2deg] md:rotate-[-3deg] origin-left text-[length:calc(22px+3.7cqw)] md:text-[length:6.7cqw]">
              <TextType
                text="Derkyu"
                typingSpeed={400}
                pauseDuration={2000}
                showCursor={true}
                cursorCharacter="|"
                loop={false}
                className={`font-bold text-fg-primary ${reenieBeanie.className}`}
              />
            </div>
          </div>

          <div className="absolute top-[-6%] md:top-[-16%] right-[2%] md:right-[1%] w-[44%] md:w-[42%] h-[52%] md:h-[66%]">
            <VoxelViewer url="/models/kyu.glb" label="Kyu, un zorro de vóxeles, con su portátil junto a un rack de servidores" />
          </div>

          <div className="absolute bottom-[18%] md:bottom-[15%] left-[5%] md:left-[3%] transform translate-y-1/2">
            <div className={`${poppins.className} text-xs md:text-[length:max(12px,1.56cqw)] font-light text-fg-secondary`}>
              Digital Enjoyer
            </div>
            <div className={`${poppins.className} text-xs md:text-[length:max(11px,1.34cqw)] font-light text-fg-muted mt-1`}>
              Spain, Barcelona.
            </div>
          </div>

          <div className="absolute bottom-[22%] md:bottom-[20%] left-[77%] md:left-auto md:right-[23%] transform -translate-x-1/2 md:translate-x-1/2 translate-y-1/2">
            <RotatingText
              texts={['Developer', 'DevOps', 'Sysadmin']}
              mainClassName={`${permanentMarker.className} text-fg-secondary text-center`}
              staggerFrom="first"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-120%", opacity: 0 }}
              staggerDuration={0.05}
              splitLevelClassName="overflow-hidden"
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              rotationInterval={3000}
              style={{
                fontSize: 'max(1.2rem, 4.46cqw)',
                fontWeight: '400'
              }}
            />
          </div>
        </div>
    </Section>
  );
};

export default Hero;

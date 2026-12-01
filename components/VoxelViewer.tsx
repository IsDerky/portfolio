'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import CargadorModelo from '@/components/CargadorModelo';
import { MODELO, type AjustesModelo } from '@/lib/modelo';
import { cn } from '@/lib/utils';

// Escena de vóxeles: cámara ortográfica, entrada dando vueltas cuando el modelo ya está cargado
// y luego giro lento. Se puede girar con el ratón; sin zoom. Valores en lib/modelo.ts.
const DISTANCIA = 22.4;
const rad = (g: number) => (g * Math.PI) / 180;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

// Fotogramas por segundo como máximo: el giro lento no necesita más y así no se come la GPU
// (con un vídeo abierto en otra ventana, la GPU es la misma).
const FPS_ENTRADA = 60;
const FPS_GIRO = 30;

declare global {
  interface Window {
    /** Solo en desarrollo, para el panel de ajuste */
    __kyuModelo?: { valores: AjustesModelo; aplicar: (v: Partial<AjustesModelo>) => void; repetir: () => void };
  }
}

export default function VoxelViewer({ url, label }: { url: string; label: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // en desarrollo, /?fps=0 quita el límite (a la frecuencia del monitor, como craftz.dog) para comparar
    const sinLimite = process.env.NODE_ENV === 'development' && new URLSearchParams(location.search).get('fps') === '0';
    const v: AjustesModelo = { ...MODELO };
    const omega = () => ((2 * Math.PI) / 60) * v.giroLento; // rad/s
    // acaba a la velocidad del giro lento, sin tirón al enlazar
    const anguloEntrada = (t: number) =>
      omega() * t + (v.vueltas * 2 * Math.PI - omega() * v.duracion) * easeOutCubic(Math.min(t / v.duracion, 1));

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // la luz y el modelo no se mueven (solo gira la cámara): la sombra se calcula una vez
    renderer.shadowMap.autoUpdate = false;
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const escena = new THREE.Scene();
    const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 500);
    const situar = (azimut: number) => {
      const e = rad(v.elevacion);
      camara.position.set(DISTANCIA * Math.cos(e) * Math.sin(azimut), DISTANCIA * Math.sin(e), DISTANCIA * Math.cos(e) * Math.cos(azimut));
      camara.lookAt(0, 0, 0);
    };
    situar(rad(v.azimut));
    escena.add(new THREE.AmbientLight(0xffffff, 1.55));
    const sol = new THREE.DirectionalLight(0xffffff, 1.5);
    sol.position.set(5, 12, 7);
    sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    escena.add(sol);

    const controles = new OrbitControls(camara, renderer.domElement);
    controles.enablePan = false;
    controles.enableZoom = false;
    controles.autoRotate = !quieto;
    controles.autoRotateSpeed = v.giroLento;

    let listo = false;
    const dibujar = () => { if (listo) renderer.render(escena, camara); };

    // radio horizontal y semialtura del modelo ya centrado, para encuadrarlo girando
    let radio = 1;
    let semialto = 1;
    const encuadrar = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      const aspecto = w / h;
      const e = rad(v.elevacion);
      const s = Math.max((radio * 1.04) / aspecto, (semialto * Math.cos(e) + radio * Math.sin(e)) * 1.04) / v.escala;
      Object.assign(camara, { left: -s * aspecto, right: s * aspecto, top: s, bottom: -s });
      // se baja el lienzo entero y no el encuadre: así no se corta por el borde del recuadro
      renderer.domElement.style.transform = v.bajar ? `translateY(${v.bajar * 100}%)` : '';
      camara.updateProjectionMatrix();
      dibujar();
    };
    const observador = new ResizeObserver(encuadrar);
    observador.observe(el);

    // --- bucle: solo corre con el modelo cargado, en pantalla y con la pestaña visible ---
    let inicioEntrada = -1; // ms; -1 = aún no ha empezado
    let anterior = 0;
    let arrastrando = false;
    const fotograma = (ahora: number) => {
      if (inicioEntrada < 0) { inicioEntrada = ahora; anterior = ahora; }
      const t = (ahora - inicioEntrada) / 1000;
      const enEntrada = !quieto && t < v.duracion;
      const fps = enEntrada || arrastrando ? FPS_ENTRADA : FPS_GIRO;
      // margen de 1 ms para no saltarse fotogramas por redondeo del vsync
      if (!sinLimite && ahora - anterior < 1000 / fps - 1 && ahora !== inicioEntrada) return;
      const dt = Math.min((ahora - anterior) / 1000, 0.1);
      anterior = ahora;
      if (enEntrada) situar(rad(v.azimut) - anguloEntrada(t));
      else controles.update(dt);
      dibujar();
    };

    let enPantalla = true;
    let corriendo = false;
    const ajustarBucle = () => {
      // con movimiento reducido no hay bucle: se dibuja solo al arrastrar (evento change)
      const debe = listo && !quieto && enPantalla && document.visibilityState === 'visible';
      if (debe === corriendo) return;
      corriendo = debe;
      if (debe) anterior = performance.now();
      renderer.setAnimationLoop(debe ? fotograma : null);
    };
    const vista = new IntersectionObserver(([e]) => { enPantalla = e.isIntersecting; ajustarBucle(); });
    vista.observe(el);
    document.addEventListener('visibilitychange', ajustarBucle);
    const alEmpezar = () => { arrastrando = true; };
    const alAcabar = () => { arrastrando = false; };
    controles.addEventListener('start', alEmpezar);
    controles.addEventListener('end', alAcabar);
    if (quieto) controles.addEventListener('change', dibujar);

    if (process.env.NODE_ENV === 'development') {
      window.__kyuModelo = {
        valores: v,
        aplicar: (n) => {
          Object.assign(v, n);
          controles.autoRotateSpeed = v.giroLento;
          // en el giro lento se mantiene hacia dónde mira; si cambia el azimut, se va a él
          situar('azimut' in n ? rad(v.azimut) : Math.atan2(camara.position.x, camara.position.z));
          encuadrar();
        },
        repetir: () => { inicioEntrada = -1; situar(rad(v.azimut)); },
      };
    }

    const desechables: { dispose: () => void }[] = [];
    let vivo = true;
    new GLTFLoader().load(url, ({ scene: modelo }) => {
      if (!vivo) return;
      const b = new THREE.Box3().setFromObject(modelo);
      const centro = b.getCenter(new THREE.Vector3());
      const tam = b.getSize(new THREE.Vector3());
      const k = 8 / Math.max(tam.x, tam.y, tam.z);
      const grupo = new THREE.Group();
      modelo.position.sub(centro);
      grupo.add(modelo);
      grupo.scale.setScalar(k);
      escena.add(grupo);
      modelo.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.material = new THREE.MeshLambertMaterial({ vertexColors: true });
        m.castShadow = m.receiveShadow = true;
        desechables.push(m.geometry, m.material);
      });
      radio = Math.hypot(tam.x, tam.z) * k * 0.5;
      semialto = tam.y * k * 0.5;
      // sombra suave en el suelo, bajo el modelo
      const suelo = new THREE.Mesh(new THREE.PlaneGeometry(radio * 6, radio * 6), new THREE.ShadowMaterial({ opacity: 0.22 }));
      suelo.rotation.x = -Math.PI / 2;
      suelo.position.y = -semialto + 0.01;
      suelo.receiveShadow = true;
      escena.add(suelo);
      desechables.push(suelo.geometry, suelo.material as THREE.Material);
      Object.assign(sol.shadow.camera, { left: -radio * 1.4, right: radio * 1.4, top: radio * 1.4, bottom: -radio * 1.4 });
      sol.shadow.camera.updateProjectionMatrix();
      renderer.shadowMap.needsUpdate = true;
      listo = true;
      encuadrar();
      setCargando(false);
      ajustarBucle();
    });

    return () => {
      vivo = false;
      if (process.env.NODE_ENV === 'development') delete window.__kyuModelo;
      renderer.setAnimationLoop(null);
      observador.disconnect();
      vista.disconnect();
      document.removeEventListener('visibilitychange', ajustarBucle);
      controles.dispose();
      desechables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [url]);

  return (
    <div
      ref={caja}
      className={cn(
        'relative w-full h-full cursor-grab active:cursor-grabbing [&>canvas]:transition-opacity [&>canvas]:duration-500',
        cargando && '[&>canvas]:opacity-0',
      )}
      role="img"
      aria-label={label}
    >
      <CargadorModelo oculto={!cargando} />
    </div>
  );
}

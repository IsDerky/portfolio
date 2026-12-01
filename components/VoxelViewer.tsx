'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Escena de vóxeles con la presentación del primer portfolio: cámara ortográfica,
// entrada dando vueltas y luego giro lento. Se puede girar con el ratón; sin zoom.
const easeOutCirc = (x: number) => Math.sqrt(1 - Math.pow(x - 1, 4));
const INICIO = new THREE.Vector3(20 * Math.sin(0.2 * Math.PI), 10, 20 * Math.cos(0.2 * Math.PI));
const ELEVACION = Math.atan2(INICIO.y, Math.hypot(INICIO.x, INICIO.z));
const FOTOGRAMAS_ENTRADA = 100;

export default function VoxelViewer({ url, label }: { url: string; label: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const escena = new THREE.Scene();
    const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 500);
    camara.position.copy(INICIO);
    camara.lookAt(0, 0, 0);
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
    controles.autoRotateSpeed = 1.6;

    // radio horizontal y semialtura del modelo ya centrado, para encuadrarlo girando
    let radio = 1;
    let semialto = 1;
    const encuadrar = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      const aspecto = w / h;
      const s = Math.max((radio * 1.04) / aspecto, (semialto * Math.cos(ELEVACION) + radio * Math.sin(ELEVACION)) * 1.04);
      Object.assign(camara, { left: -s * aspecto, right: s * aspecto, top: s, bottom: -s });
      camara.updateProjectionMatrix();
    };
    const observador = new ResizeObserver(encuadrar);
    observador.observe(el);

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
      encuadrar();
      setCargando(false);
    });

    // solo se dibuja mientras se ve
    let visible = true;
    const vista = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    vista.observe(el);
    let fotograma = quieto ? FOTOGRAMAS_ENTRADA + 1 : 0;
    renderer.setAnimationLoop(() => {
      if (!visible) return;
      if (fotograma <= FOTOGRAMAS_ENTRADA) {
        const a = -easeOutCirc(fotograma / 120) * Math.PI * 20;
        fotograma++;
        camara.position.set(INICIO.x * Math.cos(a) + INICIO.z * Math.sin(a), INICIO.y, INICIO.z * Math.cos(a) - INICIO.x * Math.sin(a));
        camara.lookAt(0, 0, 0);
      } else {
        controles.update();
      }
      renderer.render(escena, camara);
    });

    return () => {
      vivo = false;
      renderer.setAnimationLoop(null);
      observador.disconnect();
      vista.disconnect();
      controles.dispose();
      desechables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [url]);

  return (
    <div ref={caja} className="relative w-full h-full cursor-grab active:cursor-grabbing" role="img" aria-label={label}>
      {cargando && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-2 border-transparent border-t-fg-subtle border-r-fg-subtle" style={{ animationDuration: '0.6s' }} />
        </div>
      )}
    </div>
  );
}

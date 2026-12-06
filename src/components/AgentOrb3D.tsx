import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface AgentOrb3DProps {
  listening: boolean;
  onClick: () => void;
}

/**
 * Living Three.js WebGL Iridescent Silk Agent Orb (Pi / Apple Intelligence inspired).
 * Ripples organically when listening or executing agentic steps.
 */
export const AgentOrb3D: React.FC<AgentOrb3DProps> = ({ listening, onClick }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const listenRef = useRef(listening);
  listenRef.current = listening;

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const size = 46;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
    camera.position.z = 3.1;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size, size);
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const geo = new THREE.IcosahedronGeometry(0.95, 4);
    const orig = Float32Array.from(geo.attributes.position.array as Float32Array);

    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E85D3F'),
      emissive: new THREE.Color('#8A321E'),
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const light1 = new THREE.PointLight('#FFF3E0', 4.2, 10);
    light1.position.set(1.8, 2.0, 2.6);
    const light2 = new THREE.PointLight('#F3D9B1', 2.8, 10);
    light2.position.set(-2.0, -1.6, 1.8);
    scene.add(light1, light2, new THREE.AmbientLight('#FFE6D0', 0.9));

    let t = 0;
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const active = listenRef.current;
      t += active ? 0.095 : 0.028;

      const pos = geo.attributes.position as THREE.BufferAttribute;
      const amp = active ? 0.14 : 0.045;
      for (let i = 0; i < pos.count; i++) {
        const ox = orig[i * 3];
        const oy = orig[i * 3 + 1];
        const oz = orig[i * 3 + 2];
        const n = Math.sin(ox * 3.2 + t) * Math.cos(oy * 3.1 - t * 0.9) * Math.sin(oz * 2.8 + t * 0.6);
        const s = 1 + n * amp;
        pos.setXYZ(i, ox * s, oy * s, oz * s);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();

      mesh.rotation.y += active ? 0.04 : 0.012;
      mesh.rotation.x += active ? 0.025 : 0.006;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Speak to MA Concierge"
      className={`relative w-[46px] h-[46px] rounded-full shrink-0 overflow-hidden flex items-center justify-center transition-transform duration-300 active:scale-90 ${
        listening
          ? 'scale-110 ring-4 ring-[#E85D3F]/35 shadow-[0_0_32px_rgba(232,93,63,0.75)]'
          : 'ring-1 ring-white/30 shadow-[0_0_20px_rgba(232,93,63,0.42)]'
      }`}
    >
      <div ref={hostRef} className="w-[46px] h-[46px] pointer-events-none" />
      <span className="absolute inset-0 flex items-center justify-center font-couture text-sm font-bold text-[#FAF7F2] drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] pointer-events-none">
        間
      </span>
    </button>
  );
};

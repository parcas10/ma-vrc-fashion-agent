import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface BodyTwin3DProps {
  /** 0 = Oct 18 (SCANBE base), 1 = Dec 5 (Aoyama AP-LC, +1.1cm shoulders, +14% posture) */
  timeline?: number;
  scanning?: boolean;
  highlightZone?: 'shoulders' | 'waist' | 'inseam' | null;
  height?: number;
}

/**
 * Interactive WebGL 3D Digital Body Twin powered by Three.js.
 * Renders a sculptural volumetric point-cloud silhouette + architectural fit rings
 * with pointer drag-to-orbit, live Oct->Dec posture morphing, and 1-second clothed scan laser sweep.
 */
export const BodyTwin3D: React.FC<BodyTwin3DProps> = ({
  timeline = 1,
  scanning = false,
  highlightZone = null,
  height = 220,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({ timeline, scanning, highlightZone });
  propsRef.current = { timeline, scanning, highlightZone };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const h = container.clientHeight || height;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / h, 0.1, 100);
    camera.position.set(0, 0.08, 4.35);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Sculptural 3D female fashion silhouette parametric sampler
    const count = 2400;
    const basePos = new Float32Array(count * 3);
    const curPos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const colChampagne = new THREE.Color('#F3D9B1');
    const colPorcelain = new THREE.Color('#FAF7F2');
    const colVermilion = new THREE.Color('#E85D3F');
    const colJade = new THREE.Color('#38D39F');

    function silhouetteRadius(y: number, angle: number, shoulderBoost: number): { rx: number; rz: number; zShift: number } {
      // y ranges from -1.25 (ankles) to +1.25 (crown)
      let rx = 0.2;
      let rz = 0.15;
      let zShift = 0;

      if (y > 0.92) {
        // Head
        const t = (y - 1.09) / 0.17;
        const r = Math.sqrt(Math.max(0.01, 1 - t * t)) * 0.145;
        rx = r * 0.92;
        rz = r * 1.05;
      } else if (y > 0.78) {
        // Neck
        rx = 0.068;
        rz = 0.068;
      } else if (y > 0.56) {
        // Shoulders & upper chest
        const t = (y - 0.56) / 0.22;
        const shoulderCurve = Math.sin(t * Math.PI * 0.85);
        rx = 0.24 + shoulderCurve * (0.145 + shoulderBoost * 0.045);
        rz = 0.13 + shoulderCurve * 0.035;
        // Subtle posture straightening as timeline -> 1
        zShift = (1 - shoulderBoost) * 0.045 * t;
      } else if (y > 0.16) {
        // Ribcage -> natural waist
        const t = (y - 0.16) / 0.40;
        const waistPinch = Math.sin(t * Math.PI);
        rx = 0.255 - (1 - t) * 0.055 - waistPinch * 0.025;
        rz = 0.155 - (1 - t) * 0.03;
      } else if (y > -0.18) {
        // Waist -> hips
        const t = (y + 0.18) / 0.34;
        const hipCurve = Math.sin((1 - t) * Math.PI * 0.78);
        rx = 0.205 + hipCurve * 0.115;
        rz = 0.135 + hipCurve * 0.06;
      } else {
        // Tailored twin-leg drape silhouette
        const t = (y + 1.25) / 1.07;
        const legSplit = Math.abs(Math.cos(angle));
        rx = 0.15 + t * 0.145 * (0.72 + 0.28 * legSplit);
        rz = 0.11 + t * 0.065;
      }
      return { rx, rz, zShift };
    }

    for (let i = 0; i < count; i++) {
      // Golden-ratio distribution along y
      const u = i / count;
      const y = -1.24 + u * 2.48;
      const angle = i * 2.399963229728653; // golden angle
      const { rx, rz, zShift } = silhouetteRadius(y, angle, 1);

      const x = Math.cos(angle) * rx;
      const z = Math.sin(angle) * rz + zShift;

      basePos[i * 3] = x;
      basePos[i * 3 + 1] = y;
      basePos[i * 3 + 2] = z;

      curPos[i * 3] = x;
      curPos[i * 3 + 1] = y;
      curPos[i * 3 + 2] = z;

      const c = i % 7 === 0 ? colVermilion : i % 3 === 0 ? colPorcelain : colChampagne;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(curPos, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.032,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    group.add(points);

    // Architectural Fit Measurement Rings (Shoulder, Waist, Inseam)
    const makeRing = (y: number, rx: number, rz: number, colorHex: string) => {
      const curve = new THREE.EllipseCurve(0, 0, rx, rz, 0, Math.PI * 2, false, 0);
      const pts = curve.getPoints(72).map((p) => new THREE.Vector3(p.x, y, p.y));
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.45 });
      return new THREE.LineLoop(geo, mat);
    };

    const ringShoulders = makeRing(0.67, 0.41, 0.18, '#E85D3F');
    const ringWaist = makeRing(0.17, 0.23, 0.15, '#38D39F');
    const ringInseam = makeRing(-0.78, 0.25, 0.16, '#F3D9B1');
    group.add(ringShoulders, ringWaist, ringInseam);

    // Volumetric 1-Second Clothed Scan Laser Ring
    const scanGeo = new THREE.RingGeometry(0.42, 0.46, 64);
    const scanMat = new THREE.MeshBasicMaterial({
      color: '#E85D3F',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const scanRing = new THREE.Mesh(scanGeo, scanMat);
    scanRing.rotation.x = Math.PI / 2;
    group.add(scanRing);

    // Interactive Pointer Drag-to-Orbit
    let isDragging = false;
    let lastX = 0;
    let targetRotY = 0.35;
    let currentRotY = 0.35;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      targetRotY += dx * 0.012;
    };
    const onUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let frame = 0;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      frame += 0.018;

      const { timeline: tl, scanning: isScan, highlightZone: hz } = propsRef.current;

      if (!isDragging) {
        targetRotY += isScan ? 0.032 : 0.0065;
      }
      currentRotY += (targetRotY - currentRotY) * 0.09;
      group.rotation.y = currentRotY;

      // Update particle morphing (timeline 0 -> 1 & scanning shimmer)
      const posAttr = geometry.attributes.position as THREE.BufferAttribute;
      const colAttr = geometry.attributes.color as THREE.BufferAttribute;
      const scanY = Math.sin(frame * 3.1) * 1.2;

      for (let i = 0; i < count; i++) {
        const u = i / count;
        const y = -1.24 + u * 2.48;
        const angle = i * 2.399963229728653;
        const { rx, rz, zShift } = silhouetteRadius(y, angle, tl);

        const breathe = 1 + Math.sin(frame * 1.6 + y * 2.2) * 0.008;
        posAttr.setXYZ(
          i,
          Math.cos(angle) * rx * breathe,
          y,
          Math.sin(angle) * rz * breathe + zShift
        );

        if (isScan && Math.abs(y - scanY) < 0.14) {
          colAttr.setXYZ(i, colVermilion.r, colVermilion.g, colVermilion.b);
        } else if (hz === 'shoulders' && y > 0.56 && y < 0.78) {
          colAttr.setXYZ(i, colJade.r, colJade.g, colJade.b);
        } else if (hz === 'waist' && y > 0.05 && y < 0.28) {
          colAttr.setXYZ(i, colJade.r, colJade.g, colJade.b);
        } else if (hz === 'inseam' && y < -0.55) {
          colAttr.setXYZ(i, colJade.r, colJade.g, colJade.b);
        } else {
          const c = i % 7 === 0 ? colVermilion : i % 3 === 0 ? colPorcelain : colChampagne;
          colAttr.setXYZ(i, c.r, c.g, c.b);
        }
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      // Highlight measurement rings dynamically
      (ringShoulders.material as THREE.LineBasicMaterial).opacity = hz === 'shoulders' ? 0.95 : 0.32 + tl * 0.35;
      ringShoulders.scale.set(0.95 + tl * 0.08, 1, 1);
      (ringWaist.material as THREE.LineBasicMaterial).opacity = hz === 'waist' ? 0.95 : 0.28;
      (ringInseam.material as THREE.LineBasicMaterial).opacity = hz === 'inseam' ? 0.95 : 0.28;

      // Scan laser ring
      scanRing.position.y = scanY;
      scanMat.opacity = isScan ? 0.85 : 0;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [height]);

  return (
    <div
      ref={mountRef}
      style={{ height: `${height}px` }}
      className="w-full relative select-none touch-none"
      aria-label="Interactive 3D Body Digital Twin"
    />
  );
};

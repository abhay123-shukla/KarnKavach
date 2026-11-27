import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Fixed full-screen Three.js space behind the entire application.
 * Renders a massive neural geodesic sphere, orbital wireframe cyber-torus,
 * and glowing emerald/cyan particle field reacting smoothly to mouse parallax.
 * Caps DPR at 1.5 and pauses automatically when hidden or with reduced motion.
 */
export function Background3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x03060e, 1);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / Math.max(height, 1), 0.1, 100);
    camera.position.z = 11.5;

    const rig = new THREE.Group();
    scene.add(rig);

    // Massive Neural Geodesic Sphere (Matrix Emerald)
    const sphereGeo = new THREE.IcosahedronGeometry(3.6, 2);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    rig.add(sphereMesh);

    // Massive Cyber Torus (Electric Cyan)
    const torusGeo = new THREE.TorusGeometry(5.1, 0.42, 16, 72);
    const torusMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const torusMesh = new THREE.Mesh(torusGeo, torusMat);
    torusMesh.rotation.x = Math.PI / 2.6;
    torusMesh.rotation.y = Math.PI / 7;
    rig.add(torusMesh);

    // Secondary Inner Accent Ring
    const innerRingGeo = new THREE.TorusGeometry(2.6, 0.04, 8, 64);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.22,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 3;
    rig.add(innerRing);

    // Glowing Emerald & Cyan Particle Field
    const particleCount = 140;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const emerald = new THREE.Color(0x10b981);
    const cyan = new THREE.Color(0x06b6d4);

    for (let i = 0; i < particleCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 5.4 + ((i * 17) % 10) * 0.42;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta) * 1.35;
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.9;
      positions[i * 3 + 2] = radius * Math.cos(phi) - 1.5;

      const c = i % 2 === 0 ? emerald : cyan;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    rig.add(particles);

    let rafId: number | null = null;
    let isTabVisible = !document.hidden;
    let reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    );
    let targetX = 0;
    let targetY = 0;

    const renderFrame = () => {
      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = () => {
      if (!isTabVisible || reducedMotion) {
        rafId = null;
        return;
      }

      sphereMesh.rotation.y += 0.0014;
      sphereMesh.rotation.x += 0.0006;
      torusMesh.rotation.z -= 0.0011;
      innerRing.rotation.z += 0.002;
      particles.rotation.y += 0.0008;

      rig.rotation.y += (targetY - rig.rotation.y) * 0.04;
      rig.rotation.x += (targetX - rig.rotation.x) * 0.04;

      renderFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (isTabVisible && !reducedMotion) {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
        renderFrame();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (reducedMotion) return;
      const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      targetY = nx * 0.24;
      targetX = ny * 0.16;
    };

    const handleResize = () => {
      const nextW = window.innerWidth;
      const nextH = Math.max(window.innerHeight, 1);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(nextW, nextH);
      renderFrame();
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        targetX = 0;
        targetY = 0;
        rig.rotation.set(0, 0, 0);
      }
      syncLoop();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    mediaQuery?.addEventListener('change', handleReducedMotionChange);

    renderFrame();
    syncLoop();

    return () => {
      stopLoop();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      mediaQuery?.removeEventListener('change', handleReducedMotionChange);

      sphereGeo.dispose();
      sphereMat.dispose();
      torusGeo.dispose();
      torusMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none bg-[#03060E]"
    />
  );
}

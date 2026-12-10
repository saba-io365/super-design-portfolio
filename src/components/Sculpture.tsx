import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { isReducedMotion } from '../utils/dom';

/**
 * Procedural hero sculpture: a blue torus knot inside a yellow
 * wireframe cage, lit like a technical object rather than a product render.
 * Renders only while the hero is on screen.
 */
export function Sculpture() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = isReducedMotion();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0, 7.2);

    const group = new THREE.Group();
    scene.add(group);

    const disposables: Array<THREE.BufferGeometry | THREE.Material> = [];

    const knotGeometry = new THREE.TorusKnotGeometry(1.42, 0.32, 200, 32, 2, 3);
    const knotMaterial = new THREE.MeshStandardMaterial({
      color: 0x245bff,
      metalness: 0.86,
      roughness: 0.24,
      emissive: 0x081a55,
      emissiveIntensity: 0.5,
    });
    const knot = new THREE.Mesh(knotGeometry, knotMaterial);
    knot.rotation.set(0.5, 0.2, 0.1);
    group.add(knot);
    disposables.push(knotGeometry, knotMaterial);

    const coreGeometry = new THREE.IcosahedronGeometry(0.62, 1);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: 0xe8ff00,
      metalness: 0.35,
      roughness: 0.35,
      emissive: 0x6b7600,
      emissiveIntensity: 0.7,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);
    disposables.push(coreGeometry, coreMaterial);

    const cageGeometry = new THREE.IcosahedronGeometry(2.45, 1);
    const cageMaterial = new THREE.MeshBasicMaterial({
      color: 0xe8ff00,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    });
    const cage = new THREE.Mesh(cageGeometry, cageMaterial);
    group.add(cage);
    disposables.push(cageGeometry, cageMaterial);

    const ringGeometry = new THREE.TorusGeometry(2.15, 0.012, 6, 200);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xe8ff00 });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.set(Math.PI / 2.35, 0.18, 0);
    group.add(ring);
    disposables.push(ringGeometry, ringMaterial);

    const ringTwoGeometry = new THREE.TorusGeometry(1.98, 0.008, 6, 200);
    const ringTwoMaterial = new THREE.MeshBasicMaterial({
      color: 0x245bff,
      transparent: true,
      opacity: 0.8,
    });
    const ringTwo = new THREE.Mesh(ringTwoGeometry, ringTwoMaterial);
    ringTwo.rotation.set(0.35, Math.PI / 2.6, 0.2);
    group.add(ringTwo);
    disposables.push(ringTwoGeometry, ringTwoMaterial);

    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 5, 6);
    const blueLight = new THREE.PointLight(0x245bff, 26, 16);
    blueLight.position.set(-3.4, -2.2, 2.6);
    const yellowLight = new THREE.PointLight(0xe8ff00, 16, 14);
    yellowLight.position.set(2.8, 2.4, 1.2);
    scene.add(ambient, key, blueLight, yellowLight);

    const resize = (): void => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (reduced) renderer.render(scene, camera);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent): void => {
      target.x = (event.clientX / window.innerWidth - 0.5) * 0.5;
      target.y = (event.clientY / window.innerHeight - 0.5) * 0.35;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const clock = new THREE.Clock();
    let frame = 0;
    let visible = true;

    const renderFrame = (): void => {
      frame = 0;
      if (!visible) return;
      const elapsed = clock.getElapsedTime();
      target.x *= 0.92;
      target.y *= 0.92;
      pointer.x += (target.x - pointer.x) * 0.05;
      pointer.y += (target.y - pointer.y) * 0.05;

      group.rotation.y = elapsed * 0.22 + pointer.x;
      group.rotation.x = Math.sin(elapsed * 0.18) * 0.12 + pointer.y;
      knot.rotation.z = elapsed * 0.1;
      core.rotation.y = -elapsed * 0.4;
      core.position.y = Math.sin(elapsed * 0.7) * 0.24;
      cage.rotation.y = -elapsed * 0.05;
      ring.rotation.z = elapsed * 0.12;
      ringTwo.rotation.z = -elapsed * 0.09;
      renderer.render(scene, camera);
      if (!reduced) frame = requestAnimationFrame(renderFrame);
    };

    const visibility = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !frame) {
          clock.start();
          renderFrame();
        }
      },
      { threshold: 0 },
    );
    visibility.observe(host);

    if (!reduced) {
      gsap.fromTo(
        group.scale,
        { x: 0.82, y: 0.82, z: 0.82 },
        { x: 1, y: 1, z: 1, duration: 2.2, ease: 'power3.out' },
      );
      gsap.to(group.position, {
        y: 0.14,
        duration: 4.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }

    return () => {
      visibility.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(frame);
      gsap.killTweensOf(group.scale);
      gsap.killTweensOf(group.position);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      className="hero-sculpture build-graphic"
      data-build="graphic"
      data-id="hero-sculpture"
      data-priority={8}
      data-label="hero / generative core"
    >
      <div className="graphic-reveal" ref={hostRef} />
    </div>
  );
}

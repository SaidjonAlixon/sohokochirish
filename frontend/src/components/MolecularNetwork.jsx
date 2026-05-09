import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function MolecularNetwork() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const NODE_COUNT = 160;
    const nodes = [];
    const baseGeom = new THREE.SphereGeometry(0.04, 12, 12);
    const baseMat = new THREE.MeshBasicMaterial({ color: 0x00A8E8, transparent: true, opacity: 0.95 });

    const group = new THREE.Group();
    scene.add(group);

    for (let i = 0; i < NODE_COUNT; i++) {
      const m = new THREE.Mesh(baseGeom, baseMat);
      const r = 4 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      m.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      );
      m.userData.basePos = m.position.clone();
      m.userData.vel = new THREE.Vector3(
        (Math.random() - 0.5) * 0.001,
        (Math.random() - 0.5) * 0.001,
        (Math.random() - 0.5) * 0.001,
      );
      group.add(m);
      nodes.push(m);
    }

    // Glowing center
    const glowGeom = new THREE.SphereGeometry(0.18, 16, 16);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x00D4AA, transparent: true, opacity: 0.6 });
    const glow = new THREE.Mesh(glowGeom, glowMat);
    group.add(glow);

    // Lines
    const linesMat = new THREE.LineBasicMaterial({
      color: 0x00A8E8, transparent: true, opacity: 0.18,
    });
    const linesGeom = new THREE.BufferGeometry();
    const maxLines = NODE_COUNT * 6;
    const positions = new Float32Array(maxLines * 6);
    linesGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const lines = new THREE.LineSegments(linesGeom, linesMat);
    group.add(lines);

    const THRESHOLD = 1.6;
    let mouseX = 0, mouseY = 0;
    let targetRotX = 0, targetRotY = 0;

    const onMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetRotX = mouseY * 0.15;
      targetRotY = mouseX * 0.15;
    };

    let ripples = [];
    const onClick = (e) => {
      const rect = container.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      const ray = new THREE.Raycaster();
      ray.setFromCamera({ x: ndcX, y: ndcY }, camera);
      const point = new THREE.Vector3();
      ray.ray.at(8, point);
      ripples.push({ pos: point, t: 0 });
    };

    container.addEventListener('mousemove', onMove);
    container.addEventListener('click', onClick);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let raf;
    const clock = new THREE.Clock();

    const animate = () => {
      const dt = clock.getDelta();

      // Smooth rotation toward mouse, with auto rotate
      group.rotation.x += (targetRotX - group.rotation.x) * 0.04;
      group.rotation.y += (targetRotY - group.rotation.y) * 0.04 + 0.0008;

      // Update ripples
      ripples = ripples.filter(r => r.t < 1.4);
      ripples.forEach(r => { r.t += dt; });

      // Update node positions (drift + ripple)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.userData.basePos.add(n.userData.vel);
        const base = n.userData.basePos;
        // Bound
        ['x', 'y', 'z'].forEach(ax => {
          if (Math.abs(base[ax]) > 5.5) n.userData.vel[ax] *= -1;
        });
        let displaceX = 0, displaceY = 0, displaceZ = 0;
        ripples.forEach(r => {
          const localTarget = group.worldToLocal(r.pos.clone());
          const dx = base.x - localTarget.x;
          const dy = base.y - localTarget.y;
          const dz = base.z - localTarget.z;
          const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
          const wave = Math.sin(Math.max(0, 1 - r.t) * Math.PI) * 0.6 * Math.max(0, 1 - dist / 3);
          if (dist > 0.0001) {
            displaceX += (dx / dist) * wave;
            displaceY += (dy / dist) * wave;
            displaceZ += (dz / dist) * wave;
          }
        });
        n.position.set(base.x + displaceX, base.y + displaceY, base.z + displaceZ);
      }

      // Recompute lines
      let liIdx = 0;
      for (let i = 0; i < nodes.length && liIdx < maxLines; i++) {
        for (let j = i + 1; j < nodes.length && liIdx < maxLines; j++) {
          const a = nodes[i].position, b = nodes[j].position;
          const d = a.distanceTo(b);
          if (d < THRESHOLD) {
            positions[liIdx * 6 + 0] = a.x; positions[liIdx * 6 + 1] = a.y; positions[liIdx * 6 + 2] = a.z;
            positions[liIdx * 6 + 3] = b.x; positions[liIdx * 6 + 4] = b.y; positions[liIdx * 6 + 5] = b.z;
            liIdx++;
          }
        }
      }
      // zero out remaining
      for (let k = liIdx; k < maxLines; k++) {
        positions[k * 6 + 0] = 0; positions[k * 6 + 1] = 0; positions[k * 6 + 2] = 0;
        positions[k * 6 + 3] = 0; positions[k * 6 + 4] = 0; positions[k * 6 + 5] = 0;
      }
      linesGeom.attributes.position.needsUpdate = true;
      linesGeom.setDrawRange(0, liIdx * 2);

      // pulse center glow
      const pulse = 0.6 + Math.sin(clock.elapsedTime * 1.5) * 0.2;
      glow.scale.setScalar(pulse);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('mousemove', onMove);
      container.removeEventListener('click', onClick);
      try { container.removeChild(renderer.domElement); } catch (e) {}
      renderer.dispose();
      baseGeom.dispose();
      baseMat.dispose();
      glowGeom.dispose();
      glowMat.dispose();
      linesGeom.dispose();
      linesMat.dispose();
    };
  }, []);

  return <div ref={containerRef} className="hero-canvas" data-testid="hero-molecular-canvas" />;
}

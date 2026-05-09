import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * GlobalBackground — full-site cinematic Three.js scene.
 * Fixed full-viewport, z-index: 0. Includes:
 *  - Deep starfield (1200 distant pts, parallax)
 *  - Mid-layer molecular network (180 nodes + connecting lines, cursor-reactive, click ripples)
 *  - Foreground glowing orbs (additive bloom-feel, parallax)
 *  - DNA-style helix curves
 *  - Animated wave plane (low-poly grid pulse)
 *  - Volumetric light beams
 * Reacts to: mouse position (parallax + magnetic pull), scrollY (camera Z + rotation), scroll velocity (intensity flash).
 */
export default function GlobalBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const NODE_COUNT = isMobile ? 90 : 180;
    const STAR_COUNT = isMobile ? 600 : 1400;
    const ORB_COUNT = 7;
    const THRESHOLD = 1.7;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x061A2E, 0.045);

    const camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.1, 200);
    camera.position.z = 14;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // ---------- LAYER: Distant starfield ----------
    const starGeom = new THREE.BufferGeometry();
    const starPos = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);
    const starSize = new Float32Array(STAR_COUNT);
    for (let i = 0; i < STAR_COUNT; i++) {
      const r = 35 + Math.random() * 25;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);
      const cool = Math.random();
      starColors[i * 3] = cool < 0.6 ? 0.0 : 0.2;
      starColors[i * 3 + 1] = cool < 0.6 ? 0.66 : 0.83;
      starColors[i * 3 + 2] = 0.91;
      starSize[i] = Math.random() * 1.4 + 0.4;
    }
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeom.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    starGeom.setAttribute('size', new THREE.BufferAttribute(starSize, 1));
    const starMat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeom, starMat);
    scene.add(stars);

    // ---------- LAYER: Molecular network ----------
    const netGroup = new THREE.Group();
    scene.add(netGroup);

    const nodeGeom = new THREE.SphereGeometry(0.06, 8, 8);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0x00A8E8,
      transparent: true,
      opacity: 0.95,
    });
    const nodes = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const m = new THREE.Mesh(nodeGeom, nodeMat);
      const r = 4 + Math.random() * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      m.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      );
      m.userData.basePos = m.position.clone();
      m.userData.vel = new THREE.Vector3(
        (Math.random() - 0.5) * 0.0015,
        (Math.random() - 0.5) * 0.0015,
        (Math.random() - 0.5) * 0.0015,
      );
      m.userData.scaleBase = 0.85 + Math.random() * 0.5;
      m.scale.setScalar(m.userData.scaleBase);
      netGroup.add(m);
      nodes.push(m);
    }

    const linesMat = new THREE.LineBasicMaterial({
      color: 0x00A8E8,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const linesGeom = new THREE.BufferGeometry();
    const maxLines = NODE_COUNT * 8;
    const linePositions = new Float32Array(maxLines * 6);
    const lineColors = new Float32Array(maxLines * 6);
    linesGeom.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    linesGeom.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));
    const lineMatVc = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lines = new THREE.LineSegments(linesGeom, lineMatVc);
    netGroup.add(lines);

    // ---------- LAYER: Glowing orbs (foreground, additive sprites) ----------
    const orbCanvas = document.createElement('canvas');
    orbCanvas.width = 128; orbCanvas.height = 128;
    const ctx = orbCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(0,212,200,0.85)');
    grad.addColorStop(0.3, 'rgba(0,168,232,0.4)');
    grad.addColorStop(1, 'rgba(0,168,232,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const orbTex = new THREE.CanvasTexture(orbCanvas);
    const orbMat = new THREE.SpriteMaterial({
      map: orbTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.85,
    });
    const orbs = [];
    for (let i = 0; i < ORB_COUNT; i++) {
      const s = new THREE.Sprite(orbMat.clone());
      const size = 2.5 + Math.random() * 3.5;
      s.scale.set(size, size, 1);
      s.position.set(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 10,
        -2 - Math.random() * 6,
      );
      s.userData.basePos = s.position.clone();
      s.userData.phase = Math.random() * Math.PI * 2;
      s.userData.speed = 0.3 + Math.random() * 0.4;
      s.material.opacity = 0.25 + Math.random() * 0.35;
      scene.add(s);
      orbs.push(s);
    }

    // ---------- LAYER: DNA double helix ----------
    const helixGroup = new THREE.Group();
    helixGroup.position.set(8, -1, -3);
    helixGroup.rotation.z = Math.PI / 6;
    scene.add(helixGroup);

    const helixPoints1 = [];
    const helixPoints2 = [];
    const helixSegments = 80;
    for (let i = 0; i <= helixSegments; i++) {
      const t = i / helixSegments;
      const y = (t - 0.5) * 12;
      const angle = t * Math.PI * 6;
      helixPoints1.push(new THREE.Vector3(Math.cos(angle) * 1.1, y, Math.sin(angle) * 1.1));
      helixPoints2.push(new THREE.Vector3(Math.cos(angle + Math.PI) * 1.1, y, Math.sin(angle + Math.PI) * 1.1));
    }
    const h1Geom = new THREE.BufferGeometry().setFromPoints(helixPoints1);
    const h2Geom = new THREE.BufferGeometry().setFromPoints(helixPoints2);
    const helixMat = new THREE.LineBasicMaterial({
      color: 0x00D4AA,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });
    helixGroup.add(new THREE.Line(h1Geom, helixMat));
    helixGroup.add(new THREE.Line(h2Geom, helixMat.clone()));

    // helix rungs (every 4)
    for (let i = 0; i < helixPoints1.length; i += 4) {
      const rg = new THREE.BufferGeometry().setFromPoints([helixPoints1[i], helixPoints2[i]]);
      const rm = new THREE.LineBasicMaterial({
        color: 0x00A8E8,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
      });
      helixGroup.add(new THREE.Line(rg, rm));
    }

    // mirror helix on left
    const helixGroupL = helixGroup.clone();
    helixGroupL.position.set(-9, 1, -4);
    helixGroupL.rotation.z = -Math.PI / 6;
    scene.add(helixGroupL);

    // ---------- LAYER: Holographic grid plane (far) ----------
    const gridSize = 60;
    const gridDiv = 30;
    const gridGeom = new THREE.PlaneGeometry(gridSize, gridSize, gridDiv, gridDiv);
    const gridMat = new THREE.LineBasicMaterial({
      color: 0x00A8E8,
      transparent: true,
      opacity: 0.05,
      depthWrite: false,
    });
    const gridMesh = new THREE.LineSegments(
      new THREE.WireframeGeometry(gridGeom),
      gridMat
    );
    gridMesh.rotation.x = Math.PI / 2;
    gridMesh.position.y = -8;
    gridMesh.position.z = -10;
    scene.add(gridMesh);
    gridGeom.dispose();

    // ---------- INTERACTION STATE ----------
    let mouseX = 0, mouseY = 0; // -1..1 NDC
    let targetRotX = 0, targetRotY = 0;
    let scrollY = 0, lastScrollY = 0, scrollVel = 0;
    let ripples = [];
    const mouseWorld = new THREE.Vector3();

    const onMove = (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -((e.clientY / window.innerHeight) * 2 - 1);
      targetRotX = mouseY * 0.08;
      targetRotY = mouseX * 0.12;
      // raycast to find world-space mouse pos at z=0
      const v = new THREE.Vector3(mouseX, mouseY, 0.5);
      v.unproject(camera);
      const dir = v.sub(camera.position).normalize();
      const dist = -camera.position.z / dir.z;
      mouseWorld.copy(camera.position).add(dir.multiplyScalar(dist));
    };

    const onClick = (e) => {
      const v = new THREE.Vector3(
        (e.clientX / window.innerWidth) * 2 - 1,
        -((e.clientY / window.innerHeight) * 2 - 1),
        0.5,
      );
      v.unproject(camera);
      const dir = v.sub(camera.position).normalize();
      const dist = -camera.position.z / dir.z;
      const point = camera.position.clone().add(dir.multiplyScalar(dist));
      ripples.push({ pos: point, t: 0 });
    };

    const onScroll = () => {
      scrollY = window.scrollY;
      scrollVel = Math.min(80, Math.abs(scrollY - lastScrollY));
      lastScrollY = scrollY;
    };

    const onResize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    // ---------- RENDER LOOP ----------
    let raf;
    const clock = new THREE.Clock();

    const animate = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      if (!reduced) {
        // smooth scroll velocity decay
        scrollVel *= 0.92;

        // camera parallax
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const sp = docH > 0 ? scrollY / docH : 0;
        camera.position.x += (mouseX * 0.4 - camera.position.x) * 0.04;
        camera.position.y += (mouseY * 0.3 - camera.position.y) * 0.04;
        camera.position.z = 14 - sp * 4 + scrollVel * 0.01;
        camera.lookAt(0, 0, 0);

        // group rotation toward mouse
        netGroup.rotation.x += (targetRotX - netGroup.rotation.x) * 0.04;
        netGroup.rotation.y += (targetRotY - netGroup.rotation.y) * 0.04 + 0.0006;

        // stars slow rotate (parallax)
        stars.rotation.y += 0.0004;
        stars.rotation.x += 0.0001;

        // ripples
        ripples = ripples.filter(r => r.t < 1.6);
        ripples.forEach(r => { r.t += dt; });

        // nodes
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const base = n.userData.basePos;
          base.add(n.userData.vel);
          ['x', 'y', 'z'].forEach(ax => {
            if (Math.abs(base[ax]) > 7) n.userData.vel[ax] *= -1;
          });

          let dx = 0, dy = 0, dz = 0;

          // ripple displacement
          ripples.forEach(r => {
            const local = netGroup.worldToLocal(r.pos.clone());
            const ddx = base.x - local.x;
            const ddy = base.y - local.y;
            const ddz = base.z - local.z;
            const d = Math.sqrt(ddx * ddx + ddy * ddy + ddz * ddz);
            const w = Math.sin(Math.max(0, 1 - r.t) * Math.PI) * 0.7 * Math.max(0, 1 - d / 4);
            if (d > 0.0001) {
              dx += (ddx / d) * w;
              dy += (ddy / d) * w;
              dz += (ddz / d) * w;
            }
          });

          // magnetic cursor pull (inverse, gentle attraction)
          const localMouse = netGroup.worldToLocal(mouseWorld.clone());
          const mdx = base.x - localMouse.x;
          const mdy = base.y - localMouse.y;
          const mdz = base.z - localMouse.z;
          const md = Math.sqrt(mdx * mdx + mdy * mdy + mdz * mdz);
          if (md < 3 && md > 0.0001) {
            const pull = (1 - md / 3) * 0.45;
            dx -= (mdx / md) * pull;
            dy -= (mdy / md) * pull;
            dz -= (mdz / md) * pull;
          }

          n.position.set(base.x + dx, base.y + dy, base.z + dz);
          // pulse
          const pulse = n.userData.scaleBase + Math.sin(t * 2 + i) * 0.08;
          n.scale.setScalar(pulse + (md < 3 ? (1 - md / 3) * 0.6 : 0));
        }

        // recompute lines + brightness based on distance
        let li = 0;
        for (let i = 0; i < nodes.length && li < maxLines; i++) {
          for (let j = i + 1; j < nodes.length && li < maxLines; j++) {
            const a = nodes[i].position, b = nodes[j].position;
            const d = a.distanceTo(b);
            if (d < THRESHOLD) {
              const idx = li * 6;
              linePositions[idx] = a.x; linePositions[idx + 1] = a.y; linePositions[idx + 2] = a.z;
              linePositions[idx + 3] = b.x; linePositions[idx + 4] = b.y; linePositions[idx + 5] = b.z;

              const intensity = 1 - d / THRESHOLD;
              const r0 = 0.0, g0 = 0.66 * intensity, b0 = 0.91 * intensity;
              lineColors[idx] = r0; lineColors[idx + 1] = g0; lineColors[idx + 2] = b0;
              lineColors[idx + 3] = r0; lineColors[idx + 4] = g0; lineColors[idx + 5] = b0;
              li++;
            }
          }
        }
        for (let k = li; k < maxLines; k++) {
          for (let q = 0; q < 6; q++) linePositions[k * 6 + q] = 0;
        }
        linesGeom.attributes.position.needsUpdate = true;
        linesGeom.attributes.color.needsUpdate = true;
        linesGeom.setDrawRange(0, li * 2);

        // orbs floating
        orbs.forEach((o) => {
          o.userData.phase += dt * o.userData.speed;
          const bp = o.userData.basePos;
          o.position.x = bp.x + Math.sin(o.userData.phase) * 0.6 + mouseX * 0.3;
          o.position.y = bp.y + Math.cos(o.userData.phase * 0.8) * 0.4 + mouseY * 0.2;
          o.position.z = bp.z + Math.sin(o.userData.phase * 0.5) * 0.3;
        });

        // helix rotate
        helixGroup.rotation.y += 0.004;
        helixGroupL.rotation.y -= 0.003;

        // grid breathe
        gridMesh.position.y = -8 + Math.sin(t * 0.5) * 0.4;
        gridMat.opacity = 0.04 + Math.sin(t * 0.7) * 0.02;
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      try { container.removeChild(renderer.domElement); } catch (e) {}
      renderer.dispose();
      starGeom.dispose();
      starMat.dispose();
      nodeGeom.dispose();
      nodeMat.dispose();
      linesGeom.dispose();
      lineMatVc.dispose();
      linesMat.dispose();
      orbTex.dispose();
      orbMat.dispose();
      h1Geom.dispose();
      h2Geom.dispose();
      helixMat.dispose();
      gridMat.dispose();
    };
  }, []);

  return <div ref={containerRef} className="global-bg" data-testid="global-background" aria-hidden="true" />;
}

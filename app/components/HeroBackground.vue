<script setup>
/**
 * HeroBackground — High-End Big Tech 3D Computational Background
 * Powered by Three.js
 *
 * Visual Architecture:
 * - Complex nested 3D geodesic wireframe polyhedron (icosahedron + dodecahedron dual)
 * - 3D orbital particle field with dynamic line connections
 * - Perspective ground vector grid receding into depth
 * - Silky smooth cursor parallax with exponential damping (lerp)
 * - Automatic pause on tab visibility change (GPU-efficient)
 * - Native video support fallback if /video/hero.mp4 or hero.webm is provided
 */

import * as THREE from "three";

const containerRef = ref(null);
const videoRef = ref(null);
const hasVideo = ref(false);

const webmUrl = "/video/hero.webm";
const mp4Url = "/video/hero.mp4";

let renderer = null;
let scene = null;
let camera = null;
let animFrameId = null;
let isTabActive = true;

// 3D Objects
let outerPoly = null;
let innerPoly = null;
let particleSystem = null;
let lineMesh = null;
let gridHelper = null;

// Interaction State
const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
let scrollY = 0;

function initThree() {
  if (!containerRef.value || !import.meta.client) return;

  const container = containerRef.value;
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  // Scene
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.0018);

  // Camera
  camera = new THREE.PerspectiveCamera(45, width / height, 1, 2000);
  camera.position.set(0, 0, 420);

  // Renderer
  renderer = new THREE.WebGLRenderer({
    powerPreference: "high-performance",
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.setClearColor(0x000000, 1);
  container.appendChild(renderer.domElement);

  // 1. Perspective Horizon Grid (Big Tech Architectural Foundation)
  const gridGeometry = new THREE.PlaneGeometry(1600, 1600, 40, 40);
  const gridWireframe = new THREE.WireframeGeometry(gridGeometry);
  const gridMaterial = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.045,
  });
  gridHelper = new THREE.LineSegments(gridWireframe, gridMaterial);
  gridHelper.rotation.x = -Math.PI / 2.3;
  gridHelper.position.y = -180;
  gridHelper.position.z = -100;
  scene.add(gridHelper);

  // 2. Complex Nested Polyhedron: Outer Icosahedron
  const outerGeom = new THREE.IcosahedronGeometry(110, 1);
  const outerWireframe = new THREE.WireframeGeometry(outerGeom);
  const outerMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.16,
  });
  outerPoly = new THREE.LineSegments(outerWireframe, outerMat);
  outerPoly.position.set(90, 15, -40);
  scene.add(outerPoly);

  // 3. Inner Dual Polyhedron: Dodecahedron Counter-Rotation
  const innerGeom = new THREE.DodecahedronGeometry(68, 0);
  const innerWireframe = new THREE.WireframeGeometry(innerGeom);
  const innerMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.32,
  });
  innerPoly = new THREE.LineSegments(innerWireframe, innerMat);
  innerPoly.position.set(90, 15, -40);
  scene.add(innerPoly);

  // 4. Center Micro Core (High-density quantum point cluster)
  const coreGeom = new THREE.OctahedronGeometry(28, 0);
  const coreWireframe = new THREE.WireframeGeometry(coreGeom);
  const coreMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.65,
  });
  const corePoly = new THREE.LineSegments(coreWireframe, coreMat);
  innerPoly.add(corePoly);

  // 5. Orbital Particles & Dynamic Network Lines
  const particleCount = 140;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleVelocities = [];

  for (let i = 0; i < particleCount; i++) {
    const radius = 90 + Math.random() * 260;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    const x = 90 + radius * Math.sin(phi) * Math.cos(theta);
    const y = 15 + radius * Math.sin(phi) * Math.sin(theta);
    const z = -40 + radius * Math.cos(phi);

    particlePositions[i * 3] = x;
    particlePositions[i * 3 + 1] = y;
    particlePositions[i * 3 + 2] = z;

    particleVelocities.push({
      x: (Math.random() - 0.5) * 0.18,
      y: (Math.random() - 0.5) * 0.18,
      z: (Math.random() - 0.5) * 0.18,
    });
  }

  const pGeom = new THREE.BufferGeometry();
  pGeom.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));

  // Circular white particle canvas sprite for crisp antialiased points
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(8, 8, 7, 0, Math.PI * 2);
  ctx.fill();
  const pointTexture = new THREE.CanvasTexture(canvas);

  const pMat = new THREE.PointsMaterial({
    size: 3.5,
    map: pointTexture,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  particleSystem = new THREE.Points(pGeom, pMat);
  scene.add(particleSystem);

  // Dynamic Line Segments between close particles
  const maxLines = 180;
  const linePositions = new Float32Array(maxLines * 6);
  const lineGeom = new THREE.BufferGeometry();
  lineGeom.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.08,
  });
  lineMesh = new THREE.LineSegments(lineGeom, lineMat);
  scene.add(lineMesh);

  // Interaction handlers
  window.addEventListener("resize", onWindowResize);
  window.addEventListener("mousemove", onMouseMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);

  animate();
}

function onMouseMove(e) {
  mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
  mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
}

function onScroll() {
  scrollY = window.scrollY;
}

function onVisibilityChange() {
  isTabActive = !document.hidden;
  if (isTabActive && !animFrameId) {
    animate();
  }
}

function onWindowResize() {
  if (!containerRef.value || !camera || !renderer) return;
  const w = containerRef.value.clientWidth || window.innerWidth;
  const h = containerRef.value.clientHeight || window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
}

let clock = new THREE.Clock();

function animate() {
  if (!isTabActive) {
    animFrameId = null;
    return;
  }

  animFrameId = requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const reducedMotion = document.documentElement.classList.contains("reduce");
  const speedMult = reducedMotion ? 0.1 : 1.0;

  // Smooth mouse lerping
  mouse.x += (mouse.targetX - mouse.x) * 0.05;
  mouse.y += (mouse.targetY - mouse.y) * 0.05;

  // Camera parallax tracking
  camera.position.x = mouse.x * 24;
  camera.position.y = -mouse.y * 18 - scrollY * 0.08;
  camera.lookAt(scene.position);

  // Geometric rotations (Counter-balanced mathematical motion)
  if (outerPoly) {
    outerPoly.rotation.x += 0.0018 * speedMult;
    outerPoly.rotation.y += 0.0032 * speedMult;
  }
  if (innerPoly) {
    innerPoly.rotation.x -= 0.0028 * speedMult;
    innerPoly.rotation.y -= 0.0042 * speedMult;
    innerPoly.rotation.z += 0.0015 * speedMult;
  }
  if (gridHelper) {
    gridHelper.position.z = -100 + ((clock.getElapsedTime() * 12 * speedMult) % 40);
  }

  // Update particles & 3D dynamic network lines
  if (particleSystem) {
    const positions = particleSystem.geometry.attributes.position.array;
    const time = clock.getElapsedTime();
    const count = positions.length / 3;

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] += Math.sin(time * 0.8 + i * 0.4) * 0.12 * speedMult;
      positions[i * 3] += Math.cos(time * 0.5 + i * 0.3) * 0.08 * speedMult;
    }
    particleSystem.geometry.attributes.position.needsUpdate = true;

    if (lineMesh) {
      const linePos = lineMesh.geometry.attributes.position.array;
      let lineIdx = 0;
      const maxDistSq = 55 * 55;
      const maxSegments = 160;

      for (let i = 0; i < count && lineIdx < maxSegments * 6; i++) {
        for (let j = i + 1; j < count && lineIdx < maxSegments * 6; j++) {
          const dx = positions[i * 3] - positions[j * 3];
          const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
          const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq < maxDistSq) {
            linePos[lineIdx++] = positions[i * 3];
            linePos[lineIdx++] = positions[i * 3 + 1];
            linePos[lineIdx++] = positions[i * 3 + 2];
            linePos[lineIdx++] = positions[j * 3];
            linePos[lineIdx++] = positions[j * 3 + 1];
            linePos[lineIdx++] = positions[j * 3 + 2];
          }
        }
      }
      lineMesh.geometry.setDrawRange(0, lineIdx / 3);
      lineMesh.geometry.attributes.position.needsUpdate = true;
    }
  }

  renderer.render(scene, camera);
}

function checkVideo() {
  const video = videoRef.value;
  if (!video) return;
  video.addEventListener("canplay", () => {
    hasVideo.value = true;
  }, { once: true });
  video.addEventListener("error", () => {
    hasVideo.value = false;
  }, { once: true });
}

onMounted(() => {
  checkVideo();
  initThree();
});

onBeforeUnmount(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId);
  window.removeEventListener("resize", onWindowResize);
  window.removeEventListener("mousemove", onMouseMove);
  window.removeEventListener("scroll", onScroll);
  document.removeEventListener("visibilitychange", onVisibilityChange);

  if (renderer) {
    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  }
});
</script>

<template>
  <div class="hero__bg">
    <!-- Video layer: shown when valid video is provided in public/video -->
    <video
      v-show="hasVideo"
      ref="videoRef"
      autoplay
      muted
      loop
      playsinline
      style="width: 100%; height: 100%; object-fit: cover;"
    >
      <source :src="webmUrl" type="video/webm" />
      <source :src="mp4Url" type="video/mp4" />
    </video>

    <!-- Three.js 3D Computational Canvas Container -->
    <div
      v-show="!hasVideo"
      ref="containerRef"
      style="width: 100%; height: 100%; position: absolute; inset: 0;"
    ></div>
  </div>
</template>

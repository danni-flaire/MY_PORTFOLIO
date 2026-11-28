<script setup>
import { ref, onMounted, onBeforeUnmount, watch, computed } from "vue";

const canvasRef = ref(null);

// Simple theme detection without @vueuse/core
const theme = computed(() => {
  if (!import.meta.client) return "dark";
  return document.documentElement.getAttribute("data-theme") || "dark";
});

let renderer = null;
let scene = null;
let camera = null;
let brainPoints = null;
let connectionLines = null;
let animationFrameId = null;
let isVisible = true;
let isMounted = false;
let animationPhase = "forming"; // "forming" | "idle"
let formationProgress = 0;
const FORMATION_DURATION = 3000; // 3 seconds
let formationStartTime = 0;

// Configuration
const HEMISPHERE_PARTICLES = 120; // per hemisphere
const TOTAL_PARTICLES = HEMISPHERE_PARTICLES * 2;
const MAX_CONNECTION_DIST = 2.8;
const BRAIN_WIDTH = 6;
const BRAIN_HEIGHT = 4.5;
const BRAIN_DEPTH = 3.5;

const initThree = async () => {
  if (!import.meta.client || !canvasRef.value) return;

  const THREE = await import("three");

  const container = canvasRef.value.parentElement;
  const width = container.clientWidth;
  const height = container.clientHeight;

  // Scene
  scene = new THREE.Scene();

  // Camera
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.z = 16;

  // Renderer
  renderer = new THREE.WebGLRenderer({
    canvas: canvasRef.value,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Colors
  const isDark = theme.value === "dark";
  const particleColor = isDark ? 0xffffff : 0x111111;
  const lineColor = isDark ? 0xffffff : 0x111111;
  const particleOpacity = isDark ? 0.8 : 0.65;
  const lineOpacity = isDark ? 0.18 : 0.14;

  // --- Generate brain particle positions (target positions) ---
  const targetPositions = new Float32Array(TOTAL_PARTICLES * 3);
  const particleHemisphere = new Uint8Array(TOTAL_PARTICLES); // 0 = left, 1 = right
  const particleRoles = new Uint8Array(TOTAL_PARTICLES); // 0 = outer, 1 = inner, 2 = connection zone

  let idx = 0;
  for (let hemi = 0; hemi < 2; hemi++) {
    const hemiOffset = hemi === 0 ? -BRAIN_WIDTH * 0.3 : BRAIN_WIDTH * 0.3;
    const particlesPerHemi = HEMISPHERE_PARTICLES;

    for (let i = 0; i < particlesPerHemi; i++) {
      // Spherical coordinates with noise for organic brain shape
      const u = Math.random();
      const v = Math.random();

      // Bias toward outer shell (70% outer, 20% inner, 10% connection zone)
      let radius;
      let role;
      if (u < 0.7) {
        radius = 0.85 + Math.random() * 0.15; // outer shell
        role = 0;
      } else if (u < 0.9) {
        radius = 0.4 + Math.random() * 0.35; // inner
        role = 1;
      } else {
        radius = 0.6 + Math.random() * 0.3; // connection zone (corpus callosum area)
        role = 2;
      }

      // Spherical to cartesian with brain-like distortion
      const phi = Math.acos(2 * v - 1); // 0 to PI
      const theta = 2 * Math.PI * Math.random(); // 0 to 2PI

      // Distort for brain shape: flatten poles, widen equator
      const latDistortion = 1.0 - 0.3 * Math.pow(Math.sin(phi), 2);
      const longDistortion = 1.0 + 0.2 * Math.cos(2 * theta);

      let x = radius * Math.sin(phi) * Math.cos(theta) * latDistortion * longDistortion;
      let y = radius * Math.cos(phi) * latDistortion;
      let z = radius * Math.sin(phi) * Math.sin(theta) * latDistortion;

      // Scale to brain dimensions
      x *= BRAIN_WIDTH * 0.5;
      y *= BRAIN_HEIGHT * 0.5;
      z *= BRAIN_DEPTH * 0.5;

      // Hemisphere offset
      x += hemiOffset;

      // Add subtle noise for organic feel
      x += (Math.random() - 0.5) * 0.15;
      y += (Math.random() - 0.5) * 0.15;
      z += (Math.random() - 0.5) * 0.15;

      targetPositions[idx * 3] = x;
      targetPositions[idx * 3 + 1] = y;
      targetPositions[idx * 3 + 2] = z;
      particleHemisphere[idx] = hemi;
      particleRoles[idx] = role;
      idx++;
    }
  }

  // --- Initial positions (scattered) ---
  const initialPositions = new Float32Array(TOTAL_PARTICLES * 3);
  for (let i = 0; i < TOTAL_PARTICLES; i++) {
    // Start scattered in a large sphere
    const r = 12 + Math.random() * 8;
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = 2 * Math.PI * Math.random();
    initialPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    initialPositions[i * 3 + 1] = r * Math.cos(phi);
    initialPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }

  // --- Particle velocities for idle animation ---
  const idleVelocities = [];
  for (let i = 0; i < TOTAL_PARTICLES; i++) {
    idleVelocities.push({
      x: (Math.random() - 0.5) * 0.003,
      y: (Math.random() - 0.5) * 0.003,
      z: (Math.random() - 0.5) * 0.002,
      // Orbit parameters for subtle idle motion
      orbitCenterX: targetPositions[i * 3],
      orbitCenterY: targetPositions[i * 3 + 1],
      orbitCenterZ: targetPositions[i * 3 + 2],
      orbitRadius: 0.02 + Math.random() * 0.03,
      orbitSpeed: 0.0005 + Math.random() * 0.001,
      orbitPhase: Math.random() * Math.PI * 2,
    });
  }

  // --- Brain particles geometry ---
  const brainGeometry = new THREE.BufferGeometry();
  brainGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(initialPositions, 3),
  );

  // Custom shader for pulsing particles
  const brainMaterial = new THREE.PointsMaterial({
    color: particleColor,
    size: 0.1,
    transparent: true,
    opacity: particleOpacity,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  brainPoints = new THREE.Points(brainGeometry, brainMaterial);
  scene.add(brainPoints);

  // --- Connection lines geometry ---
  const maxLines = TOTAL_PARTICLES * 8; // estimate
  const linePositions = new Float32Array(maxLines * 6);
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(linePositions, 3),
  );

  const lineMaterial = new THREE.LineBasicMaterial({
    color: lineColor,
    transparent: true,
    opacity: lineOpacity,
    blending: THREE.AdditiveBlending,
  });

  connectionLines = new THREE.LineSegments(lineGeometry, lineMaterial);
  scene.add(connectionLines);

  formationStartTime = performance.now();

  // Animation Loop
  const animate = () => {
    if (!isVisible || !isMounted) return;

    animationFrameId = requestAnimationFrame(animate);

    const now = performance.now();
    const elapsed = now - formationStartTime;

    // Compute easing value for formation phase
    let eased = 1;
    if (animationPhase === "forming" && elapsed < FORMATION_DURATION) {
      formationProgress = elapsed / FORMATION_DURATION;
      eased = 1 - Math.pow(1 - formationProgress, 3);
    }

    const pos = brainPoints.geometry.attributes.position.array;
    let lineIndex = 0;
    const lPos = connectionLines.geometry.attributes.position.array;

    if (animationPhase === "forming" && elapsed < FORMATION_DURATION) {
      // --- FORMATION PHASE: particles converge to brain shape ---
      // Subtle rotation during formation
      scene.rotation.y += 0.0003;
      scene.rotation.x += 0.0001;

      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        // Lerp from initial to target
        pos[i * 3] = initialPositions[i * 3] + (targetPositions[i * 3] - initialPositions[i * 3]) * eased;
        pos[i * 3 + 1] = initialPositions[i * 3 + 1] + (targetPositions[i * 3 + 1] - initialPositions[i * 3 + 1]) * eased;
        pos[i * 3 + 2] = initialPositions[i * 3 + 2] + (targetPositions[i * 3 + 2] - initialPositions[i * 3 + 2]) * eased;

        // Add subtle noise during formation
        const noiseAmp = (1 - eased) * 0.3;
        pos[i * 3] += (Math.random() - 0.5) * noiseAmp;
        pos[i * 3 + 1] += (Math.random() - 0.5) * noiseAmp;
        pos[i * 3 + 2] += (Math.random() - 0.5) * noiseAmp;
      }

      if (elapsed >= FORMATION_DURATION) {
        animationPhase = "idle";
        // Snap to exact target positions
        for (let i = 0; i < TOTAL_PARTICLES; i++) {
          pos[i * 3] = targetPositions[i * 3];
          pos[i * 3 + 1] = targetPositions[i * 3 + 1];
          pos[i * 3 + 2] = targetPositions[i * 3 + 2];
        }
      }
    } else {
      // --- IDLE PHASE: subtle organic motion ---
      scene.rotation.y += 0.00015;
      scene.rotation.x += 0.00005;

      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        const v = idleVelocities[i];
        // Orbit around target position
        v.orbitPhase += v.orbitSpeed;
        pos[i * 3] = v.orbitCenterX + Math.cos(v.orbitPhase) * v.orbitRadius;
        pos[i * 3 + 1] = v.orbitCenterY + Math.sin(v.orbitPhase * 0.7) * v.orbitRadius * 0.5;
        pos[i * 3 + 2] = v.orbitCenterZ + Math.sin(v.orbitPhase) * v.orbitRadius;

        // Very subtle drift
        v.orbitCenterX += v.x;
        v.orbitCenterY += v.y;
        v.orbitCenterZ += v.z;

        // Boundary check - gently return to target
        const dx = v.orbitCenterX - targetPositions[i * 3];
        const dy = v.orbitCenterY - targetPositions[i * 3 + 1];
        const dz = v.orbitCenterZ - targetPositions[i * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist > 0.15) {
          v.x -= dx * 0.001;
          v.y -= dy * 0.001;
          v.z -= dz * 0.001;
        }
      }
    }

    // --- Build connections (both phases) ---
    // Only connect nearby particles within same hemisphere or across corpus callosum
    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      // Limit connections per particle for performance
      let connections = 0;
      const maxConns = particleRoles[i] === 2 ? 6 : 4; // connection zone particles get more

      for (let j = i + 1; j < TOTAL_PARTICLES && connections < maxConns; j++) {
        const dx = pos[i * 3] - pos[j * 3];
        const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
        const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        // Connection criteria
        let shouldConnect = false;
        if (particleHemisphere[i] === particleHemisphere[j]) {
          // Same hemisphere - connect if close
          shouldConnect = dist < MAX_CONNECTION_DIST;
        } else {
          // Cross-hemisphere - only connect in corpus callosum region (near center, role 2)
          const midX = (pos[i * 3] + pos[j * 3]) * 0.5;
          shouldConnect = dist < MAX_CONNECTION_DIST * 0.8 && Math.abs(midX) < BRAIN_WIDTH * 0.25 && (particleRoles[i] === 2 || particleRoles[j] === 2);
        }

        if (shouldConnect) {
          // Fade lines in during formation
          const lineAlpha = animationPhase === "forming" ? eased * 0.5 : 1.0;

          lPos[lineIndex++] = pos[i * 3];
          lPos[lineIndex++] = pos[i * 3 + 1];
          lPos[lineIndex++] = pos[i * 3 + 2];

          lPos[lineIndex++] = pos[j * 3];
          lPos[lineIndex++] = pos[j * 3 + 1];
          lPos[lineIndex++] = pos[j * 3 + 2];
          connections++;
        }
      }
    }

    brainPoints.geometry.attributes.position.needsUpdate = true;
    connectionLines.geometry.setDrawRange(0, lineIndex / 3);
    connectionLines.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  };

  animate();
};

const handleResize = () => {
  if (!renderer || !camera || !canvasRef.value) return;
  const container = canvasRef.value.parentElement;
  if (!container) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
};

const handleVisibilityChange = () => {
  isVisible = !document.hidden;
  if (isVisible && isMounted) {
    if (!animationFrameId) {
      const animate = () => {
        if (!isVisible || !isMounted) return;
        animationFrameId = requestAnimationFrame(animate);
        if (renderer && scene && camera) {
          renderer.render(scene, camera);
        }
      };
      animate();
    }
  }
};

const updateThemeColors = (newTheme) => {
  if (!brainPoints || !connectionLines) return;
  const isDark = newTheme === "dark";
  const color = isDark ? 0xffffff : 0x111111;
  brainPoints.material.color.setHex(color);
  brainPoints.material.opacity = isDark ? 0.8 : 0.65;
  connectionLines.material.color.setHex(color);
  connectionLines.material.opacity = isDark ? 0.18 : 0.14;
};

watch(
  () => theme.value,
  (newTheme) => {
    updateThemeColors(newTheme);
  },
);

onMounted(() => {
  isMounted = true;
  initThree();
  window.addEventListener("resize", handleResize);
  document.addEventListener("visibilitychange", handleVisibilityChange);
});

onBeforeUnmount(() => {
  isMounted = false;
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
  }
  window.removeEventListener("resize", handleResize);
  document.removeEventListener("visibilitychange", handleVisibilityChange);

  if (renderer) {
    renderer.dispose();
  }
  if (brainPoints) {
    brainPoints.geometry.dispose();
    brainPoints.material.dispose();
  }
  if (connectionLines) {
    connectionLines.geometry.dispose();
    connectionLines.material.dispose();
  }
});
</script>

<template>
  <div class="three-container" aria-hidden="true">
    <canvas ref="canvasRef" class="three-canvas"></canvas>
  </div>
</template>

<style scoped>
.three-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  pointer-events: none;
  z-index: 1;
  opacity: 0.9;
}

.three-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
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

// Configuration - increased particles for better brain shape
const HEMISPHERE_PARTICLES = 300; // per hemisphere
const TOTAL_PARTICLES = HEMISPHERE_PARTICLES * 2;
const MAX_CONNECTION_DIST = 1.8;
const BRAIN_WIDTH = 5.5;
const BRAIN_HEIGHT = 4;
const BRAIN_DEPTH = 3;

const initThree = async () => {
  if (!import.meta.client || !canvasRef.value) return;

  const THREE = await import("three");

  const container = canvasRef.value.parentElement;
  const width = container.clientWidth;
  const height = container.clientHeight;

  // Scene
  scene = new THREE.Scene();

  // Camera - closer for better view
  camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.set(0, 0, 12);

  // Renderer
  renderer = new THREE.WebGLRenderer({
    canvas: canvasRef.value,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // --- Holographic brain color palette ---
  // Iridescent hologram colors - cyan/purple/pink shifting tones
  const hologramCyan = 0x00ffff;     // bright cyan
  const hologramMagenta = 0xff00ff;  // bright magenta  
  const hologramPink = 0xff69b4;     // deep pink
  const hologramPurple = 0x994fff;   // vibrant purple
  const hologramWhite = 0xffffff;    // white highlights

  // --- Generate brain particle positions (target positions) ---
  const targetPositions = new Float32Array(TOTAL_PARTICLES * 3);
  const particleHemisphere = new Uint8Array(TOTAL_PARTICLES); // 0 = left, 1 = right
  const particleRoles = new Uint8Array(TOTAL_PARTICLES); // 0 = outer, 1 = inner, 2 = connection zone

  let idx = 0;
  for (let hemi = 0; hemi < 2; hemi++) {
    const hemiOffset = hemi === 0 ? -BRAIN_WIDTH * 0.28 : BRAIN_WIDTH * 0.28;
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
        radius = 0.35 + Math.random() * 0.4; // inner
        role = 1;
      } else {
        radius = 0.55 + Math.random() * 0.3; // connection zone (corpus callosum area)
        role = 2;
      }

      // Spherical to cartesian with brain-like distortion
      const phi = Math.acos(2 * v - 1); // 0 to PI
      const theta = 2 * Math.PI * Math.random(); // 0 to 2PI

      // Distort for brain shape: flatten poles, widen equator, temporal lobe bulge
      const latDistortion = 1.0 - 0.35 * Math.pow(Math.sin(phi), 2);
      // Temporal lobe bulge (front-bottom)
      const temporalBulge = 1.0 + 0.15 * Math.max(0, Math.sin(phi - 0.5) * Math.cos(theta));
      const longDistortion = 1.0 + 0.25 * Math.cos(2 * theta);

      let x = radius * Math.sin(phi) * Math.cos(theta) * latDistortion * longDistortion * temporalBulge;
      let y = radius * Math.cos(phi) * latDistortion;
      let z = radius * Math.sin(phi) * Math.sin(theta) * latDistortion;

      // Scale to brain dimensions
      x *= BRAIN_WIDTH * 0.5;
      y *= BRAIN_HEIGHT * 0.5;
      z *= BRAIN_DEPTH * 0.5;

      // Hemisphere offset
      x += hemiOffset;

      // Add subtle noise for organic feel
      x += (Math.random() - 0.5) * 0.12;
      y += (Math.random() - 0.5) * 0.12;
      z += (Math.random() - 0.5) * 0.12;

      targetPositions[idx * 3] = x;
      targetPositions[idx * 3 + 1] = y;
      targetPositions[idx * 3 + 2] = z;
      particleHemisphere[idx] = hemi;
      particleRoles[idx] = role;
      idx++;
    }
  }

  // --- Initial positions (scattered sphere) ---
  const initialPositions = new Float32Array(TOTAL_PARTICLES * 3);
  for (let i = 0; i < TOTAL_PARTICLES; i++) {
    const r = 14 + Math.random() * 6;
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
      x: (Math.random() - 0.5) * 0.002,
      y: (Math.random() - 0.5) * 0.002,
      z: (Math.random() - 0.5) * 0.0015,
      orbitCenterX: targetPositions[i * 3],
      orbitCenterY: targetPositions[i * 3 + 1],
      orbitCenterZ: targetPositions[i * 3 + 2],
      orbitRadius: 0.015 + Math.random() * 0.025,
      orbitSpeed: 0.0004 + Math.random() * 0.0008,
      orbitPhase: Math.random() * Math.PI * 2,
    });
  }

  // --- Brain particles geometry ---
  const brainGeometry = new THREE.BufferGeometry();
  brainGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(targetPositions, 3)
  );

  // Create per-particle holographic colors based on role
  const particleColors = new Uint32Array(TOTAL_PARTICLES);
  for (let i = 0; i < TOTAL_PARTICLES; i++) {
    const role = particleRoles[i];
    const hemi = particleHemisphere[i];
    // Cortex (role 0): alternating cyan/magenta for holographic effect, varies by hemisphere
    if (role === 0) {
      // Left hemisphere: cyan, Right hemisphere: magenta for iridescent dual-brain look
      particleColors[i] = hemi === 0 ? hologramCyan : hologramMagenta;
    }
    // White matter (role 1): soft white/pink glow
    else if (role === 1) {
      particleColors[i] = hologramPink;
    }
    // Connection zone (role 2): deep purple
    else {
      particleColors[i] = hologramPurple;
    }
  }

  // Convert particle colors to RGB float array for vertex colors
  const colorArray = new Float32Array(TOTAL_PARTICLES * 3);
  for (let i = 0; i < TOTAL_PARTICLES; i++) {
    const color = particleColors[i];
    colorArray[i * 3] = (color >>> 16) / 255;       // red
    colorArray[i * 3 + 1] = (color >>> 8 & 0xFF) / 255; // green
    colorArray[i * 3 + 2] = (color & 0xFF) / 255;     // blue
  }

  // Larger particles with strong additive blending for hologram glow effect, using vertex colors
  const brainMaterial = new THREE.PointsMaterial({
    size: 0.35,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    vertexColors: true,
    // Make it emit more light for hologram effect
    depthTest: true,
    depthWrite: false,
  });

  // Apply vertex colors to geometry
  brainGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(colorArray, 3)
  );

  brainPoints = new THREE.Points(brainGeometry, brainMaterial);

  // --- Connection lines geometry ---
  const maxLines = TOTAL_PARTICLES * 10;
  const linePositions = new Float32Array(maxLines * 6);
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(linePositions, 3),
  );

  // Holographic connection lines - cyan/magenta gradient based on connection type
  // Use a mix of cyan and magenta for the holographic wireframe look
  const lineMaterial = new THREE.LineBasicMaterial({
    color: hologramCyan,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    linewidth: 0.5, // Note: linewidth may not work in all WebGL contexts, fallback to thicker lines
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
      scene.rotation.y += 0.0004;
      scene.rotation.x += 0.00015;

      for (let i = 0; i < TOTAL_PARTICLES; i++) {
        // Lerp from initial to target
        pos[i * 3] = initialPositions[i * 3] + (targetPositions[i * 3] - initialPositions[i * 3]) * eased;
        pos[i * 3 + 1] = initialPositions[i * 3 + 1] + (targetPositions[i * 3 + 1] - initialPositions[i * 3 + 1]) * eased;
        pos[i * 3 + 2] = initialPositions[i * 3 + 2] + (targetPositions[i * 3 + 2] - initialPositions[i * 3 + 2]) * eased;

        // Add subtle noise during formation
        const noiseAmp = (1 - eased) * 0.4;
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
      scene.rotation.y += 0.00012;
      scene.rotation.x += 0.00004;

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
        if (dist > 0.12) {
          v.x -= dx * 0.001;
          v.y -= dy * 0.001;
          v.z -= dz * 0.001;
        }
      }
    }

    // --- Build connections (both phases) ---
    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      let connections = 0;
      const maxConns = particleRoles[i] === 2 ? 8 : 5;

      for (let j = i + 1; j < TOTAL_PARTICLES && connections < maxConns; j++) {
        const dx = pos[i * 3] - pos[j * 3];
        const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
        const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        let shouldConnect = false;
        if (particleHemisphere[i] === particleHemisphere[j]) {
          shouldConnect = dist < MAX_CONNECTION_DIST;
        } else {
          const midX = (pos[i * 3] + pos[j * 3]) * 0.5;
          shouldConnect = dist < MAX_CONNECTION_DIST * 0.85 && Math.abs(midX) < BRAIN_WIDTH * 0.22 && (particleRoles[i] === 2 || particleRoles[j] === 2);
        }

        if (shouldConnect) {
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
  // With vertex colors, we can adjust the opacity/blending but the base colors are baked in
  // Just adjust opacity for dark/light mode
  brainPoints.material.opacity = isDark ? 0.9 : 0.75;
  connectionLines.material.opacity = isDark ? 0.22 : 0.16;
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
  opacity: 0.95;
}

.three-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
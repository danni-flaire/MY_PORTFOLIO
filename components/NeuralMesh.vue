<script setup>
const canvasRef = ref(null);
const { theme } = useTheme();

let renderer = null;
let scene = null;
let camera = null;
let points = null;
let linesMesh = null;
let animationFrameId = null;
let isVisible = true;
let isMounted = false;

// Configuration
const PARTICLE_COUNT = 65;
const MAX_DISTANCE = 3.2;

const initThree = async () => {
  if (!import.meta.client || !canvasRef.value) return;

  // Dynamically import Three to avoid SSR issues
  const THREE = await import("three");

  const container = canvasRef.value.parentElement;
  const width = container.clientWidth;
  const height = container.clientHeight;

  // Scene
  scene = new THREE.Scene();

  // Camera
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.z = 18;

  // Renderer
  renderer = new THREE.WebGLRenderer({
    canvas: canvasRef.value,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Determine colors based on current theme
  const isDark = theme.value === "dark";
  const particleColor = isDark ? 0xffffff : 0x111111;
  const particleOpacity = isDark ? 0.75 : 0.6;
  const lineOpacity = isDark ? 0.15 : 0.12;

  // Particles geometry & attributes
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const velocities = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8;

    velocities.push({
      x: (Math.random() - 0.5) * 0.006,
      y: (Math.random() - 0.5) * 0.006,
      z: (Math.random() - 0.5) * 0.004,
    });
  }

  const particlesGeometry = new THREE.BufferGeometry();
  particlesGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3),
  );

  const particlesMaterial = new THREE.PointsMaterial({
    color: particleColor,
    size: 0.12,
    transparent: true,
    opacity: particleOpacity,
    blending: THREE.NormalBlending,
  });

  points = new THREE.Points(particlesGeometry, particlesMaterial);
  scene.add(points);

  // Dynamic connecting lines
  const linePositions = new Float32Array(PARTICLE_COUNT * PARTICLE_COUNT * 6);
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(linePositions, 3),
  );

  const lineMaterial = new THREE.LineBasicMaterial({
    color: particleColor,
    transparent: true,
    opacity: lineOpacity,
    blending: THREE.NormalBlending,
  });

  linesMesh = new THREE.LineSegments(lineGeometry, lineMaterial);
  scene.add(linesMesh);

  // Animation Loop
  const animate = () => {
    if (!isVisible || !isMounted) return;

    animationFrameId = requestAnimationFrame(animate);

    // Subtle scene rotation
    scene.rotation.y += 0.0006;
    scene.rotation.x += 0.0002;

    const pos = points.geometry.attributes.position.array;
    let lineIndex = 0;
    const lPos = linesMesh.geometry.attributes.position.array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Update particle positions
      pos[i * 3] += velocities[i].x;
      pos[i * 3 + 1] += velocities[i].y;
      pos[i * 3 + 2] += velocities[i].z;

      // Bounce at boundaries
      if (Math.abs(pos[i * 3]) > 9) velocities[i].x *= -1;
      if (Math.abs(pos[i * 3 + 1]) > 7) velocities[i].y *= -1;
      if (Math.abs(pos[i * 3 + 2]) > 5) velocities[i].z *= -1;

      // Connect nearby particles
      for (let j = i + 1; j < PARTICLE_COUNT; j++) {
        const dx = pos[i * 3] - pos[j * 3];
        const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
        const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist < MAX_DISTANCE) {
          lPos[lineIndex++] = pos[i * 3];
          lPos[lineIndex++] = pos[i * 3 + 1];
          lPos[lineIndex++] = pos[i * 3 + 2];

          lPos[lineIndex++] = pos[j * 3];
          lPos[lineIndex++] = pos[j * 3 + 1];
          lPos[lineIndex++] = pos[j * 3 + 2];
        }
      }
    }

    points.geometry.attributes.position.needsUpdate = true;
    linesMesh.geometry.setDrawRange(0, lineIndex / 3);
    linesMesh.geometry.attributes.position.needsUpdate = true;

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
  if (!points || !linesMesh) return;
  const isDark = newTheme === "dark";
  const color = isDark ? 0xffffff : 0x111111;
  points.material.color.setHex(color);
  points.material.opacity = isDark ? 0.75 : 0.6;
  linesMesh.material.color.setHex(color);
  linesMesh.material.opacity = isDark ? 0.15 : 0.12;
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
  if (points) {
    points.geometry.dispose();
    points.material.dispose();
  }
  if (linesMesh) {
    linesMesh.geometry.dispose();
    linesMesh.material.dispose();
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
  opacity: 0.85;
}

.three-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
</style>

<script setup>
/**
 * HeroBackground — Cinematic computational background
 * Uses Canvas for GPU-friendly rendering of:
 * - Connected node network
 * - Scanning grid lines
 * - Data stream particles
 * - Morphing geometric structures
 *
 * Falls back to video when /public/video/hero.mp4 or hero.webm exists.
 * Pauses when tab is hidden; respects prefers-reduced-motion.
 */

const canvasRef = ref(null);
const videoRef = ref(null);
const hasVideo = ref(false);
let animationId = null;
let nodes = [];
let particles = [];
let scanLines = [];
let time = 0;

const webmUrl = "/video/hero.webm";
const mp4Url = "/video/hero.mp4";

const NODE_COUNT = 60;
const PARTICLE_COUNT = 40;
const SCAN_LINE_COUNT = 3;
const CONNECTION_DIST = 180;

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function createNodes(w, h) {
  nodes = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push({
      x: random(0, w),
      y: random(0, h),
      vx: random(-0.3, 0.3),
      vy: random(-0.3, 0.3),
      radius: random(1, 2.5),
      phase: random(0, Math.PI * 2),
    });
  }
}

function createParticles(w, h) {
  particles = [];
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push({
      x: random(0, w),
      y: random(0, h),
      vy: random(-1.5, -0.3),
      size: random(0.5, 1.5),
      opacity: random(0.1, 0.4),
      life: random(0, 1),
    });
  }
}

function createScanLines(h) {
  scanLines = [];
  for (let i = 0; i < SCAN_LINE_COUNT; i++) {
    scanLines.push({
      y: random(0, h),
      speed: random(0.3, 0.8),
      opacity: random(0.03, 0.08),
    });
  }
}

function draw(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  time += 0.008;

  /* Grid */
  ctx.strokeStyle = "rgba(255, 255, 255, 0.025)";
  ctx.lineWidth = 0.5;
  const gridSize = 80;
  for (let x = 0; x < w; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  /* Scan lines */
  for (const line of scanLines) {
    line.y += line.speed;
    if (line.y > h) line.y = -10;
    ctx.fillStyle = `rgba(255, 255, 255, ${line.opacity})`;
    ctx.fillRect(0, line.y, w, 1);
    /* Subtle glow above scanline */
    const grad = ctx.createLinearGradient(0, line.y - 40, 0, line.y);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(1, `rgba(255,255,255,${line.opacity * 0.5})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, line.y - 40, w, 40);
  }

  /* Nodes */
  for (const node of nodes) {
    node.x += node.vx;
    node.y += node.vy;
    if (node.x < 0 || node.x > w) node.vx *= -1;
    if (node.y < 0 || node.y > h) node.vy *= -1;
    node.x = Math.max(0, Math.min(w, node.x));
    node.y = Math.max(0, Math.min(h, node.y));

    const pulse = 0.5 + 0.5 * Math.sin(time * 2 + node.phase);
    const r = node.radius * (0.8 + 0.4 * pulse);

    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + 0.2 * pulse})`;
    ctx.fill();
  }

  /* Connections */
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].x - nodes[j].x;
      const dy = nodes[i].y - nodes[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONNECTION_DIST) {
        const alpha = (1 - dist / CONNECTION_DIST) * 0.12;
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
      }
    }
  }

  /* Data stream particles */
  for (const p of particles) {
    p.y += p.vy;
    p.life += 0.003;
    if (p.y < -10 || p.life > 1) {
      p.y = h + 10;
      p.x = random(0, w);
      p.life = 0;
    }
    const fadeIn = Math.min(p.life * 5, 1);
    const fadeOut = p.life > 0.8 ? (1 - p.life) * 5 : 1;
    const alpha = p.opacity * fadeIn * fadeOut;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fillRect(p.x, p.y, p.size, p.size * 3);
  }

  /* Morphing hexagonal structure */
  const cx = w * 0.65;
  const cy = h * 0.4;
  const hexRadius = Math.min(w, h) * 0.12;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 0.5;
  for (let ring = 0; ring < 3; ring++) {
    const r = hexRadius * (0.5 + ring * 0.4) + Math.sin(time + ring) * 8;
    const sides = 6;
    ctx.beginPath();
    for (let s = 0; s <= sides; s++) {
      const angle = (s / sides) * Math.PI * 2 + time * 0.3 + ring * 0.2;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
}

function animate(ctx, w, h) {
  draw(ctx, w, h);
  animationId = requestAnimationFrame(() => animate(ctx, w, h));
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

  if (document.documentElement.classList.contains("reduce")) return;

  const canvas = canvasRef.value;
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.scale(dpr, dpr);
    createNodes(w, h);
    createParticles(w, h);
    createScanLines(h);
  }

  resize();
  animate(ctx, window.innerWidth, window.innerHeight);

  window.addEventListener("resize", resize);

  onBeforeUnmount(() => {
    if (animationId) cancelAnimationFrame(animationId);
    window.removeEventListener("resize", resize);
  });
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

    <!-- Computational motion fallback: default experience -->
    <canvas
      v-show="!hasVideo"
      ref="canvasRef"
      style="width: 100%; height: 100%;"
    ></canvas>
  </div>
</template>

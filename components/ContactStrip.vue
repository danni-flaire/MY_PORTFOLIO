<script setup>
import {
  PhEnvelopeSimple,
  PhArrowRight,
} from "@phosphor-icons/vue";

defineProps({
  profile: {
    type: Object,
    default: () => ({}),
  },
});
</script>

<template>
  <section class="contact-strip-section" aria-labelledby="contact-strip-title">
    <div class="container-wide">
      <div class="contact-box">
        <div class="contact-message">
          <span class="section-eyebrow">Next step</span>
          <h2 id="contact-strip-title" class="contact-title">
            {{ profile.contactTitle || "Let's build something extraordinary." }}
          </h2>
          <p class="contact-sub" v-if="profile.contactSubtitle">
            {{ profile.contactSubtitle }}
          </p>
        </div>

        <div class="contact-actions">
          <a
            v-if="profile.email"
            :href="`mailto:${profile.email}`"
            class="btn btn-primary contact-btn"
          >
            <PhEnvelopeSimple :size="17" weight="bold" />
            <span>Email {{ profile.email }}</span>
          </a>

          <NuxtLink to="/contact" class="btn btn-secondary contact-btn">
            <span>More ways to reach me</span>
            <PhArrowRight :size="15" />
          </NuxtLink>
        </div>
        <div class="world-map-wrap" aria-hidden="true">
          <WorldMapDots />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact-strip-section {
  padding: 6rem 0;
}

.contact-box {
  position: relative;
  overflow: hidden;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  padding: 3.5rem;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 3rem;
  align-items: center;
}

.contact-message,
.contact-actions {
  position: relative;
  z-index: 1;
}

.world-map-wrap {
  --world-map-dot-color: #d8e4e8;
  position: absolute;
  width: min(58%, 720px);
  right: -3%;
  bottom: -8%;
  opacity: 0.18;
  pointer-events: none;
  mask-image: linear-gradient(90deg, transparent 0%, #000 28%, #000 100%);
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 28%, #000 100%);
}

/* Dotted map theming */
[data-theme="light"] .world-map-wrap {
  --world-map-dot-color: #1a1a18;
  opacity: 0.17;
}

[data-theme="dark"] .world-map-wrap,
:root:not([data-theme="light"]) .world-map-wrap {
  --world-map-dot-color: #d8e4e8;
  opacity: 0.18;
}

.section-eyebrow {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  display: block;
  margin-bottom: 0.6rem;
}

.contact-title {
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 3.6vw, 3rem);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.05;
  color: var(--text-primary);
  margin-bottom: 0.9rem;
  text-wrap: balance;
}

.contact-sub {
  font-size: 1rem;
  color: var(--text-secondary);
  line-height: 1.6;
  max-width: 46ch;
}

.contact-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.contact-btn {
  width: 100%;
  justify-content: space-between;
  padding: 0.95rem 1.25rem;
  text-align: left;
}

@media (max-width: 900px) {
  .contact-box {
    grid-template-columns: 1fr;
    padding: 2.5rem 1.75rem;
    gap: 2rem;
  }

  .world-map-wrap {
    width: 100%;
    right: -22%;
    bottom: 5%;
    opacity: 0.12;
  }
}
</style>

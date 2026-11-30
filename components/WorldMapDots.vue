<script setup>
import { useId } from "vue";
import { naturalEarthContinentPath } from "#shared/world-map-path.js";

const mapId = useId();
const continentPath = naturalEarthContinentPath;
</script>

<template>
  <svg
    class="world-map-dots"
    viewBox="0 0 1000 500"
    role="img"
    aria-label="Accurate vector dot-matrix world map"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <!-- Refined dot-matrix pattern with subtle spacing -->
      <pattern
        :id="`${mapId}-dot-pattern`"
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
      >
        <circle cx="2" cy="2" r="1.35" fill="currentColor" />
      </pattern>
      <!-- Realistic Natural Earth 1 continent boundaries -->
      <clipPath :id="`${mapId}-land`">
        <path :d="continentPath" />
      </clipPath>
    </defs>
    <!-- Continental dot matrix -->
    <rect
      width="1000"
      height="500"
      :fill="`url(#${mapId}-dot-pattern)`"
      :clip-path="`url(#${mapId}-land)`"
    />
  </svg>
</template>

<style scoped>
.world-map-dots {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  color: var(--world-map-dot-color, var(--text-primary));
}
</style>

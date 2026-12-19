<script setup>
import { computed } from "vue";
import { PhArrowUpRight } from "@phosphor-icons/vue";

const currentYear = new Date().getFullYear();

const { data: profileData } = useFetch("/api/public/contact");
const profile = computed(() => profileData.value?.profile || {});
</script>

<template>
  <footer class="site-footer">
    <div class="footer-inner container-wide">
      <div class="footer-col-main">
        <div class="footer-brand">
          <span class="footer-name">{{ profile.displayName || 'Portfolio' }}</span>
          <span class="footer-title">{{ profile.professionalTitle || '' }}</span>
        </div>
        <p v-if="profile.shortBio" class="footer-bio">
          {{ profile.shortBio }}
        </p>
      </div>

      <div class="footer-nav-groups">
        <div class="footer-group">
          <span class="footer-group-label">Navigation</span>
          <ul class="footer-links">
            <li><NuxtLink to="/">Home</NuxtLink></li>
            <li><NuxtLink to="/projects">Projects</NuxtLink></li>
            <li><NuxtLink to="/writing">Writing</NuxtLink></li>
            <li><NuxtLink to="/tools">Stack</NuxtLink></li>
            <li><NuxtLink to="/about">About</NuxtLink></li>
            <li><NuxtLink to="/contact">Contact</NuxtLink></li>
          </ul>
        </div>

        <div class="footer-group">
          <span class="footer-group-label">Connect</span>
          <ul class="footer-links">
            <li v-if="profile.githubUrl">
              <a
                :href="profile.githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="external-link"
              >
                <span>GitHub</span>
                <PhArrowUpRight :size="12" />
              </a>
            </li>
            <li v-if="profile.linkedinUrl">
              <a
                :href="profile.linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="external-link"
              >
                <span>LinkedIn</span>
                <PhArrowUpRight :size="12" />
              </a>
            </li>
            <li v-if="profile.email">
              <a :href="`mailto:${profile.email}`" class="external-link">
                <span>Email</span>
                <PhArrowUpRight :size="12" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="footer-bottom container-wide">
      <div class="footer-copy">
        © {{ currentYear }} {{ profile.displayName || 'Portfolio owner' }}.
        {{ profile.professionalTitle || '' }}
      </div>
      <div class="footer-status">
        <span class="status-indicator"></span>
        <span>Systems operational</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 8rem;
  border-top: 1px solid var(--border-subtle);
  background-color: var(--bg-secondary);
  transition: var(--transition-theme);
  padding: 5rem 0 2.5rem;
}

.footer-inner {
  display: grid;
  grid-template-columns: 2fr 3fr;
  gap: 4rem;
  margin-bottom: 4rem;
}

.footer-brand {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-bottom: 1.25rem;
}

.footer-name {
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.footer-title {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.footer-bio {
  font-size: 0.9375rem;
  color: var(--text-secondary);
  line-height: 1.6;
  max-width: 24rem;
}

.footer-nav-groups {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2rem;
}

.footer-group-label {
  display: block;
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-primary);
  margin-bottom: 1.25rem;
}

.footer-links {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.footer-links a {
  font-size: 0.875rem;
  color: var(--text-secondary);
  transition: color 0.15s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.footer-links a:hover {
  color: var(--text-primary);
}

.footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 2rem;
  border-top: 1px solid var(--border-subtle);
  font-size: 0.8125rem;
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.footer-status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.status-indicator {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-signal);
}

@media (max-width: 860px) {
  .site-footer {
    margin-top: 5rem;
    padding: 3.5rem 0 2rem;
  }

  .footer-inner {
    grid-template-columns: 1fr;
    gap: 2.25rem;
    margin-bottom: 2.5rem;
  }

  .footer-nav-groups {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
  }

  .footer-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
}

@media (max-width: 520px) {
  .footer-nav-groups {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}
</style>

<script setup>
import { PhGithubLogo, PhLinkedinLogo, PhEnvelopeSimple, PhArrowSquareOut } from "@phosphor-icons/vue";
import { useReveal } from "~/composables/useMotion.js";
import { useSiteSeo } from "~/composables/useSiteSeo.js";

const { fetchContact } = useContent();
const data = await fetchContact();

const page = computed(() => data.value || {});
const profile = computed(() => page.value.profile || {});

useSiteSeo(computed(() => page.value.seo));

const mainRef = ref(null);
useReveal(mainRef);
</script>

<template>
  <SiteFrame :name="profile.displayName || 'Danni Flaire'">
    <div ref="mainRef" class="container" style="padding-top: 3rem; padding-bottom: 8rem;">
      <!-- Breadcrumb -->
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <NuxtLink to="/" class="link">Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="breadcrumb__current">Contact</span>
      </nav>

      <!-- Page Header -->
      <header class="page-header" data-reveal>
        <p class="page-header__label">Communications &amp; Inquiries</p>
        <h1 class="page-header__title">Get In Touch</h1>
        <p class="page-header__desc">
          For software engineering opportunities, applied AI systems collaborations, or technical consultations.
        </p>
      </header>

      <!-- Contact Options -->
      <div style="margin-top: 3rem; max-width: 44rem;" data-reveal>
        <!-- Primary Direct Email -->
        <div v-if="profile.email" style="border: 1px solid var(--border-dim); padding: 2rem;">
          <p class="label" style="opacity: 0.5; margin-bottom: 0.75rem;">Direct Electronic Mail</p>
          <a
            :href="`mailto:${profile.email}`"
            class="link"
            style="font-size: clamp(1.25rem, 3.5vw, 2rem); font-weight: 500; letter-spacing: -0.02em; word-break: break-all;"
          >
            {{ profile.email }}
          </a>
          <p style="margin-top: 0.75rem; font-size: 0.875rem; opacity: 0.5;">
            Expected response window: 24 to 48 hours for engineering inquiries.
          </p>
        </div>

        <!-- Verified Profiles -->
        <div style="margin-top: 2.5rem;" data-reveal>
          <h2 class="label" style="opacity: 0.5; margin-bottom: 1rem;">Verified Network Endpoints</h2>
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            <a
              v-if="profile.githubUrl"
              :href="profile.githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-outline"
              style="justify-content: space-between; padding: 0.75rem 1.25rem; font-size: 0.75rem;"
            >
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <PhGithubLogo :size="18" aria-hidden="true" />
                <span>GitHub — Code Repositories &amp; Commits</span>
              </div>
              <PhArrowSquareOut :size="16" aria-hidden="true" />
            </a>

            <a
              v-if="profile.linkedinUrl"
              :href="profile.linkedinUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-outline"
              style="justify-content: space-between; padding: 0.75rem 1.25rem; font-size: 0.75rem;"
            >
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <PhLinkedinLogo :size="18" aria-hidden="true" />
                <span>LinkedIn — Professional Verification</span>
              </div>
              <PhArrowSquareOut :size="16" aria-hidden="true" />
            </a>

            <a
              v-if="profile.email"
              :href="`mailto:${profile.email}`"
              class="btn btn-outline"
              style="justify-content: space-between; padding: 0.75rem 1.25rem; font-size: 0.75rem;"
            >
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <PhEnvelopeSimple :size="18" aria-hidden="true" />
                <span>Email Client — Open Default Mail Application</span>
              </div>
              <PhArrowSquareOut :size="16" aria-hidden="true" />
            </a>
          </div>
        </div>

        <!-- Availability Status -->
        <div style="margin-top: 3.5rem; padding-top: 2rem; border-top: 1px solid var(--border-dim);" data-reveal>
          <p class="label" style="opacity: 0.5; margin-bottom: 0.75rem;">Current Engagement Status</p>
          <AvailabilityMark
            :available="profile.available"
            :label="profile.availabilityLabel || 'Available for selected work'"
          />
        </div>
      </div>
    </div>
  </SiteFrame>
</template>

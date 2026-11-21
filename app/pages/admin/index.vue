<script setup>
definePageMeta({ layout: "admin" });

const { data: stats, refresh } = await useFetch("/api/admin/stats");
const { data: profileData } = await useFetch("/api/admin/profile");

const counts = computed(
  () =>
    stats.value || {
      projects: 0,
      completed: 0,
      inProgress: 0,
      tools: 0,
      featured: 0,
    },
);

const profile = computed(() => profileData.value?.profile || {});
</script>

<template>
  <div class="space-y-12">
    <header class="border-b border-line pb-8">
      <div class="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <p class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
            Workspace
          </p>
          <h1
            class="mt-2 font-serif text-4xl tracking-tight text-white md:text-5xl"
          >
            Portfolio Overview
          </h1>
        </div>
        <AvailabilityMark
          :available="profile.available"
          :label="profile.available ? 'Active & Available' : 'Not available'"
        />
      </div>
      <p class="mt-4 text-mute">
        Control center for projects, engineering tools, profile biography, and
        SEO parameters.
      </p>
    </header>

    <!-- METRICS GRID -->
    <section aria-label="Key metrics">
      <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
        Metrics
      </h2>
      <div class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <div class="border border-line bg-panel p-5">
          <p
            class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute"
          >
            Total Projects
          </p>
          <p class="mt-3 font-serif text-4xl text-white">
            {{ counts.projects }}
          </p>
        </div>
        <div class="border border-line bg-panel p-5">
          <p
            class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute"
          >
            Completed
          </p>
          <p class="mt-3 font-serif text-4xl text-white">
            {{ counts.completed }}
          </p>
        </div>
        <div class="border border-line bg-panel p-5">
          <p
            class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute"
          >
            In Progress
          </p>
          <p class="mt-3 font-serif text-4xl text-white">
            {{ counts.inProgress }}
          </p>
        </div>
        <div class="border border-line bg-panel p-5">
          <p
            class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute"
          >
            Featured
          </p>
          <p class="mt-3 font-serif text-4xl text-white">
            {{ counts.featured }}
          </p>
        </div>
        <div class="border border-line bg-panel p-5">
          <p
            class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute"
          >
            Active Tools
          </p>
          <p class="mt-3 font-serif text-4xl text-white">{{ counts.tools }}</p>
        </div>
      </div>
    </section>

    <!-- QUICK ACTIONS -->
    <section class="border-t border-line pt-10" aria-label="Quick operations">
      <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
        Actions
      </h2>
      <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NuxtLink
          to="/admin/projects/new"
          class="block border border-line bg-panel p-5 transition-colors hover:border-white"
        >
          <p class="font-serif text-xl text-white">+ New Project</p>
          <p class="mt-2 text-xs text-mute">
            Draft or publish a new engineering case study.
          </p>
        </NuxtLink>

        <NuxtLink
          to="/admin/projects"
          class="block border border-line bg-panel p-5 transition-colors hover:border-white"
        >
          <p class="font-serif text-xl text-white">Manage Projects</p>
          <p class="mt-2 text-xs text-mute">
            Edit, feature, or archive existing projects.
          </p>
        </NuxtLink>

        <NuxtLink
          to="/admin/tools"
          class="block border border-line bg-panel p-5 transition-colors hover:border-white"
        >
          <p class="font-serif text-xl text-white">Manage Tools</p>
          <p class="mt-2 text-xs text-mute">
            Add technologies, reorder, or update links.
          </p>
        </NuxtLink>

        <NuxtLink
          to="/admin/settings"
          class="block border border-line bg-panel p-5 transition-colors hover:border-white"
        >
          <p class="font-serif text-xl text-white">Profile & Contact</p>
          <p class="mt-2 text-xs text-mute">
            Update bio, availability, GitHub, and email.
          </p>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

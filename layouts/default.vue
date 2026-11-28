<template>
  <div class="site-wrapper">
    <a class="skip-link" href="#main-content">Skip to content</a>
    <SiteHeader />
    <main id="main-content" class="content-main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
definePageMeta({
  layout: false,
});

const { login } = useAdmin();
const { theme, toggleTheme } = useTheme();
const router = useRouter();

const email = ref("");
const password = ref("");
const error = ref("");
const submitting = ref(false);

const handleLogin = async () => {
  error.value = "";
  submitting.value = true;
  try {
    await login(email.value, password.value);
    router.push("/admin");
  } catch (err) {
    error.value =
      err?.data?.statusMessage ||
      err?.message ||
      "Login failed. Please verify your credentials.";
  } finally {
    submitting.value = false;
  }
};

useHead({
  title: "Admin Login — Danni Flaire",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="login-wrapper">
    <div class="login-card">
      <div class="login-header">
        <h1 class="login-title">Danni Flaire</h1>
        <p class="login-sub">Administrative Access Portal</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div v-if="error" class="login-error" role="alert">
          {{ error }}
        </div>

        <div class="form-group">
          <label for="email" class="form-label">Email Address</label>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            autocomplete="email"
            placeholder="admin@example.com"
            class="form-input"
          />
        </div>

        <div class="form-group">
          <label for="password" class="form-label">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            autocomplete="current-password"
            placeholder="••••••••••••"
            class="form-input"
          />
        </div>

        <button
          type="submit"
          :disabled="submitting"
          class="btn btn-primary login-btn"
        >
          <span>{{ submitting ? "Authenticating..." : "Sign In" }}</span>
        </button>
      </form>

      <div class="login-footer">
        <NuxtLink to="/" class="back-link">← Return to Website</NuxtLink>
        <button @click="toggleTheme" class="theme-toggle-link">
          {{ theme === "dark" ? "☀ Light Theme" : "☾ Dark Theme" }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.5rem;
  background-color: var(--bg-primary);
  color: var(--text-primary);
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 2.5rem;
  border-radius: 14px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  box-shadow: var(--shadow-md);
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.login-title {
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 400;
  letter-spacing: -0.02em;
  color: var(--text-primary);
}

.login-sub {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-top: 0.25rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.login-error {
  padding: 0.75rem 1rem;
  border-radius: 6px;
  background-color: var(--danger-subtle);
  border: 1px solid var(--danger-border);
  color: var(--danger);
  font-size: 0.8125rem;
  line-height: 1.4;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 0.9375rem;
  transition: border-color 0.15s ease;
}

.form-input:focus {
  outline: none;
  border-color: var(--border-focus);
}

.login-btn {
  width: 100%;
  padding: 0.85rem;
  margin-top: 0.5rem;
}

.login-footer {
  margin-top: 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.back-link:hover,
.theme-toggle-link:hover {
  color: var(--text-primary);
}
</style>

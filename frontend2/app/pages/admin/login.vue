<script setup lang="ts">
definePageMeta({ middleware: "admin" });

const route = useRoute();
const session = await getSession();
const next = computed(() => {
  const value = typeof route.query.next === "string" ? route.query.next : "/admin";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/admin";
});

const username = ref("admin");
const password = ref("");
const error = ref("");
const busy = ref(false);

async function submit(): Promise<void> {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  const form = new FormData();
  form.set("_csrf", session.csrfToken);
  form.set("username", username.value);
  form.set("password", password.value);
  form.set("next", next.value);
  try {
    const result = await $fetch<{ next: string }>("/api/auth/login", { method: "POST", body: form });
    await getSession(true);
    await navigateTo(result.next || "/admin");
  } catch (cause) {
    const data = (cause as { data?: { error?: string } }).data;
    error.value = data?.error ?? "Невірний логін або пароль.";
  } finally {
    busy.value = false;
  }
}

useSeo({ title: "Вхід до адмінки", noindex: true });
</script>

<template>
  <section class="auth">
    <div class="auth__card">
      <p class="eyebrow">Адмінка</p>
      <h1>Вхід</h1>
      <p class="muted">Демо-доступ: <code>admin</code> / <code>admin</code>.</p>

      <div v-if="error" class="flash flash--error" role="alert"><Icon name="close" /><span>{{ error }}</span></div>

      <form class="form" method="post" action="/api/auth/login" @submit.prevent="submit">
        <input type="hidden" name="_csrf" :value="session.csrfToken" />
        <input type="hidden" name="next" :value="next" />
        <div class="field">
          <label for="username">Логін</label>
          <input id="username" v-model="username" name="username" autocomplete="username" required />
        </div>
        <div class="field">
          <label for="password">Пароль</label>
          <input id="password" v-model="password" name="password" type="password" autocomplete="current-password" required />
        </div>
        <button class="button" type="submit" :disabled="busy">Увійти <Icon name="arrow" /></button>
      </form>
    </div>
  </section>
</template>

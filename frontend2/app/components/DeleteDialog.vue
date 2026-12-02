<script setup lang="ts">
const props = defineProps<{ id: number; title: string; csrf: string }>();

const dialog = ref<HTMLDialogElement | null>(null);
const busy = ref(false);
const error = ref("");

function open(): void {
  error.value = "";
  dialog.value?.showModal();
}

function close(): void {
  dialog.value?.close();
}

async function remove(): Promise<void> {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  const form = new FormData();
  form.set("_csrf", props.csrf);
  try {
    const result = await $fetch<{ notice?: string }>(`/api/admin/projects/${props.id}/delete`, { method: "POST", body: form });
    await navigateTo(`/admin/projects?notice=${encodeURIComponent(result.notice ?? "Проєкт видалено.")}`);
  } catch (cause) {
    const data = (cause as { data?: { message?: string } }).data;
    error.value = data?.message ?? "Не вдалося видалити проєкт.";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <button class="icon-button icon-button--danger" type="button" title="Видалити" @click="open">
    <Icon name="trash" />
    <span class="visually-hidden">Видалити «{{ props.title }}»</span>
  </button>

  <dialog ref="dialog" class="dialog" :aria-labelledby="`delete-title-${props.id}`">
    <h2 :id="`delete-title-${props.id}`">Видалити проєкт?</h2>
    <p>«{{ props.title }}» буде видалено разом із зображенням. Дію не можна скасувати.</p>
    <p v-if="error" class="field__hint">{{ error }}</p>
    <div class="dialog__actions">
      <button class="button button--danger" type="button" :disabled="busy" @click="remove">Видалити</button>
      <button class="button button--ghost" type="button" @click="close">Скасувати</button>
    </div>
  </dialog>
</template>

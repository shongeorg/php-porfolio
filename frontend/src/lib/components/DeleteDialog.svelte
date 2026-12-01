<script lang="ts">
  import Icon from "./Icon.svelte";

  export let id: number;
  export let title: string;
  export let csrf: string;

  let dialog: HTMLDialogElement;
</script>

<button class="icon-button icon-button--danger" type="button" title="Видалити" onclick={() => dialog.showModal()}>
  <Icon name="trash" />
  <span class="visually-hidden">Видалити «{title}»</span>
</button>

<dialog class="dialog" bind:this={dialog} aria-labelledby={`delete-title-${id}`}>
  <h2 id={`delete-title-${id}`}>Видалити проєкт?</h2>
  <p>«{title}» буде видалено разом із зображенням. Дію не можна скасувати.</p>
  <div class="dialog__actions">
    <form action={`/admin/projects/${id}/delete`} method="post">
      <input type="hidden" name="_csrf" value={csrf} />
      <button class="button button--danger" type="submit">Видалити</button>
    </form>
    <button class="button button--ghost" type="button" onclick={() => dialog.close()}>Скасувати</button>
  </div>
</dialog>

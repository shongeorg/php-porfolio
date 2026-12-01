<script lang="ts">
  import { page } from "$app/stores";
  import Icon from "$lib/components/Icon.svelte";

  $: status = $page.status;
  $: message = $page.error?.message ?? "Щось пішло не так.";
</script>

<section class="not-found">
  <p class="eyebrow">{status}</p>
  <h1>{status === 404 ? "Сторінку не знайдено" : "Внутрішня помилка"}</h1>
  <p>{status === 404 ? "Можливо, посилання застаріле або сторінку перейменували." : message}</p>
  <div class="hero__actions">
    <a class="button" href="/">На головну <Icon name="arrow" /></a>
    <a class="button button--ghost" href="/projects">Проєкти</a>
  </div>
</section>

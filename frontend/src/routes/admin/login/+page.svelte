<script lang="ts">
  import { enhance } from "$app/forms";
  import Icon from "$lib/components/Icon.svelte";
  import Seo from "$lib/components/Seo.svelte";

  export let data;
  export let form;

  $: error = form?.error ?? "";
  $: username = form?.username ?? "admin";
</script>

<Seo title="Вхід до адмінки" noindex />

<section class="auth">
  <div class="auth__card">
    <p class="eyebrow">Адмінка</p>
    <h1>Вхід</h1>
    <p class="muted">Демо-доступ: <code>admin</code> / <code>admin</code>.</p>

    {#if error}
      <div class="flash flash--error" role="alert"><Icon name="close" /><span>{error}</span></div>
    {/if}

    <form class="form" method="post" use:enhance>
      <input type="hidden" name="_csrf" value={data.csrfToken} />
      <input type="hidden" name="next" value={data.next} />
      <div class="field">
        <label for="username">Логін</label>
        <input id="username" name="username" value={username} autocomplete="username" required />
      </div>
      <div class="field">
        <label for="password">Пароль</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required />
      </div>
      <button class="button button--full" type="submit">Увійти <Icon name="arrow" /></button>
    </form>

    <a class="text-link" href="/">← На головну</a>
  </div>
</section>

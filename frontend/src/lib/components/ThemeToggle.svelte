<script lang="ts">
  import Icon from "./Icon.svelte";

  export let theme = "system";
  export let next = "/";
  export let csrf = "";

  const order = ["system", "light", "dark"];
  $: upcoming = order[(order.indexOf(theme) + 1) % order.length] ?? "system";
  $: iconName = theme === "light" ? "sun" : theme === "dark" ? "moon" : "monitor";
  $: label = theme === "light" ? "Світла тема" : theme === "dark" ? "Темна тема" : "Системна тема";
</script>

<form class="theme-toggle" action="/theme" method="post">
  <input type="hidden" name="_csrf" value={csrf} />
  <input type="hidden" name="next" value={next} />
  <button type="submit" name="theme" value={upcoming} class="icon-button" title={`${label}. Перемкнути на ${upcoming}`}>
    <Icon name={iconName} />
    <span class="visually-hidden">Поточна тема: {label}. Перемкнути</span>
  </button>
</form>

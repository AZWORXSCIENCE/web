<script lang="ts">
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';

  function goHome(e: MouseEvent): void {
    e.preventDefault();
    appState.navigate('/');
  }
</script>

<div class="container">
  <section class="panel nf-box" role="alert">
    <span class="badge badge-error">404 · NOT_FOUND</span>
    <h1>{t(appState.locale, 'notFoundTitle')}</h1>
    <p style="color: var(--color-on-surface-variant);">{t(appState.locale, 'notFoundBody')}</p>
    <p class="mono-sm">Path: {appState.route.pathname}</p>
    <div>
      <a href="/" class="btn btn-primary" onclick={goHome}>{t(appState.locale, 'returnHome')}</a>
    </div>
  </section>
</div>

<style>
  .nf-box {
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
    max-width: 600px;
  }
</style>

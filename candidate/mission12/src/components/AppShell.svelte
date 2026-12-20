<script lang="ts">
  import type { Snippet } from 'svelte';
  import BrandMark from './BrandMark.svelte';
  import { appState, type ThemeMode } from '../lib/stores/appState.svelte';
  import { t, type TranslationKey } from '../lib/i18n/translations';

  interface Props {
    children: Snippet;
  }
  let { children }: Props = $props();

  let mobileMenuOpen = $state(false);
  let menuButtonEl: HTMLButtonElement | null = null;

  const navItems: Array<{ path: string; routeName: string; key: TranslationKey }> = [
    { path: '/', routeName: 'home', key: 'navHome' },
    { path: '/library', routeName: 'library', key: 'navLibrary' },
    { path: '/graph', routeName: 'graph', key: 'navGraph' },
    { path: '/search', routeName: 'search', key: 'navSearch' },
    { path: '/learning-paths', routeName: 'learning-paths', key: 'navPaths' },
    { path: '/visualizations', routeName: 'visualizations', key: 'navVisualizations' },
    { path: '/provenance', routeName: 'provenance', key: 'navProvenance' },
    { path: '/about', routeName: 'about', key: 'navAbout' }
  ];

  function handleNavClick(e: MouseEvent, path: string): void {
    e.preventDefault();
    mobileMenuOpen = false;
    appState.navigate(path);
  }

  function closeMobileMenu(): void {
    mobileMenuOpen = false;
    menuButtonEl?.focus();
  }

  function handleKeydown(e: KeyboardEvent): void {
    if (e.key === 'Escape' && mobileMenuOpen) {
      closeMobileMenu();
    }
  }

  const themeOptions: Array<{ value: ThemeMode; key: TranslationKey }> = [
    { value: 'light', key: 'themeLight' },
    { value: 'dark', key: 'themeDark' },
    { value: 'system', key: 'themeSystem' }
  ];
</script>

<svelte:window onkeydown={handleKeydown} />

<a class="skip-link" href="#main-content">{t(appState.locale, 'skipToContent')}</a>

<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
  {appState.announcement}
</div>

<div class="provenance-strip" role="region" aria-label={appState.locale==="id"?"Status tata kelola":"Governance status"}>
  <div class="container strip-inner">
    <span class="badge badge-warning">L0 · NOASSERTION</span>
    <span class="strip-text">{t(appState.locale, 'syntheticBanner')}</span>
    <a
      href="/system-states"
      class="strip-link"
      onclick={(e) => handleNavClick(e, '/system-states')}
    >
      {t(appState.locale, 'navStates')}
    </a>
  </div>
</div>

<header class="site-header">
  <div class="container header-inner">
    <a
      href="/"
      class="brand-link"
      onclick={(e) => handleNavClick(e, '/')}
      aria-label="{t(appState.locale, 'brandTitle')} — {t(appState.locale, 'brandSubtitle')}"
    >
      <BrandMark size={30} />
      <span class="brand-text">
        <span class="brand-name">{t(appState.locale, 'brandTitle')}</span>
        <span class="brand-sub">{t(appState.locale, 'brandSubtitle')}</span>
      </span>
    </a>

    <nav class="desktop-nav" aria-label={appState.locale==="id"?"Navigasi utama":"Primary"}>
      {#each navItems as item}
        <a
          href={item.path}
          class="nav-link"
          aria-current={appState.route.name === item.routeName ? 'page' : undefined}
          onclick={(e) => handleNavClick(e, item.path)}
        >
          {t(appState.locale, item.key)}
        </a>
      {/each}
    </nav>

    <div class="header-controls">
      <div class="segmented" role="group" aria-label={t(appState.locale, 'langToggleLabel')}>
        <button
          type="button"
          class="seg-btn"
          aria-pressed={appState.locale === 'en'}
          onclick={() => appState.setLocale('en')}
        >
          EN
        </button>
        <button
          type="button"
          class="seg-btn"
          aria-pressed={appState.locale === 'id'}
          onclick={() => appState.setLocale('id')}
        >
          ID
        </button>
      </div>

      <label class="sr-only" for="theme-select">{appState.locale==="id"?"Tema":"Theme"}</label>
      <select
        id="theme-select"
        class="theme-select"
        aria-label={appState.locale==="id"?"Tema":"Theme"}
        value={appState.themeMode}
        onchange={(e) => appState.setTheme((e.currentTarget.value as ThemeMode))}
      >
        {#each themeOptions as opt}
          <option value={opt.value}>{t(appState.locale, opt.key)}</option>
        {/each}
      </select>

      <button
        bind:this={menuButtonEl}
        type="button"
        class="btn btn-sm mobile-menu-btn"
        aria-expanded={mobileMenuOpen}
        aria-controls={mobileMenuOpen ? "mobile-nav-drawer" : undefined}
        aria-label={mobileMenuOpen ? t(appState.locale, 'menuClose') : t(appState.locale, 'menuOpen')}
        onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
      >
        {mobileMenuOpen ? '✕' : '☰'}
      </button>
    </div>
  </div>

  {#if mobileMenuOpen}
    <nav id="mobile-nav-drawer" class="mobile-drawer" aria-label={appState.locale==="id"?"Navigasi utama seluler":"Mobile primary"}>
      <div class="container drawer-inner">
        {#each navItems as item}
          <a
            href={item.path}
            class="drawer-link"
            aria-current={appState.route.name === item.routeName ? 'page' : undefined}
            onclick={(e) => handleNavClick(e, item.path)}
          >
            {t(appState.locale, item.key)}
          </a>
        {/each}
        <a
          href="/system-states"
          class="drawer-link"
          aria-current={appState.route.name === 'system-states' ? 'page' : undefined}
          onclick={(e) => handleNavClick(e, '/system-states')}
        >
          {t(appState.locale, 'navStates')}
        </a>
      </div>
    </nav>
  {/if}
</header>

{#if !appState.contractCheck.ok}
  <div class="container" style="margin-top: 1.5rem;">
    <div class="panel" role="alert" style="padding: 1.25rem; border-color: var(--color-error);">
      <h2>{appState.locale==="id"?"Verifikasi kontrak gagal (akses ditolak)":"Contract Verification Failed (Fail-Closed)"}</h2>
      <p style="margin-top: 0.5rem;">{appState.contractCheck.reason}</p>
    </div>
  </div>
{:else}
  <main id="main-content" class="main-area" tabindex="-1">
    {@render children()}
  </main>
{/if}

<footer class="site-footer">
  <div class="container footer-inner">
    <div>
      <strong>AZWORXSCIENCE</strong> · {t(appState.locale, 'tagline')}
    </div>
    <div class="mono-sm" style="color: var(--color-on-surface-variant);">
      {t(appState.locale, 'footerLicense')}
    </div>
  </div>
</footer>

<style>
  .provenance-strip {
    background: var(--color-surface-container);
    border-bottom: 1px solid var(--color-outline-variant);
    padding: 0.4rem 0;
  }
  .strip-inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.625rem;
    font-size: 0.75rem;
    color: var(--color-on-surface-variant);
  }
  .strip-text {
    flex: 1 1 240px;
  }
  .strip-link {
    color: var(--color-primary);
    font-weight: 600;
    text-decoration: underline;
    font-size: 0.75rem;
  }
  .site-header {
    background: var(--color-surface-low);
    border-bottom: 1px solid var(--color-outline-variant);
    position: sticky;
    top: 0;
    z-index: 40;
  }
  .header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: 60px;
  }
  .brand-link {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
    text-decoration: none;
    color: var(--color-on-surface);
    flex-shrink: 0;
  }
  .brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1.15;
  }
  .brand-name {
    font-family: var(--font-serif);
    font-weight: 600;
    font-size: 0.95rem;
    letter-spacing: 0.02em;
  }
  .brand-sub {
    font-size: 0.75rem;
    color: var(--color-on-surface-variant);
  }
  .desktop-nav {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    flex-wrap: wrap;
  }
  .nav-link {
    padding: 0.375rem 0.625rem;
    border-radius: var(--radius-sm);
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--color-on-surface-variant);
    text-decoration: none;
  }
  .nav-link:hover {
    background: var(--color-surface-container);
    color: var(--color-on-surface);
  }
  .nav-link[aria-current='page'] {
    background: var(--color-primary-container);
    color: var(--color-on-primary-container);
    font-weight: 600;
  }
  .header-controls {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-shrink: 0;
  }
  .segmented {
    display: inline-flex;
    border: 1px solid var(--color-outline-variant);
    border-radius: var(--radius-sm);
    overflow: hidden;
  }
  .seg-btn {
    border: none;
    background: var(--color-surface-low);
    color: var(--color-on-surface-variant);
    padding: 0.3rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 600;
    cursor: pointer;
    min-height: 32px;
  }
  .seg-btn[aria-pressed='true'] {
    background: var(--color-primary);
    color: var(--color-on-primary);
  }
  .theme-select {
    min-height: 32px;
    padding: 0.25rem 0.5rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--color-outline-variant);
    background: var(--color-surface-low);
    color: var(--color-on-surface);
    font-size: 0.75rem;
    font-weight: 500;
  }
  .mobile-menu-btn {
    display: none;
  }
  .mobile-drawer {
    background: var(--color-surface-low);
    border-top: 1px solid var(--color-outline-variant);
    padding: 0.75rem 0 1rem;
  }
  .drawer-inner {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.25rem;
  }
  .drawer-link {
    padding: 0.625rem 0.75rem;
    border-radius: var(--radius-md);
    text-decoration: none;
    color: var(--color-on-surface);
    font-size: 0.9375rem;
    font-weight: 500;
  }
  .drawer-link[aria-current='page'] {
    background: var(--color-primary-container);
    color: var(--color-on-primary-container);
    font-weight: 600;
  }
  .main-area {
    padding: 2rem 0 4rem;
    min-height: calc(100vh - 180px);
  }
  .site-footer {
    border-top: 1px solid var(--color-outline-variant);
    background: var(--color-surface-low);
    padding: 1.5rem 0;
  }
  .footer-inner {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.875rem;
  }
  @media (max-width: 600px) {
    .header-inner { flex-wrap: wrap; gap: 0.5rem; padding-block: 0.5rem; }
    .brand-link { flex: 1 1 100%; }
    .header-controls { flex: 1 1 100%; flex-wrap: wrap; justify-content: space-between; }
  }
  @media (max-width: 1080px) {
    .desktop-nav {
      display: none;
    }
    .mobile-menu-btn {
      display: inline-flex;
    }
    .brand-sub {
      display: none;
    }
  }
</style>

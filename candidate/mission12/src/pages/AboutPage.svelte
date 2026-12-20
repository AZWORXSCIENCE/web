<script lang="ts">
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';
</script>

<div class="container about-stack">
  <div>
    <h1>{t(appState.locale, 'aboutTitle')}</h1>
    <p class="sub">{t(appState.locale, 'aboutSubtitle')}</p>
  </div>

  <section class="panel card" aria-labelledby="mission-h">
    <h2 id="mission-h">{t(appState.locale, 'aboutMissionHeading')}</h2>
    <p>{t(appState.locale, 'aboutMissionBody')}</p>
    <div class="meta-row mono-sm">
      <span class="badge">{appState.locale==="id"?"Organisasi: AZWORXSCIENCE":"Organization: AZWORXSCIENCE"}</span>
      <span class="badge">{appState.locale==="id"?"Pendiri: Muhammad Fahrul Azwar":"Founder: Muhammad Fahrul Azwar"}</span>
      <span class="badge badge-warning">L0 · NOASSERTION</span>
    </div>
  </section>

  <section class="panel card" aria-labelledby="a11y-h">
    <h2 id="a11y-h">{t(appState.locale, 'aboutA11yHeading')}</h2>
    <ul class="commit-list">
      <li>{appState.locale==="id"?"Ukuran huruf minimum 12px pada metadata dan lencana.":"Strict 12px minimum typographic legibility floor across all dense metadata and badges."}</li>
      <li>{appState.locale==="id"?"Token peringatan gelap #B49160 menargetkan kontras minimal 4,5:1 terhadap #1E3330.":"Dark warning token #B49160 targets at least 4.5:1 contrast against #1E3330."}</li>
      <li>{appState.locale==="id"?"Keluarga disiplin, peran simpul, dan status tidak hanya dibedakan dengan warna.":"Non-color-only encoding on all discipline families, graph node roles, and status badges."}</li>
      <li>{appState.locale==="id"?"Navigasi, pencarian, menu seluler (Escape dan pengembalian fokus), serta pembesaran, penggeseran dan pengaturan ulang grafik dapat dioperasikan melalui keyboard.":"Keyboard equivalents for navigation, search, mobile drawer (Escape + focus return), and graph zoom/pan/reset."}</li>
      <li>{appState.locale==="id"?"Alternatif tabel HTML dan daftar berurutan untuk grafik SVG.":"Semantic HTML table and ordered list alternatives synchronized with every SVG graph and plot."}</li>
      <li>{appState.locale==="id"?"Dukungan preferensi gerakan minimal dan tata letak responsif; audit aksesibilitas independen masih tertunda.":"Reduced-motion preference and responsive layout support; independent accessibility review remains pending."}</li>
    </ul>
  </section>

  <section class="panel card" aria-labelledby="priv-h">
    <h2 id="priv-h">{t(appState.locale, 'aboutPrivacyHeading')}</h2>
    <p>{t(appState.locale, 'aboutPrivacyBody')}</p>
  </section>
</div>

<style>
  .about-stack {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .sub {
    color: var(--color-on-surface-variant);
    margin-top: 0.25rem;
  }
  .card {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }
  .meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .commit-list {
    margin: 0;
    padding-left: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    color: var(--color-on-surface-variant);
  }
</style>

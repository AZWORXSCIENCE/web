<script lang="ts">
  import DisciplineGlyph from '../components/DisciplineGlyph.svelte';
  import { DISCIPLINES, PINNED_BASELINE, SYNTHETIC_CONCEPTS, SYNTHETIC_EDGES } from '../lib/data/atlasFixture';
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';

  let searchInput = $state('');

  function submitSearch(e: Event): void {
    e.preventDefault();
    appState.navigate('/search', { q: searchInput.trim() });
  }

  function go(e: MouseEvent, path: string): void {
    e.preventDefault();
    appState.navigate(path);
  }
</script>

<div class="container home-stack">
  <section class="hero panel" aria-labelledby="hero-heading">
    <div class="hero-copy">
      <p class="mono-sm kicker">{t(appState.locale, 'heroKicker')}</p>
      <h1 id="hero-heading">{t(appState.locale, 'heroTitle')}</h1>
      <p class="lead">{t(appState.locale, 'heroLead')}</p>

      <form class="hero-search" onsubmit={submitSearch} role="search" aria-label={appState.locale==="id"?"Pencarian metadata atlas":"Atlas metadata search"}>
        <label class="sr-only" for="home-search-input">{t(appState.locale, 'heroSearchPlaceholder')}</label>
        <input
          id="home-search-input"
          class="input"
          type="search"
          bind:value={searchInput}
          placeholder={t(appState.locale, 'heroSearchPlaceholder')}
        />
        <button type="submit" class="btn btn-primary">{t(appState.locale, 'heroSearchAction')}</button>
      </form>

      <div class="hero-actions">
        <a href="/graph" class="btn btn-primary" onclick={(e) => go(e, '/graph')}>
          {t(appState.locale, 'heroExploreGraph')}
        </a>
        <a href="/library" class="btn" onclick={(e) => go(e, '/library')}>
          {t(appState.locale, 'heroExploreLibrary')}
        </a>
      </div>
    </div>

    <div class="hero-visual" aria-hidden="true">
      <svg viewBox="0 0 360 260" class="atlas-svg" focusable="false">
        <g stroke="var(--color-outline-variant)" stroke-width="1" fill="none">
          <circle cx="180" cy="130" r="112" stroke-dasharray="4 4" />
          <circle cx="180" cy="130" r="78" />
          <circle cx="180" cy="130" r="44" stroke-dasharray="10 4" />
          <line x1="20" y1="130" x2="340" y2="130" />
          <line x1="180" y1="14" x2="180" y2="246" />
        </g>
        <circle cx="180" cy="130" r="12" fill="var(--violet-mark)" />
        <circle cx="102" cy="130" r="6" fill="var(--fam-formal)" />
        <circle cx="258" cy="130" r="6" fill="var(--fam-physical)" />
        <circle cx="180" cy="52" r="6" fill="var(--fam-compute)" />
        <circle cx="180" cy="208" r="6" fill="var(--fam-life)" />
        <text x="180" y="254" text-anchor="middle" fill="var(--color-on-surface-variant)" font-size="12" font-family="var(--font-mono)">
          16 DISCIPLINES · 96 CONCEPTS · 188 EDGES
        </text>
      </svg>
    </div>
  </section>

  <section class="panel baseline-card" aria-labelledby="baseline-heading">
    <div class="section-head">
      <div>
        <h2 id="baseline-heading">{t(appState.locale, 'baselineHeading')}</h2>
        <p class="sub">{t(appState.locale, 'baselineNote')}</p>
      </div>
      <span class="badge badge-info">SYNTHETIC_EDUCATIONAL</span>
    </div>

    <div class="metrics-grid">
      <div class="well metric-box">
        <span class="metric-val tabular">{PINNED_BASELINE.disciplines}</span>
        <span class="metric-label">{t(appState.locale, 'metricDisciplines')}</span>
      </div>
      <div class="well metric-box">
        <span class="metric-val tabular">{PINNED_BASELINE.concepts}</span>
        <span class="metric-label">{t(appState.locale, 'metricConcepts')}</span>
      </div>
      <div class="well metric-box">
        <span class="metric-val tabular">{PINNED_BASELINE.prerequisiteEdges}</span>
        <span class="metric-label">{t(appState.locale, 'metricEdges')}</span>
      </div>
    </div>

    <div class="digest-row mono-sm">
      <span>snapshot_sha256:</span>
      <code>{PINNED_BASELINE.snapshotSha256}</code>
      <p>{t(appState.locale,'syntheticCounts')}: {SYNTHETIC_CONCEPTS.length} / {SYNTHETIC_EDGES.length}.</p>
    </div>
  </section>

  <section aria-labelledby="disciplines-preview-heading">
    <div class="section-head" style="margin-bottom: 1rem;">
      <h2 id="disciplines-preview-heading">{t(appState.locale, 'disciplinesPreviewTitle')}</h2>
      <a href="/library" class="btn btn-sm" onclick={(e) => go(e, '/library')}>
        {t(appState.locale, 'viewAll')}
      </a>
    </div>

    <div class="disc-grid">
      {#each DISCIPLINES as d}
        <a
          href="/disciplines/{d.id}"
          class="panel disc-card"
          onclick={(e) => go(e, `/disciplines/${d.id}`)}
        >
          <div class="disc-top">
            <span class="disc-icon" style="color: var(--fam-{d.family});">
              <DisciplineGlyph disciplineId={d.id} size={22} />
            </span>
            <span class="mono-sm" style="color: var(--color-on-surface-variant);">
              {d.family.toUpperCase()} · {d.code}
            </span>
          </div>
          <h3 class="disc-name">{appState.locale === 'id' ? d.idLabel : d.en}</h3>
          <p class="disc-desc">{appState.locale === 'id' ? d.summaryId : d.summaryEn}</p>
        </a>
      {/each}
    </div>
  </section>
</div>

<style>
  .home-stack {
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }
  .hero {
    display: grid;
    grid-template-columns: 1.35fr 1fr;
    gap: 2rem;
    padding: 2rem;
    align-items: center;
  }
  .hero-copy {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .kicker {
    color: var(--color-secondary);
    font-weight: 600;
    letter-spacing: 0.06em;
  }
  .lead {
    color: var(--color-on-surface-variant);
    font-size: 1rem;
    max-width: 62ch;
  }
  .hero-search {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }
  .hero-search .input {
    flex: 1 1 240px;
  }
  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .hero-visual {
    display: flex;
    justify-content: center;
  }
  .atlas-svg {
    width: 100%;
    max-width: 360px;
    height: auto;
  }
  .baseline-card {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }
  .section-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.75rem;
  }
  .sub {
    color: var(--color-on-surface-variant);
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }
  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
  }
  .metric-box {
    padding: 1rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .metric-val {
    font-family: var(--font-serif);
    font-size: 2rem;
    font-weight: 600;
    line-height: 1.1;
  }
  .metric-label {
    font-size: 0.875rem;
    color: var(--color-on-surface-variant);
  }
  .digest-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    color: var(--color-on-surface-variant);
    word-break: break-all;
  }
  .disc-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;
  }
  .disc-card {
    padding: 1.125rem;
    text-decoration: none;
    color: inherit;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    transition: border-color var(--dur-state) ease-out;
  }
  .disc-card:hover {
    border-color: var(--color-primary);
  }
  .disc-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .disc-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border-radius: var(--radius-md);
    background: var(--color-surface-container);
  }
  .disc-name {
    font-size: 1.0625rem;
  }
  .disc-desc {
    font-size: 0.8125rem;
    color: var(--color-on-surface-variant);
  }
  @media (max-width: 1024px) {
    .hero {
      grid-template-columns: 1fr;
      padding: 1.25rem;
    }
    .disc-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  @media (max-width: 640px) {
    .metrics-grid,
    .disc-grid {
      grid-template-columns: 1fr;
    }
  }
</style>

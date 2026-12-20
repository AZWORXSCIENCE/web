<script lang="ts">
  import { DISCIPLINES } from '../lib/data/atlasFixture';
  import { ALL_CONCEPTS } from '../lib/data/pinnedCatalog';
  import { t } from '../lib/i18n/translations';
  import { runDeterministicSearch } from '../lib/search/deterministicSearch';
  import { appState } from '../lib/stores/appState.svelte';

  let queryText = $state(appState.route.query.get('q') ?? '');
  let disciplineFilter = $state('all');
  let scope = $state<'all'|'pinned'|'synthetic'>('all');

  const outcome = $derived(runDeterministicSearch(queryText, ALL_CONCEPTS.filter(c=>scope==='all'||(scope==='pinned'?c.status==='PINNED_PRODUCER':c.status==='SYNTHETIC_EDUCATIONAL')), disciplineFilter));

  function go(e: MouseEvent, path: string): void {
    e.preventDefault();
    appState.navigate(path);
  }
</script>

<div class="container search-stack">
  <div>
    <h1>{t(appState.locale, 'searchTitle')}</h1>
    <p class="sub">{t(appState.locale, 'searchSubtitle')}</p>
  </div>

  <div class="panel controls">
    <div class="field-grow">
      <label class="label-sm" for="sci-search-q">{t(appState.locale, 'navSearch')}</label>
      <input
        id="sci-search-q"
        class="input"
        type="search"
        bind:value={queryText}
        placeholder={t(appState.locale, 'heroSearchPlaceholder')}
      />
    </div>
    <div>
      <label class="label-sm" for="sci-search-disc">{t(appState.locale, 'searchDisciplineFilter')}</label>
      <select id="sci-search-disc" class="select" bind:value={disciplineFilter}>
        <option value="all">{t(appState.locale, 'searchAllDisciplines')}</option>
        {#each DISCIPLINES as d}
          <option value={d.id}>{appState.locale === 'id' ? d.idLabel : d.en}</option>
        {/each}
      </select>
    </div>
    <div><label class="label-sm" for="search-scope">{t(appState.locale,'dataScope')}</label>
    <select id="search-scope" class="select" bind:value={scope}><option value="all">{t(appState.locale,'scopeAll')}</option><option value="pinned">PINNED_PRODUCER</option><option value="synthetic">SYNTHETIC_EDUCATIONAL</option></select></div>
  </div>

  <div aria-live="polite">
    {#if outcome.state === 'EMPTY_QUERY'}
      <section class="panel state-box">
        <h2>{t(appState.locale, 'searchEmptyTitle')}</h2>
        <p class="sub">{t(appState.locale, 'searchEmptyBody')}</p>
        <div class="quick-chips">
          {#each ['synthetic.phys.classical-mechanics', 'calculus', 'hilbert', 'orbit'] as sample}
            <button type="button" class="btn btn-sm" onclick={() => (queryText = sample)}>
              {sample}
            </button>
          {/each}
        </div>
      </section>
    {:else if outcome.state === 'INVALID_QUERY'}
      <section class="panel state-box error-border" role="alert">
        <span class="badge badge-error">INVALID_INPUT</span>
        <h2>{t(appState.locale, 'searchInvalidTitle')}</h2>
        <p class="sub">{appState.locale==='id'?'Kueri harus terdiri dari 1–200 karakter cetak tanpa kode kontrol.':outcome.reason}</p>
      </section>
    {:else if outcome.state === 'NO_RESULTS'}
      <section class="panel state-box">
        <span class="badge badge-info">OK_EMPTY</span>
        <h2>{t(appState.locale, 'searchNoResultsTitle')}</h2>
        <p class="sub">{t(appState.locale, 'searchNoResultsBody')}</p>
      </section>
    {:else}
      <p class="mono-sm" style="margin-bottom: 0.75rem; color: var(--color-on-surface-variant);">
        {outcome.hits.length}{appState.locale==="id"?" kecocokan · urutan ID deterministik":" matches · deterministic code-point ID tie-break"}
      </p>
      <div class="results-list">
        {#each outcome.hits as hit}
          <a
            href="/concepts/{hit.concept.id}"
            class="panel hit-card"
            onclick={(e) => go(e, `/concepts/${hit.concept.id}`)}
          >
            <div class="hit-top">
              <code class="mono-sm">{hit.concept.id}</code>
              <span class="badge">{hit.concept.status}</span><span class="badge">{hit.matchField}</span>{#if appState.locale==="id" && hit.concept.idLabel===null}<span class="badge badge-warning">{hit.concept.status==='PINNED_PRODUCER'?'Label sumber tidak tersedia · ID stabil':t(appState.locale,'missingTranslationTag')}</span>{/if}
            </div>
            <h3>
              {appState.locale === 'id' && hit.concept.idLabel
                ? hit.concept.idLabel
                : hit.concept.enLabel}
            </h3>
            <p class="sub">
              {appState.locale === 'id' && hit.concept.summaryId
                ? hit.concept.summaryId
                : hit.concept.summaryEn}
            </p>
          </a>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .search-stack {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .sub {
    color: var(--color-on-surface-variant);
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }
  .controls {
    padding: 1.25rem;
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-end;
  }
  .field-grow {
    flex: 1 1 280px;
  }
  .label-sm {
    display: block;
    font-size: 0.75rem;
    font-weight: 600;
    margin-bottom: 0.35rem;
    color: var(--color-on-surface-variant);
  }
  .state-box {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .error-border {
    border-color: var(--color-error);
  }
  .quick-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.5rem;
  }
  .results-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .hit-card {
    padding: 1.125rem;
    text-decoration: none;
    color: inherit;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .hit-card:hover {
    border-color: var(--color-primary);
  }
  .hit-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }
</style>

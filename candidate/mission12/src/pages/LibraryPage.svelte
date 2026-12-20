<script lang="ts">
  import DisciplineGlyph from '../components/DisciplineGlyph.svelte';
  import { DISCIPLINES, SYNTHETIC_CONCEPTS, type DisciplineCategory } from '../lib/data/atlasFixture';
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';

  let categoryFilter = $state<'all' | DisciplineCategory>('all');
  let sortMode = $state<'code' | 'alpha'>('code');
  let viewMode = $state<'grid' | 'list'>('grid');

  const filteredDisciplines = $derived.by(() => {
    const base =
      categoryFilter === 'all'
        ? [...DISCIPLINES]
        : DISCIPLINES.filter((d) => d.category === categoryFilter);

    if (sortMode === 'alpha') {
      base.sort((a, b) => {
        const la = appState.locale === 'id' ? a.idLabel : a.en;
        const lb = appState.locale === 'id' ? b.idLabel : b.en;
        return la < lb ? -1 : la > lb ? 1 : a.id < b.id ? -1 : 1;
      });
    } else {
      base.sort((a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));
    }
    return base;
  });

  function fixtureCount(disciplineId: string): number {
    return SYNTHETIC_CONCEPTS.filter((c) => c.disciplineId === disciplineId).length;
  }

  function go(e: MouseEvent, path: string): void {
    e.preventDefault();
    appState.navigate(path);
  }
</script>

<div class="container lib-stack">
  <div class="page-head">
    <div>
      <h1>{t(appState.locale, 'navLibrary')}</h1>
      <p class="sub">{t(appState.locale, 'baselineNote')}</p>
    </div>
    <span class="badge badge-info">16 DISCIPLINES · 96 BASELINE</span>
  </div>

  <div class="panel toolbar" role="region" aria-label={appState.locale==="id"?"Filter pustaka":"Library filters"}>
    <div class="filter-group" role="group" aria-label={appState.locale==="id"?"Filter kategori":"Category filter"}>
      <button
        type="button"
        class="btn btn-sm"
        aria-pressed={categoryFilter === 'all'}
        onclick={() => (categoryFilter = 'all')}
      >
        {t(appState.locale, 'filterAll')}
      </button>
      <button
        type="button"
        class="btn btn-sm"
        aria-pressed={categoryFilter === 'fundamental'}
        onclick={() => (categoryFilter = 'fundamental')}
      >
        {t(appState.locale, 'filterFundamental')}
      </button>
      <button
        type="button"
        class="btn btn-sm"
        aria-pressed={categoryFilter === 'advanced'}
        onclick={() => (categoryFilter = 'advanced')}
      >
        {t(appState.locale, 'filterAdvanced')}
      </button>
    </div>

    <div class="toolbar-right">
      <label class="sr-only" for="lib-sort">{t(appState.locale, 'sortOrder')}</label>
      <select id="lib-sort" class="select sort-select" bind:value={sortMode}>
        <option value="code">{t(appState.locale, 'sortCode')}</option>
        <option value="alpha">{t(appState.locale, 'sortAlpha')}</option>
      </select>

      <div class="filter-group" role="group" aria-label={appState.locale==="id"?"Tampilan tata letak":"Layout view"}>
        <button
          type="button"
          class="btn btn-sm"
          aria-pressed={viewMode === 'grid'}
          onclick={() => (viewMode = 'grid')}
        >
          {t(appState.locale, 'viewGrid')}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          aria-pressed={viewMode === 'list'}
          onclick={() => (viewMode = 'list')}
        >
          {t(appState.locale, 'viewList')}
        </button>
      </div>
    </div>
  </div>

  <div class={viewMode === 'grid' ? 'disc-grid' : 'disc-list'}>
    {#each filteredDisciplines as d}
      <a
        href="/disciplines/{d.id}"
        class="panel disc-item"
        onclick={(e) => go(e, `/disciplines/${d.id}`)}
      >
        <div class="item-head">
          <span class="disc-icon" style="color: var(--fam-{d.family});">
            <DisciplineGlyph disciplineId={d.id} size={22} />
          </span>
          <div class="item-meta">
            <span class="mono-sm" style="color: var(--color-on-surface-variant);">
              {d.code} · {d.family.toUpperCase()}
            </span>
            <span class="badge">
              {d.category === 'fundamental'
                ? t(appState.locale, 'categoryFundamental')
                : t(appState.locale, 'categoryAdvanced')}
            </span>
          </div>
        </div>
        <h2>{appState.locale === 'id' ? d.idLabel : d.en}</h2>
        <p class="desc">{appState.locale === 'id' ? d.summaryId : d.summaryEn}</p>
        <div class="item-foot mono-sm">
          <span>{d.baselineConceptCount} {t(appState.locale, 'conceptsBaselineUnit')}</span>
          <span>·</span>
          <span>{fixtureCount(d.id)} {t(appState.locale, 'syntheticFixturesUnit')}</span>
        </div>
      </a>
    {/each}
  </div>
</div>

<style>
  .lib-stack {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .page-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }
  .sub {
    color: var(--color-on-surface-variant);
    margin-top: 0.35rem;
  }
  .toolbar {
    padding: 1rem;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
  }
  .filter-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .toolbar-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }
  .sort-select {
    width: auto;
    min-height: 32px;
    padding: 0.25rem 0.625rem;
    font-size: 0.8125rem;
  }
  .disc-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;
  }
  .disc-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .disc-item {
    padding: 1.25rem;
    text-decoration: none;
    color: inherit;
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }
  .disc-item:hover {
    border-color: var(--color-primary);
  }
  .disc-item h2 {
    font-size: 1.25rem;
  }
  .item-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }
  .item-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  .disc-icon {
    width: 36px;
    height: 36px;
    border-radius: var(--radius-md);
    background: var(--color-surface-container);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .desc {
    color: var(--color-on-surface-variant);
    font-size: 0.875rem;
  }
  .item-foot {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    color: var(--color-on-surface-variant);
    margin-top: auto;
    padding-top: 0.5rem;
    border-top: 1px solid var(--color-outline-variant);
  }
  @media (max-width: 1100px) {
    .disc-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  @media (max-width: 640px) {
    .disc-grid {
      grid-template-columns: 1fr;
    }
  }
</style>

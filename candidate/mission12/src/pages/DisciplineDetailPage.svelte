<script lang="ts">
  import DisciplineGlyph from '../components/DisciplineGlyph.svelte';
  import { DISCIPLINES } from '../lib/data/atlasFixture';
  import { ALL_CONCEPTS } from '../lib/data/pinnedCatalog';
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';

  interface Props {
    disciplineId: string;
  }
  let { disciplineId }: Props = $props();

  const discipline = $derived(DISCIPLINES.find((d) => d.id === disciplineId) ?? null);
  const concepts = $derived(
    ALL_CONCEPTS.filter((c) => c.disciplineId === disciplineId).sort((a, b) =>
      a.id < b.id ? -1 : a.id > b.id ? 1 : 0
    )
  );

  function go(e: MouseEvent, path: string): void {
    e.preventDefault();
    appState.navigate(path);
  }
</script>

<div class="container detail-stack">
  <a href="/library" class="back-link" onclick={(e) => go(e, '/library')}>
    {t(appState.locale, 'backToLibrary')}
  </a>

  {#if !discipline}
    <section class="panel empty-panel" role="alert">
      <h1>{t(appState.locale, 'notFoundTitle')}</h1>
      <p style="margin-top: 0.5rem;">{appState.locale==="id"?"Pengenal disiplin tidak dikenal: ":"Unknown discipline identifier: "}<code class="mono">{disciplineId}</code></p>
    </section>
  {:else}
    <section class="panel head-panel">
      <div class="head-top">
        <span class="disc-icon" style="color: var(--fam-{discipline.family});">
          <DisciplineGlyph disciplineId={discipline.id} size={28} />
        </span>
        <span class="badge">CODE {discipline.code} · {discipline.family.toUpperCase()}</span>
        <span class="badge badge-info">PINNED_PRODUCER · L0</span>
      </div>
      <h1>{appState.locale === 'id' ? discipline.idLabel : discipline.en}</h1>
      <p class="lead">{appState.locale === 'id' ? discipline.summaryId : discipline.summaryEn}</p>
      <div class="meta-bar mono-sm">
        <span>id: {discipline.id}</span>
        <span>·</span>
        <span>{discipline.baselineConceptCount} {t(appState.locale, 'conceptsBaselineUnit')}</span>
        <span>·</span>
        <span>L0 · NOASSERTION</span>
      </div>
    </section>

    <section aria-labelledby="disc-concepts-heading">
      <h2 id="disc-concepts-heading" style="margin-bottom: 1rem;">
        {t(appState.locale, 'disciplineConceptsTitle')}
      </h2>

      {#if concepts.length === 0}
        <div class="panel empty-panel">
          <p>{t(appState.locale, 'disciplineNoFixtures')}</p>
        </div>
      {:else}
        <div class="concept-grid">
          {#each concepts as c}
            <a href="/concepts/{c.id}" class="panel concept-card" onclick={(e) => go(e, `/concepts/${c.id}`)}>
              <div class="c-top">
                <code class="mono-sm">{c.id}</code><span class="badge badge-info">{c.status}</span>
                {#if appState.locale === 'id' && c.idLabel === null}
                  <span class="badge badge-warning">{c.status==='PINNED_PRODUCER'?'Label sumber tidak tersedia · ID stabil':t(appState.locale, 'missingTranslationTag')}</span>
                {/if}
              </div>
              <h3>{appState.locale === 'id' && c.idLabel ? c.idLabel : c.enLabel}</h3>
              <p class="desc">{appState.locale === 'id' && c.summaryId ? c.summaryId : c.summaryEn}</p>
            </a>
          {/each}
        </div>
      {/if}
    </section>
  {/if}
</div>

<style>
  .detail-stack {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .back-link {
    color: var(--color-primary);
    text-decoration: none;
    font-weight: 600;
    font-size: 0.875rem;
  }
  .back-link:hover {
    text-decoration: underline;
  }
  .head-panel {
    padding: 1.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .head-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.625rem;
  }
  .disc-icon {
    width: 44px;
    height: 44px;
    border-radius: var(--radius-md);
    background: var(--color-surface-container);
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .lead {
    color: var(--color-on-surface-variant);
    max-width: 68ch;
  }
  .meta-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    color: var(--color-on-surface-variant);
    padding-top: 0.75rem;
    border-top: 1px solid var(--color-outline-variant);
  }
  .concept-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }
  .concept-card {
    padding: 1.25rem;
    text-decoration: none;
    color: inherit;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .concept-card:hover {
    border-color: var(--color-primary);
  }
  .c-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }
  .desc {
    color: var(--color-on-surface-variant);
    font-size: 0.875rem;
  }
  .empty-panel {
    padding: 1.5rem;
  }
  @media (max-width: 768px) {
    .concept-grid {
      grid-template-columns: 1fr;
    }
  }
</style>

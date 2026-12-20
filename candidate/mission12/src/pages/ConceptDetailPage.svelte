<script lang="ts">
  import {
    DISCIPLINES,
    PINNED_BASELINE
  } from '../lib/data/atlasFixture';
  import { ALL_CONCEPTS, ALL_EDGES, PINNED_SNAPSHOT } from '../lib/data/pinnedCatalog';
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';

  interface Props {
    conceptId: string;
  }
  let { conceptId }: Props = $props();

  const concept = $derived(ALL_CONCEPTS.find((c) => c.id === conceptId) ?? null);
  const discipline = $derived(
    concept ? DISCIPLINES.find((d) => d.id === concept.disciplineId) ?? null : null
  );
  const prerequisites = $derived(
    ALL_EDGES.filter((e) => e.dependent_id === conceptId)
      .map((e) => ALL_CONCEPTS.find((c) => c.id === e.prerequisite_id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
  );
  const dependents = $derived(
    ALL_EDGES.filter((e) => e.prerequisite_id === conceptId)
      .map((e) => ALL_CONCEPTS.find((c) => c.id === e.dependent_id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
  );

  const source = $derived(concept?.status==='PINNED_PRODUCER'?PINNED_SNAPSHOT.source_refs.find(r=>r.source_ref_id===concept?.sourceRefId):null);
  function go(e: MouseEvent, path: string): void {
    e.preventDefault();
    appState.navigate(path);
  }
</script>

<div class="container concept-stack">
  {#if !concept}
    <section class="panel unavailable-box" role="alert">
      <span class="badge badge-error">UNKNOWN_CONCEPT</span>
      <h1>{t(appState.locale, 'conceptNotFoundTitle')}</h1>
      <p>{t(appState.locale, 'conceptNotFoundBody')}</p>
      <p class="mono-sm">{appState.locale==="id"?"ID yang diminta: ":"Requested ID: "}{conceptId}</p>
      <a href="/search" class="btn btn-primary" onclick={(e) => go(e, '/search')}>
        {t(appState.locale, 'navSearch')}
      </a>
    </section>
  {:else}
    <nav aria-label={appState.locale==="id"?"Jejak navigasi":"Breadcrumb"} class="breadcrumb mono-sm">
      <a href="/library" onclick={(e) => go(e, '/library')}>{t(appState.locale, 'navLibrary')}</a>
      <span>/</span>
      {#if discipline}
        <a href="/disciplines/{discipline.id}" onclick={(e) => go(e, `/disciplines/${discipline.id}`)}>
          {appState.locale === 'id' ? discipline.idLabel : discipline.en}
        </a>
        <span>/</span>
      {/if}
      <span aria-current="page">{concept.id}</span>
    </nav>

    <section class="panel head-card">
      <div class="badges">
        <code class="badge">{concept.id}</code>
        <span class="badge badge-info">{concept.status}</span>
        <span class="badge badge-warning">L0 · NOASSERTION</span>
        {#if appState.locale === 'id' && concept.idLabel === null}
          <span class="badge badge-warning">{concept.status==='PINNED_PRODUCER'?'Label sumber tidak tersedia · ID stabil':t(appState.locale, 'missingTranslationTag')}</span>
        {/if}
      </div>

      <h1>{appState.locale === 'id' && concept.idLabel ? concept.idLabel : concept.enLabel}</h1>
      <p class="lead">
        {appState.locale === 'id' && concept.summaryId ? concept.summaryId : concept.summaryEn}
      </p>

      <div class="actions">
        <a href="/learning-paths" class="btn btn-primary" onclick={(e) => go(e, `/learning-paths?target=${concept.id}`)}>
          {t(appState.locale, 'navPaths')}
        </a>
        <a href={'/graph?scope='+(concept.status==='PINNED_PRODUCER'?'pinned':'synthetic')+'&focus='+concept.id} class="btn" onclick={(e) => go(e, '/graph?scope='+(concept.status==='PINNED_PRODUCER'?'pinned':'synthetic')+'&focus='+concept.id)}>
          {t(appState.locale, 'navGraph')}
        </a>
      </div>
    </section>

    <div class="rel-grid">
      <section class="panel rel-card" aria-labelledby="prereq-h">
        <h2 id="prereq-h">{t(appState.locale, 'conceptPrerequisites')}</h2>
        {#if prerequisites.length === 0}
          <p class="muted">{t(appState.locale, 'conceptNoPrereqs')}</p>
        {:else}
          <ul class="rel-list">
            {#each prerequisites as p}
              <li>
                <a href="/concepts/{p.id}" onclick={(e) => go(e, `/concepts/${p.id}`)}>
                  <code class="mono-sm">{p.id}</code>
                  <span>{appState.locale === 'id' && p.idLabel ? p.idLabel : p.enLabel}</span>
                </a>
              </li>
            {/each}
          </ul>
        {/if}
      </section>

      <section class="panel rel-card" aria-labelledby="dep-h">
        <h2 id="dep-h">{t(appState.locale, 'conceptDependents')}</h2>
        {#if dependents.length === 0}
          <p class="muted">{t(appState.locale, 'conceptNoDeps')}</p>
        {:else}
          <ul class="rel-list">
            {#each dependents as d}
              <li>
                <a href="/concepts/{d.id}" onclick={(e) => go(e, `/concepts/${d.id}`)}>
                  <code class="mono-sm">{d.id}</code>
                  <span>{appState.locale === 'id' && d.idLabel ? d.idLabel : d.enLabel}</span>
                </a>
              </li>
            {/each}
          </ul>
        {/if}
      </section>
    </div>

    <section class="panel prov-card" aria-labelledby="prov-h">
      <h2 id="prov-h">{t(appState.locale, 'conceptProvenance')}</h2>
      <dl class="prov-dl mono-sm">
        <div>
          <dt>owning_repository</dt>
          <dd>{concept.owningRepository}</dd>
        </div>
        <div>
          <dt>source_ref_id</dt>
          <dd>{concept.sourceRefId}</dd>
        </div>
        <div><dt>repository</dt><dd>{source?.repository ?? t(appState.locale,"sourceUnavailable")}</dd></div>
        <div><dt>raw_sha256</dt><dd>{source?.raw_sha256 ?? t(appState.locale,"sourceUnavailable")}</dd></div>
        <div><dt>manifest_variant</dt><dd>{source?.manifest_variant ?? t(appState.locale,"sourceUnavailable")}</dd></div>
        <div><dt>revision</dt><dd>{source?.revision ?? t(appState.locale,'sourceUnavailable')}</dd></div>
        <div><dt>path</dt><dd>{source?.path ?? t(appState.locale,'sourceUnavailable')}</dd></div>
        <div><dt>git_blob_sha</dt><dd>{source?.git_blob_sha ?? t(appState.locale,'sourceUnavailable')}</dd></div>
        <div><dt>snapshot_sha256</dt><dd>{source ? PINNED_BASELINE.snapshotSha256 : t(appState.locale,'sourceUnavailable')}</dd></div>
        <div>
          <dt>validation_level / license</dt>
          <dd>{PINNED_BASELINE.governance.validation_level} / {PINNED_BASELINE.governance.license}</dd>
        </div>
        <div>
          <dt>independent_scientific_review / rights_review</dt>
          <dd>{PINNED_BASELINE.governance.independent_scientific_review} / {PINNED_BASELINE.governance.rights_review}</dd>
        </div>
      </dl>
    </section>
  {/if}
</div>

<style>
  .concept-stack {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .breadcrumb {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    color: var(--color-on-surface-variant);
  }
  .breadcrumb a {
    color: var(--color-primary);
    text-decoration: none;
  }
  .head-card,
  .rel-card,
  .prov-card,
  .unavailable-box {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }
  .badges,
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .lead,
  .muted {
    color: var(--color-on-surface-variant);
  }
  .rel-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  .rel-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .rel-list a {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    padding: 0.625rem 0.75rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-outline-variant);
    background: var(--color-surface-container);
    text-decoration: none;
    color: inherit;
  }
  .rel-list a:hover {
    border-color: var(--color-primary);
  }
  .prov-dl {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem 1.5rem;
    margin: 0;
  }
  .prov-dl dt {
    color: var(--color-on-surface-variant);
  }
  .prov-dl dd {
    margin: 0.15rem 0 0;
    word-break: break-all;
  }
  @media (max-width: 768px) {
    .rel-grid,
    .prov-dl {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>

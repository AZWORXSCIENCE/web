<script lang="ts">
  import { renderGraphView, PINNED_SNAPSHOT_SHA256, type GraphViewSpec } from '@azworxscience/visualization';
  import { querySyntheticGraph, queryTrustedGraph } from '../lib/api/readOnlyClient';
  import { ALL_CONCEPTS } from '../lib/data/pinnedCatalog';
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';

  let targetConceptId = $state(
    ALL_CONCEPTS.some(c=>c.id===appState.route.query.get('target'))?appState.route.query.get('target')!:'synthetic.aero.orbital-transfer'
  );
  let maxDepth = $state(8);

  const isPinned=$derived(ALL_CONCEPTS.find(c=>c.id===targetConceptId)?.status==='PINNED_PRODUCER');
  const params=$derived({snapshot_sha256:isPinned?PINNED_SNAPSHOT_SHA256:'0'.repeat(64),operation:'learning_order' as const,concept_id:targetConceptId,max_depth:maxDepth,max_results:96,include_target:true});
  const query=$derived(isPinned?queryTrustedGraph(params):{result:querySyntheticGraph(params),proof:undefined});
  const producerResult=$derived(query.result);

  const renderedPath = $derived.by(() => {
    const spec: GraphViewSpec = {
      contract_id: 'visualization.graph-view.v0.1',
      schema_version: '0.1.0',
      data_class: isPinned?'PINNED_PRODUCER':'SYNTHETIC_EDUCATIONAL',
      producer_result: producerResult,
      layout_policy: 'learning_path_sequence',
      edge_direction: 'prerequisite_to_dependent',
      bounds: {
        max_visible_nodes: 250,
        max_visible_edges: 600
      },
      visible_concept_ids: producerResult.ordered_concept_ids,
      visible_edges: producerResult.edges.filter(e=>producerResult.ordered_concept_ids.includes(e.prerequisite_id)&&producerResult.ordered_concept_ids.includes(e.dependent_id)).map((e) => ({
        prerequisite_id: e.prerequisite_id,
        dependent_id: e.dependent_id
      }))
    };
    return renderGraphView(spec,query.proof);
  });

  function conceptLabel(id: string): string {
    const c = ALL_CONCEPTS.find((x) => x.id === id);
    if (!c) return id;
    return appState.locale === 'id' && c.idLabel ? c.idLabel : c.enLabel;
  }

  function go(e: MouseEvent, path: string): void {
    e.preventDefault();
    appState.navigate(path);
  }
</script>

<div class="container paths-stack">
  <div>
    <h1>{t(appState.locale, 'pathsTitle')}</h1>
    <p class="sub">{t(appState.locale, 'pathsSubtitle')}</p>
  </div>

  <div class="panel notice-box" role="note">
    <span class="badge badge-warning">{appState.locale==="id"?"URUTAN STRUKTURAL SAJA":"STRUCTURAL ORDER ONLY"}</span>
    <p>{t(appState.locale, 'pathsNotice')}</p>
  </div>

  <div class="panel controls">
    <div class="field-grow">
      <label class="label-sm" for="lp-target">{t(appState.locale, 'pathsTargetLabel')}</label>
      <select id="lp-target" class="select" bind:value={targetConceptId}>
        {#each ALL_CONCEPTS as c}
          <option value={c.id}>
            {c.id} — {appState.locale === 'id' && c.idLabel ? c.idLabel : c.enLabel}
          </option>
        {/each}
      </select>
    </div>
    <div>
      <label class="label-sm" for="lp-depth">{t(appState.locale, 'pathsDepthLabel')}: {maxDepth}</label>
      <input id="lp-depth" type="range" min="1" max="16" bind:value={maxDepth} />
    </div>
  </div>

  <section class="panel svg-card" aria-label={appState.locale==="id"?"Diagram urutan belajar":"Learning path sequence diagram"}>
    <div class="svg-head">
      <span class="mono-sm">{t(appState.locale, 'graphEdgeDirection')}</span>
      <span class="badge badge-info" data-producer-status={producerResult.status} data-query={producerResult.query_digest}>{producerResult.status} · {renderedPath.result.data_class}</span><span class="badge">{renderedPath.result.render_status}</span>
    </div>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="svg-scroll" role="region" aria-label={appState.locale==='id'?'Grafik yang dapat digulir':'Scrollable graphic'} tabindex="0">
      <svg
        viewBox="0 0 {renderedPath.viewBox.width} {renderedPath.viewBox.height}"
        class="path-svg"
        role="img"
        aria-label={appState.locale==="id"?"Diagram urutan belajar":"Ordered learning path diagram"}
      >
        <defs>
          <marker id="lp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-outline)" />
          </marker>
        </defs>
        {#each renderedPath.edges as edge}
          <path
            data-prerequisite={edge.prerequisite_id} data-dependent={edge.dependent_id} d={edge.pathD}
            fill="none"
            stroke="var(--color-outline)"
            stroke-width="1.75"
            marker-end="url(#lp-arrow)"
          />
        {/each}
        {#each renderedPath.nodes as node, idx}
          <g data-concept-id={node.id} transform="translate({node.x}, {node.y})">
            <rect
              width={node.width}
              height={node.height}
              rx="6"
              fill={node.id === targetConceptId ? 'var(--color-primary-container)' : 'var(--color-surface-low)'}
              stroke={node.id === targetConceptId ? 'var(--color-primary)' : 'var(--color-outline)'}
              stroke-width={node.id === targetConceptId ? '2' : '1'}
            />
            <text x="10" y="21" fill="var(--color-on-surface-variant)" font-size="12" font-family="var(--font-mono)">
              #{idx + 1}
            </text>
            <text x="10" y="40" fill="var(--color-on-surface)" font-size="12" font-family="var(--font-sans)">
              {conceptLabel(node.id).slice(0, 22)}
            </text>
          </g>
        {/each}
      </svg>
    </div>
  </section>

  <section class="panel list-card" aria-labelledby="ordered-alt-h">
    <h2 id="ordered-alt-h">{t(appState.locale, 'pathsOrderedHeading')}</h2>
    <ol class="ordered-list">
      {#each renderedPath.result.accessible_alternative.concept_ids as cid, idx}
        <li data-concept-id={cid}>
          <a href="/concepts/{cid}" onclick={(e) => go(e, `/concepts/${cid}`)}>
            <span class="step-num mono-sm">{String(idx + 1).padStart(2, '0')}</span>
            <div>
              <strong>{conceptLabel(cid)}</strong>
              <div class="mono-sm" style="color: var(--color-on-surface-variant);">{cid}</div>
            </div>
          </a>
        </li>
      {/each}
    </ol>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="data-table-wrap" role="region" aria-label={appState.locale==='id'?'Tabel relasi prasyarat':'Prerequisite edge table'} tabindex="0">
      <table class="data-table"><thead><tr><th>{appState.locale==='id'?'Prasyarat':'Prerequisite'}</th><th>{appState.locale==='id'?'Dependen':'Dependent'}</th></tr></thead><tbody>
      {#each renderedPath.result.accessible_alternative.edge_rows as row}
        <tr data-prerequisite={row.prerequisite_id} data-dependent={row.dependent_id}><td class="mono-sm">{row.prerequisite_id}</td><td class="mono-sm">{row.dependent_id}</td></tr>
      {/each}
      </tbody></table>
    </div>
  </section>
</div>

<style>
  .field-grow, .ordered-list a > * { min-width:0; }
  .paths-stack {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .sub {
    color: var(--color-on-surface-variant);
    margin-top: 0.25rem;
  }
  .notice-box {
    padding: 1rem 1.25rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.875rem;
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
  .svg-card,
  .list-card {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .svg-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .svg-scroll {
    width: 100%;
    overflow-x: auto;
    border: 1px solid var(--color-outline-variant);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }
  .path-svg {
    min-width: 600px;
    width: 100%;
    height: auto;
    display: block;
  }
  .ordered-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .ordered-list a {
    display: flex;
    align-items: center;
    gap: 0.875rem;
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--color-outline-variant);
    background: var(--color-surface-container);
    text-decoration: none;
    color: inherit;
  }
  .ordered-list a:hover {
    border-color: var(--color-primary);
  }
  .step-num {
    width: 32px;
    height: 32px;
    border-radius: var(--radius-sm);
    background: var(--color-primary-container);
    color: var(--color-on-primary-container);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    flex-shrink: 0;
  }
</style>

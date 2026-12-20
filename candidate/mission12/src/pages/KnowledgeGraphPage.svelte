<script lang="ts">
  import {
    renderGraphView,
    FULL_PINNED_QUERY, PINNED_SNAPSHOT_SHA256, replayPinnedQuery,
    type GraphQuerySpec,
    type GraphViewSpec,
    type LayoutPolicy
  } from '@azworxscience/visualization';
  import { buildSyntheticProducerSnapshot, DISCIPLINES } from '../lib/data/atlasFixture';
  import { ALL_CONCEPTS, PINNED_FULL_RESULT } from '../lib/data/pinnedCatalog';
  import { querySyntheticGraph } from '../lib/api/readOnlyClient';
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';

  const syntheticSnapshot = buildSyntheticProducerSnapshot();
  let dataScope = $state<'synthetic'|'pinned'>(appState.route.query.get('scope')==='pinned'?'pinned':'synthetic');
  let disciplineFilter=$state('all');
  let filterText=$state('');
  let focusId=$state(ALL_CONCEPTS.some(c=>c.id===appState.route.query.get('focus'))?appState.route.query.get('focus')??'':'');
  let maxDepth=$state(2);
  const scopeConcepts=$derived(ALL_CONCEPTS.filter(c=>dataScope==='pinned'?c.status==='PINNED_PRODUCER':c.status==='SYNTHETIC_EDUCATIONAL'));
  const proof:GraphQuerySpec=$derived(focusId?{...FULL_PINNED_QUERY,concept_id:focusId, max_depth:maxDepth,include_target:true}:FULL_PINNED_QUERY);
  const producerSnapshot=$derived(dataScope==='pinned'?(focusId?replayPinnedQuery(proof):PINNED_FULL_RESULT):(focusId?querySyntheticGraph({snapshot_sha256:'0'.repeat(64),operation:'learning_order',concept_id:focusId,max_depth:maxDepth,max_results:1000,include_target:true}):syntheticSnapshot));
  const matchingIds=$derived(producerSnapshot.ordered_concept_ids.filter(id=>{
    const c=scopeConcepts.find(x=>x.id===id);
    return c && (disciplineFilter==='all'||c.disciplineId===disciplineFilter) && (!filterText.trim()||id.toLowerCase().includes(filterText.trim().toLowerCase())||c.enLabel.toLowerCase().includes(filterText.trim().toLowerCase())||c.idLabel?.toLowerCase().includes(filterText.trim().toLowerCase()));
  }));
  function resetScope(){focusId='';disciplineFilter='all';filterText='';selectedId=null;maxVisibleNodes=12;resetView();}

  let layoutPolicy = $state<LayoutPolicy>('layered_dag');
  let maxVisibleNodes = $state<number>(12);
  let selectedId = $state<string | null>(appState.route.query.get('focus')??null);
  let zoom = $state<number>(1);
  let panX = $state<number>(0);
  let panY = $state<number>(0);
  let showTable = $state<boolean>(true);

  const graphOutput = $derived.by(() => {
    const visibleIds = matchingIds.slice(0, maxVisibleNodes);
    const visibleSet = new Set(visibleIds);
    const visibleEdges = producerSnapshot.edges
      .filter((e) => visibleSet.has(e.prerequisite_id) && visibleSet.has(e.dependent_id))
      .map((e) => ({ prerequisite_id: e.prerequisite_id, dependent_id: e.dependent_id }));

    const spec: GraphViewSpec = {
      contract_id: 'visualization.graph-view.v0.1',
      schema_version: '0.1.0',
      data_class: dataScope==='pinned'?'PINNED_PRODUCER':'SYNTHETIC_EDUCATIONAL',
      producer_result: producerSnapshot,
      layout_policy: layoutPolicy,
      edge_direction: 'prerequisite_to_dependent',
      bounds: {
        max_visible_nodes: Math.max(1,maxVisibleNodes),
        max_visible_edges: 600
      },
      visible_concept_ids: visibleIds,
      visible_edges: visibleEdges
    };
    return renderGraphView(spec,dataScope==='pinned'?proof:undefined);
  });

  const selectedConcept = $derived(
    selectedId && graphOutput.nodes.some(n=>n.id===selectedId) ? scopeConcepts.find((c) => c.id === selectedId) ?? null : null
  );

  function zoomIn(): void {
    zoom = Math.min(2, Number((zoom + 0.2).toFixed(2)));
    appState.announce(`${appState.locale==='id'?'Perbesaran grafik':'Graph zoom'} ${Math.round(zoom * 100)}%`);
  }

  function zoomOut(): void {
    zoom = Math.max(0.5, Number((zoom - 0.2).toFixed(2)));
    appState.announce(`${appState.locale==='id'?'Perbesaran grafik':'Graph zoom'} ${Math.round(zoom * 100)}%`);
  }

  function resetView(): void {
    zoom = 1;
    panX = 0;
    panY = 0;
    appState.announce(appState.locale==='id'?'Tampilan grafik diatur ulang ke 100%':'Graph viewport reset to 100%');
  }

  function handleCanvasKeydown(e: KeyboardEvent): void {
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoomIn();
    } else if (e.key === '-') {
      e.preventDefault();
      zoomOut();
    } else if (e.key === '0') {
      e.preventDefault();
      resetView();
    } else if (e.key === 'Escape') {
      selectedId = null;
      appState.announce(appState.locale==='id'?'Pilihan simpul dihapus':'Graph node selection cleared');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      panX = Math.max(-graphOutput.viewBox.width,panX-32);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      panX = Math.min(graphOutput.viewBox.width,panX+32);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      panY = Math.max(-graphOutput.viewBox.height,panY-24);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      panY = Math.min(graphOutput.viewBox.height,panY+24);
    }
  }

  function nodeRole(id: string): 'selected' | 'prereq' | 'dependent' | 'default' {
    if (!selectedId) return 'default';
    if (id === selectedId) return 'selected';
    if (graphOutput.edges.some((e) => e.prerequisite_id === id && e.dependent_id === selectedId)) {
      return 'prereq';
    }
    if (graphOutput.edges.some((e) => e.prerequisite_id === selectedId && e.dependent_id === id)) {
      return 'dependent';
    }
    return 'default';
  }

  function labelFor(id: string): string {
    const c = scopeConcepts.find((x) => x.id === id);
    if (!c) return id;
    return appState.locale === 'id' && c.idLabel ? c.idLabel : c.enLabel;
  }

  function go(e: MouseEvent, path: string): void {
    e.preventDefault();
    appState.navigate(path);
  }
</script>

<div class="container graph-stack">
  <div class="page-head">
    <div>
      <h1>{t(appState.locale, 'graphTitle')}</h1>
      <p class="sub">{t(appState.locale, 'graphSubtitle')}</p>
    </div>
    <div class="status-pills" role="status" aria-live="polite">
      <span class="badge badge-info">
        {t(appState.locale, 'graphProducerStatus')}: {graphOutput.result.producer_result?.status}
      </span>
      <span
        class="badge {graphOutput.result.render_status === 'RENDER_OK' ? 'badge-success' : graphOutput.result.render_status === 'RENDER_TRUNCATED' ? 'badge-warning' : 'badge-error'}"
      >
        {t(appState.locale, 'graphRenderStatus')}: {graphOutput.result.render_status}
      </span>
    </div>
  </div>

  <div class="panel toolbar" role="region" aria-label={appState.locale==="id"?"Kontrol grafik":"Graph controls"}>
    <div class="control-group"><label class="label-sm" for="graph-scope">{t(appState.locale,'dataScope')}</label><select id="graph-scope" class="select compact" bind:value={dataScope} onchange={resetScope}><option value="synthetic">SYNTHETIC_EDUCATIONAL</option><option value="pinned">PINNED_PRODUCER</option></select></div>
    <div class="control-group"><label class="label-sm" for="graph-filter">{t(appState.locale,'navSearch')}</label><input class="input" id="graph-filter" type="search" bind:value={filterText}/></div>
    <div class="control-group"><label class="label-sm" for="graph-discipline">{t(appState.locale,'searchDisciplineFilter')}</label><select id="graph-discipline" class="select compact" bind:value={disciplineFilter}><option value="all">{t(appState.locale,'searchAllDisciplines')}</option>{#each DISCIPLINES as d}<option value={d.id}>{appState.locale==='id'?d.idLabel:d.en}</option>{/each}</select></div>
    <div class="control-group"><label class="label-sm" for="graph-focus">{t(appState.locale,'pathsTargetLabel')}</label><select id="graph-focus" class="select compact" bind:value={focusId}><option value="">{t(appState.locale,'scopeAll')}</option>{#each scopeConcepts as c}<option value={c.id}>{c.id}</option>{/each}</select></div>
    <div class="control-group"><label class="label-sm" for="graph-depth">{t(appState.locale,'pathsDepthLabel')}: {maxDepth}</label><input id="graph-depth" type="range" min="0" max="16" bind:value={maxDepth} disabled={!focusId}/></div>
    <div class="control-group">
      <label class="label-sm" for="kg-layout">{t(appState.locale, 'graphLayoutLabel')}</label>
      <select id="kg-layout" class="select compact" bind:value={layoutPolicy}>
        <option value="layered_dag">{t(appState.locale, 'graphLayoutLayered')}</option>
        <option value="discipline_clustered">{t(appState.locale, 'graphLayoutClustered')}</option>
        <option value="learning_path_sequence">{t(appState.locale, 'graphLayoutSequence')}</option>
      </select>
    </div>

    <div class="control-group">
      <label class="label-sm" for="kg-bound">
        {t(appState.locale, 'graphMaxNodes')}: {maxVisibleNodes} / {producerSnapshot.ordered_concept_ids.length}
      </label>
      <input
        id="kg-bound"
        type="range"
        min="1"
        max={Math.max(1,producerSnapshot.ordered_concept_ids.length)}
        bind:value={maxVisibleNodes}
      />
    </div>

    <div class="control-actions">
      <button type="button" class="btn btn-sm" onclick={zoomIn}>{t(appState.locale, 'graphZoomIn')}</button>
      <button type="button" class="btn btn-sm" onclick={zoomOut}>{t(appState.locale, 'graphZoomOut')}</button>
      <button type="button" class="btn btn-sm" onclick={resetView}>{t(appState.locale, 'graphResetView')}</button>
      <button
        type="button"
        class="btn btn-sm"
        aria-pressed={showTable}
        onclick={() => (showTable = !showTable)}
      >
        {t(appState.locale, 'graphToggleTable')}
      </button>
    </div>
  </div>

  <p class="mono-sm" data-snapshot={producerSnapshot.snapshot_sha256} data-query={producerSnapshot.query_digest}>{graphOutput.result.data_class} · {graphOutput.nodes.length} / {producerSnapshot.ordered_concept_ids.length} · {graphOutput.edges.length} / {producerSnapshot.edges.length}</p>
  {#if graphOutput.result.render_status==='RENDER_REJECTED'}<div role="alert" class="panel trunc-banner"><span>RENDER_REJECTED</span><span>{appState.locale==='id'?'Tampilan ditolak oleh validator.'+' ('+(graphOutput.result.diagnostics[0]?.code??'')+')':graphOutput.result.diagnostics[0]?.message}</span></div>{/if}
  {#if graphOutput.result.render_status === 'RENDER_TRUNCATED'}
    <div class="panel trunc-banner" role="status">
      <span class="badge badge-warning">RENDER_TRUNCATED</span>
      <span>{appState.locale==='id'?'Tampilan dibatasi oleh renderer.'+' ('+(graphOutput.result.diagnostics[0]?.code??'')+')':graphOutput.result.diagnostics[0]?.message}</span>
    </div>
  {/if}

  {#if graphOutput.nodes.length===0}<p role="status">{appState.locale==="id"?"Tidak ada simpul yang dapat ditampilkan.":"No nodes to display."}</p>{/if}
  <div class="workspace-grid">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <section
      class="panel canvas-box"
      aria-label={appState.locale==="id"?"Kanvas grafik interaktif. Gunakan tambah, kurang, nol, tombol panah, dan Escape.":"Interactive knowledge graph canvas. Use plus, minus, zero, arrow keys, and Escape."}
      tabindex="0"
      onkeydown={handleCanvasKeydown}
    >
      <div class="canvas-meta mono-sm">
        <span>{t(appState.locale, 'graphEdgeDirection')}</span>
        <span>Zoom: {Math.round(zoom * 100)}% · Layout ID: {graphOutput.result.layout_or_sample_identity.slice(0, 12)}</span>
      </div>

      <div class="svg-viewport">
        <svg
          viewBox="0 0 {graphOutput.viewBox.width} {graphOutput.viewBox.height}"
          class="kg-svg"
          role="group"
          aria-label={appState.locale==="id"?"Grafik prasyarat berarah":"Directed prerequisite knowledge graph"}
        >
          <defs>
            <marker id="kg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--color-outline)" />
            </marker>
          </defs>
          <g transform="translate({panX}, {panY}) scale({zoom})">
            {#each graphOutput.edges as edge}
              <path
                data-prerequisite={edge.prerequisite_id} data-dependent={edge.dependent_id} d={edge.pathD}
                fill="none"
                stroke={selectedId === edge.prerequisite_id || selectedId === edge.dependent_id ? 'var(--color-primary)' : 'var(--color-outline)'}
                stroke-width={selectedId === edge.prerequisite_id || selectedId === edge.dependent_id ? '2.25' : '1.25'}
                stroke-dasharray={selectedId === edge.prerequisite_id || selectedId === edge.dependent_id ? undefined : '4 2'}
                marker-end="url(#kg-arrow)"
              />
            {/each}

            {#each graphOutput.nodes as node}
              <g
                transform="translate({node.x}, {node.y})"
                class="kg-node" data-concept-id={node.id}
                role="button"
                tabindex="0"
                aria-pressed={nodeRole(node.id) === 'selected'}
                aria-label="{labelFor(node.id)} ({node.id}), role: {nodeRole(node.id)}"
                onclick={() => (selectedId = node.id)}
                onkeydown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    selectedId = node.id;
                  }
                }}
              >
                <rect
                  width={node.width}
                  height={node.height}
                  rx="6"
                  fill={nodeRole(node.id) === 'selected'
                    ? 'var(--color-primary-container)'
                    : 'var(--color-surface-low)'}
                  stroke={nodeRole(node.id) === 'selected'
                    ? 'var(--color-primary)'
                    : nodeRole(node.id) === 'prereq'
                      ? 'var(--color-info)'
                      : nodeRole(node.id) === 'dependent'
                        ? 'var(--color-success)'
                        : 'var(--color-outline)'}
                  stroke-width={nodeRole(node.id) === 'selected' ? '2.25' : '1.25'}
                  stroke-dasharray={nodeRole(node.id) === 'prereq' ? '6 3' : undefined}
                />
                <text x="10" y="20" fill="var(--color-on-surface-variant)" font-size="12" font-family="var(--font-mono)">
                  {nodeRole(node.id) === 'selected' ? '● SEL' : nodeRole(node.id) === 'prereq' ? '← PRE' : nodeRole(node.id) === 'dependent' ? '→ DEP' : '○'} {node.id.split('.').slice(-1)[0]}
                </text>
                <text x="10" y="40" fill="var(--color-on-surface)" font-size="12" font-family="var(--font-sans)">
                  {labelFor(node.id).slice(0, 22)}
                </text>
              </g>
            {/each}
          </g>
        </svg>
      </div>
    </section>

    <aside class="panel inspector" aria-label={t(appState.locale, 'graphInspectorTitle')}>
      <h2>{t(appState.locale, 'graphInspectorTitle')}</h2>
      {#if !selectedConcept}
        <p class="sub">{t(appState.locale, 'graphSelectPrompt')}</p>
      {:else}
        <code class="badge">{selectedConcept.id}</code>
        <h3>{labelFor(selectedConcept.id)}</h3>
        <p class="sub">
          {appState.locale === 'id' && selectedConcept.summaryId
            ? selectedConcept.summaryId
            : selectedConcept.summaryEn}
        </p>
        <div class="inspector-meta mono-sm">
          <div>data_class: {graphOutput.result.data_class}</div>
          <div>validation: L0 · NOASSERTION</div>
        </div>
        <a
          href="/concepts/{selectedConcept.id}"
          class="btn btn-primary btn-sm"
          onclick={(e) => go(e, `/concepts/${selectedConcept.id}`)}
        >
          {appState.locale==="id"?"Buka detail konsep →":"Open Concept Detail →"}
        </a>
      {/if}
    </aside>
  </div>

  {#if showTable}
    <section class="panel table-card" aria-labelledby="kg-table-h">
      <h2 id="kg-table-h">{t(appState.locale, 'graphToggleTable')}</h2>
      <ul class="visible-node-list">
        {#each graphOutput.result.accessible_alternative.concept_ids as id}
          <li data-concept-id={id}><button type="button" class="btn btn-sm" aria-pressed={selectedId === id} onclick={() => selectedId = id}>{labelFor(id)} · {id}</button></li>
        {/each}
      </ul>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="data-table-wrap" role="region" aria-label={appState.locale==='id'?'Tabel data yang dapat digulir':'Scrollable data table'} tabindex="0">
        <table class="data-table">
          <thead>
            <tr>
              <th>{appState.locale==="id"?"ID prasyarat":"Prerequisite ID"}</th>
              <th>{appState.locale==="id"?"Arah":"Direction"}</th>
              <th>{appState.locale==="id"?"ID dependen":"Dependent ID"}</th>
            </tr>
          </thead>
          <tbody>
            {#if graphOutput.result.accessible_alternative.edge_rows.length === 0}
              <tr>
                <td colspan="3">{appState.locale==="id"?"Tidak ada relasi berarah dalam batas tampilan.":"No visible directed edges in current bound."}</td>
              </tr>
            {:else}
              {#each graphOutput.result.accessible_alternative.edge_rows as row}
                <tr data-prerequisite={row.prerequisite_id} data-dependent={row.dependent_id}>
                  <td class="mono-sm">{row.prerequisite_id}</td>
                  <td class="mono-sm">{appState.locale==="id"?"prasyarat → dependen":"prerequisite → dependent"}</td>
                  <td class="mono-sm">{row.dependent_id}</td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
    </section>
  {/if}
</div>

<style>
  .visible-node-list { display:flex; flex-wrap:wrap; gap:0.5rem; list-style:none; margin:0; padding:0; }
  .visible-node-list li { min-width:0; max-width:100%; }
  .control-group { min-width:0; max-width:100%; }
  .graph-stack {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }
  .page-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
  }
  .status-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .sub {
    color: var(--color-on-surface-variant);
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }
  .toolbar {
    padding: 1rem;
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-end;
    justify-content: space-between;
  }
  .control-group {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  .label-sm {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-on-surface-variant);
  }
  .compact {
    width: auto;
    min-height: 32px;
    padding: 0.25rem 0.625rem;
  }
  .control-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .trunc-banner {
    padding: 0.75rem 1rem;
    border-color: var(--color-warning);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.625rem;
    font-size: 0.875rem;
  }
  .workspace-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 1rem;
    align-items: start;
  }
  .canvas-box {
    padding: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .canvas-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    color: var(--color-on-surface-variant);
  }
  .svg-viewport {
    width: 100%;
    overflow: auto;
    border: 1px solid var(--color-outline-variant);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    max-height: 520px;
  }
  .kg-svg {
    min-width: 640px;
    width: 100%;
    height: auto;
    display: block;
  }
  .kg-node {
    cursor: pointer;
  }
  .inspector {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .inspector-meta {
    color: var(--color-on-surface-variant);
    padding-top: 0.5rem;
    border-top: 1px solid var(--color-outline-variant);
  }
  .table-card {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }
  @media (max-width: 1024px) {
    .workspace-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>

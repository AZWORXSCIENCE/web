<script lang="ts">
  import {
    renderPlotSpec,
    type AllowlistedFunctionId,
    type AllowlistedPlotSpec,
    type DeclarativePlotSpec, type ChartType
  } from '@azworxscience/visualization';
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';

  type VizMode = 'math' | 'graph' | 'stat' | 'declarative' | 'vector' | 'path';
  let activeMode = $state<VizMode>('math');
  let declarativeChart = $state<ChartType>('line');
  const charts: ChartType[] = ['line','scatter','bar','histogram','vector_2d','discrete_sequence','synthetic_distribution'];

  // Allowlisted math parameters
  let fnId = $state<AllowlistedFunctionId>('sin');
  let xMin = $state(-6);
  let xMax = $state(6);
  let samplingCount = $state(60);
  let paramA = $state(1);
  let paramB = $state(0.5);
  let paramC = $state(0);
  let amplitude = $state(1.5);
  let frequency = $state(1);
  let phase = $state(0);
  let offset = $state(0);

  function resetParams(): void {
    fnId = 'sin';
    xMin = -6;
    xMax = 6;
    samplingCount = 60;
    paramA = 1;
    paramB = 0.5;
    paramC = 0;
    amplitude = 1.5;
    frequency = 1;
    phase = 0;
    offset = 0;
  }

  const plotSpec = $derived.by(() => {
    if (activeMode === 'math') {
      const parameters =
        fnId === 'linear'
          ? { a: paramA, b: paramB }
          : fnId === 'quadratic'
            ? { a: paramA, b: paramB, c: paramC }
            : { amplitude, frequency, phase, offset };
      const spec: AllowlistedPlotSpec = {
        contract_id: 'visualization.plot-spec.v0.1',
        schema_version: '0.1.0',
        epistemic_label: 'SYNTHETIC_EDUCATIONAL',
        plot_mode: 'allowlisted_function',
        chart_type: 'line',
        function_id: fnId,
        domain: { x_min: xMin, x_max: xMax },
        parameters,
        sampling_count: samplingCount,
        x_axis: { label: 'x', unit: fnId === 'sin' || fnId === 'cos' ? 'rad' : '1' },
        y_axis: { label: 'f(x)', unit: '1' },
        series_label:
          fnId === 'linear'
            ? `y = ${paramA}x + ${paramB}`
            : fnId === 'quadratic'
              ? `y = ${paramA}x² + ${paramB}x + ${paramC}`
              : `y = ${amplitude} ${fnId}(${frequency}x + ${phase}) + ${offset}`
      };
      return spec;
    }

    if (activeMode === 'stat') {
      const spec: DeclarativePlotSpec = {
        contract_id: 'visualization.plot-spec.v0.1',
        schema_version: '0.1.0',
        epistemic_label: 'SYNTHETIC_EDUCATIONAL',
        plot_mode: 'declarative_samples',
        chart_type: 'histogram',
        declarative_points: [
          { x: -3, y: 0.04 },
          { x: -2, y: 0.14 },
          { x: -1, y: 0.31 },
          { x: 0, y: 0.4 },
          { x: 1, y: 0.31 },
          { x: 2, y: 0.14 },
          { x: 3, y: 0.04 }
        ],
        x_axis: { label: appState.locale==='id'?'Bin simpangan baku':'Standard deviation bin', unit: 'σ' },
        y_axis: { label: appState.locale==='id'?'Kepadatan sintetis':'Synthetic density', unit: '1' },
        series_label: appState.locale==='id'?'Bin kepadatan normal sintetis':'Synthetic normal density bins'
      };
      return spec;
    }

    if (activeMode === 'vector') {
      const spec: DeclarativePlotSpec = {
        contract_id: 'visualization.plot-spec.v0.1',
        schema_version: '0.1.0',
        epistemic_label: 'SYNTHETIC_EDUCATIONAL',
        plot_mode: 'declarative_samples',
        chart_type: 'vector_2d',
        declarative_points: [
          { x: 0, y: 0 },
          { x: 3, y: 2 },
          { x: 1, y: 4 },
          { x: 4, y: 6 }
        ],
        x_axis: { label: 'Vx', unit: 'm/s' },
        y_axis: { label: 'Vy', unit: 'm/s' },
        series_label: appState.locale==='id'?'Vektor resultan 2D sintetis':'Synthetic 2D resultant vectors'
      };
      return spec;
    }

    // Declarative chart with explicit null y-gap (exercises VIZ-05 & VIZ-07)
    const spec: DeclarativePlotSpec = {
      contract_id: 'visualization.plot-spec.v0.1',
      schema_version: '0.1.0',
      epistemic_label: 'SYNTHETIC_EDUCATIONAL',
      plot_mode: 'declarative_samples',
      chart_type: declarativeChart,
      declarative_points: [
        { x: 0, y: 1.0 },
        { x: 1, y: 2.2 },
        { x: 2, y: 3.1 },
        { x: 3, y: null },
        { x: 4, y: 2.8 },
        { x: 5, y: 4.0 }
      ],
      x_axis: { label: appState.locale==='id'?'Langkah':'Step', unit: 's' },
      y_axis: { label: appState.locale==='id'?'Pembacaan sintetis':'Synthetic reading', unit: 'unit' },
      series_label: appState.locale==='id'?'Deret deklaratif dengan celah null pada x=3':'Declarative series with explicit null gap at x=3'
    };
    return spec;
  });

  const plotOutput = $derived(renderPlotSpec(plotSpec));
  const chartType = $derived(plotSpec.chart_type);
  const description = $derived(appState.locale==='id'?(plotOutput.result.render_status==='RENDER_REJECTED'?'Spesifikasi ditolak: '+plotOutput.result.diagnostics[0]?.code:chartType+' · '+plotOutput.points.length+' sampel · '+plotOutput.points.filter(p=>p.y===null).length+' celah null. '+plotSpec.x_axis.label+' ('+plotSpec.x_axis.unit+') / '+plotSpec.y_axis.label+' ('+plotSpec.y_axis.unit+')'):plotOutput.result.accessible_alternative.description);
  const zeroY = $derived(plotOutput.viewBox.padTop + (1 - (0 - plotOutput.yDomain[0]) / (plotOutput.yDomain[1] - plotOutput.yDomain[0])) * (plotOutput.viewBox.height - plotOutput.viewBox.padTop - plotOutput.viewBox.padBottom));
  const zeroX = $derived(plotOutput.viewBox.padLeft + (0 - plotOutput.xDomain[0]) / (plotOutput.xDomain[1] - plotOutput.xDomain[0]) * (plotOutput.viewBox.width - plotOutput.viewBox.padLeft - plotOutput.viewBox.padRight));
  function go(e: MouseEvent, path: string): void {
    e.preventDefault();
    appState.navigate(path);
  }
</script>

<div class="container viz-stack">
  <div class="page-head">
    <div>
      <h1>{t(appState.locale, 'vizTitle')}</h1>
      <p class="sub">{t(appState.locale, 'vizSubtitle')}</p>
    </div>
    <span class="badge badge-info">SYNTHETIC_EDUCATIONAL · {plotOutput.result.render_status}</span>
  </div>

  <div class="panel mode-tabs" role="group" aria-label={appState.locale==="id"?"Mode visualisasi":"Visualization modes"}>
    <button type="button" class="btn btn-sm {activeMode === 'math' ? 'active' : ''}" aria-pressed={activeMode === 'math'} onclick={() => (activeMode = 'math')}>
      {t(appState.locale, 'vizModeMath')}
    </button>
    <button type="button" class="btn btn-sm {activeMode === 'declarative' ? 'active' : ''}" aria-pressed={activeMode === 'declarative'} onclick={() => (activeMode = 'declarative')}>
      {t(appState.locale, 'vizModeDecl')}
    </button>
    <button type="button" class="btn btn-sm {activeMode === 'stat' ? 'active' : ''}" aria-pressed={activeMode === 'stat'} onclick={() => (activeMode = 'stat')}>
      {t(appState.locale, 'vizModeStat')}
    </button>
    <button type="button" class="btn btn-sm {activeMode === 'vector' ? 'active' : ''}" aria-pressed={activeMode === 'vector'} onclick={() => (activeMode = 'vector')}>
      {t(appState.locale, 'vizModeVector')}
    </button>
    <a href="/graph" class="btn btn-sm" onclick={(e) => go(e, '/graph')}>
      {t(appState.locale, 'vizModeGraph')} →
    </a>
    <a href="/learning-paths" class="btn btn-sm" onclick={(e) => go(e, '/learning-paths')}>
      {t(appState.locale, 'vizModePath')} →
    </a>
  </div>

  <div class="viz-grid">
    <section class="panel plot-card" aria-label={appState.locale==="id"?"Grafik SVG terbatas":"Bounded SVG plot"}>
      <div class="plot-head">
        <strong>{plotOutput.result.accessible_alternative.title}</strong>
        <span class="mono-sm" style="color: var(--color-on-surface-variant);">
          digest: {plotOutput.result.input_digest.slice(0, 12)}
        </span>
      </div>

      {#if plotOutput.result.render_status === 'RENDER_REJECTED'}
        <div class="well error-well" role="alert">
          <span class="badge badge-error">RENDER_REJECTED</span>
          <p>{description}</p>
        </div>
      {:else}
        <div class="mono-sm plot-labels"><span data-axis="x">{plotSpec.x_axis.label} ({plotSpec.x_axis.unit})</span><span data-axis="y">{plotSpec.y_axis.label} ({plotSpec.y_axis.unit})</span><span data-series>{plotSpec.series_label}</span></div>
        <svg
          viewBox="0 0 {plotOutput.viewBox.width} {plotOutput.viewBox.height}"
          class="plot-svg"
          role="img"
          aria-label={description}
        >
          <!-- Plot frame & axes -->
          <rect
            x={plotOutput.viewBox.padLeft}
            y={plotOutput.viewBox.padTop}
            width={plotOutput.viewBox.width - plotOutput.viewBox.padLeft - plotOutput.viewBox.padRight}
            height={plotOutput.viewBox.height - plotOutput.viewBox.padTop - plotOutput.viewBox.padBottom}
            fill="var(--color-surface)"
            stroke="var(--color-outline-variant)"
            stroke-width="1"
          />

          {#if chartType === 'histogram' || chartType === 'bar'}
            {#each plotOutput.scaledPoints as pt}
              {#if pt.sy !== null}
                <rect data-x={pt.x} data-y={pt.y}
                  x={pt.sx - 18}
                  y={Math.min(pt.sy, zeroY)}
                  width="36"
                  height={Math.abs(zeroY - pt.sy)}
                  fill="var(--color-secondary)"
                  opacity="0.75"
                />
              {/if}
            {/each}
          {:else if chartType === 'vector_2d'}
            <defs><marker id="vector-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="var(--color-primary)"/></marker></defs>
            {#each plotOutput.scaledPoints as pt}
              {#if pt.sy !== null && (pt.x !== 0 || pt.y !== 0)}
                <line data-x={pt.x} data-y={pt.y} x1={zeroX} y1={zeroY} x2={pt.sx} y2={pt.sy} stroke="var(--color-primary)" stroke-width="2.25" marker-end="url(#vector-arrow)"/>
              {/if}
            {/each}
          {:else}
            {#if chartType === 'line' || chartType === 'synthetic_distribution'}
            {#each plotOutput.segments as seg}
              <polyline
                fill="none"
                stroke="var(--color-primary)"
                stroke-width="2.25"
                points={seg.polyline}
              />
            {/each}
            {/if}
            {#each plotOutput.scaledPoints as pt}
              {#if pt.sy !== null}
                <circle data-x={pt.x} data-y={pt.y} cx={pt.sx} cy={pt.sy} r="3.5" fill="var(--color-secondary)" />
              {/if}
            {/each}
          {/if}

          <text
            x={plotOutput.viewBox.width / 2}
            y={plotOutput.viewBox.height - 14}
            text-anchor="middle"
            fill="var(--color-on-surface-variant)"
            font-size="12"
            font-family="var(--font-mono)"
          >
            x ∈ [{plotOutput.xDomain[0].toFixed(2)}, {plotOutput.xDomain[1].toFixed(2)}]
          </text>
        </svg>
        <p class="mono-sm">{description}</p>
        {#if activeMode === 'declarative'}<p class="mono-sm">{t(appState.locale, 'vizGapNote')}</p>{/if}
      {/if}
    </section>

    <aside class="panel controls-panel" aria-label={appState.locale==="id"?"Parameter grafik":"Plot parameters"}>
      {#if activeMode === 'math'}
        <label class="label-sm" for="viz-fn">{t(appState.locale, 'vizFunction')}</label>
        <select id="viz-fn" class="select" bind:value={fnId}>
          <option value="linear">linear (y = ax + b)</option>
          <option value="quadratic">quadratic (y = ax² + bx + c)</option>
          <option value="sin">sin (y = A·sin(ωx + φ) + d)</option>
          <option value="cos">cos (y = A·cos(ωx + φ) + d)</option>
        </select>

        <div class="two-col">
          <div>
            <label class="label-sm" for="viz-xmin">x_min (−100..100)</label>
            <input id="viz-xmin" class="input" type="number" min="-100" max="100" bind:value={xMin} />
          </div>
          <div>
            <label class="label-sm" for="viz-xmax">x_max (−100..100)</label>
            <input id="viz-xmax" class="input" type="number" min="-100" max="100" bind:value={xMax} />
          </div>
        </div>

        <label class="label-sm" for="viz-samples">{t(appState.locale, 'vizSamples')}: {samplingCount}</label>
        <input id="viz-samples" type="range" min="2" max="200" bind:value={samplingCount} />

        {#if fnId === 'linear' || fnId === 'quadratic'}
          <div class="two-col">
            <div>
              <label class="label-sm" for="viz-a">a</label>
              <input id="viz-a" class="input" type="number" step="0.5" min="-100" max="100" bind:value={paramA} />
            </div>
            <div>
              <label class="label-sm" for="viz-b">b</label>
              <input id="viz-b" class="input" type="number" step="0.5" min="-100" max="100" bind:value={paramB} />
            </div>
          </div>
          {#if fnId === 'quadratic'}
            <label class="label-sm" for="viz-c">c</label>
            <input id="viz-c" class="input" type="number" step="0.5" min="-100" max="100" bind:value={paramC} />
          {/if}
        {:else}
          <div class="two-col">
            <div>
              <label class="label-sm" for="viz-amp">{appState.locale==="id"?"amplitudo":"amplitude"}</label>
              <input id="viz-amp" class="input" type="number" step="0.25" min="-100" max="100" bind:value={amplitude} />
            </div>
            <div>
              <label class="label-sm" for="viz-freq">{appState.locale==="id"?"frekuensi":"frequency"}</label>
              <input id="viz-freq" class="input" type="number" step="0.25" min="-100" max="100" bind:value={frequency} />
            </div>
          </div>
          <div class="two-col">
            <div>
              <label class="label-sm" for="viz-phase">{appState.locale==="id"?"fase (rad)":"phase (rad)"}</label>
              <input id="viz-phase" class="input" type="number" step="0.25" min="-100" max="100" bind:value={phase} />
            </div>
            <div>
              <label class="label-sm" for="viz-off">{appState.locale==="id"?"ofset":"offset"}</label>
              <input id="viz-off" class="input" type="number" step="0.25" min="-100" max="100" bind:value={offset} />
            </div>
          </div>
        {/if}

        <button type="button" class="btn" onclick={resetParams}>{t(appState.locale, 'vizResetParams')}</button>
      {:else}
        {#if activeMode === 'declarative'}<label for="viz-chart" class="label-sm">{appState.locale==='id'?'Jenis grafik':'Chart type'}</label><select id="viz-chart" class="select" bind:value={declarativeChart}>{#each charts as chart}<option value={chart}>{chart}</option>{/each}</select>{/if}
        <p class="sub">{description}</p>
      {/if}
    </aside>
  </div>

  <section class="panel table-card" aria-labelledby="viz-table-h">
    <h2 id="viz-table-h">{t(appState.locale, 'vizSyncTable')}</h2>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="data-table-wrap" role="region" aria-label={appState.locale==='id'?'Tabel data yang dapat digulir':'Scrollable data table'} tabindex="0">
      <table class="data-table">
        <thead>
          <tr>
            <th>#</th>
            <th>x</th>
            <th>y</th>
          </tr>
        </thead>
        <tbody>
          {#each plotOutput.result.accessible_alternative.point_rows as pt, idx}
            <tr data-x={pt.x} data-y={pt.y === null ? "null" : pt.y}>
              <td class="mono-sm">{idx + 1}</td>
              <td class="mono-sm">{pt.x}</td>
              <td class="mono-sm">{pt.y === null ? (appState.locale==='id'?'null (celah)':'null (gap)') : pt.y}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>
</div>

<style>
  .viz-stack {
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
  .sub {
    color: var(--color-on-surface-variant);
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }
  .mode-tabs {
    padding: 0.75rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .viz-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 1rem;
    align-items: start;
  }
  .plot-card,
  .controls-panel,
  .table-card {
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .plot-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
  }
  .plot-labels { display:flex; flex-wrap:wrap; gap:.5rem 1rem; }
  .plot-svg {
    width: 100%;
    height: auto;
    display: block;
  }
  .error-well {
    padding: 1rem;
    border-color: var(--color-error);
  }
  .label-sm {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-on-surface-variant);
  }
  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }
  @media (max-width: 1024px) {
    .viz-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>

<script lang="ts">
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';

  import { scenarios,runScenario } from '../lib/api/auditScenarios';
  let selected = $state('OK');
  const actual = $derived(runScenario(selected));
  const layers = [
    {
      layer: 'Producer (Dataset & Schema Origin)', layerId: 'Producer (Asal Dataset dan Skema)',
      badgeClass: 'badge-info',
      states: [
        { code: 'OK', desc: 'Valid schema & pinned identity with matching records.', descId: 'Skema valid, identitas terkunci dan rekaman sesuai.' },
        { code: 'OK_EMPTY', desc: 'Valid query completed with zero matching concepts.', descId: 'Kueri valid tanpa konsep yang cocok.' },
        { code: 'OK_TRUNCATED', desc: 'Producer capped matches at max_results or max_depth.', descId: 'Producer membatasi hasil sesuai max_results atau max_depth.' },
        { code: 'UNKNOWN_CONCEPT', desc: 'Requested concept_id does not exist in snapshot.', descId: 'concept_id tidak ada dalam snapshot.' },
        { code: 'INVALID_INPUT', desc: 'Query parameter violates OpenAPI bounds.', descId: 'Parameter kueri melanggar batas OpenAPI.' },
        { code: 'INVALID_SNAPSHOT', desc: 'snapshot_sha256 does not match pinned baseline.', descId: 'snapshot_sha256 tidak sesuai baseline terkunci.' },
        { code: 'UNSUPPORTED_SCHEMA', desc: 'Producer schema contract_id/version unsupported.', descId: 'Versi atau contract_id skema producer tidak didukung.' },
        { code: 'INTERNAL_VALIDATION_ERROR', desc: 'Upstream invariant check failed.', descId: 'Pemeriksaan invarian upstream gagal.' }
      ]
    },
    {
      layer: 'Transport (Fetch & Query Resolution)', layerId: 'Transport (Pengambilan dan Resolusi Kueri)',
      badgeClass: 'badge-warning',
      states: [
        { code: 'LOADING', desc: 'Local adapter request in progress.', descId: 'Permintaan adapter lokal sedang diproses.' },
        { code: 'OFFLINE', desc: 'Local endpoint unreachable; inert fixture boundary active.', descId: 'Endpoint lokal tidak tersedia; fixture inert tetap terpisah.' },
        { code: 'STALE', desc: 'Local snapshot superseded by newer pinned digest.', descId: 'Snapshot lokal telah digantikan digest terkunci yang lebih baru.' },
        { code: 'MISSING', desc: 'Requested metadata record absent from fixture.', descId: 'Rekaman metadata yang diminta tidak tersedia.' },
        { code: 'TRANSPORT_ERROR', desc: 'Loopback request failed without overwriting producer status.', descId: 'Permintaan loopback gagal tanpa menimpa status producer.' },
        { code: 'REJECTED', desc: 'Non-GET mutation or invalid route rejected.', descId: 'Mutasi non-GET atau rute tidak valid ditolak.' }
      ]
    },
    {
      layer: 'Rendering (Client Viewport & Bounds)', layerId: 'Rendering (Viewport dan Batas Klien)',
      badgeClass: 'badge-error',
      states: [
        { code: 'RENDER_OK', desc: 'Bounded SVG + synchronized accessible table rendered.', descId: 'SVG terbatas dan tabel alternatif sinkron berhasil ditampilkan.' },
        { code: 'RENDER_TRUNCATED', desc: 'Renderer clipped visible nodes/edges below producer count.', descId: 'Renderer membatasi node atau edge tampak di bawah jumlah producer.' },
        { code: 'RENDER_REJECTED', desc: 'Fail-closed rejection (oversize, duplicate key, invalid spec).', descId: 'Penolakan tertutup: ukuran berlebih, kunci ganda, atau spesifikasi invalid.' },
        { code: 'RENDER_ERROR', desc: 'Safe diagnostic fallback rendered without partial graphic.', descId: 'Diagnostik aman tanpa grafik parsial.' }
      ]
    }
  ];
</script>

<div class="container states-stack">
  <div>
    <h1>{t(appState.locale, 'statesTitle')}</h1>
    <p class="sub">{t(appState.locale, 'statesSubtitle')}</p>
  </div>

  <section class="panel layer-card" aria-labelledby="scenario-heading">
    <h2 id="scenario-heading">{appState.locale==='id'?'Uji skenario kontrak lokal':'Local contract scenario check'}</h2>
    <p>{appState.locale==='id'?'Fixture sintetis yang terpisah; tidak mengubah katalog aktual. LOADING, OFFLINE, dan TRANSPORT_ERROR adalah simulasi transport.':'Separate synthetic fixtures; never mutate the actual catalog. LOADING, OFFLINE and TRANSPORT_ERROR are simulated transport conditions.'}</p>
    <label for="scenario-select">{appState.locale==='id'?'Skenario':'Scenario'}</label>
    <select id="scenario-select" class="select" bind:value={selected}>{#each scenarios as key}<option value={key}>{key}</option>{/each}</select>
    <div role="status" aria-live="polite" data-scenario={selected} data-producer={actual.producer??''} data-renderer={actual.renderer??''} data-transport={actual.transport??''} data-nodes={actual.nodes} data-edges={actual.edges} data-points={actual.points}>
      <p class="mono-sm">{appState.locale==='id'?'Transport':'Transport'}: {actual.transport??'—'} · Producer: {actual.producer??'—'} · Renderer: {actual.renderer??'—'}</p>
      <p>{appState.locale==='id'?'Simpul / relasi / titik':'Nodes / edges / points'}: {actual.nodes} / {actual.edges} / {actual.points}</p>
      {#if actual.diagnostic}<p class="mono-sm">{actual.diagnostic}</p>{/if}
    </div>
  </section>

  {#each layers as group}
    <section class="panel layer-card">
      <h2>{appState.locale==='id'?group.layerId:group.layer}</h2>
      <div class="state-grid">
        {#each group.states as s}
          <div class="well state-item">
            <span class="badge {group.badgeClass}">{s.code}</span>
            <p class="desc">{appState.locale==='id'?s.descId:s.desc}</p>
          </div>
        {/each}
      </div>
    </section>
  {/each}
</div>

<style>
  .states-stack {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  .sub {
    color: var(--color-on-surface-variant);
    margin-top: 0.25rem;
  }
  .layer-card {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .state-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.75rem;
  }
  .state-item {
    padding: 0.875rem;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
  .desc {
    font-size: 0.8125rem;
    color: var(--color-on-surface-variant);
  }
  @media (max-width: 1024px) {
    .state-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  @media (max-width: 600px) {
    .state-grid {
      grid-template-columns: 1fr;
    }
  }
</style>

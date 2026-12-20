<script lang="ts">
  import { PINNED_BASELINE, SYNTHETIC_DATA_CORRECTIONS } from '../lib/data/atlasFixture';
  import { t } from '../lib/i18n/translations';
  import { appState } from '../lib/stores/appState.svelte';
</script>

<div class="container prov-stack">
  <div>
    <h1>{t(appState.locale, 'provTitle')}</h1>
    <p class="sub">{t(appState.locale, 'provSubtitle')}</p>
  </div>

  <section class="panel card" aria-labelledby="gov-h">
    <h2 id="gov-h">{t(appState.locale, 'provContractTitle')}</h2>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="data-table-wrap" role="region" aria-label={appState.locale==='id'?'Tabel data yang dapat digulir':'Scrollable data table'} tabindex="0">
      <table class="data-table">
        <thead>
          <tr>
            <th>{appState.locale==="id"?"Kolom":"Field"}</th>
            <th>{appState.locale==="id"?"Nilai terkunci":"Pinned Value"}</th>
          </tr>
        </thead>
        <tbody class="mono-sm">
          <tr><td>validation_level</td><td>{PINNED_BASELINE.governance.validation_level}</td></tr>
          <tr><td>license</td><td>{PINNED_BASELINE.governance.license}</td></tr>
          <tr><td>independent_scientific_review</td><td>{PINNED_BASELINE.governance.independent_scientific_review}</td></tr>
          <tr><td>rights_review</td><td>{PINNED_BASELINE.governance.rights_review}</td></tr>
          <tr><td>independent_security_review</td><td>{PINNED_BASELINE.governance.independent_security_review}</td></tr>
          <tr><td>visualization CONTRACT_PROPOSAL.json SHA-256</td><td>{PINNED_BASELINE.contractProposalSha256}</td></tr>
          <tr><td>knowledge-graph snapshot_sha256 (pinned baseline)</td><td>{PINNED_BASELINE.snapshotSha256}</td></tr>
          <tr><td>api pinned ref</td><td>{PINNED_BASELINE.apiCommit}</td></tr>
          <tr><td>knowledge-graph pinned ref</td><td>{PINNED_BASELINE.kgCommit}</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <section class="panel card" aria-labelledby="corr-h">
    <h2 id="corr-h">{t(appState.locale, 'provCorrectionsTitle')}</h2>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="data-table-wrap" role="region" aria-label={appState.locale==='id'?'Tabel data yang dapat digulir':'Scrollable data table'} tabindex="0">
      <table class="data-table">
        <thead>
          <tr>
            <th>{appState.locale==="id"?"Layar Stitch":"Stitch Screens"}</th>
            <th>{appState.locale==="id"?"Token tidak konsisten":"Inconsistent Token"}</th>
            <th>{appState.locale==="id"?"ID kontrak ternormalisasi":"Normalized Contract ID"}</th>
            <th>{appState.locale==="id"?"Alasan kontrak":"Contract Rationale"}</th>
          </tr>
        </thead>
        <tbody>
          {#each SYNTHETIC_DATA_CORRECTIONS as row}
            <tr>
              <td class="mono-sm">{row.screen}</td>
              <td class="mono-sm">{row.legacyToken}</td>
              <td class="mono-sm">{row.normalizedId}</td>
              <td>{appState.locale==="id"?["Kontrak memerlukan pengenal titik huruf kecil dan namespace synthetic.*.","Titik akhir yang tidak valid dihapus.","Slug dan prefiks disiplin diseragamkan pada seluruh layar.","Segmen angka yang tidak valid diganti dengan slug alfabetis."][SYNTHETIC_DATA_CORRECTIONS.indexOf(row)]:row.reason}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>
</div>

<style>
  .prov-stack {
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
    gap: 1rem;
  }
  td {
    word-break: break-word;
  }
</style>

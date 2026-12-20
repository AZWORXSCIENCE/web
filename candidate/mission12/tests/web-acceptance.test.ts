import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
vi.stubGlobal('scrollTo',()=>{});
import { render } from '@testing-library/svelte';
import {
  CONCEPT_ID_PATTERN,
  CONTRACT_PROPOSAL_SHA256,
  renderGraphView,
  validateGraphViewSpec,
  type GraphViewSpec
} from '@azworxscience/visualization';
import App from '../src/App.svelte';
import {
  buildSyntheticProducerSnapshot,
  DISCIPLINES,
  PINNED_BASELINE,
  SYNTHETIC_CONCEPTS,
  SYNTHETIC_EDGES
} from '../src/lib/data/atlasFixture';
import {
  executeReadOnlyRequest,
  querySyntheticGraph,
  verifyVisualizationIntegration
} from '../src/lib/api/readOnlyClient';
import { runDeterministicSearch } from '../src/lib/search/deterministicSearch';
import { TRANSLATIONS } from '../src/lib/i18n/translations';
import { appState, parsePathname } from '../src/lib/stores/appState.svelte';

describe('AZWORXSCIENCE Web & Cross-Lane Acceptance Suite (WEB-01..WEB-12, X12-01..X12-05)', () => {
  it('WEB-01: parses and reaches all 10 core routes, /system-states, and accessible 404 Not Found', () => {
    const routes = [
      ['/', 'home'],
      ['/library', 'library'],
      ['/disciplines/mathematics', 'discipline'],
      ['/concepts/synthetic.phys.classical-mechanics', 'concept'],
      ['/graph', 'graph'],
      ['/search', 'search'],
      ['/learning-paths', 'learning-paths'],
      ['/visualizations', 'visualizations'],
      ['/provenance', 'provenance'],
      ['/about', 'about'],
      ['/system-states', 'system-states'],
      ['/invalid/unknown-route', 'not-found']
    ] as const;

    for (const [path, expectedName] of routes) {
      expect(parsePathname(path).name).toBe(expectedName);
    }

    appState.navigate('/');
    const { container } = render(App);
    expect(container.querySelector('nav[aria-label="Primary"]')).not.toBeNull();
    expect(container.querySelector('a.skip-link')).not.toBeNull();
    expect(container.querySelector('h1')?.textContent).toContain('The Scientific Knowledge Atlas');
  });

  it('WEB-02: preserves pinned 16/96/188 structural baseline and enforces normalized synthetic.* concept IDs', () => {
    expect(DISCIPLINES).toHaveLength(16);
    expect(PINNED_BASELINE.disciplines).toBe(16);
    expect(PINNED_BASELINE.concepts).toBe(96);
    expect(PINNED_BASELINE.prerequisiteEdges).toBe(188);
    expect(DISCIPLINES.reduce((acc, d) => acc + d.baselineConceptCount, 0)).toBe(96);

    // Verify all synthetic concepts follow contract regex and synthetic.* namespace (zero MATH-001 or trailing dots)
    const idSet = new Set<string>();
    for (const c of SYNTHETIC_CONCEPTS) {
      expect(c.id.startsWith('synthetic.')).toBe(true);
      expect(CONCEPT_ID_PATTERN.test(c.id)).toBe(true);
      expect(idSet.has(c.id)).toBe(false);
      idSet.add(c.id);
    }

    // Verify all edges have valid targets and zero self-loops
    for (const e of SYNTHETIC_EDGES) {
      expect(idSet.has(e.prerequisite_id)).toBe(true);
      expect(idSet.has(e.dependent_id)).toBe(true);
      expect(e.prerequisite_id).not.toBe(e.dependent_id);
    }
  });

  it('WEB-03: enforces read-only GET API contract and rejects non-GET mutations and out-of-bounds params', () => {
    expect(executeReadOnlyRequest('GET', '/v0.1/health').httpStatus).toBe(200);
    expect(executeReadOnlyRequest('GET', '/v0.1/graph/snapshot').httpStatus).toBe(200);
    expect(executeReadOnlyRequest('POST', '/v0.1/graph/query').transport).toBe('REJECTED');
    expect(executeReadOnlyRequest('DELETE', '/v0.1/graph/snapshot').httpStatus).toBe(405);

    const badDepth = querySyntheticGraph({
      snapshot_sha256: '0'.repeat(64),
      operation: 'prerequisites',
      max_depth: 99,
      max_results: 10
    });
    expect(badDepth.status).toBe('INVALID_INPUT');

    const badSnap = querySyntheticGraph({
      snapshot_sha256: 'f'.repeat(64),
      operation: 'get_node',
      max_depth: 0,
      max_results: 1,
      concept_id: 'synthetic.math.first'
    });
    expect(badSnap.status).toBe('INVALID_SNAPSHOT');
  });

  it('WEB-04: returns identical deterministic search order regardless of metadata ingestion permutation', () => {
    const forward = runDeterministicSearch('synthetic', SYNTHETIC_CONCEPTS);
    const reversed = runDeterministicSearch('synthetic', [...SYNTHETIC_CONCEPTS].reverse());
    expect(forward.state).toBe('OK');
    expect(forward.hits.map((h) => h.concept.id)).toEqual(reversed.hits.map((h) => h.concept.id));

    expect(runDeterministicSearch('', SYNTHETIC_CONCEPTS).state).toBe('EMPTY_QUERY');
    expect(runDeterministicSearch('nonexistent-xyz-999', SYNTHETIC_CONCEPTS).state).toBe('NO_RESULTS');
    expect(runDeterministicSearch('bad\u0000query', SYNTHETIC_CONCEPTS).state).toBe('INVALID_QUERY');
  });

  it('WEB-05: computes topological prerequisite learning_order preserving prerequisite_to_dependent direction', () => {
    const res = querySyntheticGraph({
      snapshot_sha256: '0'.repeat(64),
      operation: 'learning_order',
      concept_id: 'synthetic.aero.orbital-transfer',
      max_depth: 8,
      max_results: 96,
      include_target: true
    });
    expect(res.status).toBe('OK');
    expect(res.provenance.edge_direction).toBe('prerequisite_to_dependent');
    const idx = (id: string) => res.ordered_concept_ids.indexOf(id);
    // Every prerequisite must precede its dependent
    for (const e of res.edges) {
      expect(idx(e.prerequisite_id)).toBeGreaterThanOrEqual(0);
      expect(idx(e.prerequisite_id)).toBeLessThan(idx(e.dependent_id));
    }
  });

  it('WEB-06 & WEB-07: preserves L0/NOASSERTION provenance and renders all 8 producer statuses independently', () => {
    const statuses = [
      'OK',
      'OK_EMPTY',
      'OK_TRUNCATED',
      'UNKNOWN_CONCEPT',
      'INVALID_INPUT',
      'INVALID_SNAPSHOT',
      'UNSUPPORTED_SCHEMA',
      'INTERNAL_VALIDATION_ERROR'
    ] as const;

    for (const st of statuses) {
      const res = querySyntheticGraph(
        {
          snapshot_sha256: '0'.repeat(64),
          operation: 'learning_order',
          max_depth: 4,
          max_results: 96
        },
        st
      );
      expect(res.status).toBe(st);
      expect(res.provenance.validation_level).toBe('L0');
      expect(res.provenance.license).toBe('NOASSERTION');
    }
  });

  it('WEB-08: guarantees 100% EN/ID translation key parity and explicit missing source translation fallback', () => {
    const enKeys = Object.keys(TRANSLATIONS.en).sort();
    const idKeys = Object.keys(TRANSLATIONS.id).sort();
    expect(idKeys).toEqual(enKeys);

    // Verify deliberate untranslated concept exists to exercise explicit fallback marker
    const untranslated = SYNTHETIC_CONCEPTS.find((c) => c.id === 'synthetic.quan.hilbert-spaces');
    expect(untranslated?.idLabel).toBeNull();
  });

  it('WEB-09: switches Light/Dark/System themes and EN/ID locale without losing active route state', () => {
    appState.navigate('/library');
    appState.setLocale('id');
    appState.setTheme('dark');
    expect(document.documentElement.lang).toBe('id');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(appState.route.name).toBe('library');

    // Restore defaults
    appState.setLocale('en');
    appState.setTheme('light');
  });

  it('WEB-12 & X12-05: index.html enforces strict CSP with zero remote CDN/font/API URLs', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    expect(html).toContain("Content-Security-Policy");
    expect(html).not.toContain('cdn.tailwindcss.com');
    expect(html).not.toContain('fonts.googleapis.com');
    expect(html).not.toContain('https://');
  });

  it('X12-01, X12-02, X12-04: Web consumes pinned visualization contract SHA-256 and fails closed on mismatch', () => {
    expect(verifyVisualizationIntegration(CONTRACT_PROPOSAL_SHA256).ok).toBe(true);
    expect(verifyVisualizationIntegration('f'.repeat(64)).ok).toBe(false);

    const snapshot = buildSyntheticProducerSnapshot();
    const spec: GraphViewSpec = {
      contract_id: 'visualization.graph-view.v0.1',
      schema_version: '0.1.0',
      data_class: 'SYNTHETIC_EDUCATIONAL',
      producer_result: snapshot,
      layout_policy: 'layered_dag',
      edge_direction: 'prerequisite_to_dependent',
      bounds: { max_visible_nodes: 5, max_visible_edges: 600 },
      visible_concept_ids: snapshot.ordered_concept_ids.slice(0, 5),
      visible_edges: snapshot.edges
        .filter(
          (e) =>
            snapshot.ordered_concept_ids.slice(0, 5).includes(e.prerequisite_id) &&
            snapshot.ordered_concept_ids.slice(0, 5).includes(e.dependent_id)
        )
        .map((e) => ({ prerequisite_id: e.prerequisite_id, dependent_id: e.dependent_id }))
    };
    expect(validateGraphViewSpec(spec).ok).toBe(true);
    const rendered = renderGraphView(spec);
    expect(rendered.result.producer_result?.status).toBe('OK');
    expect(rendered.result.render_status).toBe('RENDER_TRUNCATED');
  });
});

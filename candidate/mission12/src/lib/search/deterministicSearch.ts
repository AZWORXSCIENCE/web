import type { ConceptRecord } from '../data/atlasFixture';

export interface SearchHit {
  concept: ConceptRecord;
  matchField: 'id_exact' | 'id_prefix' | 'label' | 'summary';
  score: number;
}

export interface SearchOutcome {
  state: 'EMPTY_QUERY' | 'INVALID_QUERY' | 'NO_RESULTS' | 'OK';
  query: string;
  hits: SearchHit[];
  reason?: string;
}

function compareCodePoint(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function normalizeText(value: string): string {
  return value.normalize('NFKC').toLowerCase().trim();
}

/**
 * Deterministic metadata-only search (WEB-04):
 * - Searches only pinned/fixture metadata (never fabricated full-text)
 * - Invariant to input ingestion permutation via stable locale-independent code-point ID tie-break
 * - Rejects control characters or overly long (>200 char) queries cleanly
 */
export function runDeterministicSearch(
  rawQuery: string,
  concepts: readonly ConceptRecord[],
  disciplineFilter: string = 'all'
): SearchOutcome {
  const trimmed = rawQuery.trim();
  if (/[\u0000-\u001F\u007F]/.test(rawQuery)) return {state:"INVALID_QUERY",query:trimmed,hits:[],reason:"Control characters are not allowed."};
  if (trimmed.length === 0) {
    return { state: 'EMPTY_QUERY', query: '', hits: [] };
  }
  if (trimmed.length > 200 || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return {
      state: 'INVALID_QUERY',
      query: trimmed,
      hits: [],
      reason: 'Query must be 1–200 printable characters without control codes.'
    };
  }

  const q = normalizeText(trimmed);
  const hits: SearchHit[] = [];

  for (const c of concepts) {
    if (disciplineFilter !== 'all' && c.disciplineId !== disciplineFilter) continue;

    const idNorm = normalizeText(c.id);
    const enNorm = normalizeText(c.enLabel);
    const idLabelNorm = c.idLabel ? normalizeText(c.idLabel) : '';
    const sumEnNorm = c.status==='PINNED_PRODUCER'?'':normalizeText(c.summaryEn);
    const sumIdNorm = c.status!=='PINNED_PRODUCER' && c.summaryId ? normalizeText(c.summaryId) : '';

    if (idNorm === q) {
      hits.push({ concept: c, matchField: 'id_exact', score: 100 });
    } else if (idNorm.includes(q)) {
      hits.push({ concept: c, matchField: 'id_prefix', score: 80 });
    } else if (enNorm.includes(q) || (idLabelNorm && idLabelNorm.includes(q))) {
      hits.push({ concept: c, matchField: 'label', score: 60 });
    } else if (sumEnNorm.includes(q) || (sumIdNorm && sumIdNorm.includes(q))) {
      hits.push({ concept: c, matchField: 'summary', score: 40 });
    }
  }

  // Deterministic order: descending score, then locale-independent code-point comparison on stable concept ID
  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return compareCodePoint(a.concept.id, b.concept.id);
  });

  if (hits.length === 0) {
    return { state: 'NO_RESULTS', query: trimmed, hits: [] };
  }

  return { state: 'OK', query: trimmed, hits };
}

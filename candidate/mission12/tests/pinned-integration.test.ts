import { describe, expect, it } from 'vitest';
import { PINNED_SNAPSHOT_SHA256, FULL_PINNED_QUERY, replayPinnedQuery, digestCanonicalObject, isProducerSchemaValid, getPinnedSnapshot } from '@azworxscience/visualization';
import { executeReadOnlyRequest, queryTrustedGraph, makeQuerySpec } from '../src/lib/api/readOnlyClient';
import { PINNED_CONCEPTS, PINNED_SNAPSHOT, ALL_CONCEPTS } from '../src/lib/data/pinnedCatalog';
import { runDeterministicSearch } from '../src/lib/search/deterministicSearch';

const {contract_id,schema_version,...full}=FULL_PINNED_QUERY;
const request=(params=full)=>executeReadOnlyRequest('GET','/v0.1/graph/query',params);
describe('Mission 12 pinned integration',()=>{
 it('exact 96/188 source ownership and isolated synthetic lane',()=>{
  expect(PINNED_CONCEPTS.map(x=>x.id).sort()).toEqual(PINNED_SNAPSHOT.nodes.map(x=>x.concept_id).sort());
  expect(PINNED_CONCEPTS.every(x=>x.idLabel===null&&!x.id.startsWith('synthetic.'))).toBe(true);
  expect(new Set(ALL_CONCEPTS.map(x=>x.id)).size).toBe(ALL_CONCEPTS.length);
  expect(PINNED_SNAPSHOT.edges.length).toBe(188);
  expect(PINNED_SNAPSHOT.source_refs.length).toBe(16);
 });
 it('returns exact trusted producer and proof without substituting a synthetic response',()=>{
  const actual=request();expect(actual.httpStatus).toBe(200);
  expect(isProducerSchemaValid(actual.data)).toBe(true);
  expect(digestCanonicalObject(actual.data)).toBe(digestCanonicalObject(replayPinnedQuery(FULL_PINNED_QUERY)));
  expect(queryTrustedGraph(full).proof).toEqual(makeQuerySpec(full));
 });
 it('four local GET routes, immutable copies, stale and denied requests',()=>{
  const meta=executeReadOnlyRequest('GET','/v0.1/graph/snapshot');
  expect(meta.data).toMatchObject({snapshot_sha256:PINNED_SNAPSHOT_SHA256,node_count:96,edge_count:188});
  (meta.data as any).node_count=1;
  expect(executeReadOnlyRequest('GET','/v0.1/graph/snapshot').data).toMatchObject({node_count:96});
  expect(executeReadOnlyRequest('GET','/v0.1/agents/run-records/validation.synthetic.001').data).toMatchObject({producer_status:'FAIL',license:'NOASSERTION'});
  expect(executeReadOnlyRequest('GET','/v0.1/agents/run-records/../../x').httpStatus).toBe(404);
  expect(executeReadOnlyRequest('PUT','/v0.1/agents/run-records/validation.synthetic.001').httpStatus).toBe(405);
  expect(request({...full,snapshot_sha256:'f'.repeat(64)})).toMatchObject({httpStatus:409,transport:'STALE'});
  expect(request({...full,max_results:9999}).httpStatus).toBe(400);
 });
 it('normalizes non-ASCII compatibility forms and keeps exact deterministic ordering',()=>{
  const id=PINNED_CONCEPTS[0].id;
  const wide=id.replace(/[a-z]/g,c=>String.fromCharCode(c.charCodeAt(0)+0xfee0));
  expect(runDeterministicSearch(wide,PINNED_CONCEPTS).hits[0].concept.id).toBe(id);
  expect(runDeterministicSearch('a',PINNED_CONCEPTS).hits.map(x=>x.concept.id)).toEqual(runDeterministicSearch('a',[...PINNED_CONCEPTS].reverse()).hits.map(x=>x.concept.id));
  expect(runDeterministicSearch('only the structural identifier',PINNED_CONCEPTS).state).toBe('NO_RESULTS');
 });
 it('pinned snapshot returned to callers cannot mutate producer',()=>{
  const copy=getPinnedSnapshot();copy.nodes.splice(0,1);
  expect(getPinnedSnapshot().nodes.length).toBe(96);
 });
});

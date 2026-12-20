import { getPinnedSnapshot, FULL_PINNED_QUERY, replayPinnedQuery, type ProducerEdge } from '@azworxscience/visualization';
import { SYNTHETIC_CONCEPTS, SYNTHETIC_EDGES, type ConceptRecord } from './atlasFixture';
export const PINNED_SNAPSHOT=getPinnedSnapshot();
export const PINNED_CONCEPTS:ConceptRecord[]=PINNED_SNAPSHOT.nodes.map(n=>({
  id:n.concept_id, disciplineId:n.owning_repository, enLabel:n.concept_id, idLabel:null,
  summaryEn:'Only the structural identifier and ownership are available; source labels and lesson text are not asserted.',
  summaryId:'Hanya pengenal struktural dan kepemilikan yang tersedia; label sumber dan isi materi tidak dinyatakan.',
  status:'PINNED_PRODUCER',owningRepository:n.owning_repository,sourceRefId:n.owning_source_ref
}));
export const ALL_CONCEPTS=[...PINNED_CONCEPTS,...SYNTHETIC_CONCEPTS];
export const ALL_EDGES:ProducerEdge[]=[...PINNED_SNAPSHOT.edges,...SYNTHETIC_EDGES];
export const PINNED_FULL_RESULT=replayPinnedQuery(FULL_PINNED_QUERY);

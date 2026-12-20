import {
  sha256Utf8, actualContractDigest, verifyContractProposalDigest, pinnedSnapshotValid, getPinnedSnapshot, replayPinnedQuery, replayLocalQuery, isQuerySchemaValid, isProducerSchemaValid, digestCanonicalObject, PINNED_SNAPSHOT_SHA256,
  type GraphOperation,type GraphQuerySpec,type ProducerQueryResult,type ProducerStatus,type UiTransportState,type Snapshot
} from '@azworxscience/visualization';
import {buildSyntheticProducerSnapshot} from '../data/atlasFixture';
import metadata from '../data/pinned-api-metadata.json';
import records from '../data/pinned-api-records.json';
import metadataRaw from '../data/pinned-api-metadata.json?raw';
import recordsRaw from '../data/pinned-api-records.json?raw';
const apiPinsValid = sha256Utf8(metadataRaw)==='f71b6e26871728f29b39371be15ff987acd0c9c7133ae1c1739b905478d5d2fb' && sha256Utf8(recordsRaw)==='ae9df2f83c975b7ed2e8d47e0f778399feeb98667af2737c60f818c2c0eb49b5';

// Independent Web pin: do not compare an imported constant to itself.
export const WEB_EXPECTED_CONTRACT='236f05221bb3128f785f775ad209d43485725948f69949eaad9cf0444c7b76be';
export interface GraphQueryParams {snapshot_sha256:string;operation:GraphOperation;max_depth:number;max_results:number;concept_id?:string|null;include_target?:boolean;}
export interface ApiResponse<T> {transport:'OK'|UiTransportState;httpStatus:number;data:T|null;error?:string;}
export const READ_ONLY_ROUTES=['GET /v0.1/health','GET /v0.1/graph/snapshot','GET /v0.1/graph/query','GET /v0.1/agents/run-records/{run_id}'] as const;
const statusHttp:Record<ProducerStatus,number>={OK:200,OK_EMPTY:200,OK_TRUNCATED:200,UNKNOWN_CONCEPT:404,INVALID_INPUT:400,UNSUPPORTED_SCHEMA:400,INVALID_SNAPSHOT:409,INTERNAL_VALIDATION_ERROR:500};
export function verifyVisualizationIntegration(digest:string=WEB_EXPECTED_CONTRACT):{ok:boolean;reason?:string}{
 if(digest!==WEB_EXPECTED_CONTRACT||actualContractDigest()!==digest||!verifyContractProposalDigest(digest).ok||!pinnedSnapshotValid()||!apiPinsValid)return {ok:false,reason:'Pinned visualization contract or snapshot integrity mismatch.'};
 return {ok:true};
}
export function makeQuerySpec(params:GraphQueryParams):GraphQuerySpec {
 if(!params||typeof params!=='object'||Object.keys(params).some(k=>!['snapshot_sha256','operation','max_depth','max_results','concept_id','include_target'].includes(k)))throw Error('INVALID_INPUT');
 const q:GraphQuerySpec={contract_id:'knowledge-graph.query-spec.v0.1',schema_version:'0.1.0',snapshot_sha256:params.snapshot_sha256,operation:params.operation,max_depth:params.max_depth,max_results:params.max_results,concept_id:params.concept_id??null};
 if(params.include_target!==undefined)q.include_target=params.include_target;
 if(!isQuerySchemaValid(q)||('include_target' in q&&q.operation!=='learning_order'))throw Error('INVALID_INPUT');
 return q;
}
function reply(httpStatus:number,data:unknown,transport:ApiResponse<unknown>['transport']='OK'):ApiResponse<unknown>{
 return {transport,httpStatus,data};
}
function fail(httpStatus:number,code:string,transport:ApiResponse<unknown>['transport']='REJECTED'):ApiResponse<unknown>{
 return {transport,httpStatus,data:{error:code},error:code};
}
/** In-process replay of Mission 11's local JSON contract. The pinned upstream
 * snapshot and exact record metadata are build artifacts, not a live HTTP API. */
export function executeReadOnlyRequest(method:string,route:string,params?:Partial<GraphQueryParams>):ApiResponse<unknown>{
 if(!verifyVisualizationIntegration().ok)return fail(503,'SOURCE_INTEGRITY');
 if(typeof route!=='string'||route.length>8192||/[\u0000-\u0020\u007f#?]/.test(route))return fail(400,'INVALID_INPUT');
 const isRecord=route.startsWith('/v0.1/agents/run-records/');
 if(!['/v0.1/health','/v0.1/graph/snapshot','/v0.1/graph/query'].includes(route)&&!isRecord)return fail(404,'NOT_FOUND','MISSING');
 if(method!=='GET')return fail(405,'METHOD_NOT_ALLOWED');
 if(route!=='/v0.1/graph/query'&&params!==undefined)return fail(400,'INVALID_INPUT');
 if(route==='/v0.1/health')return reply(200,{ready:true,version:'0.1.0'});
 if(route==='/v0.1/graph/snapshot')return reply(200,structuredClone(metadata));
 if(isRecord){
   const id=route.slice('/v0.1/agents/run-records/'.length);
   if(!/^[a-z0-9.]+$/.test(id)||!Object.hasOwn(records,id))return fail(404,'NOT_FOUND','MISSING');
   return reply(200,structuredClone(records[id as keyof typeof records]));
 }
 try {
   const q=makeQuerySpec(params as GraphQueryParams);
   if(q.snapshot_sha256!==PINNED_SNAPSHOT_SHA256)return fail(409,'SNAPSHOT_MISMATCH','STALE');
   const data=replayPinnedQuery(q);
   if(!isProducerSchemaValid(data))return fail(500,'INTERNAL_ERROR','TRANSPORT_ERROR');
   return reply(statusHttp[data.status],data);
 }catch(e){return fail(e instanceof Error&&e.message==='INVALID_INPUT'?400:500,e instanceof Error&&e.message==='INVALID_INPUT'?'INVALID_INPUT':'INTERNAL_ERROR');}
}
function syntheticError(status:ProducerStatus):ProducerQueryResult{
 return {contract_id:'knowledge-graph.query-result.v0.1',schema_version:'0.1.0',snapshot_sha256:null,query_digest:null,operation:null,status,ordered_concept_ids:[],edges:[],provenance:{snapshot_id:null,edge_direction:'prerequisite_to_dependent',validation_level:'L0',license:'NOASSERTION',source_refs:[],node_ownership:[]},truncated:false,diagnostics:{truncation_reason:'NONE',max_depth_applied:null,max_results_applied:null,nodes_visited:0,total_unbounded_matches:null,errors:[{code:status,message:'Synthetic scenario: '+status,field_path:null}]}};
}
/** Synthetic demonstration lane deliberately uses a distinct placeholder digest. */
export function querySyntheticGraph(params:GraphQueryParams,overrideStatus?:ProducerStatus):ProducerQueryResult{
 const b=buildSyntheticProducerSnapshot();
 const local:Snapshot={snapshot_id:b.provenance.snapshot_id!,snapshot_sha256:b.snapshot_sha256!,nodes:b.provenance.node_ownership,edges:b.edges,source_refs:b.provenance.source_refs,topological_order:b.ordered_concept_ids};
 try{
  const q=makeQuerySpec(params);
  if(q.snapshot_sha256!==local.snapshot_sha256)return syntheticError('INVALID_SNAPSHOT');
  if(overrideStatus==='OK_EMPTY'){
   return {...b,status:'OK_EMPTY',ordered_concept_ids:[],edges:[],provenance:{...b.provenance,source_refs:[],node_ownership:[]},diagnostics:{...b.diagnostics,truncation_reason:'NONE',total_unbounded_matches:0,errors:[]}};
  }
  if(overrideStatus==='OK_TRUNCATED')return replayLocalQuery(local,{...q,operation:'learning_order',concept_id:null,max_results:1,include_target:false});
  if(overrideStatus&&overrideStatus!=='OK')return syntheticError(overrideStatus);
  return replayLocalQuery(local,q);
 }catch{return syntheticError('INVALID_INPUT');}
}
export function queryTrustedGraph(params:GraphQueryParams):{result:ProducerQueryResult;proof:GraphQuerySpec}{
 const proof=makeQuerySpec(params);
 const reply=executeReadOnlyRequest('GET','/v0.1/graph/query',params);
 if(!isProducerSchemaValid(reply.data))throw Error(reply.error??'INVALID_PRODUCER');
 return {result:reply.data,proof};
}

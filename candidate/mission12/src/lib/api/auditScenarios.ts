/** Explicit synthetic contract scenarios for the local-only state inspector.
 * Never substitutes simulated transport for the production pinned catalog. */
import {renderGraphView,renderPlotSpec,parseStrictJson,PINNED_SNAPSHOT_SHA256,type ProducerStatus,type GraphViewSpec,type GraphQuerySpec} from '@azworxscience/visualization';
import {executeReadOnlyRequest,querySyntheticGraph} from './readOnlyClient';
export const PRODUCER_CASES:ProducerStatus[]=['OK','OK_EMPTY','OK_TRUNCATED','UNKNOWN_CONCEPT','INVALID_INPUT','UNSUPPORTED_SCHEMA','INVALID_SNAPSHOT','INTERNAL_VALIDATION_ERROR'];
const query={snapshot_sha256:'0'.repeat(64),operation:'learning_order' as const,max_depth:8,max_results:96,include_target:true};
export const scenarios=[...PRODUCER_CASES,'STALE','MISSING','REJECTED','LOADING','OFFLINE','TRANSPORT_ERROR','RENDER_TRUNCATED','BAD_GRAPH','BAD_PLOT','DUPLICATE_JSON','OVERSIZE_JSON','UNSAFE_NUMBER','FORMULA','RECOVER'] as const;
export function runScenario(id:string) {
 if(id==='LOADING'||id==='OFFLINE'||id==='TRANSPORT_ERROR') return {transport:id,producer:null,renderer:null,nodes:0,edges:0,points:0,diagnostic:'SIMULATED_TRANSPORT_FIXTURE'};
 if(id==='STALE'||id==='MISSING'||id==='REJECTED'){
  const result=id==='STALE'?executeReadOnlyRequest('GET','/v0.1/graph/query',{...query,snapshot_sha256:'f'.repeat(64)}):id==='MISSING'?executeReadOnlyRequest('GET','/v0.1/agents/run-records/not.present'):executeReadOnlyRequest('POST','/v0.1/health');
  return {transport:result.transport,producer:null,renderer:null,nodes:0,edges:0,points:0,diagnostic:result.error??null};
 }
 if(['DUPLICATE_JSON','OVERSIZE_JSON','UNSAFE_NUMBER'].includes(id)){
  try {parseStrictJson(id==='DUPLICATE_JSON'?'{"x":1,"x":2}':id==='OVERSIZE_JSON'?' '.repeat(1000001):'{"x":9007199254740993}'); return {transport:null,producer:null,renderer:'UNEXPECTED_ACCEPT',nodes:0,edges:0,points:0,diagnostic:null};}
  catch {return {transport:null,producer:null,renderer:'RENDER_REJECTED',nodes:0,edges:0,points:0,diagnostic:'INVALID_JSON_BOUNDARY'};}
 }
 if(id==='BAD_PLOT'||id==='FORMULA'){
  const r=renderPlotSpec({contract_id:'visualization.plot-spec.v0.1',schema_version:'0.1.0',epistemic_label:'SYNTHETIC_EDUCATIONAL',plot_mode:'allowlisted_function',chart_type:'line',function_id:id==='FORMULA'?'eval':'linear',domain:{x_min:100,x_max:-100},parameters:{a:1,b:0},sampling_count:1001,x_axis:{label:'x',unit:'1'},y_axis:{label:'y',unit:'1'},series_label:'Synthetic validation fixture'});
  return {transport:null,producer:null,renderer:r.result.render_status,nodes:0,edges:0,points:r.points.length,diagnostic:r.result.diagnostics[0]?.code??null};
 }
 const status=PRODUCER_CASES.includes(id as ProducerStatus)?id as ProducerStatus:undefined;
 const producer=querySyntheticGraph(query,status);
 const visible=producer.ordered_concept_ids.slice(0,id==='RENDER_TRUNCATED'?1:96);
 const set=new Set(visible);
 const spec:GraphViewSpec={contract_id:'visualization.graph-view.v0.1',schema_version:'0.1.0',data_class:'SYNTHETIC_EDUCATIONAL',producer_result:producer,layout_policy:'layered_dag',edge_direction:'prerequisite_to_dependent',bounds:{max_visible_nodes:id==='BAD_GRAPH'?0:96,max_visible_edges:600},visible_concept_ids:visible,visible_edges:producer.edges.filter(e=>set.has(e.prerequisite_id)&&set.has(e.dependent_id)).map(({prerequisite_id,dependent_id})=>({prerequisite_id,dependent_id}))};
 const r=renderGraphView(spec);
 return {transport:null,producer:r.result.producer_result?.status??null,renderer:r.result.render_status,nodes:r.nodes.length,edges:r.edges.length,points:0,diagnostic:r.result.diagnostics[0]?.code??null};
}

import {describe,it,expect} from 'vitest';
import {scenarios,runScenario,PRODUCER_CASES} from '../src/lib/api/auditScenarios';
import {renderPlotSpec,type DeclarativePlotSpec,type ChartType} from '@azworxscience/visualization';
describe('Mission 12 state and chart closeout',()=>{
 it.each(PRODUCER_CASES)('producer status %s preserved',status=>{
   const r=runScenario(status); expect(r.producer).toBe(status);
   if(status==='OK'||status==='OK_EMPTY'||status==='OK_TRUNCATED')expect(r.renderer).toBe('RENDER_OK');
   else {expect(r.renderer).toBe('RENDER_REJECTED');expect(r.nodes).toBe(0)}
 });
 it.each(['STALE','MISSING','REJECTED','LOADING','OFFLINE','TRANSPORT_ERROR'])('transport status %s stays separate',status=>{
  const r=runScenario(status); expect(r.transport).toBe(status);expect(r.producer).toBeNull();expect(r.renderer).toBeNull();
 });
 it.each(['BAD_GRAPH','BAD_PLOT','DUPLICATE_JSON','OVERSIZE_JSON','UNSAFE_NUMBER','FORMULA'])('unsafe bounded fixture %s rejected',id=>{
  const r=runScenario(id);expect(r.renderer).toBe('RENDER_REJECTED');expect([r.nodes,r.edges,r.points]).toEqual([0,0,0])
 });
 it('renderer truncation retains producer status; recovery succeeds',()=>{
  const r=runScenario('RENDER_TRUNCATED');expect(r.producer).toBe('OK');expect(r.renderer).toBe('RENDER_TRUNCATED');expect(r.nodes).toBe(1);expect(runScenario('RECOVER').renderer).toBe('RENDER_OK');
 });
 it.each(['line','scatter','bar','histogram','vector_2d','discrete_sequence','synthetic_distribution'] as ChartType[])('chart %s keeps exact units and full point rows',chart_type=>{
  const spec:DeclarativePlotSpec={contract_id:'visualization.plot-spec.v0.1',schema_version:'0.1.0',epistemic_label:'SYNTHETIC_EDUCATIONAL',plot_mode:'declarative_samples',chart_type,declarative_points:[{x:1,y:2},{x:2,y:null},{x:3,y:5}],x_axis:{label:'time',unit:'s'},y_axis:{label:'length',unit:'m'},series_label:'synthetic sample'};
  const r=renderPlotSpec(spec);expect(r.result.render_status).toBe('RENDER_OK');expect(r.result.accessible_alternative.point_rows).toEqual(spec.declarative_points);expect(r.result.accessible_alternative.description).toContain('time (s) vs length (m)');expect(r.result.accessible_alternative.title).toBe('synthetic sample');
 });
});

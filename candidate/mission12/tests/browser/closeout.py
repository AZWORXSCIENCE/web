"""Mission 12 final local UI audit with independent snapshot-based expectations."""
import os, json, sys, time, platform
from pathlib import Path
from collections import deque
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:4173'
snapshot=json.loads(Path('../../../visualization/candidate/mission12/fixtures/pinned-snapshot.json').read_text())
nodes=snapshot['nodes']; refs={r['source_ref_id']:r for r in snapshot['source_refs']}
topo=snapshot['topological_order']; pairs=[(e['prerequisite_id'],e['dependent_id']) for e in snapshot['edges']]
by_repo={r['repository']:{n['concept_id'] for n in nodes if n['owning_repository']==r['repository']} for r in refs.values()}
results=[]
def check(name,cond,detail=None):
 results.append(dict(name=name,pass_=bool(cond),detail=detail))
 if not cond: print('FAIL',name,detail,flush=True)
 if len(results)%40==0: print('Progress',len(results),'checks',flush=True)
 Path(os.getenv('CLOSEOUT_OUTPUT','closeout-browser.json')).write_text(json.dumps({'checks':results,'complete':False},indent=2))
def ids(page,sel): return page.locator(sel).evaluate_all("(els)=>els.map(x=>x.dataset.conceptId)")
def edges(page,sel): return [tuple(x) for x in page.locator(sel).evaluate_all("(els)=>els.map(x=>[x.dataset.prerequisite,x.dataset.dependent])")]
def ancestry(target,depth):
 d={target:0}; q=deque([target])
 while q:
  item=q.popleft()
  if d[item]>=depth:continue
  for a,b in pairs:
   if b==item and a not in d:d[a]=d[item]+1;q.append(a)
 ids=[x for x in topo if x in d]; bound=set(ids)
 return ids,[(a,b) for a,b in pairs if a in bound and b in bound]
def goto(page,path): page.goto(base+path,wait_until='domcontentloaded');page.locator('h1').first.wait_for()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 c=b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce');page=c.new_page()
 js_errors=[];page.on('pageerror',lambda e:js_errors.append(str(e)))
 # Actual catalog route inventory and each source detail.
 for repo,expected in by_repo.items():
  goto(page,'/disciplines/'+repo)
  got=set(page.locator('a.concept-card').evaluate_all("(xs)=>xs.filter(x=>x.textContent.includes('PINNED_PRODUCER')).map(x=>x.getAttribute('href').split('/').pop())"))
  check('catalog:'+repo,got==expected,{'actual':len(got),'expected':len(expected)})
 for n in nodes:
  cid=n['concept_id'];goto(page,'/concepts/'+cid)
  fields=dict(page.locator('.prov-dl > div').evaluate_all("(xs)=>xs.map(x=>[x.querySelector('dt').textContent.trim(),x.querySelector('dd').textContent.trim()])"))
  r=refs[n['owning_source_ref']]
  want={**r,'owning_repository':n['owning_repository'],'snapshot_sha256':snapshot['snapshot_sha256'],'validation_level / license':'L0 / NOASSERTION','independent_scientific_review / rights_review':'PENDING / DEFERRED'}
  check('provenance:'+cid,all(fields.get(k)==v for k,v in want.items()),{k:[fields.get(k),v] for k,v in want.items() if fields.get(k)!=v})
  pre=set(page.locator('section[aria-labelledby="prereq-h"] a').evaluate_all("(xs)=>xs.map(x=>x.getAttribute('href').split('/').pop())"))
  dep=set(page.locator('section[aria-labelledby="dep-h"] a').evaluate_all("(xs)=>xs.map(x=>x.getAttribute('href').split('/').pop())"))
  check('relations:'+cid,pre=={a for a,b in pairs if b==cid} and dep=={b for a,b in pairs if a==cid})
 # Graph all IDs/edges, focus, bounded pan, exact alternative.
 goto(page,'/graph?scope=pinned')
 page.locator('#kg-bound').fill('96')
 check('graph_full_order',ids(page,'.kg-node')==topo and ids(page,'.visible-node-list li')==topo)
 check('graph_full_edges',edges(page,'.kg-svg path[data-prerequisite]')==pairs and edges(page,'tr[data-prerequisite]')==pairs)
 page.locator('.canvas-box').focus();page.keyboard.press('+');check('keyboard_zoom','120%' in page.locator('.canvas-meta').inner_text())
 page.keyboard.press('ArrowRight');check('keyboard_pan','translate(-32' in page.locator('.kg-svg > g').get_attribute('transform'))
 page.keyboard.press('0');check('keyboard_reset','100%' in page.locator('.canvas-meta').inner_text() and 'translate(0, 0)' in page.locator('.kg-svg > g').get_attribute('transform'))
 node=page.locator('.kg-node').first;node.focus();page.keyboard.press('Enter');check('keyboard_selected',node.get_attribute('aria-pressed')=='true')
 page.keyboard.press('Escape');check('keyboard_escape',node.get_attribute('aria-pressed')=='false')
 page.locator('#graph-filter').fill('no-match-xxx');check('graph_empty',page.locator('.kg-node').count()==0 and 'No nodes' in page.locator('main').inner_text())
 # Selected targets from each discipline; compare independent BFS + topo ordering.
 goto(page,'/learning-paths')
 for repo,concepts in by_repo.items():
  for target in sorted(concepts):
   page.locator('#lp-target').select_option(target)
   ordered,es=ancestry(target,8)
   check('path:'+target,ids(page,'.path-svg g[data-concept-id]')==ordered and ids(page,'.ordered-list li')==ordered and edges(page,'.path-svg path[data-prerequisite]')==es and edges(page,'tr[data-prerequisite]')==es)
 # Each supported plot; table includes all sample rows + gap, actual geometry identities.
 goto(page,'/visualizations');page.locator('#viz-samples').fill('200')
 check('all_math_rows',page.locator('.table-card tbody tr').count()==200)
 page.locator('#viz-xmin').fill('100');page.locator('#viz-xmax').fill('-100')
 check('invalid_plot_ui',page.locator('.error-well').count()==1 and page.locator('.plot-svg').count()==0)
 page.locator('.controls-panel button').click();check('plot_recovery',page.locator('.plot-svg').count()==1)
 page.locator('.mode-tabs button').nth(1).click()
 for chart in ['line','scatter','bar','histogram','vector_2d','discrete_sequence','synthetic_distribution']:
  page.locator('#viz-chart').select_option(chart)
  rows=page.locator('.table-card tbody tr').evaluate_all("(xs)=>xs.map(x=>[Number(x.dataset.x),x.dataset.y==='null'?null:Number(x.dataset.y)])")
  expected=[[0,1],[1,2.2],[2,3.1],[3,None],[4,2.8],[5,4]]
  check('chart:'+chart,rows==expected and page.locator('[data-axis="x"]').inner_text()=='Step (s)' and page.locator('[data-axis="y"]').inner_text()=='Synthetic reading (unit)' and 'Declarative series' in page.locator('[data-series]').inner_text() and page.locator('.plot-svg').count()==1)
 # Actual local adapter/renderer scenarios, explicitly simulated transport failures.
 goto(page,'/system-states');sel=page.locator('#scenario-select')
 codes=sel.locator('option').evaluate_all("(xs)=>xs.map(x=>x.value)")
 for code in codes:
  sel.select_option(code); result=page.locator('[data-scenario]')
  a={k:result.get_attribute('data-'+k) for k in ['producer','renderer','transport','nodes','edges','points']}
  if code in ['OK','OK_EMPTY','OK_TRUNCATED','UNKNOWN_CONCEPT','INVALID_INPUT','UNSUPPORTED_SCHEMA','INVALID_SNAPSHOT','INTERNAL_VALIDATION_ERROR']:ok=a['producer']==code and (a['renderer']=='RENDER_OK' if code.startswith('OK') else a['renderer']=='RENDER_REJECTED')
  elif code in ['STALE','MISSING','REJECTED','LOADING','OFFLINE','TRANSPORT_ERROR']:ok=a['transport']==code and a['producer']=='' and a['renderer']==''
  elif code=='RENDER_TRUNCATED':ok=a['producer']=='OK' and a['renderer']=='RENDER_TRUNCATED' and a['nodes']=='1'
  elif code=='RECOVER':ok=a['renderer']=='RENDER_OK'
  else:ok=a['renderer']=='RENDER_REJECTED' and a['nodes']==a['edges']==a['points']=='0'
  check('scenario:'+code,ok,a)
 # Responsive/effective 200% reflow and retained selections.
 for width in (320,768,1440):
  page.set_viewport_size({'width':width,'height':900});goto(page,'/graph?scope=pinned')
  page.locator('#kg-bound').fill('96');page.locator('.canvas-box').focus();page.keyboard.press('+');page.keyboard.press('ArrowRight')
  check('graph_bound:'+str(width),page.evaluate('document.documentElement.scrollWidth<=innerWidth+1') and page.locator('.visible-node-list li').count()==96)
  page.locator('#theme-select').select_option('dark');check('theme_retains_graph:'+str(width),page.locator('#kg-bound').input_value()=='96')
 # Browser zoom 200% reduces the effective layout viewport and doubles device pixels.
 # DevTools device scale emulates those metrics; this is not a native user-agent zoom certification.
 zoom_context=b.new_context(viewport={'width':320,'height':450},device_scale_factor=2,reduced_motion='reduce')
 zoom_page=zoom_context.new_page()
 for route in ['/','/library','/disciplines/mathematics','/concepts/'+nodes[0]['concept_id'],'/graph?scope=pinned','/search','/learning-paths','/visualizations','/provenance','/about','/system-states','/invalid/unknown-route']:
  goto(zoom_page,route)
  check('zoom_2x_emulated:'+route,zoom_page.evaluate('document.documentElement.scrollWidth <= innerWidth+1 && devicePixelRatio===2'),zoom_page.evaluate('({scroll:document.documentElement.scrollWidth,width:innerWidth,dpr:devicePixelRatio})'))
 zoom_context.close()
 check('javascript_errors',not js_errors,js_errors)
 c.close();b.close()
report={'environment':platform.platform(),'cpu_count':os.cpu_count(),'method':'headless Chromium, synthetic transport conditions explicitly labeled, 200% effective viewport/DPR emulation','checks':results,'complete':True}
Path(os.getenv('CLOSEOUT_OUTPUT','closeout-browser.json')).write_text(json.dumps(report,indent=2))
print('Checks',len(results),'passed',sum(x['pass_'] for x in results),'failed',sum(not x['pass_'] for x in results),flush=True)
sys.exit(not all(x['pass_'] for x in results))

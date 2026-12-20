"""Local reference runner performance gate. Founder-approved budget before this run:
cold load <= 2000 ms, interaction <= 500 ms. No physical-device claim."""
import os,sys,platform,time,json
from pathlib import Path
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:4173'; cold=[]; interactions=[]
routes=['/','/library','/disciplines/mathematics','/concepts/aerospace.fundamentals.aerodynamics','/graph?scope=pinned','/search','/learning-paths?target=aerospace.fundamentals.aerodynamics','/visualizations','/provenance','/about','/system-states']
def measure(fn):
 start=time.perf_counter();fn();return round((time.perf_counter()-start)*1000,2)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 version=b.version
 for width in (320,1440):
  for route in routes:
   c=b.new_context(viewport={'width':width,'height':900},reduced_motion='reduce');page=c.new_page()
   ms=measure(lambda:(page.goto(base+route,wait_until='load'),page.locator('h1').first.wait_for()))
   cold.append(dict(route=route,width=width,ms=ms,pass_=ms<=2000))
   c.close()
  c=b.new_context(viewport={'width':width,'height':900},reduced_motion='reduce');page=c.new_page();page.goto(base+'/graph?scope=pinned')
  for name,action in [('max_graph',lambda:(page.locator('#kg-bound').fill('96'),page.locator('.kg-node').last.wait_for())),('pan',lambda:(page.locator('.canvas-box').focus(),page.keyboard.press('ArrowRight'))),('zoom',lambda:page.keyboard.press('+')),('select',lambda:(page.locator('.kg-node').first.focus(),page.keyboard.press('Enter'))),('search_filter',lambda:page.locator('#graph-filter').fill('mathematics'))]:
   ms=measure(action);interactions.append(dict(name=name,width=width,ms=ms,pass_=ms<=500))
  page.goto(base+'/visualizations')
  ms=measure(lambda:page.locator('#viz-samples').fill('200'));interactions.append(dict(name='plot_200_samples',width=width,ms=ms,pass_=ms<=500))
  c.close()
 b.close()
cpu=next((line.split(':',1)[1].strip() for line in Path('/proc/cpuinfo').read_text().splitlines() if line.startswith('model name')),platform.processor())
report={'approved_budget_ms':{'cold_load':2000,'interaction':500},'device':{'os':platform.platform(),'logical_cpu_count':os.cpu_count(),'cpu':cpu,'chromium':version,'headless':True,'reduced_motion':True},'cold_load':cold,'interactions':interactions}
Path(os.getenv('PERF_OUTPUT','performance.json')).write_text(json.dumps(report,indent=2))
print('cold',len(cold),'max',max(x['ms'] for x in cold),'interactions',len(interactions),'max',max(x['ms'] for x in interactions))
sys.exit(not all(x['pass_'] for x in cold+interactions))

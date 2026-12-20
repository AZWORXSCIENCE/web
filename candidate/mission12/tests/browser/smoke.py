"""Local-only real-browser smoke audit. Set CHROMIUM_EXECUTABLE to a test browser."""
import json, os, time, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
pages=['/','/library','/disciplines/mathematics','/concepts/synthetic.phys.classical-mechanics','/concepts/aerospace.fundamentals.aerodynamics','/graph','/graph?scope=pinned','/search','/learning-paths','/learning-paths?target=aerospace.fundamentals.aerodynamics','/visualizations','/provenance','/about','/system-states','/invalid/unknown-route']
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,390,768,1440):
  for lang,theme in [('en','light'),('id','dark')]:
   ctx=b.new_context(viewport={'width':width,'height':900},reduced_motion='reduce')
   page=ctx.new_page()
   errors=[]; external=[]; console_errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('console',lambda m:console_errors.append(m.text) if m.type=='error' else None)
   page.on('request',lambda r:external.append(r.url) if not r.url.startswith(('http://127.0.0.1:4173/','data:','blob:')) else None)
   for route in pages:
    errors.clear();external.clear();console_errors.clear()
    try:
     start=time.perf_counter()
     response=page.goto('http://127.0.0.1:4173'+route+('&' if '?' in route else '?')+'lang='+lang+'&theme='+theme,wait_until='load',timeout=10000)
     page.locator('h1').first.wait_for(timeout=3500)
     info=page.evaluate("""()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,heading:document.querySelector('h1')?.textContent,lang:document.documentElement.lang,theme:document.documentElement.dataset.theme,main:!!document.querySelector('main'),long:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd})""")
     results.append(dict(route=route,width=width,lang=lang,theme=theme,status=response.status if response else None,overflow=info['scroll']-info['w'],heading=info['heading'],actual_lang=info['lang'],actual_theme=info['theme'],main=info['main'],ms=round((time.perf_counter()-start)*1000),errors=errors[:],console_errors=console_errors[:],external=external[:]))
    except Exception as e:
     results.append(dict(route=route,width=width,lang=lang,theme=theme,error=str(e)[:300],errors=errors[:],console_errors=console_errors[:],external=external[:]))
   ctx.close()
 b.close()
Path(os.getenv('AUDIT_OUTPUT','browser-audit.json')).write_text(json.dumps(results,indent=2))
issues=[x for x in results if x.get('error') or x.get('errors') or x.get('console_errors') or x.get('external') or x.get('overflow',0)>1 or x.get('actual_lang')!=x['lang'] or x.get('actual_theme')!=x['theme'] or not x.get('main')]
print('Total',len(results),'clean',len(results)-len(issues),'issues',len(issues))
for x in issues: print({k:v for k,v in x.items() if k not in ['heading'] and v})
sys.exit(bool(issues))

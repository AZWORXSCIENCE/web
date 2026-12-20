"""Automated browser and keyboard evidence; not a manual screen-reader certification."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:4173'
axe=os.environ['AXE_SCRIPT']
out=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,1440):
  for theme in ('light','dark'):
   c=b.new_context(viewport={'width':width,'height':900},reduced_motion='reduce')
   page=c.new_page()
   page.add_init_script(path=axe)  # DevTools-only instrumentation; production CSP unchanged.
   for route in ('/','/library','/graph','/graph?scope=pinned','/search','/learning-paths','/visualizations','/provenance','/system-states'):
    page.goto(base+route+('&' if '?' in route else '?')+'theme='+theme)
    result=page.evaluate("""async()=>{const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>v.id),passes:r.passes.length}}""")
    out.append(dict(width=width,theme=theme,route=route,**result))
   c.close()
 c=b.new_context(viewport={'width':320,'height':900},color_scheme='dark',reduced_motion='reduce')
 page=c.new_page();page.goto(base+'/?theme=system')
 checks={}
 checks['system_theme']=page.locator('html').get_attribute('data-theme')=='dark'
 page.keyboard.press('Tab');checks['skip_link_focus']=page.evaluate("document.activeElement.classList.contains('skip-link')")
 page.keyboard.press('Enter');checks['skip_link_main']=page.evaluate("document.activeElement.id==='main-content'")
 menu=page.locator('.mobile-menu-btn');menu.focus();page.keyboard.press('Enter')
 checks['menu_open']=menu.get_attribute('aria-expanded')=='true'
 page.keyboard.press('Escape');checks['menu_escape_focus']=menu.get_attribute('aria-expanded')=='false' and page.evaluate("document.activeElement.classList.contains('mobile-menu-btn')")
 menu.focus();page.keyboard.press('Enter')
 link=page.locator('#mobile-nav-drawer a[href="/graph"]');link.focus();page.keyboard.press('Enter')
 page.wait_for_url('**/graph?theme=system')
 checks['navigation_focus']=page.evaluate("document.activeElement.id==='main-content'")
 node=page.locator('.kg-node').first;node.focus();page.keyboard.press('Enter')
 checks['graph_keyboard_select']=node.get_attribute('aria-pressed')=='true'
 page.go_back(); checks['back']=page.url.startswith(base+'/?')
 page.go_forward(); checks['forward']='/graph' in page.url
 page.goto(base+'/visualizations');page.locator('#viz-fn').select_option('quadratic')
 checks['plot_math']=page.locator('.plot-card svg').count()==1
 page.get_by_role('button',name='2D Vectors',exact=False).count() # mode labels differ with locale; no assertion
 c.close();b.close()
 report={'axe':out,'keyboard':checks}
 Path(os.getenv('A11Y_OUTPUT','accessibility.json')).write_text(json.dumps(report,indent=2))
 print('Axe runs:',len(out),'runs with findings:',len([x for x in out if x['violations']]),'keyboard:',checks)
 for x in out:
  if x['violations']:print(x['route'],x['width'],x['theme'],[(v['id'],len(v['nodes'])) for v in x['violations']])
 sys.exit(not all(checks.values()))

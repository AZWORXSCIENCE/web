"""Browser accessibility-tree and keyboard checks, not a physical screen-reader review."""
import os,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
base='http://127.0.0.1:4173'; result={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 for width in (320,1440):
  c=b.new_context(viewport={'width':width,'height':900},reduced_motion='reduce');page=c.new_page()
  page.goto(base+'/graph?scope=pinned');page.locator('.kg-node').first.wait_for()
  def keycheck(name,cond):result[str(width)+':'+name]=bool(cond)
  def active():return page.evaluate("document.activeElement.tagName + ':' + (document.activeElement.id||'') + ':' + (document.activeElement.getAttribute('class')||'')")
  page.locator('.canvas-box').focus();page.keyboard.press('Tab');keycheck('tab_enters_node','kg-node' in active())
  page.keyboard.press('Enter');keycheck('node_pressed',page.locator('.kg-node').first.get_attribute('aria-pressed')=='true')
  page.keyboard.press('Escape');keycheck('escape_clears',page.locator('.kg-node').first.get_attribute('aria-pressed')=='false')
  page.locator('.kg-node').last.focus();page.keyboard.press('Tab');keycheck('tab_exits_svg','kg-node' not in active())
  page.keyboard.press('Shift+Tab');keycheck('shift_tab_returns','kg-node' in active())
  if width==320:
   page.locator('.mobile-menu-btn').focus();page.keyboard.press('Enter')
  ax=c.new_cdp_session(page).send('Accessibility.getFullAXTree')['nodes']
  roles=[n.get('role',{}).get('value') for n in ax if not n.get('ignored')]
  names=[n.get('name',{}).get('value','') for n in ax if not n.get('ignored')]
  keycheck('ax_landmarks','main' in roles and 'navigation' in roles)
  keycheck('ax_table','table' in roles and 'row' in roles)
  keycheck('ax_node_name',any('aerospace.' in n for n in names if isinstance(n,str)))
  if width==320:
   page.keyboard.press('Escape');keycheck('mobile_focus_return',page.evaluate("document.activeElement.classList.contains('mobile-menu-btn')"))
  page.goto(base+'/search');page.locator('#sci-search-q').focus();page.keyboard.type('aerospace.fundamentals.aerodynamics')
  keycheck('search_keyboard',page.locator('a.hit-card').count()==1)
  page.locator('#search-scope').focus();page.keyboard.press('Home');page.keyboard.press('ArrowDown');page.keyboard.press('Enter');keycheck('filter_keyboard',page.locator('#search-scope').input_value()=='pinned')
  page.locator('a.hit-card').first.focus();page.keyboard.press('Enter');keycheck('focus_after_route',page.evaluate("document.activeElement.id==='main-content'"))
  page.goto(base+'/system-states');page.locator('#scenario-select').focus();page.keyboard.press('Home');page.keyboard.press('ArrowDown');page.keyboard.press('Enter')
  keycheck('live_status',page.locator('[data-scenario]').get_attribute('aria-live')=='polite')
  keycheck('reduced_motion',page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"))
  c.close()
 b.close()
Path(os.environ.get('KEYBOARD_OUTPUT','keyboard-semantics.json')).write_text(json.dumps({'method':'Chrome AX tree and keyboard automation, not manual screen reader','checks':result},indent=2))
print(result,flush=True);sys.exit(not all(result.values()))

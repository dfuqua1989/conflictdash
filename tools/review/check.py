import asyncio,os,shutil,sys
# Opens every section, tab and fold at phone width. Exits 1 on any problem. Pictures go to out/.
D=os.path.dirname(os.path.abspath(__file__)); os.chdir(D)
CH=next((c for c in ['/usr/bin/google-chrome',shutil.which('chromium') or '',shutil.which('google-chrome') or ''] if c and os.path.exists(c)),None)
FAIL=[]
from playwright.async_api import async_playwright
from PIL import Image
R=D+'/node_modules/'
SH=[('Ukraine','⚖️ Losses'),('Great Powers','⚠️ Escalation & Vectors'),('Great Powers','🌪️ Cyber & Hybrid'),('Americas','🇨🇺 Cuba Blockade'),('Africa','🇸🇩 Sudan'),('Israel & Levant','🇱🇧 Lebanon Front')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=CH,args=['--no-sandbox']); pg=await b.new_page(viewport={'width':390,'height':844})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.on('console',lambda m:errs.append('C '+m.text[:200]) if m.type=='error' and 'ERR_' not in m.text else None)
    async def h(r):
      u=r.request.url
      if 'react-dom' in u: await r.fulfill(path=R+'react-dom/umd/react-dom.production.min.js')
      elif 'react' in u: await r.fulfill(path=R+'react/umd/react.production.min.js')
      elif u.startswith(('file:','data:')): await r.continue_()
      else: await r.abort()
    await pg.route('**/*',h); await pg.goto('file://'+D+'/out/index.html'); await pg.wait_for_timeout(6500)
    print('hdr',await pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--hdr')"))
    await pg.screenshot(path='out/v_today.png')
    await pg.evaluate("[...document.querySelectorAll('button')].find(b=>b.innerText.includes('Theaters')).click()"); await pg.wait_for_timeout(1200); await pg.screenshot(path='out/v_theaters.png')
    await pg.evaluate("[...document.querySelectorAll('button')].find(b=>b.innerText.includes('Deep Dive')).click()"); await pg.wait_for_timeout(900)
    tot=0;rep=[]
    pg.set_default_timeout(20000)
    for s in ['Ukraine','Iran','Great Powers','Israel & Levant','S. China Sea','Americas','Africa','South Asia']:
      await pg.evaluate("n=>[...document.querySelectorAll('[aria-label=\"Regions\"] button')].find(b=>b.innerText.includes(n)).click()",s); await pg.wait_for_timeout(2800)
      n=await pg.evaluate("document.querySelectorAll('.tab-row button').length")
      for i in range(n):
        l=await pg.evaluate("i=>{const b=document.querySelectorAll('.tab-row button')[i];b.click();return b.innerText}",i); await pg.wait_for_timeout(350); tot+=1
        r=await pg.evaluate("()=>{const h=[...document.querySelectorAll('h2')].find(x=>/^(Latest|About this tab)$/.test(x.innerText));return [!!h,h?Math.round(h.getBoundingClientRect().top+scrollY):0,document.documentElement.scrollWidth,+(document.documentElement.scrollHeight/844).toFixed(1)]}")
        # open every fold to be sure nothing crashes
        k=0
        for _ in range(5):
          c=await pg.evaluate("()=>{const bs=[...document.querySelectorAll('button[aria-expanded=false]')].filter(b=>!b.closest('header')&&!b.dataset.v);bs.forEach(b=>{b.dataset.v=1;b.click()});return bs.length}"); await pg.wait_for_timeout(250); k+=c
          if not c: break
        w=await pg.evaluate("document.documentElement.scrollWidth"); alive=await pg.evaluate("document.querySelectorAll('.tab-row button').length")
        rep.append((s,l,r,k,w,alive)); 
        if not r[0] or r[2]>390 or w>390 or not alive: print('BAD',s,l,r,k,w,alive,errs[:1]); FAIL.append(l)
        if not alive: print('STOP: blank page after opening folds on',l); await b.close(); return
        if (s,l) in SH:
          await pg.evaluate("i=>{const bs=document.querySelectorAll('.tab-row button');bs[(i+1)%bs.length].click()}",i); await pg.wait_for_timeout(200); await pg.evaluate("i=>document.querySelectorAll('.tab-row button')[i].click()",i); await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(300)
          for y in range(0,3600,350): await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(160)
          await pg.wait_for_timeout(900); await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(300); await pg.screenshot(path=f'out/v{SH.index((s,l))}.png',full_page=True)
    print('tabs',tot)
    # sticky check
    await pg.evaluate("scrollTo(0,900)"); await pg.wait_for_timeout(400); await pg.screenshot(path='out/v_sticky.png'); print('row top',await pg.evaluate("document.querySelector('.tab-row').getBoundingClientRect().top"))
    print('ERR',errs[:8]); FAIL.extend(errs); await b.close()
asyncio.run(main())
if FAIL: print('FAILED',FAIL[:5]); sys.exit(1)
def sheet(ns,o,H):
  im=Image.new('RGB',(400*len(ns),H),'#777')
  for i,n in enumerate(ns):
    x=Image.open(f'out/{n}.png').convert('RGB'); im.paste(x.crop((0,0,390,min(H,x.height))),(400*i,0))
  im.save(o)
sheet(['v_today','v_theaters','v_sticky','v0','v3'],'out/w1.png',1750); sheet(['v1','v2','v4','v5'],'out/w2.png',2100)

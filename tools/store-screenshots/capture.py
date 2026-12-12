import subprocess, time, sys, json, os
from playwright.sync_api import sync_playwright
ROOT=os.environ.get("IE_ROOT", "."); PORT=8771
FAKE = r"""
(() => {
  const L = {};
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android',
    nativePromise: (p, m, o) => { window.__calls=(window.__calls||[]).concat(p+'.'+m); if (p==='Compass'&&m==='start') setTimeout(()=>window.__emitCompass&&window.__emitCompass(),300); return Promise.resolve(p==='Compass'&&m==='start' ? {ok:true, decl:12.7} : {}); },
    addListener: (p, e, f) => { (L[p+':'+e] = L[p+':'+e] || []).push(f); return Promise.resolve({ remove(){} }); },
    Plugins: {} };
  window.__emit = (p, e, d) => (L[p+':'+e]||[]).forEach(f => f(d));
  try { if (!localStorage.getItem('dinsathi.web.v1')) { const log={}; const d0=new Date('2026-12-07T12:00:00+11:00');
    for (let i=0;i<23;i++){ const d=new Date(d0-i*864e5); const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      log[k]= i===0 ? {fajr:1,dhuhr:1,asr:1} : {fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1}; }
    localStorage.setItem('dinsathi.web.v1', JSON.stringify({log})); } } catch(e){}
  window.__emitCompass = () => { let n=0; const iv=setInterval(()=>{ window.__emit('Compass','heading',{h:276.3,acc:3,tilt:4,upright:false}); if(++n>400) clearInterval(iv); },50); };
})();
"""
def run(mode, out):
  srv=subprocess.Popen(["python3","-m","http.server",str(PORT),"-d",ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
  try:
    with sync_playwright() as p:
      b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
      if mode=="phone": ctx=b.new_context(viewport={"width":360,"height":748},device_scale_factor=3,is_mobile=True,has_touch=True,timezone_id="Australia/Sydney",locale="en-AU")
      else: ctx=b.new_context(viewport={"width":960,"height":576},device_scale_factor=8/3,has_touch=True,timezone_id="Australia/Sydney",locale="en-AU")
      ctx.add_init_script(FAKE)
      pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
      pg.clock.install(time="2026-12-07T17:05:00+11:00")
      pg.clock.resume()
      pg.goto(f"http://localhost:{PORT}/index.html"); pg.wait_for_timeout(5000)
      shots={}
      def snap(name): pg.wait_for_timeout(900); pg.screenshot(path=f"{out}/{name}.png")
      def go(h): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(1800); pg.evaluate("scrollTo(0,0)")
      pg.wait_for_timeout(4000); snap("01-today")
      # tracker: scroll to tracker section
      el=pg.locator('.a-track').first
      try:
        pg.evaluate("scrollTo(0, document.querySelector('.a-track').getBoundingClientRect().top + scrollY - 100)")
      except Exception as e: print("tracker", e)
      snap("02-tracker")
      go("#quran"); snap("03-quran")
      go("#more/farewell"); snap("04-farewell")
      go("#more/names"); snap("05-names")
      go("#more"); pg.click('[data-sub="qibla"]'); pg.wait_for_timeout(4000); snap("06-qibla")
      pg.click('#tabs [data-tab="more"]'); pg.wait_for_timeout(1500); pg.click('[data-sub="women"]'); pg.wait_for_timeout(1500); snap("07-women")
      go("#today"); v=pg.locator('.a-verse').first
      try: pg.evaluate("scrollTo(0, document.querySelector('.a-verse').getBoundingClientRect().top + scrollY - 100)")
      except Exception as e: print("verse",e)
      snap("08-verse")
      print("errors",errs[:5])
  finally: srv.terminate()
run(sys.argv[1], sys.argv[2])

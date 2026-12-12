import sys, base64, os
from PIL import Image
from playwright.sync_api import sync_playwright
S=os.environ.get("IE_SHOTS", "shots"); FONTS="file://" + os.path.abspath(os.environ.get("IE_ROOT", ".")) + "/assets/fonts.css"
TH={ # bg top, bg bottom, title ink, sub ink
 "sky":("#eef3f8","#cdd9e6","#132c44","#3d5a78"),
 "mint":("#eef6f3","#cbe3db","#0d3a33","#3c6b61"),
 "sand":("#f7f1e6","#e8d9bf","#2e2111","#7a5a32"),
 "amber":("#f8eedd","#e6cfa6","#33230d","#80591f"),
 "rose":("#f8eeeb","#e8d0ca","#40202b","#8a4d5c"),
}
P=[("01-today","sky","Every prayer, on time","Live prayer times for your city, with a verse or hadith for each prayer."),
   ("02-tracker","mint","Track every salah","Mark each prayer and watch your streak grow, day by day."),
   ("03-quran","sand","Understand the Qur'an","70 surahs with meanings and study notes, in English and Bangla."),
   ("04-farewell","amber","The Farewell Sermon","The Prophet's ﷺ last Hajj addresses, from authentic sources."),
   ("05-names","mint","99 Names of Allah","Each name with its meaning, in Arabic, English and Bangla."),
   ("06-qibla","sky","Find the Qibla","A true-north compass that works anywhere in the world."),
   ("07-women","rose","For the believing women","Period days in the tracker, with gentle reminders."),
   ("08-verse","sand","A verse for every day","On your home screen as a widget, in English and Bangla.")]
RAW={"01-today":"01-today","02-tracker":"02-tracker","03-quran":"03-quran","04-farewell":"04-farewell","05-names":"05-names","06-qibla":"06-qibla","07-women":"07-women","08-verse":"08-verse"}
OUTNAME={"01-today":"01-today","02-tracker":"02-prayer-tracker","03-quran":"03-quran","04-farewell":"04-farewell-sermon","05-names":"05-99-names","06-qibla":"06-qibla","07-women":"07-for-women","08-verse":"08-daily-verse"}
def b64(p): return "data:image/png;base64,"+base64.b64encode(open(p,"rb").read()).decode()
def icons(ink):
  sig=f'<svg viewBox="0 0 20 16" width="1.3em" height="1em"><g fill="{ink}"><rect x="1" y="11" width="3" height="4" rx=".6"/><rect x="6" y="8" width="3" height="7" rx=".6"/><rect x="11" y="5" width="3" height="10" rx=".6"/><rect x="16" y="1.5" width="3" height="13.5" rx=".6"/></g></svg>'
  wifi=f'<svg viewBox="0 0 20 16" width="1.25em" height="1em"><path fill="{ink}" d="M10 15.2l-2.6-3.1a4 4 0 0 1 5.2 0zM3.6 7.6a9.8 9.8 0 0 1 12.8 0l-1.9 2.3a6.8 6.8 0 0 0-9 0zM.3 3.7a15 15 0 0 1 19.4 0l-1.9 2.3a12 12 0 0 0-15.6 0z"/></svg>'
  bat=f'<svg viewBox="0 0 26 14" width="1.75em" height=".95em"><rect x=".8" y=".8" width="21.4" height="12.4" rx="3.2" fill="none" stroke="{ink}" stroke-width="1.4" opacity=".55"/><rect x="2.6" y="2.6" width="15.6" height="8.8" rx="1.8" fill="{ink}"/><rect x="23.2" y="4.6" width="2" height="4.8" rx="1" fill="{ink}" opacity=".55"/></svg>'
  return wifi+sig+'<span class="pct">87%</span>'+bat
def html(kind,key,theme,title,sub,raw):
  t0,t1,ink,sink=TH[theme]
  im=Image.open(raw).convert("RGB"); bg='#%02x%02x%02x'%im.getpixel((6,6))
  W,H=(1080,1920) if kind=="phone" else (2560,1440)
  if kind=="phone":
    dev=f'''<div class="dev phone"><div class="scr"><div class="sb"><span class="tm">5:05</span><span class="cam"></span><span class="ic">{icons('#1a1a1a')}</span></div><img src="{b64(raw)}"></div><i class="btn b1"></i><i class="btn b2"></i></div>'''
    txt=f'<div class="txt"><h1>{title}</h1><p>{sub}</p></div>'
  else:
    dev=f'''<div class="dev tab"><span class="tcam"></span><div class="scr"><div class="sb"><span class="tm">5:05 &nbsp;Mon 7 Dec</span><span class="ic">{icons('#1a1a1a')}</span></div><img src="{b64(raw)}"></div></div>'''
    txt=f'<div class="txt"><h1>{title}</h1><p>{sub}</p></div>'
  return f'''<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="{FONTS}"><style>
*{{margin:0;box-sizing:border-box}} html,body{{width:{W}px;height:{H}px;overflow:hidden}}
body{{background:radial-gradient(120% 70% at 50% 0%, {t0} 0%, {t1} 100%);font-family:'DS Sans',sans-serif;position:relative}}
body:before{{content:"";position:absolute;inset:0;background-image:linear-gradient({ink}0a 1px,transparent 1px),linear-gradient(90deg,{ink}0a 1px,transparent 1px);background-size:{W//14}px {W//14}px;mask:linear-gradient(#000,transparent 70%)}}
h1{{font-family:'DS Display',serif;color:{ink};font-weight:400;letter-spacing:-.01em;line-height:1.08}}
p{{color:{sink};line-height:1.32}}
.dev{{position:absolute;background:#0d0d0f;box-shadow:0 0 0 2px #3a3b40, 0 0 0 5px #8d9096, 0 40px 90px rgba(20,25,30,.35),0 12px 30px rgba(20,25,30,.25)}}
.scr{{position:absolute;overflow:hidden;background:{bg}}}
.scr img{{display:block;width:100%}}
.sb{{display:flex;align-items:center;justify-content:space-between;background:{bg};color:#1a1a1a;font-weight:600;position:relative}}
.sb .ic{{display:flex;align-items:center;gap:.32em}} .sb .pct{{font-size:.92em;margin-left:.15em}}
.btn{{position:absolute;background:linear-gradient(90deg,#6e7176,#a3a6ab);border-radius:4px}}
/* phone: Galaxy S24 */
.phone{{left:{(W-880)//2}px;top:455px;width:880px;height:1906px;border-radius:92px}}
.phone .scr{{left:13px;top:13px;right:13px;bottom:13px;border-radius:80px}}
.phone .sb{{height:{int(852*96/1080)}px;padding:0 54px 0 58px;font-size:27px}}
.phone .cam{{position:absolute;left:50%;top:50%;width:28px;height:28px;margin:-14px;border-radius:50%;background:#050505;box-shadow:inset 0 0 0 4px #15161a}}
.phone .b1{{right:-9px;top:330px;width:6px;height:150px}} .phone .b2{{right:-9px;top:520px;width:6px;height:90px}}
.phone ~ .txt, .txt{{}}
</style><style>
{"".join([
 f".txt{{position:absolute;left:70px;right:70px;top:120px;text-align:center}} .txt h1{{font-size:{96 if len(title)<=19 else 82}px}} .txt p{{font-size:41px;margin-top:22px}}" if kind=="phone" else
 f".txt{{position:absolute;left:130px;width:640px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center}} .txt h1{{font-size:{116 if len(title)<=19 else 100}px}} .txt p{{font-size:48px;margin-top:30px}} .tab{{left:860px;top:{(1440-1010)//2}px;width:1580px;height:1010px;border-radius:64px}} .tab .scr{{left:30px;top:30px;right:30px;bottom:30px;border-radius:36px}} .tab .sb{{height:{int(1520*64/2560)}px;padding:0 40px;font-size:24px}} .tcam{{position:absolute;left:50%;top:12px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#26272c}}"])}
</style></head><body>{txt}{dev}</body></html>'''
kind=sys.argv[1]; rawdir=sys.argv[2]
with sync_playwright() as p:
  b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
  W,H=(1080,1920) if kind=="phone" else (2560,1440)
  pg=b.new_page(viewport={"width":W,"height":H})
  for key,theme,title,sub in P:
    f=f"{S}/tmp-{key}.html"; open(f,"w").write(html(kind,key,theme,title,sub,f"{rawdir}/{RAW[key]}.png"))
    pg.goto("file://"+f); pg.wait_for_timeout(500)
    out=f"{S}/out/{'phone' if kind=='phone' else '10in'}/{OUTNAME[key]}.png"; pg.screenshot(path=out)
    if kind!="phone": Image.open(out).resize((1920,1080),Image.LANCZOS).save(f"{S}/out/7in/{OUTNAME[key]}.png")
print("done")

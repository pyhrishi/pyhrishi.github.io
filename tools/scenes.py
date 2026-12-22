# Takes the pictures of each building used on the detail pages. Run after a build. Pass names to redo only those.
import io, os, subprocess, sys, time
from PIL import Image
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
D = "document.querySelector"
PICK = {
    'bidgely-house': ('bidgely', "const i=%s('.scrub input');i.value=i.max*.54;i.dispatchEvent(new Event('input',{bubbles:true}))" % D, 40),
    'bidgely-night': ('bidgely', "const i=%s('.scrub input');i.value=i.max*.84;i.dispatchEvent(new Event('input',{bubbles:true}))" % D, 40),
    'zintlr-fund': ('zintlr', "S.life.zintlr.go('fund',true)", 84), 'zintlr-site': ('zintlr', "S.life.zintlr.go('site',true)", 60), 'zintlr-bank': ('zintlr', "S.life.zintlr.go('bank',true)", 90), 'zintlr-hq': ('zintlr', "S.life.zintlr.go('hq',true)", 60),
    'zigram-speed': ('zigram', '', 30), 'zigram-rules': ('zigram', D + "('#zigram [data-m=rules]').click();document.querySelectorAll('.signals .chip')[2].click();document.querySelectorAll('.signals .chip')[4].click()", 110), 'zigram-judge': ('zigram', D + "('#zigram [data-m=judge]').click()", 50),
    'datahash-build': ('datahash', D + "('.plug').click();document.querySelectorAll('.mad button').forEach((b,i)=>{for(let k=0;k<=i;k++)b.click()})", 40), 'datahash-signals': ('datahash', D + "('#datahash [data-m=signals]').click();S.life.desk.wait=0", 100), 'datahash-doors': ('datahash', D + "('#datahash [data-m=doors]').click();document.querySelectorAll('.paths .chip')[1].click()", 80),
    'medianet-auction': ('medianet', "S.life.ads.go=1;S.life.ads.at=.30", 14), 'medianet-trace': ('medianet', D + "('#medianet [data-m=trace]').click()", 62), 'medianet-race': ('medianet', D + "('#medianet [data-m=race]').click()", 70),
}
HERO = {'bidgely-house', 'zintlr-hq', 'zigram-judge', 'datahash-signals', 'medianet-race'}  # also kept twice as large, for the top of each page
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8124'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); os.makedirs('still', exist_ok=True)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME'), args=['--no-sandbox'])
        q = b.new_page(viewport={'width': 880, 'height': 1000}, device_scale_factor=2); q.on('pageerror', lambda e: print('error', str(e)[:200]))
        q.add_init_script("window.__gpu='gpu';window.__poster=1;window.__hour=11"); q.goto('http://localhost:8124/'); q.wait_for_function('window.__city', timeout=60000); q.wait_for_timeout(1500)
        q.add_style_tag(content='.bar,.tags,main{opacity:0!important}')
        for name, (job, js, n) in PICK.items():
            if sys.argv[1:] and name not in sys.argv[1:]: continue
            place = f"scrollTo({{top:{D}('#{job} .board-card').getBoundingClientRect().top+scrollY-(innerHeight-300),behavior:'instant'}})"
            q.evaluate('scrollTo({top:0,behavior:"instant"})'); q.wait_for_timeout(300); q.evaluate(place); q.wait_for_timeout(1900); q.evaluate('window.S=__city;__city.run(false)'); q.evaluate('()=>{%s}' % js); q.wait_for_timeout(500)
            for k in (1, n): q.evaluate(place); q.wait_for_timeout(250); q.evaluate('()=>{%s}' % js if name == 'zintlr-fund' else '1'); q.evaluate('n=>S.rawstep(n)', k); q.wait_for_timeout(350)
            m = Image.open(io.BytesIO(q.screenshot(clip={'x': 0, 'y': 62, 'width': 880, 'height': 550}))).convert('RGB')
            if name in HERO: m.save(f'still/{name}-hero.webp', quality=52, method=6)
            m.resize((1100, 688), Image.LANCZOS).save(f'still/{name}.webp', quality=66, method=6)
            q.evaluate('__city.run(true)')
        b.close()
finally:
    srv.kill()

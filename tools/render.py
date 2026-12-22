# Renders the hero stills, share image, phone icon and résumé PDF from the built site.
# Pass 'pdf' to redo only the résumé PDF. Needs Playwright and Pillow.
import io, subprocess, sys, time, os
from PIL import Image
from playwright.sync_api import sync_playwright
def page(b, w, h, d, hour):
    q = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=d)
    q.add_init_script(f"Object.defineProperty(window,'__poster',{{value:1}});window.__hour={hour}")
    q.goto('http://localhost:8124/'); q.wait_for_timeout(1200); q.mouse.move(9, 9); q.mouse.move(12, 12); q.wait_for_timeout(3500)
    return q


def stills(b):
    # What people see before the live scene is ready: one per time of day and orientation
    os.makedirs('still', exist_ok=True)
    for when, hour in (('dusk', 18.2), ('night', 22.5), ('day', 10.5)):
        for name, w, h, d in (('tall', 390, 700, 2), ('wide', 1440, 860, 1.25)):
            q = page(b, w, h, d, hour)
            q.add_style_tag(content='.stage,.bar,.hero::after{visibility:hidden!important}.hero::after{display:none}'); q.wait_for_timeout(400)
            Image.open(io.BytesIO(q.screenshot())).convert('RGB').save(f'still/{when}-{name}.webp', quality=60, method=6); q.close()
    g = page(b, 1200, 630, 1, 18.2)
    g.add_style_tag(content='.bar,.hero .col{display:none!important}.stage>div{display:block!important}.stage{padding:0 56px 34px!important}.hero h1{font-size:92px!important}.hero h1 span{display:inline}')
    g.set_viewport_size({'width': 1200, 'height': 631}); g.wait_for_timeout(300); g.set_viewport_size({'width': 1200, 'height': 630}); g.wait_for_timeout(1500)
    g.screenshot(path='og.jpg', type='jpeg', quality=86)
    i = b.new_page(viewport={'width': 180, 'height': 180}); i.set_content('<style>*{margin:0}</style>' + open('icon.svg').read().replace('rx="10"', '').replace('<svg ', '<svg width="180" height="180" ')); i.screenshot(path='apple-touch-icon.png')


os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8124'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME'), args=['--no-sandbox'])
        if sys.argv[1:] != ['pdf']:
          stills(b)
        r = b.new_page(); r.goto('http://localhost:8124/resume/'); r.wait_for_timeout(900)
        r.pdf(path='resume/Hrishikesh_Sarode_Resume.pdf', format='A4', prefer_css_page_size=True, print_background=True)
        b.close()
finally:
    srv.kill()

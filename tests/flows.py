"""Every journey, in a real browser. Serve the folder first: python3 -m http.server 8123, then python3 tests/flows.py [address]"""
import sys
from common import Run
from playwright.sync_api import sync_playwright
U = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8123/'
with sync_playwright() as p:
    r = Run(p.chromium.launch(), U); g = r.page(); price = lambda: int(g.inner_text('#price').replace('¥', '').replace(',', ''))
    r.audit(g, 'phone, placing'); a = price(); g.fill('#cm', '16'); r.ok('bigger costs more', price() > a); r.ok('size is shown', '16 cm' in g.inner_text('#cmout'))
    g.click('[data-zone=ankle]'); r.ok('size drops to suit the ankle', '9 cm' in g.inner_text('#cmout')); g.fill('#cm', '12'); r.ok('warns when too big for the ankle', g.locator('#fit.warn').count() == 1); g.fill('#cm', '8')
    T = lambda: g.get_attribute('.stage .tat', 'transform'); t0 = T(); b = g.locator('.grab').bounding_box(); g.mouse.move(b['x'] + 20, b['y'] + 20); g.mouse.down(); g.mouse.move(b['x'] + 50, b['y'] + 45, steps=6); g.mouse.up(); r.ok('drag moves the design', T() != t0)
    g.fill('#cm', '6'); c0 = g.inner_text('#cmout'); h = g.locator('.handle rect').bounding_box(); g.mouse.move(h['x'] + 9, h['y'] + 9); g.mouse.down(); g.mouse.move(h['x'] + 40, h['y'] + 60, steps=8); g.mouse.up(); r.ok('corner resizes', g.inner_text('#cmout') != c0)
    g.focus('.grab'); t1 = T(); g.keyboard.press('ArrowLeft'); r.ok('arrow keys move it', T() != t1)
    for d in ['ginkgo', 'moth', 'dagger', 'peak', 'mandala', 'thorn', 'wing']: g.click(f'[data-design={d}]')
    r.ok('all eight designs open', g.get_attribute('[data-design=wing]', 'aria-pressed') == 'true')
    g.click('[data-skin="4"]'); g.click('[data-act=light]'); r.ok('studio lamp', g.locator('.stage.lamp').count() == 1); r.audit(g, 'phone, lamp'); g.click('[data-act=ink]'); r.ok('stencil view', g.locator('.stage .stencil').count() == 1); g.click('[data-act=ink]'); g.click('[data-design=moth]')
    g.click('[data-page=book]'); r.ok('suggests the artist who does this style', g.get_attribute('[data-artist=jiu]', 'aria-pressed') == 'true'); g.click('[data-act=pay]'); r.ok('says what is missing', '日子' in g.inner_text('#toast'))
    g.click('.days button:enabled >> nth=1'); g.click('.slots button:enabled'); g.click('[data-prep=first]'); g.click('[data-prep=sensitive]'); g.fill('#name', '<b>阿禾'); g.click('[data-act=pay]'); r.ok('asks for 18 or over', '18' in g.inner_text('#toast')); g.check('#adult'); r.audit(g, 'phone, booking')
    size = g.inner_text('.recap p'); g.click('[data-act=pay]'); r.ok('waiting for the studio', '等店里' in g.inner_text('.stamp')); r.audit(g, 'phone, booked')
    o = g.context.new_page(); o.set_viewport_size({'width': 390, 'height': 844}); o.goto(U + '#owner'); o.wait_for_timeout(300); s = o.inner_text('.ticket'); r.ok('ticket carries name, size, skin notes and deposit', all(x in s for x in ['<b>阿禾', '夜蛾', '第一次纹身', '敏感肌', '定金已付', size.split('\n')[2].strip()])); r.audit(o, 'phone, studio')
    o.click('[data-ok]'); g.wait_for_timeout(250); r.ok('confirming reaches the customer', '已确认' in g.inner_text('.stamp'))
    o.click('[data-lang=en]'); o.wait_for_timeout(100); r.ok('studio in English', 'Deposit paid' in o.inner_text('.ticket')); r.audit(o, 'phone, studio in English')
    m = lambda k: g.click(f'.menu [data-page={k}]')
    m('mine'); r.ok('booking is listed', g.locator('.mine li').count() == 1); r.audit(g, 'phone, bookings'); m('flash'); r.audit(g, 'phone, flash wall'); g.click('[data-style=cyber]'); r.ok('style filter', g.locator('.wall li').count() == 2); g.click('[data-try=wing]'); r.ok('try it on from the wall', g.get_attribute('[data-design=wing]', 'aria-pressed') == 'true')
    m('artists'); r.audit(g, 'phone, artists'); g.click('[data-with=jiu]'); r.ok('booking an artist picks a design they do', g.get_attribute('[data-artist=jiu]', 'aria-pressed') == 'true' and '擅长' in g.inner_text('[data-artist=jiu]')); m('care')
    for i in range(5): g.click(f'[data-heal="{i}"]')
    r.ok('ageing preview', g.locator('.heal.h4').count() == 1); r.audit(g, 'phone, aftercare'); o.check('[data-set=print]'); o.wait_for_timeout(100); r.ok('setup list remembers', o.is_checked('[data-set=print]')); n = o.locator('.pile li').count(); m('mine'); g.click('[data-cancel]'); o.wait_for_timeout(250); r.ok('cancelling removes the ticket', o.locator('.pile li').count() == n - 1 and g.locator('.mine li').count() == 0)
    for w, h in [(360, 740), (768, 1024), (1440, 900)]: r.audit(r.page(w, h, '?lang=en'), f'{w} wide, English')
    s = r.page(900, 1200, 'slides/'); r.ok('five cards', s.locator('.card').count() == 5); s.click('.clean'); r.ok('clean mode hides the controls', not s.is_visible('.bar') and not s.is_visible('.clean') and s.locator('.slot.on').count() == 1); bb = s.locator('.card >> visible=true').bounding_box(); r.ok('card is exactly 3:4', abs(bb['width'] / bb['height'] - .75) < .001); s.keyboard.press('ArrowRight'); r.ok('arrow turns the page', s.is_visible('#s2')); s.keyboard.press('Escape'); r.ok('Esc brings the controls back', s.is_visible('.clean'))
    r.end()

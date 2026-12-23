"""Test di browser beneran: seret, salah, waktu habis, dua jari, reduced motion. Jalankan: python3 e2e.py"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright

FOTO = sys.argv[1] if len(sys.argv) > 1 else None

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=os.path.join(os.path.dirname(os.path.abspath(__file__)), "public")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"
SITA = [["tongsis"], ["nasi"], ["payung"], ["kamera", "botol"], ["kerudung", "tongsis", "botol"]]

def buka(b, q="", **k):
    c = b.new_context(**{"viewport": {"width": 360, "height": 640}, "has_touch": True, **k})
    p = c.new_page()
    p.galat = []
    p.on("pageerror", lambda e: p.galat.append(str(e)))
    p.on("console", lambda m: m.type == "error" and p.galat.append(m.text))
    p.goto(URL + q)
    return p

def foto(p, n):
    if FOTO: p.screenshot(path=f"{FOTO}/{n}.png")

def tengah(p, sel):
    r = p.locator(sel).bounding_box()
    return r["x"] + r["width"] / 2, r["y"] + r["height"] / 2

def seret(p, dari, ke, lepas=True):
    x, y = tengah(p, dari)
    p.mouse.move(x, y); p.mouse.down(); p.mouse.move(*ke, steps=6)
    p.wait_for_timeout(90)
    if lepas: p.mouse.up()

item = lambda i: f'[data-id="{i}"]'
def gerbang(p, n):
    p.wait_for_function(f"document.querySelectorAll('#urutan li')[{n}]?.className==='kini'")
    p.wait_for_timeout(650)
def ke_kotak(p, i): seret(p, item(i), tengah(p, "#kotak")); p.wait_for_timeout(60)
def tangan(p):
    r = p.locator("#orang").bounding_box()
    return r["x"] + r["width"] * 212 / 260, r["y"] + r["height"] * 142 / 180
def pasang(p): seret(p, "#gelang", tangan(p))
status = lambda p, i: p.locator(item(i)).get_attribute("aria-label")
fase = lambda p: p.locator("#stage").get_attribute("data-fase")

with sync_playwright() as pw:
    b = pw.chromium.launch()

    # 1. Satu ronde bersih, 360px
    p = buka(b); foto(p, "1-mulai")
    assert p.evaluate("document.documentElement.scrollWidth") <= 360
    p.click("#mulai")
    for n, larang in enumerate(SITA):
        gerbang(p, n); foto(p, f"2-tas{n+1}")
        for r in p.locator(".barang").all():
            k = r.bounding_box(); assert k["width"] >= 44 and k["height"] >= 44 and k["x"] >= 0 and k["x"] + k["width"] <= 362, k
        for i in larang: ke_kotak(p, i)
        p.wait_for_timeout(350); foto(p, f"3-sita{n+1}")
        pasang(p)
        if n == 0: p.wait_for_timeout(700); foto(p, "4-gelang")
    p.wait_for_selector("#layar-hasil:visible"); foto(p, "5-hasil-bersih")
    assert p.locator("#stage").get_attribute("data-akhir") == "bersih"
    p.click("#ulang"); gerbang(p, 0)
    assert p.locator("#kotak").is_visible() and int(p.locator("#detik").inner_text()) >= 59
    assert not p.galat, p.galat
    print("ok ronde bersih + ulang")

    # 2. Balikin, lepas di luar, blur, tap doang, dua jari
    ke_kotak(p, "hp"); assert "kotak sita" in status(p, "hp")
    p.wait_for_timeout(400); seret(p, item("hp"), tengah(p, "#meja")); assert "di meja" in status(p, "hp")
    p.wait_for_timeout(500); asal = tengah(p, item("hp"))
    seret(p, item("hp"), (180, 20)); p.wait_for_timeout(900)
    kini = tengah(p, item("hp")); assert abs(kini[0]-asal[0]) < 3 and abs(kini[1]-asal[1]) < 3, (asal, kini)
    seret(p, item("hp"), (200, 100), lepas=False); foto(p, "6-dipegang")
    p.evaluate("dispatchEvent(new Event('blur'))"); p.mouse.up(); p.wait_for_timeout(900)
    kini = tengah(p, item("hp")); assert abs(kini[0]-asal[0]) < 3 and "di meja" in status(p, "hp")
    for _ in range(12): p.mouse.click(*tengah(p, item("hp")))
    assert "di meja" in status(p, "hp") and p.locator(".dipegang").count() == 0
    cdp = p.context.new_cdp_session(p)
    p.wait_for_timeout(500)
    a, c = tengah(p, item("hp")), tengah(p, item("tongsis"))
    t = lambda tipe, *ps: cdp.send("Input.dispatchTouchEvent", {"type": tipe, "touchPoints": [{"x": x, "y": y, "id": i} for i, x, y in ps]})
    t("touchStart", (0, *a)); t("touchStart", (0, *a), (1, *c)); t("touchMove", (0, a[0], a[1]-60), (1, c[0], c[1]-60))
    assert p.locator(".dipegang").count() == 1
    t("touchEnd"); p.wait_for_timeout(900)
    assert p.locator(".dipegang").count() == 0 and p.locator(".barang").count() == 3 and fase(p) == "cek"
    print("ok balikin, lepas di luar, blur, spam tap, dua jari")

    # 3. Salah dua arah: omelan korlap + protes
    ke_kotak(p, "hp"); pasang(p); p.wait_for_timeout(900); foto(p, "7-salah")
    assert "tongsis" in p.locator("#korlap").inner_text() and "HP kan boleh" in p.locator("#bubble").inner_text()
    for _ in range(5): p.mouse.click(*tengah(p, "#gelang"))
    gerbang(p, 1)
    p.click("#intip"); assert p.locator("#aturan").is_visible(); foto(p, "8-aturan"); p.click("#tutup")
    for n in range(1, 5): gerbang(p, n); pasang(p)
    p.wait_for_selector("#layar-hasil:visible"); foto(p, "9-hasil-kacau")
    assert p.locator("#stage").get_attribute("data-akhir") == "kacau" and not p.galat, p.galat
    print("ok salah + kacau")

    # 4. Waktu habis pas lagi nyeret
    p = buka(b, "?detik=2"); p.click("#mulai"); p.wait_for_timeout(700)
    seret(p, item("hp"), (180, 200), lepas=False)
    p.wait_for_selector("#layar-hasil:visible"); p.mouse.up(); foto(p, "10-telat")
    assert p.locator("#stage").get_attribute("data-akhir") == "telat"
    p.click("#ulang"); gerbang(p, 0); assert p.locator(".barang").count() == 3 and not p.galat
    print("ok waktu habis")

    # 5. Reduced motion + keyboard
    p = buka(b, reduced_motion="reduce"); p.focus("#mulai"); p.keyboard.press("Enter"); gerbang(p, 0)
    p.focus(item("tongsis")); p.keyboard.press("Enter"); assert "kotak sita" in status(p, "tongsis")
    p.keyboard.press("Enter"); assert "di meja" in status(p, "tongsis")
    p.focus("#gelang"); p.keyboard.press("Enter"); p.wait_for_timeout(600)
    assert "guncang" in p.locator("#stage").get_attribute("class")
    assert p.evaluate("document.getAnimations().length") == 0 and not p.galat
    print("ok reduced motion + keyboard")

    # 6. Layar pendek dan lebar
    for w, h in ((360, 560), (1280, 800)):
        p = buka(b, viewport={"width": w, "height": h}); p.click("#mulai")
        gerbang(p, 0); p.wait_for_timeout(200)
        r = p.locator("#kotak").bounding_box(); assert r["y"] + r["height"] <= h, r
        foto(p, f"11-{w}x{h}")
    print("ok ukuran layar")
    b.close()

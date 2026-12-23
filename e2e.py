# Test di browser beneran: python3 e2e.py [folder_screenshot]
# Butuh Playwright untuk Python + Chromium.
import http.server, functools, sys, threading, pathlib
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).parent / "public"
SHOT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None

class Diam(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Diam, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"

def shot(page, nama):
    if SHOT:
        SHOT.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(SHOT / f"{nama}.png"))

def tengah(page, sel):
    b = page.locator(sel).bounding_box()
    return b["x"] + b["width"] / 2, b["y"] + b["height"] / 2

def seret(page, dari, ke, jeda=True):
    x, y = tengah(page, dari)
    tx, ty = tengah(page, ke)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(tx, ty, steps=8)
    if jeda:
        page.wait_for_timeout(120)  # berhenti dulu biar nggak kehitung lemparan
    page.mouse.up()
    page.wait_for_timeout(80)

B = "#barang button[data-id={}]".format

def pasang(page):
    """Seret gelang ke pergelangan: (212,142) di gambar orang 260x180."""
    r = page.locator("#orang").bounding_box()
    x, y = tengah(page, "#gelang")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(r["x"] + r["width"] * 212 / 260, r["y"] + r["height"] * 142 / 180, steps=8)
    page.wait_for_timeout(120)
    page.mouse.up()
    page.wait_for_timeout(80)

def tas(page):
    return page.locator("#barang button").evaluate_all("els => els.map(e => e.dataset.id)")

def dilarang(page):
    """Baca aturan dari papan yang dilihat pemain, bukan dari kode game."""
    return set(page.locator("#layar-mulai .aturan ul.x li").evaluate_all("els => els.map(e => e.dataset.id)"))

def muat(page, query=""):
    page.goto(URL + query)
    page.wait_for_load_state("networkidle")

def mulai(page):
    page.click("#mulai")
    expect(page.locator("#gelang")).to_be_visible()
    page.wait_for_timeout(350)  # tunggu barang selesai jatuh

def lanjut(page, ke):
    """Tunggu penonton ke-`ke` siap; kalau ada HT, tutup dulu. Balikin teks HT."""
    ht = page.locator("#ht")
    page.wait_for_function(
        "n => !document.querySelector('#ht').hidden || (stage.dataset.ke == n && stage.dataset.fase == 'cek')", arg=ke)
    teks = None
    if ht.is_visible():
        teks = page.inner_text("#ht-teks")
        page.click("#ht-siap")
        expect(ht).to_be_hidden()
    page.wait_for_timeout(350)
    return teks

def beresin(page, ke):
    """Main bener satu penonton, lalu tunggu yang berikutnya."""
    larang = dilarang(page)
    for i in [i for i in tas(page) if i in larang]:
        seret(page, B(i), "#kotak")
    pasang(page)
    return lanjut(page, ke + 1)

errors = []
with sync_playwright() as p:
    br = p.chromium.launch()
    def halaman(w=390, h=740, **kw):
        ctx = br.new_context(viewport={"width": w, "height": h}, **kw)
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        return pg

    # 1. main bener semua, lewat beberapa HT, sampai waktu habis, rekor nyangkut
    pg = halaman(has_touch=True, device_scale_factor=2)
    muat(pg, "?detik=40")
    assert pg.evaluate("document.documentElement.scrollWidth") <= 390
    shot(pg, "1-mulai")
    awal = dilarang(pg)
    assert len(awal) == 6, awal
    mulai(pg)
    shot(pg, "2-cek")
    pengumuman = []
    for ke in range(9):
        if teks := beresin(pg, ke):
            pengumuman.append(teks)
    assert len(pengumuman) == 3 and len(set(pengumuman)) == 3, pengumuman
    expect(pg.locator("#skor b")).to_have_text("9")
    assert dilarang(pg) != awal
    assert pg.locator("#ubahan li").count() == 3
    for li in pg.locator("#ubahan li").all():
        box, meja = li.bounding_box(), pg.locator("#meja").bounding_box()
        assert box["y"] + box["height"] <= meja["y"] + meja["height"] + 1
    chip = pg.locator("#ubahan").bounding_box()
    for el in pg.locator("#barang button").all():
        b = el.bounding_box()
        assert b["y"] + b["height"] <= chip["y"] + 6, ("barang nutupin chip aturan", b, chip)
    shot(pg, "3-sesudah-ht")
    pg.click("#intip")
    assert pg.locator("#aturan li.baru").count() == 3
    shot(pg, "4-papan")
    pg.keyboard.press("Escape")
    expect(pg.locator("#layar-hasil")).to_be_visible(timeout=45000)
    teks = pg.inner_text("#rincian")
    assert "9 penonton beres" in teks and "Rekor baru!" in teks, teks
    assert pg.inner_text("#judul-hasil") == "Volunteer teladan"
    shot(pg, "5-hasil-bersih")
    pg.click("#ulang")
    expect(pg.locator("#skor b")).to_have_text("0")
    assert pg.locator("#ubahan li").count() == 0 and dilarang(pg) == awal
    muat(pg)
    assert pg.evaluate("localStorage.getItem('jaga-gate:rekor')") == "9"
    print("ok: 9 penonton, 3 HT, aturan berubah, hasil, ulang, rekor")

    # 2. HT: waktu berhenti, tombol nggak kepencet duluan
    pg = halaman()
    muat(pg)
    mulai(pg)
    for ke in range(2):
        beresin(pg, ke)
    larang = dilarang(pg)
    for i in [i for i in tas(pg) if i in larang]:
        seret(pg, B(i), "#kotak")
    pasang(pg)
    pg.wait_for_selector("#ht", state="visible")
    assert pg.locator("#ht-siap").is_disabled()
    pg.wait_for_timeout(600)
    shot(pg, "6-ht")
    sisa = pg.inner_text("#detik")
    pg.wait_for_timeout(2200)
    assert pg.inner_text("#detik") == sisa
    assert pg.locator("#barang button").count() == 0
    expect(pg.locator("#ht-siap")).to_be_focused()
    pg.keyboard.press("Enter")  # keyboard juga bisa
    expect(pg.locator("#ht")).to_be_hidden()
    pg.wait_for_timeout(1300)
    assert int(pg.inner_text("#detik")) < int(sisa)
    print("ok: waktu berhenti selama HT, lanjut setelah Siap")

    # 3. tarik balik, lepas di luar, blur, spam tap, dua jari
    pg = halaman(has_touch=True)
    muat(pg)
    mulai(pg)
    satu, dua = tas(pg)[:2]
    status = lambda i: pg.locator(B(i)).get_attribute("aria-label")
    disita = lambda: pg.locator('#barang [aria-label$="di kotak sita"]').count()
    dipegang = lambda: pg.locator(".dipegang").count()
    pg.wait_for_timeout(500)
    asal = tengah(pg, B(satu))
    seret(pg, B(satu), "#kotak")
    assert "di kotak sita" in status(satu)
    pg.wait_for_timeout(400)
    seret(pg, B(satu), "#meja")
    assert "di meja" in status(satu)
    pg.wait_for_timeout(500)
    asal = tengah(pg, B(satu))
    seret(pg, B(satu), ".atas")  # lepas di luar
    pg.wait_for_timeout(900)
    kini = tengah(pg, B(satu))
    assert abs(kini[0] - asal[0]) < 3 and abs(kini[1] - asal[1]) < 3, (asal, kini)
    assert disita() == 0
    seret(pg, "#gelang", "#meja")
    assert pg.locator("#stage").get_attribute("data-fase") == "cek"
    pg.mouse.move(*asal); pg.mouse.down(); pg.mouse.move(200, 100, steps=6)
    pg.evaluate("dispatchEvent(new Event('blur'))"); pg.mouse.up(); pg.wait_for_timeout(900)
    kini = tengah(pg, B(satu))
    assert abs(kini[0] - asal[0]) < 3 and "di meja" in status(satu) and dipegang() == 0
    for _ in range(12):
        pg.mouse.click(*tengah(pg, B(satu)))
    assert "di meja" in status(satu) and dipegang() == 0
    cdp = pg.context.new_cdp_session(pg)
    pg.wait_for_timeout(500)
    a, c = tengah(pg, B(satu)), tengah(pg, B(dua))
    sentuh = lambda tipe, *ps: cdp.send("Input.dispatchTouchEvent", {"type": tipe, "touchPoints": [{"x": x, "y": y, "id": i} for i, x, y in ps]})
    jumlah = len(tas(pg))
    sentuh("touchStart", (0, *a)); sentuh("touchStart", (0, *a), (1, *c))
    sentuh("touchMove", (0, a[0], a[1] - 60), (1, c[0], c[1] - 60))
    assert dipegang() == 1
    sentuh("touchEnd"); pg.wait_for_timeout(900)
    assert dipegang() == 0 and len(tas(pg)) == jumlah and pg.locator("#stage").get_attribute("data-fase") == "cek"
    print("ok: tarik balik, drop di luar, blur, spam tap, dua jari")

    # 4. salah dua arah, sampai waktu habis, layar parkiran
    pg = halaman()
    muat(pg, "?detik=9")
    mulai(pg)
    larang = dilarang(pg)
    boleh = [i for i in tas(pg) if i not in larang][0]
    seret(pg, B(boleh), "#kotak")
    sebelum = int(pg.inner_text("#detik"))
    pasang(pg)
    pg.wait_for_timeout(500)
    assert sebelum - int(pg.inner_text("#detik")) >= 3, "waktu nggak kepotong"
    expect(pg.locator("#denda")).to_have_text("-3 detik")
    teks = pg.inner_text("#korlap") + " | " + pg.inner_text("#bubble")
    assert "bisa lolos" in teks and "kan boleh" in teks, teks
    shot(pg, "7-korlap")
    lanjut(pg, 1)
    expect(pg.locator("#denda")).to_have_text("")
    expect(pg.locator("#layar-hasil")).to_be_visible(timeout=20000)
    rincian = pg.inner_text("#rincian")
    assert "0 penonton beres" in rincian and "Rekor kamu: 0" in rincian, rincian
    assert "padahal dilarang" in rincian and "padahal boleh" in rincian, rincian
    assert pg.inner_text("#judul-hasil") == "Dipindah ke parkiran"
    shot(pg, "8-hasil-kacau")
    print("ok: salah dua arah, potongan waktu, waktu habis, hasil")

    # 4b. potongan yang ngabisin waktu langsung ke hasil
    pg = halaman()
    muat(pg, "?detik=3")
    assert "potong 3 detik" in pg.inner_text("#layar-mulai")
    pg.click("#mulai")
    pg.focus("#gelang"); pg.keyboard.press("Enter")  # langsung gelang = pasti ada yang lolos
    expect(pg.locator("#layar-hasil")).to_be_visible(timeout=6000)
    assert pg.locator("#stage").get_attribute("data-ke") == "0", "masih ada penonton baru"
    assert "padahal dilarang" in pg.inner_text("#rincian")
    print("ok: potongan ngabisin waktu, langsung hasil")

    # 5. reduced motion + keyboard doang
    pg = halaman(reduced_motion="reduce")
    muat(pg)
    pg.focus("#mulai"); pg.keyboard.press("Enter")
    expect(pg.locator("#gelang")).to_be_visible()
    larang = dilarang(pg)
    for i in [i for i in tas(pg) if i in larang]:
        pg.focus(B(i)); pg.keyboard.press("Enter")
    pg.focus("#gelang"); pg.keyboard.press("Enter")
    lanjut(pg, 1)
    expect(pg.locator("#skor b")).to_have_text("1")
    print("ok: reduced motion + keyboard")

    # 6. layar kecil dan desktop, termasuk HT dan chip aturan
    for w, h, nama in [(360, 560, "9-kecil"), (1280, 800, "10-desktop")]:
        pg = halaman(w, h)
        muat(pg)
        mulai(pg)
        for ke in range(2):
            beresin(pg, ke)
        larang = dilarang(pg)
        for i in [i for i in tas(pg) if i in larang]:
            seret(pg, B(i), "#kotak")
        pasang(pg)
        pg.wait_for_selector("#ht-siap:enabled")
        pg.wait_for_timeout(300)
        shot(pg, nama + "-ht")
        b = pg.locator("#ht-siap").bounding_box()
        assert b["y"] + b["height"] <= h, (nama, "tombol Siap kepotong", b)
        pg.click("#ht-siap")
        pg.wait_for_timeout(500)
        for el in pg.locator("#barang button").all() + [pg.locator("#kotak"), pg.locator("#gelang")]:
            b = el.bounding_box()
            assert b["x"] >= -1 and b["x"] + b["width"] <= w + 1 and b["y"] + b["height"] <= h + 1, (nama, b)
            assert b["width"] >= 44 and b["height"] >= 44
        shot(pg, nama)
    print("ok: 360x560 dan 1280x800")
    br.close()

srv.shutdown()
assert not errors, errors
print("semua lolos")

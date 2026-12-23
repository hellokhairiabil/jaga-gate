# Jaga Gate

Versi: 0.2.1

Game parodi jadi volunteer konser. Satu menit buat beresin penonton sebanyak mungkin: seret barang terlarang ke kotak sita, lalu seret gelang ke tangannya. Penonton yang salah motong 3 detik. Tiap tiga penonton, korlap ganti aturan lewat HT.
Band dan aturannya karangan.

- Main di lokal: `python3 -m http.server -d public`, buka http://localhost:8000
- Setel durasi: tambah `?detik=30` di link
- Test aturan: `node --test test.js`
- Test browser (butuh Playwright untuk Python): `python3 e2e.py`, atau `python3 e2e.py folder` buat nyimpen screenshot

| File | Isi |
|---|---|
| `public/game.js` | Aturan main, acak isi tas, perubahan aturan, dialog |
| `public/main.js` | Seret, pegas, alur layar |
| `public/gambar.js` | Gambar SVG |
| `public/suara.js` | Suara dan getar |

Deploy: otomatis tiap push ke `main` (Cloudflare Workers, `wrangler.jsonc`), setelah repo disambungin.

Font: Lilita One dan Figtree (SIL Open Font License).

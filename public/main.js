import { BARANG, DURASI, buatGame, DENDA } from './game.js'
import { GAMBAR, GELANG, kerumunan, orang } from './gambar.js'
import { BUNYI, getar, setSuara, siapkanSuara, suaraNyala } from './suara.js'

const $ = (id) => document.getElementById(id)
const stage = $('stage')
const tenang = matchMedia('(prefers-reduced-motion: reduce)')

// ?detik=30 buat nyetel susahnya atau ngetes layar hasil.
const detikUrl = Number(new URLSearchParams(location.search).get('detik'))
const game = buatGame({ durasi: detikUrl > 0 ? detikUrl * 1000 : DURASI })

// ---------- Pegas ----------
const KAKU = 420, REDAM = 30, LANGKAH = 1 / 120

class Benda {
  constructor(el) {
    this.el = el
    this.v = { x: 0, y: 0, s: 1, r: 0 }
    this.laju = { x: 0, y: 0, s: 0, r: 0 }
    this.tuju = { x: 0, y: 0, s: 1, r: 0 }
    this.dipegang = false
  }
  loncat(nilai) {
    Object.assign(this.v, nilai)
    Object.assign(this.tuju, nilai)
    this.laju = { x: 0, y: 0, s: 0, r: 0 }
    this.gambar()
  }
  maju(dt) {
    for (const k in this.v) {
      if (this.dipegang && (k === 'x' || k === 'y')) continue
      if (tenang.matches) { this.v[k] = this.tuju[k]; this.laju[k] = 0; continue }
      this.laju[k] += ((this.tuju[k] - this.v[k]) * KAKU - this.laju[k] * REDAM) * dt
      this.v[k] += this.laju[k] * dt
    }
  }
  gambar() {
    const { x, y, s, r } = this.v
    this.el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`
  }
}

// ---------- Tata letak ----------
const GESER_RAK = -10
const benda = new Map()
const gelang = new Benda($('gelang'))
$('gelang').innerHTML = GELANG
let slotKotak = []
let zona = {}

function kotakDari(el) {
  const a = stage.getBoundingClientRect(), b = el.getBoundingClientRect()
  return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }
}
function ukur() {
  const depan = kotakDari(document.querySelector('.depan'))
  const t = Math.min(depan.h, 190), l = (t * 260) / 180
  zona = {
    kotak: kotakDari($('kotak')), meja: kotakDari($('meja')), rak: kotakDari($('rak')),
    tangan: { x: (212 / 260) * l, y: depan.y + depan.h - t + (142 / 180) * t },
  }
  Object.assign($('bibir').style, {
    left: `${zona.kotak.x}px`, top: `${zona.kotak.y + zona.kotak.h - 34}px`, width: `${zona.kotak.w}px`, height: '34px',
  })
}
const RUMAH = {
  3: [[.2, .42, -7], [.5, .5, 4], [.8, .42, 9]],
  4: [[.17, .3, -8], [.42, .64, 5], [.62, .28, -4], [.85, .62, 8]],
  5: [[.16, .29, -7], [.5, .27, 5], [.84, .29, 9], [.33, .68, 6], [.68, .68, -6]],
}
function tempat(id) {
  const slot = slotKotak.indexOf(id)
  if (slot >= 0) {
    const k = zona.kotak
    return { x: k.x + k.w * (.2 + .3 * (slot % 3)), y: k.y + (slot < 3 ? 34 : 72), s: .6, r: (slot % 2 ? 1 : -1) * 9 }
  }
  const tas = game.state.p.tas, [px, py, r] = RUMAH[tas.length][tas.indexOf(id)], m = zona.meja
  const bawah = game.state.ubahan.length ? 44 : 14 // sisain tempat buat chip aturan
  return { x: m.x + m.w * px, y: m.y + (m.h - bawah) * py, s: Math.min(1, m.h / 190), r }
}
const rumahGelang = () => ({ x: zona.rak.x + zona.rak.w / 2, y: zona.rak.y + zona.rak.h / 2 + GESER_RAK, s: 1, r: -8 })
const pulang = (id) => Object.assign(benda.get(id).tuju, tempat(id))

addEventListener('resize', () => {
  batalSeret()
  ukur()
  if (game.state.fase === 'cek') for (const id of benda.keys()) pulang(id)
  gelang.loncat(rumahGelang())
})

// ---------- Seret ----------
let seret = null

function pasangSeret(b, { lepas, dekat }) {
  const { el } = b
  el.addEventListener('pointerdown', (e) => {
    if (seret || e.button !== 0 || game.state.fase !== 'cek') return
    e.preventDefault()
    siapkanSuara()
    const a = stage.getBoundingClientRect()
    const px = e.clientX - a.left, py = e.clientY - a.top
    // Di layar sentuh, barang naik dikit biar nggak ketutup jari.
    seret = { b, id: e.pointerId, a, dx: b.v.x - px, dy: b.v.y - py, naik: e.pointerType === 'touch' ? 18 : 4, px, py, jejak: [[e.timeStamp, px, py]], dekat }
    try { el.setPointerCapture(e.pointerId) } catch {}
    b.dipegang = true
    b.tuju.s = 1.14
    b.v.y -= seret.naik
    el.classList.add('dipegang')
    stage.classList.add('menyeret')
    BUNYI.angkat()
    getar(8)
  })
  el.addEventListener('pointermove', (e) => {
    if (seret?.b !== b || e.pointerId !== seret.id) return
    const s = seret
    s.px = e.clientX - s.a.left
    s.py = e.clientY - s.a.top
    b.v.x = s.px + s.dx
    b.v.y = s.py + s.dy - s.naik
    s.jejak.push([e.timeStamp, s.px, s.py])
    while (s.jejak.length > 2 && e.timeStamp - s.jejak[0][0] > 80) s.jejak.shift()
    b.tuju.r = Math.max(-16, Math.min(16, lajuJari()[0] * 14))
    dekat({ x: s.px, y: s.py })
  })
  el.addEventListener('pointerup', (e) => {
    if (seret?.b !== b || e.pointerId !== seret.id) return
    const [lx, ly] = lajuJari(e.timeStamp)
    const titik = { x: seret.px, y: seret.py }
    // Lemparan dihitung: arah jari diterusin dikit.
    const lempar = { x: titik.x + lx * 130, y: titik.y + ly * 130 }
    b.laju.x = lx * 1000
    b.laju.y = ly * 1000
    selesaiSeret()
    lepas(titik, lempar)
  })
  for (const n of ['pointercancel', 'lostpointercapture'])
    el.addEventListener(n, (e) => { if (seret?.b === b && e.pointerId === seret.id) batalSeret() })
}
function lajuJari(kini) {
  const j = seret.jejak, [t0, x0, y0] = j[0], [t1, x1, y1] = j[j.length - 1]
  if (t1 === t0 || (kini && kini - t1 > 60)) return [0, 0]
  return [(x1 - x0) / (t1 - t0), (y1 - y0) / (t1 - t0)]
}
function selesaiSeret() {
  const { b } = seret
  seret = null
  b.dipegang = false
  b.el.classList.remove('dipegang')
  stage.classList.remove('menyeret', 'siap-sita', 'siap-gelang')
}
function batalSeret() {
  if (!seret) return
  const { b } = seret
  selesaiSeret()
  if (b === gelang) Object.assign(b.tuju, rumahGelang())
  else if (benda.get(b.id) === b) pulang(b.id)
}
addEventListener('blur', batalSeret)
document.addEventListener('visibilitychange', () => document.hidden && batalSeret())

const di = (p, z, lebih = 0) => p.x > z.x - lebih && p.x < z.x + z.w + lebih && p.y > z.y - lebih && p.y < z.y + z.h + lebih
const diKotak = (p) => di(p, zona.kotak, 14)
const diTangan = (p) => Math.hypot(p.x - zona.tangan.x, p.y - zona.tangan.y) < 74 || (p.x < zona.tangan.x && p.y < zona.meja.y - 4 && p.y > zona.tangan.y - 110)

// ---------- Aksi ----------
function sita(id) {
  if (!game.sita(id)) return pulang(id)
  const kosong = slotKotak.indexOf(null)
  if (kosong >= 0) slotKotak[kosong] = id
  else slotKotak.push(id)
  pulang(id)
  label(id)
  BUNYI.sita()
  getar(18)
  bilang(BARANG[id].reaksi)
  petunjuk()
}
function balikin(id) {
  if (game.balikin(id)) {
    slotKotak[slotKotak.indexOf(id)] = null
    label(id)
    BUNYI.taruh()
    petunjuk()
  }
  pulang(id)
}
const label = (id) => benda.get(id).el.setAttribute('aria-label', `${BARANG[id].nama}, ${game.state.sita.has(id) ? 'di kotak sita' : 'di meja'}`)

function buatBarang(id) {
  const el = document.createElement('button')
  el.className = 'benda barang'
  el.dataset.id = id
  el.innerHTML = `${GAMBAR[id]}<span class="nama">${BARANG[id].nama}</span>`
  const b = new Benda(el)
  b.id = id
  benda.set(id, b)
  $('barang').append(el)
  label(id)
  pasangSeret(b, {
    dekat: (p) => stage.classList.toggle('siap-sita', diKotak(p)),
    lepas(titik, lempar) {
      const diSita = game.state.sita.has(id)
      if (!diSita && (diKotak(titik) || diKotak(lempar))) return sita(id)
      if (diSita && !diKotak(titik) && (di(titik, zona.meja) || di(lempar, zona.meja))) return balikin(id)
      BUNYI.taruh()
      pulang(id)
    },
  })
  // detail 0 = dari keyboard atau screen reader, bukan sentuhan.
  el.addEventListener('click', (e) => {
    if (e.detail !== 0 || game.state.fase !== 'cek') return
    siapkanSuara()
    batalSeret()
    game.state.sita.has(id) ? balikin(id) : sita(id)
  })
  return b
}

pasangSeret(gelang, {
  dekat: (p) => stage.classList.toggle('siap-gelang', diTangan(p)),
  lepas(titik, lempar) {
    if (diTangan(titik) || diTangan(lempar)) return pasangGelang()
    BUNYI.taruh()
    Object.assign(gelang.tuju, rumahGelang())
  },
})
$('gelang').addEventListener('click', (e) => {
  if (e.detail !== 0 || game.state.fase !== 'cek') return
  siapkanSuara()
  batalSeret()
  pasangGelang()
})

let jeda = []
const nanti = (fn, ms) => jeda.push(setTimeout(fn, ms))
function bersihkanJeda() { jeda.forEach(clearTimeout); jeda = [] }

function daftar(ids) {
  const n = ids.map((id) => BARANG[id].nama.replace(/^(?!HP)./, (c) => c.toLowerCase()))
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} sama ${n.at(-1)}` : n[0]
}

function pasangGelang() {
  const p = game.state.p
  const hasil = game.gelang()
  if (!hasil) return
  stage.dataset.fase = 'respon'
  $('petunjuk').textContent = ''
  Object.assign(gelang.tuju, { ...zona.tangan, s: .5, r: -90 })
  nanti(() => {
    BUNYI.scan()
    getar([14, 40, 22])
    $('orang').innerHTML = orang(p.nama, hasil.salahSita.length ? 'kesal' : 'senang') + '<i class="pakai"></i>'
    gelang.loncat({ ...rumahGelang(), s: 0 })
    gelang.tuju.s = 1
  }, tenang.matches ? 0 : 120)
  nanti(() => {
    skor()
    if (hasil.salahSita.length) {
      bilang(`Loh, ${daftar(hasil.salahSita)} kan boleh!`)
      BUNYI.protes()
    } else bilang(hasil.bersih ? p.bersih : 'Hehe. Makasih ya, Kak.')
    if (hasil.lolos.length) {
      $('korlap').innerHTML = `<div class="omelan">${orang('Korlap', 'kesal')}<p><b>Korlap</b>Woi! Kok ${daftar(hasil.lolos)} bisa lolos?</p></div>`
      BUNYI.peluit()
    }
    if (!hasil.bersih) {
      getar([60, 40, 60])
      stage.classList.add('guncang')
      $('denda').textContent = `-${DENDA / 1000} detik`
    }
  }, 280)
  nanti(() => {
    $('orang').classList.add('pergi')
    for (const b of benda.values()) b.el.classList.add('pergi')
    bilang('')
    $('korlap').textContent = ''
    $('denda').textContent = ''
    stage.classList.remove('guncang')
  }, hasil.bersih ? 850 : 2300)
  nanti(() => {
    const u = game.lanjut()
    if (game.state.fase === 'hasil') return tampilHasil()
    u ? tampilHt(u) : datang()
  }, hasil.bersih ? 1100 : 2560)
}

// ---------- Tampilan ----------
function bilang(teks) {
  const b = $('bubble')
  if (b.textContent === teks) return
  b.textContent = teks
  b.classList.remove('muncul')
  void b.offsetWidth
  b.classList.add('muncul')
}
function petunjuk() {
  const s = game.state
  $('petunjuk').textContent = s.ke > 0 ? '' : s.sita.size ? 'Udah beres? Seret gelang ke tangannya' : 'Seret yang dilarang ke kotak sita'
}
const skor = () => { $('skor').innerHTML = `Beres <b>${game.state.beres}</b>` }

function renderAturan() {
  const { aturan, ubahan } = game.state
  const baru = new Set(ubahan.map((u) => u.id))
  const isi = (d) => Object.keys(BARANG).filter((id) => aturan[id] === d)
    .map((id) => `<li data-id="${id}"${baru.has(id) ? ' class="baru"' : ''}>${GAMBAR[id]}${BARANG[id].nama}</li>`).join('')
  for (const el of document.querySelectorAll('.aturan'))
    el.innerHTML = `<h3 class="x">Dilarang masuk</h3><ul class="x">${isi(true)}</ul><h3 class="v">Boleh masuk</h3><ul class="v">${isi(false)}</ul>`
  $('ubahan').innerHTML = ubahan.map((u) => `<li class="${u.dilarang ? 'x' : 'v'}" aria-label="${BARANG[u.id].nama} sekarang ${u.dilarang ? 'dilarang' : 'boleh'}">${GAMBAR[u.id]}<b aria-hidden="true">${u.dilarang ? '✗' : '✓'}</b></li>`).join('')
}

const kosongkanMeja = () => {
  $('barang').textContent = ''
  benda.clear()
  slotKotak = []
}

function tampilHt(u) {
  batalSeret()
  kosongkanMeja()
  stage.dataset.fase = 'ht'
  renderAturan()
  $('ht-teks').textContent = u.teks
  $('ht-ikon').innerHTML = `${GAMBAR[u.id]}<b class="${u.dilarang ? 'x' : 'v'}">${u.dilarang ? 'Dilarang' : 'Boleh'}</b>`
  // Jeda bentar biar nggak kepencet pas jari masih ngebut.
  const tombol = $('ht-siap')
  tombol.disabled = true
  $('ht').hidden = false
  nanti(() => { tombol.disabled = false; tombol.focus() }, 450)
  BUNYI.ht()
  getar([30, 60, 30])
}

function datang() {
  const p = game.state.p
  stage.dataset.fase = 'cek'
  stage.dataset.ke = game.state.ke
  kosongkanMeja()
  const o = $('orang')
  o.classList.remove('pergi')
  o.classList.add('antri')
  o.innerHTML = orang(p.nama)
  void o.offsetWidth
  o.classList.remove('antri')
  bilang(p.datang)
  petunjuk()
  const m = zona.meja
  p.tas.forEach((id, i) => {
    const b = buatBarang(id)
    // Barang tumpah dari arah pemiliknya.
    b.loncat({ x: m.x + m.w * .3, y: m.y - 10, s: .2, r: i * 40 - 60 })
    pulang(id)
  })
}

function mulai() {
  bersihkanJeda()
  siapkanSuara()
  game.mulai()
  $('layar-mulai').hidden = $('layar-hasil').hidden = $('ht').hidden = true
  $('korlap').textContent = $('denda').textContent = ''
  skor()
  renderAturan()
  stage.classList.remove('guncang')
  ukur()
  gelang.loncat(rumahGelang())
  datang()
}

const AKHIR = {
  legenda: ['Korlap bengong', 'Besok kamu yang jadi korlap.'],
  teladan: ['Volunteer teladan', 'Korlap mulai hafal nama kamu.'],
  lumayan: ['Lumayan, Kak', 'Shift besok masih dipanggil.'],
  parkir: ['Dipindah ke parkiran', 'Mulai besok kamu jaga motor.'],
}
function catatRekor(n) {
  let lama = 0
  try {
    lama = Number(localStorage.getItem('jaga-gate:rekor')) || 0
    if (n > lama) localStorage.setItem('jaga-gate:rekor', n)
  } catch {}
  return { lama, baru: n > lama }
}
function barisIkon(judul, ids) {
  if (!ids.length) return ''
  const n = {}
  for (const id of ids) n[id] = (n[id] ?? 0) + 1
  return `<div><h3>${judul}</h3><div class="ikon">${Object.entries(n)
    .map(([id, c]) => `<span role="img" aria-label="${BARANG[id].nama}, ${c} kali">${GAMBAR[id]}${c > 1 ? `<b>×${c}</b>` : ''}</span>`).join('')}</div></div>`
}
function tampilHasil() {
  batalSeret()
  bersihkanJeda()
  if ($('aturan').open) $('aturan').close()
  $('ht').hidden = true
  const s = game.state, akhir = game.akhir(), [judul, isi] = AKHIR[akhir]
  const rekor = catatRekor(s.beres)
  stage.dataset.fase = 'hasil'
  stage.dataset.akhir = akhir
  $('judul-hasil').textContent = judul
  $('isi-hasil').textContent = isi
  $('rincian').innerHTML = `<p class="skor-akhir">${s.beres} penonton beres</p>
    <p>${rekor.baru ? 'Rekor baru!' : `Rekor kamu: ${rekor.lama}`}</p>
    ${barisIkon('Lolos, padahal dilarang', s.lolos)}${barisIkon('Kesita, padahal boleh', s.salahSita)}`
  $('layar-hasil').hidden = false
  $('judul-hasil').focus()
  akhir === 'parkir' ? BUNYI.kalah() : BUNYI.menang()
}

renderAturan()
$('ht-korlap').innerHTML = orang('Korlap')
$('ht-siap').onclick = () => {
  if (game.state.fase !== 'ht') return
  game.siap()
  $('ht').hidden = true
  datang()
}
$('kerumunan').innerHTML = kerumunan()
$('bibir').textContent = 'Kotak sita'
$('mulai').onclick = mulai
$('ulang').onclick = mulai
$('intip').onclick = () => { batalSeret(); $('aturan').showModal() }
$('tutup').onclick = () => $('aturan').close()
const tulisSuara = () => {
  $('suara').textContent = `Suara: ${suaraNyala() ? 'nyala' : 'mati'}`
  $('suara').setAttribute('aria-pressed', suaraNyala())
}
$('suara').onclick = () => { setSuara(!suaraNyala()); siapkanSuara(); tulisSuara() }
tulisSuara()

// ---------- Putaran ----------
let lalu = 0, sisaLangkah = 0, detikLalu = null
function putar(t) {
  // Dibatasi 100ms, jadi pindah app nggak ngabisin waktu main.
  const ms = Math.min(100, t - lalu)
  lalu = t
  const s = game.state
  if (s.fase === 'cek') {
    game.tick(ms)
    if (s.fase === 'hasil') tampilHasil()
  }
  if (s.fase !== 'mulai') {
    for (sisaLangkah += ms / 1000; sisaLangkah >= LANGKAH; sisaLangkah -= LANGKAH) {
      for (const b of benda.values()) b.maju(LANGKAH)
      gelang.maju(LANGKAH)
    }
    for (const b of benda.values()) b.gambar()
    gelang.gambar()
  }
  const detik = Math.ceil(s.sisa / 1000)
  stage.style.setProperty('--p', (1 - s.sisa / game.durasi).toFixed(4))
  if (detik !== detikLalu) {
    detikLalu = detik
    $('detik').textContent = detik
    const mepet = s.fase === 'cek' && detik <= 10
    stage.classList.toggle('mepet', detik <= 10)
    if (mepet) BUNYI.detik()
  }
  requestAnimationFrame(putar)
}
ukur()
requestAnimationFrame((t) => { lalu = t; putar(t) })

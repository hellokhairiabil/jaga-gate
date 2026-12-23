import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BARANG, PENONTON, PERUBAHAN, DURASI, TIAP, aturanAwal, isiTas, buatGame } from './public/game.js'

// Acak bersumber tetap (mulberry32) biar hasil test bisa diulang.
const benih = (n) => () => {
  n = (n + 0x6d2b79f5) | 0
  let t = Math.imul(n ^ (n >>> 15), 1 | n)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const baru = (n = 1, opsi) => {
  const g = buatGame({ acak: benih(n), ...opsi })
  g.mulai()
  return g
}
const sitaBenar = (g) => g.state.p.tas.filter((id) => g.state.aturan[id]).forEach((id) => g.sita(id))
const beresin = (g) => {
  sitaBenar(g)
  const hasil = g.gelang()
  g.lanjut()
  g.siap()
  return hasil
}

test('aturan awal cocok sama data barang; semua pengumuman beneran ngubah sesuatu', () => {
  const a = aturanAwal()
  for (const [id, b] of Object.entries(BARANG)) assert.equal(a[id], b.dilarang)
  for (const u of PERUBAHAN) assert.notEqual(u.dilarang, a[u.id])
  assert.equal(new Set(PERUBAHAN.map((u) => u.id)).size, PERUBAHAN.length)
})

test('isi tas: 3-5 barang unik, minimal 1 dilarang dan 1 boleh, di aturan apa pun', () => {
  const acak = benih(7)
  const aturan = aturanAwal()
  for (let i = 0; i < 2000; i++) {
    const u = PERUBAHAN[i % PERUBAHAN.length]
    aturan[u.id] = i % 2 ? u.dilarang : !u.dilarang
    const wajib = i % 3 ? u.id : undefined
    const tas = isiTas(aturan, acak, wajib)
    assert.ok(tas.length >= 3 && tas.length <= 5, `panjang ${tas.length}`)
    assert.equal(new Set(tas).size, tas.length)
    assert.ok(tas.some((id) => aturan[id]) && tas.some((id) => !aturan[id]), tas.join())
    if (wajib) assert.ok(tas.includes(wajib), `wajib ${wajib} nggak ada: ${tas}`)
  }
})

test('main beda benih, isinya beda', () => {
  const urutan = (n) => {
    const g = baru(n)
    return Array.from({ length: 4 }, () => { const s = `${g.state.p.nama}:${g.state.p.tas}`; beresin(g); return s }).join('|')
  }
  assert.equal(urutan(1), urutan(1))
  assert.notEqual(urutan(1), urutan(2))
})

test('penonton nggak habis, dan nggak ada orang yang sama dua kali berturut', () => {
  for (let n = 0; n < 50; n++) {
    const g = baru(n)
    let sebelum
    for (let i = 0; i < 40; i++) {
      assert.notEqual(g.state.p.nama, sebelum)
      sebelum = g.state.p.nama
      assert.ok(PENONTON.some((p) => p.nama === sebelum))
      beresin(g)
    }
    assert.equal(g.state.beres, 40)
  }
})

test(`tiap ${TIAP} penonton ada HT, waktu berhenti sampai siap, tas berikutnya kena aturan baru`, () => {
  const g = baru(3)
  for (let i = 1; i <= TIAP * 3; i++) {
    sitaBenar(g)
    g.gelang()
    const u = g.lanjut()
    if (i % TIAP) {
      assert.equal(u, null)
      assert.equal(g.state.fase, 'cek')
      continue
    }
    assert.equal(g.state.fase, 'ht')
    assert.equal(g.state.aturan[u.id], u.dilarang)
    assert.ok(g.state.p.tas.includes(u.id))
    const sisa = g.state.sisa
    g.tick(5000)
    assert.equal(g.state.sisa, sisa)
    assert.equal(g.sita(u.id), false)
    assert.equal(g.gelang(), null)
    g.siap()
    assert.equal(g.state.fase, 'cek')
  }
  assert.equal(g.state.ubahan.length, 3)
})

test('pengumuman habis: main tetap lanjut tanpa HT', () => {
  const g = baru(4)
  for (let i = 0; i < TIAP * (PERUBAHAN.length + 3); i++) beresin(g)
  assert.equal(g.state.ubahan.length, PERUBAHAN.length)
  assert.equal(g.state.fase, 'cek')
})

test('penilaian ikut aturan yang lagi berlaku', () => {
  const g = baru(5)
  for (let i = 0; i < TIAP; i++) beresin(g)
  const u = g.state.ubahan[0]
  // sengaja pakai aturan lama
  g.state.p.tas.filter((id) => BARANG[id].dilarang).forEach((id) => g.sita(id))
  const hasil = g.gelang()
  assert.equal(hasil.bersih, false)
  assert.ok((u.dilarang ? hasil.lolos : hasil.salahSita).includes(u.id))
})

test('dua jenis salah, batal sita, spam, dan barang yang nggak ada', () => {
  const g = baru(6)
  const [larang] = g.state.p.tas.filter((id) => g.state.aturan[id])
  const [boleh] = g.state.p.tas.filter((id) => !g.state.aturan[id])
  assert.equal(g.sita(boleh), true)
  assert.equal(g.sita(boleh), false)
  assert.equal(g.balikin(boleh), true)
  assert.equal(g.balikin(boleh), false)
  g.sita(boleh)
  assert.equal(g.sita('nggak-ada'), false)
  const hasil = g.gelang()
  assert.ok(hasil.lolos.includes(larang))
  assert.deepEqual(hasil.salahSita, [boleh])
  assert.equal(g.state.beres, 0)
  assert.equal(g.gelang(), null)
  assert.equal(g.balikin(boleh), false)
})

test('waktu habis kapan aja tetap ke hasil; mulai lagi bersih', () => {
  const g = baru(8)
  for (let i = 0; i < TIAP; i++) beresin(g)
  g.tick(DURASI + 500)
  assert.equal(g.state.fase, 'hasil')
  assert.equal(g.state.sisa, 0)
  assert.equal(g.gelang(), null)
  assert.equal(g.lanjut(), null)
  g.mulai()
  assert.deepEqual(
    [g.state.ke, g.state.beres, g.state.sisa, g.state.lolos.length, g.state.ubahan.length],
    [0, 0, DURASI, 0, 0],
  )
  assert.deepEqual(g.state.aturan, aturanAwal())
})

test('judul hasil ikut skor', () => {
  const g = baru(9)
  const di = { 0: 'parkir', 3: 'parkir', 4: 'lumayan', 7: 'lumayan', 8: 'teladan', 11: 'teladan', 12: 'legenda', 20: 'legenda' }
  for (let i = 0; i <= 20; i++) {
    if (i in di) assert.equal(g.akhir(), di[i], `skor ${i}`)
    beresin(g)
  }
})

test('salah motong 3 detik sekali per penonton, bersih nggak', () => {
  const g = baru(11)
  sitaBenar(g)
  g.gelang()
  assert.equal(g.state.sisa, DURASI)
  g.lanjut()
  // semua disita terbalik: banyak barang salah, potongannya tetap sekali
  g.state.p.tas.filter((id) => !g.state.aturan[id]).forEach((id) => g.sita(id))
  g.gelang()
  assert.equal(g.state.sisa, DURASI - 3_000)
})

test('potongan yang ngabisin waktu langsung ke hasil, tanpa penonton atau HT baru', () => {
  const g = baru(12, { durasi: 10_000 })
  for (let i = 1; i < TIAP; i++) beresin(g)
  g.tick(8_000) // sisa 2 detik, penonton berikutnya harusnya kena HT
  const p = g.state.p
  g.gelang()
  assert.equal(g.state.sisa, 0)
  assert.equal(g.lanjut(), null)
  assert.equal(g.state.fase, 'hasil')
  assert.equal(g.state.ubahan.length, 0)
  assert.equal(g.state.p, p)
})

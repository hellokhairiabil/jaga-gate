import test from 'node:test'
import assert from 'node:assert/strict'
import { BARANG, PENONTON, buatGame } from './public/game.js'

const beresin = (g) => {
  for (const id of g.sekarang().tas) if (BARANG[id].dilarang) g.sita(id)
  const r = g.gelang()
  g.lanjut()
  return r
}
const main = (opsi) => { const g = buatGame(opsi); g.mulai(); return g }

test('isi: 5 penonton, 3-5 barang, semua barang kepakai, tiap tas ada yang dilarang', () => {
  assert.equal(PENONTON.length, 5)
  for (const p of PENONTON) {
    assert.ok(p.tas.length >= 3 && p.tas.length <= 5)
    assert.equal(new Set(p.tas).size, p.tas.length)
    assert.ok(p.tas.some((id) => BARANG[id].dilarang))
  }
  assert.deepEqual(new Set(PENONTON.flatMap((p) => p.tas)), new Set(Object.keys(BARANG)))
})
test('main bersih sampai hasil', () => {
  const g = main()
  for (let i = 0; i < 5; i++) assert.equal(beresin(g).bersih, true)
  assert.equal(g.state.fase, 'hasil')
  assert.equal(g.state.bersih, 5)
  assert.equal(g.akhir(), 'bersih')
})
test('barang terlarang kelewat', () => {
  const r = main().gelang()
  assert.deepEqual(r, { bersih: false, lolos: ['tongsis'], salahSita: [] })
})
test('barang boleh kesita', () => {
  const g = main()
  g.sita('hp'); g.sita('tongsis')
  assert.deepEqual(g.gelang(), { bersih: false, lolos: [], salahSita: ['hp'] })
})
test('barang bisa dibalikin sebelum gelang, nggak bisa sesudahnya', () => {
  const g = main()
  g.sita('hp'); g.sita('tongsis')
  assert.equal(g.balikin('hp'), true)
  assert.equal(g.gelang().bersih, true)
  assert.equal(g.balikin('tongsis'), false)
  assert.equal(g.sita('hp'), false)
})
test('spam: gelang dobel dan barang asing nggak ngaruh', () => {
  const g = main()
  assert.equal(g.sita('nasi'), false)
  g.sita('tongsis')
  assert.equal(g.sita('tongsis'), false)
  g.gelang()
  assert.equal(g.gelang(), null)
  g.lanjut(); g.lanjut()
  assert.equal(g.state.ke, 1)
})
test('waktu habis langsung ke hasil, dan berhenti pas respon', () => {
  const g = main({ durasi: 1000 })
  g.gelang()
  g.tick(5000)
  assert.equal(g.state.sisa, 1000)
  g.lanjut()
  g.tick(5000)
  assert.equal(g.state.fase, 'hasil')
  assert.equal(g.akhir(), 'telat')
})
test('hasil beda: dikit salah vs kacau, lalu ulang mulai dari nol', () => {
  const g = main()
  g.gelang(); g.lanjut()
  while (g.state.fase === 'cek') beresin(g)
  assert.equal(g.akhir(), 'lumayan')
  g.mulai()
  assert.deepEqual([g.state.ke, g.state.bersih, g.state.lolos.length, g.state.sisa], [0, 0, 0, g.durasi])
  while (g.state.fase === 'cek') { g.gelang(); g.lanjut() }
  assert.equal(g.akhir(), 'kacau')
})

// Aturan main. Nggak nyentuh DOM, biar bisa dites sendiri.

export const BARANG = {
  tongsis: { nama: 'Tongsis', dilarang: true, reaksi: 'Yah, terus selfie-nya gimana?' },
  kamera: { nama: 'Kamera profesional', dilarang: true, reaksi: 'Pelan-pelan, itu belum lunas!' },
  botol: { nama: 'Botol kaca', dilarang: true, reaksi: 'Itu sirup dari ibu, Kak.' },
  payung: { nama: 'Payung', dilarang: true, reaksi: 'Kalau hujan, tanggung jawab ya.' },
  nasi: { nama: 'Nasi bungkus', dilarang: true, reaksi: 'Itu rendang, Kak. Rendang.' },
  kerudung: { nama: 'Kerudung pengantin', dilarang: true, reaksi: 'Terus aku nikahnya pakai apa?' },
  hp: { nama: 'HP', dilarang: false, reaksi: 'Lah, tiketku kan di situ?' },
  powerbank: { nama: 'Power bank', dilarang: false, reaksi: 'HP-ku tinggal 4 persen, Kak.' },
  lightstick: { nama: 'Lightstick resmi', dilarang: false, reaksi: 'Itu harganya setengah gajiku!' },
  jashujan: { nama: 'Jas hujan', dilarang: false, reaksi: 'Hah? Nanti aku kehujanan dong.' },
}

export const PENONTON = [
  { nama: 'Dina', datang: 'Cepetan ya Kak, aku dari Bekasi.', bersih: 'Makasih Kak! Doain nggak pingsan.' },
  { nama: 'Pak Yanto', datang: 'Saya cuma nganter anak. Anaknya udah di dalam.', bersih: 'Siap. Toilet sebelah mana ya?' },
  { nama: 'Rara', datang: 'Aku antre dari subuh, Kak.', bersih: 'Oke, sekarang tinggal nggak hujan.' },
  { nama: 'Bimo', datang: 'Santai Kak, tasku aman semua.', bersih: 'Cepet juga. Salut, Kak.' },
  { nama: 'Sasa', datang: 'Hari ini aku nikah sama vokalisnya.', bersih: 'Kakak saksi nikahku ya!' },
  { nama: 'Wulan', datang: 'Kak, toilet di dalam antre nggak?', bersih: 'Aman! Aku lari dulu ya.' },
  { nama: 'Kevin', datang: 'Aku fans dari sebelum mereka terkenal.', bersih: 'Dulu gate-nya nggak seramai ini.' },
  { nama: 'Tio', datang: 'Tiketnya atas nama mantan, boleh kan?', bersih: 'Jangan bilang dia ya, Kak.' },
]

// Pengumuman HT. Tiap satu ngebalik aturan satu barang.
export const PERUBAHAN = [
  { id: 'payung', dilarang: false, teks: 'Gerimis! Payung sekarang boleh.' },
  { id: 'powerbank', dilarang: true, teks: 'Ada power bank meletup. Sita semua!' },
  { id: 'nasi', dilarang: false, teks: 'Katering telat. Nasi bungkus boleh.' },
  { id: 'lightstick', dilarang: true, teks: 'Lightstick ganggu lampu panggung. Sita!' },
  { id: 'tongsis', dilarang: false, teks: 'Vokalisnya minta difotoin. Tongsis boleh.' },
  { id: 'hp', dilarang: true, teks: 'Artisnya malu direkam. HP disita!' },
  { id: 'kerudung', dilarang: false, teks: 'Vokalisnya beneran mau nikah. Kerudung boleh.' },
]

export const DURASI = 60_000
export const TIAP = 3 // ganti aturan tiap sekian penonton
export const DENDA = 3_000 // potongan waktu per penonton yang salah, biar nggak bisa di-skip

export const aturanAwal = () => Object.fromEntries(Object.entries(BARANG).map(([id, b]) => [id, b.dilarang]))

function urutAcak(daftar, acak) {
  const a = [...daftar]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(acak() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 3-5 barang, minimal 1 dilarang dan 1 boleh. `wajib` pasti ikut.
export function isiTas(aturan, acak, wajib) {
  const grup = (dilarang) =>
    urutAcak(Object.keys(aturan).filter((id) => aturan[id] === dilarang), acak).sort((a, b) => (b === wajib) - (a === wajib))
  const larang = grup(true), boleh = grup(false)
  const n = 3 + Math.floor(acak() * 3)
  const nLarang = 1 + Math.floor(acak() * Math.min(3, n - 1))
  const tas = [...larang.slice(0, nLarang), ...boleh.slice(0, n - nLarang)]
  for (const id of larang.slice(nLarang)) if (tas.length < n) tas.push(id)
  return urutAcak(tas, acak)
}

export function buatGame({ durasi = DURASI, acak = Math.random } = {}) {
  let s, antre, sisaUbah
  const reset = () => {
    s = { fase: 'mulai', ke: 0, sisa: durasi, sita: new Set(), beres: 0, lolos: [], salahSita: [], aturan: aturanAwal(), ubahan: [], p: null }
    antre = []
    sisaUbah = urutAcak(PERUBAHAN, acak)
  }
  reset()

  const datangkan = (wajib) => {
    if (!antre.length) {
      antre = urutAcak(PENONTON, acak)
      if (antre[0].nama === s.p?.nama) antre.push(antre.shift())
    }
    s.p = { ...antre.shift(), tas: isiTas(s.aturan, acak, wajib) }
  }
  const ubahAturan = () => {
    const i = sisaUbah.findIndex((u) => s.aturan[u.id] !== u.dilarang)
    if (i < 0) return null
    const [u] = sisaUbah.splice(i, 1)
    s.aturan[u.id] = u.dilarang
    s.ubahan.push(u)
    return u
  }
  const diTas = (id) => s.fase === 'cek' && s.p.tas.includes(id)

  return {
    get state() { return s },
    get durasi() { return durasi },

    mulai() {
      reset()
      datangkan()
      s.fase = 'cek'
    },
    sita(id) {
      if (!diTas(id) || s.sita.has(id)) return false
      s.sita.add(id)
      return true
    },
    balikin(id) {
      return diTas(id) && s.sita.delete(id)
    },
    // Keputusan baru dihitung waktu gelang dipasang.
    gelang() {
      if (s.fase !== 'cek') return null
      const lolos = s.p.tas.filter((id) => s.aturan[id] && !s.sita.has(id))
      const salahSita = [...s.sita].filter((id) => !s.aturan[id])
      s.lolos.push(...lolos)
      s.salahSita.push(...salahSita)
      const bersih = !lolos.length && !salahSita.length
      if (bersih) s.beres++
      else s.sisa = Math.max(0, s.sisa - DENDA)
      s.fase = 'respon'
      return { bersih, lolos, salahSita }
    },
    // Balikin pengumuman HT kalau aturannya berubah.
    lanjut() {
      if (s.fase !== 'respon') return null
      if (s.sisa === 0) { // keabisan gara-gara potongan
        s.fase = 'hasil'
        return null
      }
      s.ke++
      s.sita = new Set()
      const u = s.ke % TIAP === 0 ? ubahAturan() : null
      datangkan(u?.id)
      s.fase = u ? 'ht' : 'cek'
      return u
    },
    siap() {
      if (s.fase === 'ht') s.fase = 'cek'
    },
    // Waktu cuma jalan pas lagi ngecek. Baca omelan dan HT nggak dihukum.
    tick(ms) {
      if (s.fase !== 'cek') return
      s.sisa = Math.max(0, s.sisa - ms)
      if (s.sisa === 0) s.fase = 'hasil'
    },
    akhir() {
      return s.beres >= 12 ? 'legenda' : s.beres >= 8 ? 'teladan' : s.beres >= 4 ? 'lumayan' : 'parkir'
    },
  }
}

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
  { nama: 'Dina', tas: ['hp', 'tongsis', 'powerbank'],
    datang: 'Cepetan ya Kak, aku dari Bekasi.', bersih: 'Makasih Kak! Doain nggak pingsan.' },
  { nama: 'Pak Yanto', tas: ['nasi', 'hp', 'jashujan'],
    datang: 'Saya cuma nganter anak. Anaknya udah di dalam.', bersih: 'Siap. Toilet sebelah mana ya?' },
  { nama: 'Rara', tas: ['lightstick', 'jashujan', 'payung', 'powerbank'],
    datang: 'Katanya mau hujan, jadi aku siap semua.', bersih: 'Oke, sekarang tinggal nggak hujan.' },
  { nama: 'Bimo', tas: ['powerbank', 'kamera', 'hp', 'botol'],
    datang: 'Kameranya kecil kok. Lensanya aja yang gede.', bersih: 'Ya udah, aku rekam pakai hati.' },
  { nama: 'Sasa', tas: ['lightstick', 'kerudung', 'tongsis', 'hp', 'botol'],
    datang: 'Hari ini aku nikah sama vokalisnya.', bersih: 'Kakak saksi nikahku ya!' },
]

export const DURASI = 60_000

export function buatGame({ durasi = DURASI, penonton = PENONTON } = {}) {
  let s
  const reset = () => {
    s = { fase: 'mulai', ke: 0, sisa: durasi, sita: new Set(), bersih: 0, lolos: [], salahSita: [] }
  }
  reset()

  const sekarang = () => penonton[s.ke]
  const diTas = (id) => s.fase === 'cek' && sekarang().tas.includes(id)

  return {
    get state() { return s },
    get durasi() { return durasi },
    get total() { return penonton.length },
    sekarang,

    mulai() {
      reset()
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
      const lolos = sekarang().tas.filter((id) => BARANG[id].dilarang && !s.sita.has(id))
      const salahSita = [...s.sita].filter((id) => !BARANG[id].dilarang)
      s.lolos.push(...lolos)
      s.salahSita.push(...salahSita)
      const bersih = !lolos.length && !salahSita.length
      if (bersih) s.bersih++
      s.fase = 'respon'
      return { bersih, lolos, salahSita }
    },
    lanjut() {
      if (s.fase !== 'respon') return
      s.ke++
      s.sita = new Set()
      s.fase = s.ke >= penonton.length ? 'hasil' : 'cek'
    },
    // Waktu cuma jalan pas lagi ngecek. Baca omelan korlap nggak dihukum.
    tick(ms) {
      if (s.fase !== 'cek') return
      s.sisa = Math.max(0, s.sisa - ms)
      if (s.sisa === 0) s.fase = 'hasil'
    },
    akhir() {
      const salah = s.lolos.length + s.salahSita.length
      if (s.ke < penonton.length) return 'telat'
      if (salah === 0) return 'bersih'
      return salah <= 2 ? 'lumayan' : 'kacau'
    },
  }
}

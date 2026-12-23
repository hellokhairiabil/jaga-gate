// Semua gambar SVG. Kotak barang 80x80, garis tinta 3.
const T = '#14213d'
const g = (isi) =>
  `<svg viewBox="0 0 80 80" aria-hidden="true"><g stroke="${T}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">${isi}</g></svg>`

export const GAMBAR = {
  tongsis: g(`<path d="M18 68 50 32" stroke-width="9"/><path d="M18 68 50 32" stroke="#c9d3e0" stroke-width="4"/>
    <path d="M12 74 27 57" stroke-width="15"/><path d="M12 74 27 57" stroke="#ff5fa2" stroke-width="9"/>
    <g transform="rotate(-42 54 26)"><rect x="34" y="14" width="42" height="24" rx="4" fill="#2b3a5c"/><rect x="39" y="18" width="30" height="16" rx="1" fill="#8fd6ff" stroke="none"/><path d="M50 38v6h10v-6" fill="#c9d3e0"/></g>`),
  kamera: g(`<path d="M8 28h14l5-10h22l5 10h18v38H8z" fill="#33415f"/><path d="M8 38h64v18H8z" fill="#1f2942"/>
    <circle cx="40" cy="47" r="20" fill="#59698c"/><circle cx="40" cy="47" r="13" fill="#0f1830"/><path d="M33 44a8 8 0 0 1 7-6" stroke="#8fd6ff"/>
    <rect x="57" y="21" width="11" height="7" fill="#e4342b"/><circle cx="16" cy="33" r="1.5" fill="#ffd23f" stroke="#ffd23f"/>`),
  botol: g(`<path d="M33 8h14v16c0 7 9 9 9 20v24a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V44c0-11 9-13 9-20z" fill="#3fae6a"/>
    <path d="M24 46h32v17H24z" fill="#fff6dc"/><path d="M31 52h18M31 57h11" stroke="#e4342b"/><rect x="31" y="5" width="18" height="8" rx="2" fill="#ffd23f"/>
    <path d="M30 68V67" stroke="#c4f2d3"/><path d="M37 19v8c0 3-4 6-6 10" stroke="#c4f2d3"/>`),
  payung: g(`<path d="M40 14v48a7 7 0 0 0 14 0" stroke-width="8"/><path d="M40 14v48a7 7 0 0 0 14 0" stroke="#d99a4e" stroke-width="3"/>
    <path d="M6 42a34 32 0 0 1 68 0c-5-6-12-6-17 0-5-6-12-6-17 0-5-6-12-6-17 0-5-6-12-6-17 0z" fill="#7a4fd0"/>
    <path d="M23 42c0-16 8-28 17-32 9 4 17 16 17 32-5-6-12-6-17 0-5-6-12-6-17 0z" fill="#b295f0"/><path d="M40 10V5"/>`),
  nasi: g(`<path d="M10 62 20 30l20-14 20 14 10 32-8 8H18z" fill="#c98d4b"/><path d="M20 30h40L40 16z" fill="#e2b070"/>
    <path d="M20 30 32 70M60 30 48 70" stroke="#8d5a26" stroke-width="2"/><path d="M13 50c18 7 36 7 54 0" stroke="#e4342b" stroke-width="4"/>
    <path d="m40 53 6-7 5 5-8 4-8-2z" fill="#e4342b" stroke="#e4342b" stroke-width="2"/>`),
  kerudung: g(`<path d="M20 26C10 42 8 58 6 72c8-4 12 3 18 0s10 3 16 0 10 3 16 0 10 4 18 0c-2-14-4-30-14-46z" fill="#fff"/>
    <path d="M27 32c-3 14-6 24-7 34M40 34v32M53 32c3 14 6 24 7 34" stroke="#b9c6dc" stroke-width="2"/>
    <path d="M18 28c8-16 36-16 44 0-12 7-32 7-44 0z" fill="#ffe9f1"/>
    <g fill="#ff5fa2" stroke-width="2.5"><circle cx="24" cy="22" r="6"/><circle cx="40" cy="15" r="7"/><circle cx="56" cy="22" r="6"/></g><circle cx="40" cy="15" r="2" fill="#ffd23f" stroke="none"/>`),
  hp: g(`<rect x="21" y="6" width="38" height="68" rx="7" fill="#ff8a3c"/><rect x="26" y="13" width="28" height="52" rx="2" fill="#e9f6ff"/>
    <g fill="${T}" stroke="none"><path d="M31 22h7v7h-7zM42 22h7v7h-7zM31 33h7v7h-7zM42 33h3v3h-3zM46 37h3v3h-3z"/></g>
    <path d="M32 49h16M32 55h9" stroke="#1c6dd0"/><path d="M37 70h6" stroke-width="2"/>`),
  powerbank: g(`<path d="M52 20c18-10 22 8 14 16s0 18 4 22" stroke-width="7"/><path d="M52 20c18-10 22 8 14 16s0 18 4 22" stroke="#fff" stroke-width="2.5"/>
    <rect x="14" y="14" width="40" height="58" rx="8" fill="#fff"/><path d="m36 26-10 16h8l-3 13 12-17h-8z" fill="#ffd23f" stroke-width="2.5"/>
    <g stroke="none"><circle cx="24" cy="64" r="2.5" fill="#3fae6a"/><circle cx="32" cy="64" r="2.5" fill="#3fae6a"/><circle cx="40" cy="64" r="2.5" fill="#c9d3e0"/></g>`),
  lightstick: g(`<path d="M33 44h14l-2 30H35z" fill="#fff"/><path d="M36 58h8" stroke="#ff5fa2" stroke-width="4"/><path d="M29 42h22v7H29z" fill="#ff5fa2"/>
    <circle cx="40" cy="25" r="19" fill="#c8f7ee"/><path d="m40 14 3.5 7.5 8 1-6 5.5 1.6 8L40 32l-7.1 4 1.6-8-6-5.5 8-1z" fill="#ffd23f" stroke-width="2.5"/>
    <path d="M12 12 8 8M68 12l4-4M10 28H5M70 28h5" stroke="#ff5fa2"/>`),
  jashujan: g(`<path d="M28 20 8 34l6 20 10-4v24h32V50l10 4 6-20-20-14z" fill="#ffd23f"/><path d="M26 24C24 4 56 4 54 24c-6 9-22 9-28 0z" fill="#ffe37f"/>
    <path d="M32 21c0-9 16-9 16 0-3 5-13 5-16 0z" fill="${T}"/><path d="M40 30v44" stroke-width="2.5"/>
    <g fill="${T}" stroke="none"><circle cx="45" cy="42" r="2"/><circle cx="45" cy="54" r="2"/><circle cx="45" cy="66" r="2"/></g><path d="M27 58h7"/>`),
}

const ORANG = {
  Dina: { kulit: '#e8b48a', baju: '#ff5fa2', rambut: '#2a1a1a', gaya: 'panjang' },
  'Pak Yanto': { kulit: '#c08552', baju: '#8a9a5b', rambut: '#3a3a40', gaya: 'peci' },
  Rara: { kulit: '#d99e6f', baju: '#7a4fd0', rambut: '#1fa08c', gaya: 'jilbab' },
  Bimo: { kulit: '#b87a4a', baju: '#ff8a3c', rambut: '#1b1420', gaya: 'kribo' },
  Sasa: { kulit: '#f0c19b', baju: '#e9f0fb', rambut: '#8a3b2a', gaya: 'cepol' },
  Wulan: { kulit: '#e8b48a', baju: '#2bb3a3', rambut: '#e4342b', gaya: 'jilbab' },
  Kevin: { kulit: '#f0c19b', baju: '#3a86ff', rambut: '#c9771e', gaya: 'kribo' },
  Tio: { kulit: '#a86b45', baju: '#ffd23f', rambut: '#14213d', gaya: 'cepol' },
  Korlap: { kulit: '#c08552', baju: '#ff6b1a', rambut: '#14213d', gaya: 'topi' },
}

const RAMBUT_BELAKANG = {
  panjang: (w) => `<path d="M40 60c0-46 80-46 80 0v66H40z" fill="${w}"/>`,
  kribo: (w) => `<circle cx="80" cy="50" r="44" fill="${w}"/>`,
  cepol: (w) => `<circle cx="80" cy="14" r="15" fill="${w}"/><path d="M44 66c-4-54 76-54 72 0z" fill="${w}"/>`,
  jilbab: (w) => `<path d="M36 66c0-56 88-56 88 0 0 24 10 40 14 58H22c4-18 14-34 14-58z" fill="${w}"/>`,
  peci: () => '', topi: () => '',
}
const RAMBUT_DEPAN = {
  panjang: (w) => `<path d="M48 58c2-32 62-32 64 0-14-2-26-10-32-18-6 8-18 16-32 18z" fill="${w}"/>`,
  kribo: (w) => `<path d="M49 54c4-24 58-24 62 0-10-6-52-6-62 0z" fill="${w}"/>`,
  cepol: (w) => `<path d="M48 58c0-34 64-34 64 0-12-16-52-16-64 0z" fill="${w}"/>`,
  jilbab: () => '',
  peci: (w) => `<path d="M49 50l5-26c16-6 36-6 52 0l5 26c-18-6-44-6-62 0z" fill="${w}"/>`,
  topi: (w) => `<path d="M48 50c-2-36 66-36 64 0z" fill="${w}"/><path d="M44 50h52c10 0 30 2 34 8-20 4-60 2-86-2z" fill="${w}"/>`,
}
const MULUT = {
  biasa: '<path d="M71 88h18"/>',
  senang: '<path d="M68 83c4 14 20 14 24 0z" fill="#8c2230"/>',
  kesal: '<path d="M70 93c4-8 16-8 20 0"/><path d="m58 58 13 5M102 58l-13 5"/>',
}

// Pergelangan tangan ada di (212,142) dari 260x180. Dipakai buat tempat gelang nempel.
export function orang(nama, muka = 'biasa') {
  const o = ORANG[nama]
  const lengan = nama === 'Korlap' ? '' :
    `<path d="M112 160c30 6 60-2 92-17" stroke-width="29"/><path d="M112 160c30 6 60-2 92-17" stroke="${o.kulit}" stroke-width="23"/>
     <path d="M202 131c10-7 22-13 34-12 6 0 7 6 1 8l-8 2c10 0 22 0 24 3 2 4-2 6-8 6 6 1 7 7 0 8 3 2 1 7-6 7-12 2-24 2-31-3z" fill="${o.kulit}"/>
     <path d="M104 146c14-4 30-4 44 0l2 30h-46z" fill="${o.baju}"/>`
  return `<svg viewBox="0 0 260 180" aria-hidden="true"><g stroke="${T}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="none">
    ${RAMBUT_BELAKANG[o.gaya](o.rambut)}
    <path d="M18 184c0-46 20-62 48-66h28c28 4 42 20 46 66z" fill="${o.baju}"/>
    ${nama === 'Korlap' ? '<path d="M44 124v60M116 124v60" stroke="#e8ff5a" stroke-width="9"/>' : ''}
    <path d="M68 100h24v18c-6 9-18 9-24 0z" fill="${o.kulit}"/>
    <path d="M48 62c0-40 64-40 64 0 0 30-14 46-32 46S48 92 48 62z" fill="${o.kulit}"/>
    ${RAMBUT_DEPAN[o.gaya](o.rambut)}
    <g class="mata" fill="${T}" stroke="none"><circle cx="67" cy="70" r="4.5"/><circle cx="93" cy="70" r="4.5"/></g>
    ${MULUT[muka]}${lengan}</g></svg>`
}

export function kerumunan(n = 16) {
  const w = ['#1c4f9c', '#2a62b8', '#173f7d']
  let isi = ''
  for (let i = 0; i < n; i++) {
    const x = i * 30 + 18, y = 22 + ((i * 7) % 9)
    isi += `<g class="kepala" style="--i:${i % 5}" fill="${w[i % 3]}"><circle cx="${x}" cy="${y}" r="11"/><path d="M${x - 19} 64c0-22 6-32 19-32s19 10 19 32z"/>${
      i % 4 === 1 ? `<path d="M${x + 10} 44 ${x + 17} 8" stroke="${w[i % 3]}" stroke-width="6" stroke-linecap="round"/><circle cx="${x + 17}" cy="8" r="6" fill="#ff5fa2"/>` : ''}</g>`
  }
  return `<svg viewBox="0 0 ${n * 30} 60" preserveAspectRatio="xMinYMax slice" aria-hidden="true">${isi}</svg>`
}

export const GELANG = `<svg viewBox="0 0 96 40" aria-hidden="true"><g stroke="${T}" stroke-width="3" stroke-linejoin="round">
  <path d="M3 9h90v22H3z" fill="#ff5fa2"/><path d="M76 9h17v22H76z" fill="#fff"/><path d="M12 20h40" stroke="#fff" stroke-width="4" stroke-dasharray="8 5"/>
  <path d="M81 15v10M85 15v10M89 15v10" stroke-width="2"/></g></svg>`

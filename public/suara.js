// Semua suara dibikin di browser, nggak ada file audio.
let ctx
let nyala = true
try { nyala = localStorage.getItem('jaga-gate:suara') !== 'mati' } catch {}

export const suaraNyala = () => nyala
export function setSuara(v) {
  nyala = v
  try { localStorage.setItem('jaga-gate:suara', v ? 'nyala' : 'mati') } catch {}
}
export function siapkanSuara() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  } catch {}
}
function nada(f, mulai, lama, { tipe = 'square', vol = 0.06, ke = f } = {}) {
  if (!nyala || !ctx || ctx.state !== 'running') return
  const t = ctx.currentTime + mulai
  const o = ctx.createOscillator(), v = ctx.createGain()
  o.type = tipe
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(ke, t + lama)
  v.gain.setValueAtTime(vol, t)
  v.gain.exponentialRampToValueAtTime(0.0001, t + lama)
  o.connect(v).connect(ctx.destination)
  o.start(t)
  o.stop(t + lama)
}
export const BUNYI = {
  angkat: () => nada(420, 0, 0.05, { tipe: 'triangle', vol: 0.1, ke: 620 }),
  taruh: () => nada(300, 0, 0.07, { tipe: 'triangle', vol: 0.12, ke: 180 }),
  sita: () => { nada(190, 0, 0.14, { tipe: 'triangle', vol: 0.3, ke: 60 }); nada(900, 0, 0.03, { vol: 0.03 }) },
  scan: () => { nada(1760, 0, 0.09); nada(2349, 0.09, 0.14) },
  peluit: () => { for (let i = 0; i < 6; i++) nada(2500 + (i % 2) * 260, i * 0.055, 0.06, { vol: 0.05 }) },
  protes: () => { nada(330, 0, 0.14, { tipe: 'sawtooth' }); nada(247, 0.14, 0.24, { tipe: 'sawtooth' }) },
  detik: () => nada(980, 0, 0.04, { vol: 0.03 }),
  menang: () => [523, 659, 784, 1047].forEach((f, i) => nada(f, i * 0.1, 0.22, { tipe: 'triangle', vol: 0.16 })),
  kalah: () => [392, 349, 311, 262].forEach((f, i) => nada(f, i * 0.16, 0.26, { tipe: 'triangle', vol: 0.16 })),
}
export const getar = (pola) => { try { navigator.vibrate?.(pola) } catch {} }

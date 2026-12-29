const n = (v, d) => v.toLocaleString('id-ID', { maximumFractionDigits: d })
export const singkat = v =>
  v >= 1e9 ? `Rp${n(v / 1e9, 2)} M` : `Rp${n(v / 1e6, 0)} jt`
export const penuh = v => 'Rp' + n(v, 0)
export const persen = v => (v * 100).toFixed(1).replace('.', ',') + '%'

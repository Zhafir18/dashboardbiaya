// DATA DUMMY — ganti dengan data dari API nanti.
export const unitDinas = [
  'Direksi', 'Human Capital', 'Asuransi', 'Pelayanan', 'Umum', 'Keuangan', 'Akuntansi', 'Investasi',
  'Satuan Pengawasan Intern', 'MR', 'Teknologi Informasi dan Komunikasi', 'Sekretariat Perusahaan',
  'Kepatuhan dan Hukum', 'STK', 'Biro Aktuaria', 'Hubungan Antar Lembaga'
]

// [kategori, [[subakun, rata-rata per bulan dalam juta rupiah]]]
const struktur = [
  ['Perjalanan Dinas', unitDinas.map((u, i) => [u, i === 0 ? 420 : 55 + ((i * 37) % 90)])],
  ['Transportasi dan Kendaraan', [
    ['Tenaga Penunjang', 210], ['Bahan Bakar', 165], ['Parkir & Tol', 48], ['Service & Suku Cadang', 92],
    ['Pajak Kendaraan Bermotor', 30], ['Transportasi Lainnya (bantrans)', 75]]],
  ['Bunga Atas Sewa Guna', [['Bunga Atas Sewa Guna', 130]]],
  ['Pindah / Detasering', [['Pindah / Detasering', 85]]],
  ['Perlengkapan Inventaris Kecil', [['Perlengkapan Inventaris Kecil', 60]]],
  ['Keamanan (Hansip & Satpam)', [['Tenaga Penunjang', 340], ['Operasional', 55]]],
  ['Pos & Telekomunikasi', [['Pos', 22], ['Telekomunikasi', 195]]],
  ['Listrik, Air & Gas', [['Listrik, Air & Gas', 380]]],
  ['Sewa Kantor dan Perumahan', [['Sewa Kantor dan Perumahan', 720]]],
  ['Umum Lainnya', [['Administrasi/Provisi Bank', 25], ['Perayaan / Acara', 140],
    ['Penyusutan Arsip', 18], ['Custody', 64]]],
  ['Beban Pajak Investasi', [['Pengeluaran Lainnya', 290]]]
]

export const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export const tahun = [2026, 2025]

// angka acak yang tetap sama setiap dibuka
let seed = 7
const acak = () => (seed = (seed * 16807) % 2147483647) / 2147483647

export const transaksi = []
for (const th of tahun)
  bulan.forEach((_, bln) => {
    for (const [kategori, subs] of struktur)
      for (const [i, [akun, dasar]] of subs.entries()) {
        const musim = bln === 11 ? 1.25 : bln === 0 ? 0.8 : 1
        const nilai = Math.round(dasar * musim * (0.75 + acak() * 0.5) * (th === 2025 ? 0.92 : 1)) * 1e6
        // anggaran dummy: 90%–110% dari rata-rata akun
        const porsi = 0.9 + (((i + kategori.length) * 7) % 5) * 0.05
        const anggaran = Math.round(dasar * musim * porsi * (th === 2025 ? 0.92 : 1)) * 1e6
        transaksi.push({ tahun: th, bulan: bln, kategori, akun, nilai, anggaran })
      }
  })

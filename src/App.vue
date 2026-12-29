<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { transaksi, tahun, bulan } from './data'
import { singkat, penuh, persen } from './format'
import BudgetList from './components/BudgetList.vue'
import KpiIcon from './components/KpiIcon.vue'
import BarList from './components/BarList.vue'
import AreaChart from './components/AreaChart.vue'
import DonutChart from './components/DonutChart.vue'
import MonthlyBreakdown from './components/MonthlyBreakdown.vue'
import FilterSelect from './components/FilterSelect.vue'
import RincianTable from './components/RincianTable.vue'
import ThemeToggle from './components/ThemeToggle.vue'

const th = ref(tahun[0])
const bln = ref(-1)          // -1 = semua bulan
const kat = ref('')          // '' = semua kategori

const sum = rows => rows.reduce((a, r) => a + r.nilai, 0)
const kelompok = (rows, key) => {
  const m = new Map()
  for (const r of rows) m.set(r[key], (m.get(r[key]) || 0) + r.nilai)
  return [...m].map(([nama, nilai]) => ({ nama, nilai })).sort((a, b) => b.nilai - a.nilai)
}
const cocok = (r, { tahun = th.value, bulan = bln.value, kategori = kat.value } = {}) =>
  r.tahun === tahun && (bulan < 0 || r.bulan === bulan) && (!kategori || r.kategori === kategori)

const data = computed(() => transaksi.filter(r => cocok(r)))
const total = computed(() => sum(data.value))
const lalu = computed(() => sum(transaksi.filter(r => cocok(r, { tahun: th.value - 1 }))))
const selisih = computed(() => lalu.value ? (total.value / lalu.value - 1) * 100 : null)

const perKategori = computed(() => {
  const rows = transaksi.filter(r => cocok(r, { kategori: '' }))
  return kelompok(rows, 'kategori').map(k => ({ ...k,
    anggaran: rows.filter(r => r.kategori === k.nama).reduce((a, r) => a + r.anggaran, 0) }))
})
const anggaran = computed(() => data.value.reduce((a, r) => a + r.anggaran, 0))
const dinas = computed(() => kelompok(
  transaksi.filter(r => cocok(r, { kategori: 'Perjalanan Dinas' })), 'akun'))
const tren = computed(() => bulan.map((_, i) => sum(transaksi.filter(r => cocok(r, { bulan: i })))))
const rincian = computed(() => {
  const m = new Map()
  for (const r of data.value) {
    const k = r.kategori + '|' + r.akun
    const x = m.get(k) || { kategori: r.kategori, akun: r.akun, nilai: 0 }
    x.nilai += r.nilai
    m.set(k, x)
  }
  return [...m.values()].sort((a, b) => b.nilai - a.nilai)
})

// Tanpa filter kategori: 4 kategori terbesar. Dengan filter: 4 akun terbesar di kategori itu.
// Urutan diambil dari seluruh data, jadi warna tidak berubah saat tahun/bulan difilter.
const grup = computed(() => {
  const key = kat.value ? 'akun' : 'kategori'
  const semua = kelompok(transaksi.filter(r => !kat.value || r.kategori === kat.value), key).map(k => k.nama)
  const utama = semua.slice(0, 4)
  const hasil = utama.map((nama, i) => ({ nama, warna: `var(--c${i + 1})`, cocok: r => r[key] === nama }))
  if (semua.length > 4) hasil.push({ nama: 'Lainnya', warna: 'var(--other)', cocok: r => !utama.includes(r[key]) })
  return hasil
})
const komposisi = computed(() => grup.value.map(g => ({ ...g, nilai: sum(data.value.filter(g.cocok)) })))
const tumpuk = computed(() => grup.value.map(g => ({ ...g,
  values: bulan.map((_, i) => sum(transaksi.filter(r => cocok(r, { bulan: i }) && g.cocok(r)))) })))
const trenLalu = computed(() => tahun.includes(th.value - 1)
  ? bulan.map((_, i) => sum(transaksi.filter(r => cocok(r, { tahun: th.value - 1, bulan: i })))) : null)
const totalDinas = computed(() => sum(data.value.filter(r => r.kategori === 'Perjalanan Dinas')))

const dinasTersaring = computed(() => kat.value && kat.value !== 'Perjalanan Dinas')
const berubah = computed(() => th.value !== tahun[0] || bln.value !== -1 || kat.value !== '')
function reset() { th.value = tahun[0]; bln.value = -1; kat.value = '' }

const menempel = ref(false)
const slot = ref(null)
const cekGulir = () => (menempel.value = slot.value.getBoundingClientRect().bottom < 0)
onMounted(() => addEventListener('scroll', cekGulir, { passive: true }))
onUnmounted(() => removeEventListener('scroll', cekGulir))

const baris = computed(() => {
  const key = kat.value ? 'akun' : 'kategori'
  const semua = transaksi.filter(r => r.tahun === th.value && (!kat.value || r.kategori === kat.value))
  return kelompok(semua, key).map(({ nama }) => ({ nama,
    values: bulan.map((_, i) => sum(semua.filter(r => r.bulan === i && r[key] === nama))) }))
})

const periode = computed(() => (bln.value < 0 ? 'Jan–Des ' : bulan[bln.value] + ' ') + th.value)
const pilihKategori = n => (kat.value = kat.value === n ? '' : n)
const pilihBulan = i => (bln.value = bln.value === i ? -1 : i)
</script>

<template>
  <main>
    <header class="hero">
      <div>
        <h1>Dashboard Biaya Operasional</h1>
        <p>Periode {{ periode }} · <span class="badge">Data dummy</span></p>
      </div>
      <div ref="slot" class="slot">
      <div class="filters" :class="{ stuck: menempel }">
        <button v-if="berubah" type="button" class="reset" @click="reset">Reset</button>
        <FilterSelect v-model="th" label="Tahun" :options="tahun.map(t => ({ value: t, label: String(t) }))" />
        <FilterSelect v-model="bln" label="Bulan"
          :options="[{ value: -1, label: 'Semua' }, ...bulan.map((b, i) => ({ value: i, label: b }))]" />
        <FilterSelect v-model="kat" label="Kategori"
          :options="[{ value: '', label: 'Semua' }, ...perKategori.map(k => ({ value: k.nama, label: k.nama }))]" />
        <ThemeToggle />
      </div>
      </div>
    </header>

    <section class="kpis">
      <article class="card kpi">
        <h2>Total biaya <KpiIcon name="total" /></h2>
        <strong :title="penuh(total)"><span class="ledger">{{ singkat(total) }}</span></strong>
        <small v-if="selisih !== null"><b :class="selisih > 0 ? 'up' : 'down'">{{ selisih > 0 ? 'Naik' : 'Turun' }} {{ persen(Math.abs(selisih) / 100) }}</b> dibanding {{ th - 1 }}</small>
        <small v-else>Tidak ada data pembanding</small>
      </article>
      <article class="card kpi">
        <h2>Rata-rata per bulan <KpiIcon name="rata" /></h2>
        <strong>{{ singkat(total / (bln < 0 ? 12 : 1)) }}</strong>
        <small>{{ bln < 0 ? '12 bulan' : '1 bulan' }}</small>
      </article>
      <article class="card kpi">
        <h2>Perjalanan dinas <KpiIcon name="dinas" /></h2>
        <strong>{{ dinasTersaring ? '—' : singkat(totalDinas) }}</strong>
        <small>{{ dinasTersaring ? 'Di luar filter kategori' : persen(total ? totalDinas / total : 0) + ' dari total' }}</small>
      </article>
      <article class="card kpi">
        <h2>Realisasi anggaran <KpiIcon name="anggaran" /></h2>
        <strong>{{ persen(anggaran ? total / anggaran : 0) }}</strong>
        <span class="progress"><span :class="{ over: total > anggaran }" :style="{ width: Math.min(100, anggaran ? total / anggaran * 100 : 0) + '%' }" /></span>
        <small>
          <b :class="total > anggaran ? 'up' : 'down'">{{ total > anggaran ? 'Lebih' : 'Sisa' }} {{ singkat(Math.abs(anggaran - total)) }}</b>
          dari {{ singkat(anggaran) }}
        </small>
      </article>
    </section>

    <div class="two wide">
      <section class="card">
        <h2>Tren bulanan <em>klik bulan untuk menyaring</em></h2>
        <AreaChart :now="tren" :prev="trenLalu" :year="th" :active="bln" @pick="pilihBulan" />
      </section>
      <section class="card">
        <h2>Komposisi biaya <em v-if="kat">per akun · {{ kat }}</em></h2>
        <DonutChart :items="komposisi" />
      </section>
    </div>

    <MonthlyBreakdown :rows="baris" :series="tumpuk" :active="bln" @pick="pilihBulan" />

    <div class="two">
      <section class="card">
        <h2>Anggaran dan realisasi <em>klik untuk menyaring</em></h2>
        <p class="note">Garis tegak = anggaran · merah = melebihi anggaran</p>
        <BudgetList :items="perKategori" :selected="kat" @pick="pilihKategori" />
      </section>
      <section class="card">
        <h2>Perjalanan dinas per unit</h2>
        <p class="note">Realisasi, diurutkan dari yang terbesar</p>
        <p v-if="dinasTersaring" class="empty">Tidak ditampilkan karena filter kategori: {{ kat }}.</p>
        <BarList v-else :items="dinas" />
      </section>
    </div>

    <RincianTable :rows="rincian" :total="total" />
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { transaksi, tahun, bulan } from './data'
import { singkat, penuh, persen } from './format'
import BarList from './components/BarList.vue'
import AreaChart from './components/AreaChart.vue'
import DonutChart from './components/DonutChart.vue'
import StackedChart from './components/StackedChart.vue'
import Sparkline from './components/Sparkline.vue'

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

const perKategori = computed(() => kelompok(transaksi.filter(r => cocok(r, { kategori: '' })), 'kategori'))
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

// warna melekat pada kategori (4 terbesar dari seluruh data), tidak berubah saat difilter
const utama = kelompok(transaksi, 'kategori').slice(0, 4).map(k => k.nama)
const grup = [...utama.map((nama, i) => ({ nama, warna: `var(--c${i + 1})`, cocok: k => k === nama })),
  { nama: 'Lainnya', warna: 'var(--other)', cocok: k => !utama.includes(k) }]
const komposisi = computed(() => grup.map(g => ({ ...g, nilai: sum(data.value.filter(r => g.cocok(r.kategori))) })))
const tumpuk = computed(() => grup.map(g => ({ ...g,
  values: bulan.map((_, i) => sum(transaksi.filter(r => cocok(r, { bulan: i }) && g.cocok(r.kategori)))) })))
const trenLalu = computed(() => tahun.includes(th.value - 1)
  ? bulan.map((_, i) => sum(transaksi.filter(r => cocok(r, { tahun: th.value - 1, bulan: i })))) : null)
const trenDinas = computed(() => bulan.map((_, i) =>
  sum(transaksi.filter(r => cocok(r, { bulan: i, kategori: 'Perjalanan Dinas' })))))
const totalDinas = computed(() => sum(data.value.filter(r => r.kategori === 'Perjalanan Dinas')))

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
      <div class="filters">
        <label>Tahun
          <select v-model.number="th"><option v-for="t in tahun" :key="t">{{ t }}</option></select>
        </label>
        <label>Bulan
          <select v-model.number="bln">
            <option :value="-1">Semua</option>
            <option v-for="(b, i) in bulan" :key="b" :value="i">{{ b }}</option>
          </select>
        </label>
        <label>Kategori
          <select v-model="kat">
            <option value="">Semua</option>
            <option v-for="k in perKategori" :key="k.nama">{{ k.nama }}</option>
          </select>
        </label>
      </div>
    </header>

    <section class="kpis">
      <article class="card kpi a">
        <h2>Total biaya</h2>
        <strong :title="penuh(total)">{{ singkat(total) }}</strong>
        <small v-if="selisih !== null">{{ selisih > 0 ? '▲' : '▼' }} {{ persen(Math.abs(selisih) / 100) }} dari {{ th - 1 }}</small>
        <small v-else>Tidak ada data pembanding</small>
        <Sparkline :values="tren" />
      </article>
      <article class="card kpi b">
        <h2>Rata-rata per bulan</h2>
        <strong>{{ singkat(total / (bln < 0 ? 12 : 1)) }}</strong>
        <small>{{ bln < 0 ? '12 bulan' : '1 bulan' }}</small>
        <Sparkline :values="tren" />
      </article>
      <article class="card kpi c">
        <h2>Perjalanan dinas</h2>
        <strong>{{ singkat(totalDinas) }}</strong>
        <small>{{ persen(total ? totalDinas / total : 0) }} dari total</small>
        <Sparkline :values="trenDinas" />
      </article>
      <article class="card kpi d">
        <h2>Akun terbesar</h2>
        <strong class="text">{{ rincian[0]?.akun }}</strong>
        <small>{{ singkat(rincian[0]?.nilai || 0) }}</small>
      </article>
    </section>

    <div class="two wide">
      <section class="card">
        <h2>Tren bulanan <em>klik bulan untuk menyaring</em></h2>
        <AreaChart :now="tren" :prev="trenLalu" :year="th" :active="bln" @pick="pilihBulan" />
      </section>
      <section class="card">
        <h2>Komposisi biaya</h2>
        <DonutChart :items="komposisi" />
      </section>
    </div>

    <section class="card">
      <h2>Susunan biaya per bulan</h2>
      <StackedChart :series="tumpuk" :active="bln" @pick="pilihBulan" />
    </section>

    <div class="two">
      <section class="card">
        <h2>Biaya per kategori <em>klik untuk menyaring</em></h2>
        <BarList :items="perKategori" :selected="kat" clickable @pick="pilihKategori" />
      </section>
      <section class="card">
        <h2>Perjalanan dinas per unit</h2>
        <BarList :items="dinas" />
      </section>
    </div>

    <section class="card">
      <h2>Rincian per akun <em>{{ rincian.length }} akun</em></h2>
      <div class="scroll">
        <table>
          <thead><tr><th>Kategori</th><th>Akun</th><th class="num">Nilai</th><th>Porsi</th></tr></thead>
          <tbody>
            <tr v-for="r in rincian" :key="r.kategori + r.akun">
              <td>{{ r.kategori }}</td><td>{{ r.akun }}</td>
              <td class="num">{{ penuh(r.nilai) }}</td>
              <td class="share"><span class="meter"><span :style="{ width: r.nilai / rincian[0].nilai * 100 + '%' }" /></span>{{ persen(r.nilai / total) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>

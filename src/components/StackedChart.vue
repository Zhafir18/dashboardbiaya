<script setup>
import { computed, ref } from 'vue'
import { bulan } from '../data'
import { singkat } from '../format'
const props = defineProps({ series: Array, active: Number })
defineEmits(['pick'])
const hover = ref(null)
const totals = computed(() => bulan.map((_, i) => props.series.reduce((a, s) => a + s.values[i], 0)))
const max = computed(() => Math.max(1, ...totals.value))
</script>

<template>
  <div class="legend inline">
    <span v-for="s in series" :key="s.nama"><i :style="{ background: s.warna }" />{{ s.nama }}</span>
  </div>
  <div class="stack">
    <button v-for="(b, i) in bulan" :key="b" class="col" :class="{ dim: active >= 0 && active !== i }"
      :aria-label="`${b}: ${singkat(totals[i])}`" @click="$emit('pick', i)"
      @mouseenter="hover = i" @mouseleave="hover = null" @focus="hover = i" @blur="hover = null">
      <span class="bars">
        <span class="pile" :style="{ height: totals[i] / max * 100 + '%' }">
          <span v-for="s in series" :key="s.nama" v-show="s.values[i]" :style="{ flexGrow: s.values[i], background: s.warna }" />
        </span>
      </span>
      <span class="xlab">{{ b }}</span>
      <span v-if="hover === i" class="tip" :class="{ left: i > 7, right: i < 4 }">
        <b>{{ b }} · {{ singkat(totals[i]) }}</b>
        <span v-for="s in series" :key="s.nama"><i :style="{ background: s.warna }" />{{ s.nama }}: {{ singkat(s.values[i]) }}</span>
      </span>
    </button>
  </div>
</template>

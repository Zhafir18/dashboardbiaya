<script setup>
import { computed } from 'vue'
import { singkat, penuh, persen } from '../format'
const props = defineProps({ items: Array, selected: String })
defineEmits(['pick'])
const max = computed(() => Math.max(1, ...props.items.flatMap(i => [i.nilai, i.anggaran])))
</script>

<template>
  <ul class="barlist">
    <li v-for="i in items" :key="i.nama">
      <button type="button" class="row budget" :class="{ dim: selected && selected !== i.nama }"
        :title="`${i.nama}: realisasi ${penuh(i.nilai)}, anggaran ${penuh(i.anggaran)}`" @click="$emit('pick', i.nama)">
        <span class="name">{{ i.nama }}</span>
        <span class="track">
          <span class="bar" :class="{ over: i.nilai > i.anggaran }" :style="{ width: (i.nilai / max * 100) + '%' }" />
          <span class="target" :style="{ left: (i.anggaran / max * 100) + '%' }" />
        </span>
        <span class="val">{{ singkat(i.nilai) }}</span>
        <span class="pct" :class="{ over: i.nilai > i.anggaran }">{{ persen(i.nilai / i.anggaran) }}</span>
      </button>
    </li>
  </ul>
</template>

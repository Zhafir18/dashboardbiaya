<script setup>
defineProps({ name: String })
const paths = {
  total: 'M3 7h18v12H3z M3 11h18 M7 15h4',
  rata: 'M4 20V10 M10 20V4 M16 20v-7 M2 20h20',
  dinas: 'M4 8h16v12H4z M9 8V5h6v3',
  anggaran: 'M12 3a9 9 0 1 0 9 9h-9z M15 3.5A9 9 0 0 1 20.5 9H15z'
}
</script>

<template>
  <span class="kicon"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="paths[name]" /></svg></span>
</template>

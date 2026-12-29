<script setup>
import { computed, nextTick, ref } from 'vue'
const props = defineProps({ label: String, options: Array })
const model = defineModel()
const open = ref(false)
const root = ref(null)
const current = computed(() => props.options.find(o => o.value === model.value)?.label)

const items = () => [...root.value.querySelectorAll('[role=option]')]
async function show() {
  open.value = true
  await nextTick()
  ;(root.value.querySelector('[aria-selected=true]') || items()[0])?.focus()
}
function close() {
  open.value = false
  root.value.querySelector('.trigger').focus()
}
function pick(v) { model.value = v; close() }
function move(step) {
  const list = items()
  const i = list.indexOf(document.activeElement)
  list[(i + step + list.length) % list.length].focus()
}
const blur = e => { if (!root.value.contains(e.relatedTarget)) open.value = false }
</script>

<template>
  <div ref="root" class="fs" @focusout="blur" @keydown.esc="open && close()">
    <button type="button" class="trigger" :class="{ open }" aria-haspopup="listbox" :aria-expanded="open"
      @click="open ? close() : show()" @keydown.down.prevent="show">
      <small>{{ label }}</small>
      <span>{{ current }}</span>
      <svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1l5 5 5-5" /></svg>
    </button>
    <Transition name="pop">
      <ul v-if="open" role="listbox" :aria-label="label" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)">
        <li v-for="o in options" :key="o.value">
          <button type="button" role="option" :aria-selected="o.value === model" @click="pick(o.value)">{{ o.label }}</button>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.fs { position: relative }
.trigger { display: flex; align-items: center; gap: 8px; height: 36px; max-width: 320px; padding: 0 12px; border-radius: 8px;
  background: var(--surface); border: 1px solid var(--line); transition: background-color .15s }
.trigger:hover, .trigger.open { background: var(--raised) }
.trigger small { color: var(--muted) }
.trigger span { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
.trigger svg { width: 10px; flex: none; fill: none; stroke: var(--muted); stroke-width: 1.8 }
ul { position: absolute; top: calc(100% + 4px); right: 0; min-width: 100%; width: max-content; max-height: 320px; overflow: auto;
  list-style: none; padding: 4px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line);
  box-shadow: 0 8px 24px #0000001f; z-index: 10 }
li button { display: block; width: 100%; text-align: left; padding: 8px 12px; border-radius: 8px; white-space: nowrap }
li button:hover, li button:focus-visible { background: var(--raised) }
li button[aria-selected=true] { background: var(--raised); color: var(--accent); font-weight: 600 }
.pop-enter-active, .pop-leave-active { transition: opacity .18s, transform .18s }
.pop-enter-from, .pop-leave-to { opacity: 0; transform: translateY(-4px) }
@media (max-width: 860px) { ul { left: 0; right: auto; max-width: calc(100vw - 48px) } li button { white-space: normal } }
</style>

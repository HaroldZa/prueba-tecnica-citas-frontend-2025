<template>
  <button
    class="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
    v-bind="$attrs"
  >
    <slot />
  </button>
</template>
<script setup></script>
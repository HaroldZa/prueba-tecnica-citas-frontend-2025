<template>
    <div class="rounded-2xl bg-white p-4 shadow-soft ring-1 ring-slate-100">
        <div class="flex items-center justify-between">
            <p class="text-sm text-slate-500">{{ label }}</p>
            <slot name="icon" />
        </div>
        <p class="mt-2 text-2xl font-semibold">{{ value }}</p>
        <p v-if="sub" class="mt-1 text-xs text-slate-500">{{ sub }}</p>
    </div>
</template>

<script setup>
const props = defineProps({
    label: String,
    value: [String, Number],
    sub: String,
});
</script>
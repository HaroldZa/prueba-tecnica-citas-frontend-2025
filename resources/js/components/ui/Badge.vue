<template>
    <span
        class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
        :class="color"
    >
        <slot />
    </span>
</template>
<script setup>
const props = defineProps({
    color: {
        type: String,
        default: "bg-brand-50 text-brand-700 ring-1 ring-brand-200",
    },
});
</script>
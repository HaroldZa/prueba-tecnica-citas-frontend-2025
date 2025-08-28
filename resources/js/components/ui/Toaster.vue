<template>
    <div
        class="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 pointer-events-none"
    >
        <div class="space-y-2 w-full max-w-sm">
            <div
                v-for="t in toasts"
                :key="t.id"
                class="pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg"
                :class="style(t.type)"
            >
                <div class="text-sm font-medium">{{ t.text }}</div>
                <button
                    class="ml-auto text-xs opacity-70 hover:opacity-100"
                    @click="close(t.id)"
                >
                    Cerrar
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";

const toasts = ref([]);

function style(type) {
    if (type === "warning")
        return "bg-amber-50 border-amber-200 text-amber-800";
    if (type === "error") return "bg-red-50 border-red-200 text-red-800";
    return "bg-emerald-50 border-emerald-200 text-emerald-800"; // success
}

function push({ text, type = "success", ttl = 3000 }) {
    const id = crypto.randomUUID();
    toasts.value.push({ id, text, type });
    setTimeout(() => close(id), ttl);
}
function close(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
}

function onToast(e) {
    push(e.detail || {});
}

onMounted(() => window.addEventListener("toast", onToast));
onBeforeUnmount(() => window.removeEventListener("toast", onToast));
</script>
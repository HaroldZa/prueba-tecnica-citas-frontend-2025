<template>
    <header
        class="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur"
    >
        <!-- Izquierda: título -->
        <div class="flex items-center gap-2">
            <span class="text-lg font-semibold text-brand-700"
                >Panel de Citas</span
            >
        </div>

        <!-- Centro: acciones -->
        <!-- Desktop botones en línea -->
        <div class="hidden md:flex items-center gap-2">
            <button
                type="button"
                class="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                @click="openExternalPro()"
                title="Abrir calendario externo del profesional"
            >
                Ver externo (Pro)
            </button>
            <button
                type="button"
                class="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                @click="exportAllICS()"
                title="Descargar .ics con todas las citas"
            >
                Descargar .ics (Todas)
            </button>
            
        </div>
 
        <!-- Mobile botón “Acciones” con dropdown -->
        <div class="relative md:hidden" ref="menuWrap">
            <button
                type="button"
                class="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                @click="toggleMenu"
                aria-haspopup="true"
                :aria-expanded="menuOpen ? 'true' : 'false'"
            >
                Acciones
                <span class="text-slate-500">▾</span>
            </button>

            <div
                v-if="menuOpen"
                class="absolute left-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg z-20"
            >
                <button
                    type="button"
                    class="w-full px-4 py-2 text-left text-sm hover:bg-slate-50 cursor-pointer"
                    @click="
                        openExternalPro();
                        closeMenu();
                    "
                >
                    Ver externo (Pro)
                </button>
                <button
                    type="button"
                    class="w-full px-4 py-2 text-left text-sm hover:bg-slate-50 cursor-pointer"
                    @click="
                        exportAllICS();
                        closeMenu();
                    "
                >
                    Descargar .ics (Todas)
                </button>
            </div>
        </div>

        <!-- Derecha: profesional -->
        <div class="flex items-center gap-3">
            <div class="text-right">
                <p class="text-sm font-semibold">{{ professional.name }}</p>
                <p class="text-xs text-slate-500 hidden md:block">
                    Zona horaria: {{ professional.tz }}
                </p>
            </div>
            <div
                class="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-brand-700 font-bold"
            >
                {{ initials }}
            </div>
        </div>
    </header>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { storeToRefs } from "pinia";
import { useAppointments } from "@/stores/useAppointments";
import { buildICS, downloadICS } from "@/lib/ics";

const appt = useAppointments();
const { professional, items } = storeToRefs(appt);

const initials = computed(() =>
    professional.value.name
        .split(" ")
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
);

// --- Acciones ---
function openExternalPro() {
    const url = `${window.location.origin}/external?type=pro&id=${professional.value.id}`;
    window.open(url, "_blank");
}

function exportAllICS() {
    const events = items.value.filter((a) => a.state !== "canceled");
    const ics = buildICS(events, professional.value.tz, "Todas las citas");
    downloadICS("todas-las-citas.ics", ics);
}

// --- Dropdown mobile ---
const menuOpen = ref(false);
const menuWrap = ref(null);

function toggleMenu() {
    menuOpen.value = !menuOpen.value;
}
function closeMenu() {
    menuOpen.value = false;
}

function onClickOutside(e) {
    if (!menuWrap.value) return;
    if (!menuWrap.value.contains(e.target)) {
        menuOpen.value = false;
    }
}
onMounted(() => document.addEventListener("click", onClickOutside));
onBeforeUnmount(() => document.removeEventListener("click", onClickOutside));
</script>
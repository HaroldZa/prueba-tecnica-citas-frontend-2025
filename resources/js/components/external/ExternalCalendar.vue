<template>
    <div class="mx-auto max-w-3xl p-4">
        <div class="mb-4 flex items-center justify-between">
            <div>
                <h1 class="text-xl font-semibold">
                    Calendario externo – {{ title }}
                </h1>
                <p class="text-sm text-slate-500">TZ: {{ tz }}</p>
            </div>
            <button
                class="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                @click="reload"
            >
                Recargar
            </button>
        </div>

        <div
            v-if="events.length === 0"
            class="rounded-xl border border-slate-200 bg-white p-4"
        >
            <p class="text-slate-600 text-sm">Sin citas.</p>
        </div>

        <div
            v-else
            class="overflow-hidden rounded-xl border border-slate-200 bg-white"
        >
            <table class="min-w-full text-sm">
                <thead class="bg-slate-50 text-slate-500">
                    <tr>
                        <th class="px-4 py-2 text-left">Paciente</th>
                        <th class="px-4 py-2 text-left">Inicio</th>
                        <th class="px-4 py-2 text-left">Fin</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr v-for="e in eventsSorted" :key="e.id">
                        <td class="px-4 py-2">{{ e.patientName }}</td>
                        <td class="px-4 py-2">{{ fmt(e.start) }}</td>
                        <td class="px-4 py-2">{{ fmt(e.end) }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { DateTime } from "luxon";

const props = defineProps({ type: String, id: String });

const title = computed(() =>
    props.type === "pro" ? `Profesional ${props.id}` : `Paciente ${props.id}`
);

const tz = ref("UTC");
const events = ref([]);

function loadPatients() {
    try {
        const raw = localStorage.getItem("oy-demo-patients-v1");
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function load() {
    const key =
        props.type === "pro" ? `cal:pro:${props.id}` : `cal:pat:${props.id}`;
    const arr = JSON.parse(localStorage.getItem(key) || "[]");
    if (props.type === "pro") {
        tz.value = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } else {
        const pats = loadPatients();
        const me = pats.find((p) => p.id === props.id);
        tz.value = me?.tz || "UTC";
    }
    events.value = arr.filter((a) => a.state !== "canceled");
}
load();

const eventsSorted = computed(() =>
    [...events.value].sort((a, b) => a.start.localeCompare(b.start))
);

function fmt(isoUtc) {
    return DateTime.fromISO(isoUtc, { zone: "utc" })
        .setZone(tz.value)
        .toFormat("dd LLL yyyy HH:mm");
}

function reload() {
    load();
}
</script>
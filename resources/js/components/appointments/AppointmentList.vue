<template>
    <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div
            class="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
            <div class="flex items-center gap-2">
                <h3 class="text-base font-semibold">Citas</h3>
                <!-- Tabs: Agendadas | Todas -->
                <nav
                    class="ml-2 inline-flex rounded-lg bg-slate-100 p-0.5 text-xs"
                >
                    <button
                        :class="tab === 'agendadas' ? activeTab : tabCls"
                        @click="tab = 'agendadas'"
                    >
                        Agendadas
                    </button>
                    <button
                        :class="tab === 'todas' ? activeTab : tabCls"
                        @click="tab = 'todas'"
                    >
                        Todas
                    </button>
                </nav>
            </div>
            <div class="flex items-center gap-2">
                <input
                    v-model="q"
                    type="search"
                    placeholder="Buscar"
                    class="w-full sm:w-56 rounded-xl border-slate-200 text-sm"
                />
                <Button
                    class="!bg-brand-600 !text-white hover:!bg-brand-700"
                    @click="openCreate"
                >
                    Nueva cita
                </Button>
            </div>
        </div>

        <!-- Mobile cards -->
        <div class="sm:hidden space-y-3">
            <div
                v-for="a in pageRows"
                :key="a.id"
                class="rounded-xl border border-slate-200 p-3"
            >
                <p class="font-medium">{{ a.patientName }}</p>
                <p class="text-xs text-slate-500">
                    {{ formatDate(a.start) }} ·
                    {{ formatRange(a.start, a.end) }}
                </p>
                <div class="mt-2 flex items-center justify-between">
                    <Badge
                        :color="
                            a.state === 'canceled'
                                ? 'bg-red-50 text-red-700 ring-1 ring-red-200'
                                : ''
                        "
                        >{{
                            a.state === "canceled" ? "Cancelada" : "Agendada"
                        }}</Badge
                    >
                    <Button
                        v-if="a.state !== 'canceled'"
                        @click="appt.cancel(a.id)"
                        >Cancelar</Button
                    >
                </div>
            </div>
        </div>

        <!-- Table (>= sm) -->
        <div class="hidden sm:block overflow-x-auto">
            <table class="min-w-full text-sm">
                <thead>
                    <tr class="text-left text-slate-500">
                        <th class="pb-2">Paciente</th>
                        <th class="pb-2">Fecha</th>
                        <th class="pb-2">Hora</th>
                        <th class="pb-2">Estado</th>
                        <th class="pb-2 text-right">Acción</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    <tr v-for="a in pageRows" :key="a.id">
                        <td class="py-3">{{ a.patientName }}</td>
                        <td class="py-3">{{ formatDate(a.start) }}</td>
                        <td class="py-3">{{ formatRange(a.start, a.end) }}</td>
                        <td class="py-3">
                            <Badge
                                :color="
                                    a.state === 'canceled'
                                        ? 'bg-red-50 text-red-700 ring-1 ring-red-200'
                                        : ''
                                "
                                >{{
                                    a.state === "canceled"
                                        ? "Cancelada"
                                        : "Agendada"
                                }}</Badge
                            >
                        </td>
                        <td class="py-3 text-right">
                            <Button
                                v-if="a.state !== 'canceled'"
                                class="text-red-700 border-red-300 hover:bg-red-50"
                                @click="appt.cancel(a.id)"
                            >
                                Cancelar
                            </Button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Paginación 5/5 en ambas tabs -->
        <div
            v-if="showPagination"
            class="mt-3 flex items-center justify-end gap-2 text-sm"
        >
            <Button :disabled="page === 1" @click="page--">Anterior</Button>
            <span class="px-2">{{ page }} / {{ pageCount }}</span>
            <Button :disabled="page === pageCount" @click="page++"
                >Siguiente</Button
            >
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useAppointments } from "../../stores/useAppointments";
import { toTZ, fmt } from "../../lib/timezone";
import { DateTime } from "luxon";
import Badge from "../ui/Badge.vue";
import Button from "../ui/Button.vue";

const appt = useAppointments();
const q = ref("");
const tab = ref("agendadas");
const activeTab = "bg-white px-2 py-1 rounded-md font-semibold text-slate-700";
const tabCls = "px-2 py-1 rounded-md text-slate-600 hover:text-slate-800";

const allByProximity = computed(() => {
    const now = DateTime.now();
    return [...appt.items].sort((a, b) => {
        const da = DateTime.fromISO(a.start),
            db = DateTime.fromISO(b.start);
        const aFuture = da >= now,
            bFuture = db >= now;
        if (aFuture && !bFuture) return -1;
        if (!aFuture && bFuture) return 1;
        if (aFuture && bFuture) return da.toMillis() - db.toMillis(); // futuras asc
        return db.toMillis() - da.toMillis(); // pasadas desc
    });
});

const scheduledSorted = computed(() =>
    allByProximity.value.filter((a) => a.state !== "canceled")
);

const filtered = computed(() => {
    const source =
        tab.value === "agendadas"
            ? scheduledSorted.value
            : allByProximity.value;
    return source.filter((a) =>
        a.patientName.toLowerCase().includes(q.value.toLowerCase())
    );
});

const page = ref(1);
const pageSize = 5;
const pageCount = computed(() =>
    Math.max(1, Math.ceil(filtered.value.length / pageSize))
);
const pageRows = computed(() =>
    filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize)
);
const showPagination = computed(() => pageCount.value > 1);

watch([filtered, tab], () => {
    page.value = 1;
});

const formatDate = (iso) => fmt(toTZ(iso, appt.professional.tz), "dd LLL yyyy");
const formatRange = (s, e) =>
    `${fmt(toTZ(s, appt.professional.tz), "HH:mm")}–${fmt(
        toTZ(e, appt.professional.tz),
        "HH:mm"
    )}`;

function openCreate() {
    const event = new CustomEvent("open-create-modal", { detail: {} });
    window.dispatchEvent(event);
}
</script>
<template>
    <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="mb-3 flex items-center justify-between">
            <div>
                <h3 class="text-base font-semibold">Calendario</h3>
                <p class="-mt-0.5 text-sm text-slate-500">{{ title }}</p>
            </div>
            <div class="flex items-center gap-2">
                <Button @click="prev">◀</Button>
                <Button @click="today">Hoy</Button>
                <Button @click="next">▶</Button>
            </div>
        </div>

        <div
            class="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500"
        >
            <div>Lun</div>
            <div>Mar</div>
            <div>Mié</div>
            <div>Jue</div>
            <div>Vie</div>
            <div>Sáb</div>
            <div>Dom</div>
        </div>
        <div class="mt-2 grid grid-cols-7 gap-2">
            <div
                v-for="d in days"
                :key="d.key"
                :class="[
                    'min-h-[96px] rounded-xl border p-2',
                    d.inMonth
                        ? 'border-slate-100'
                        : 'border-transparent bg-slate-50/50 text-slate-400',
                ]"
            >
                <div class="mb-1 flex items-center justify-between">
                    <span
                        :class="[d.isToday && 'text-brand-700 font-semibold']"
                    >
                        {{ d.num }}
                    </span>
                    <button
                        v-if="!d.inPast"
                        class="grid h-6 w-6 place-items-center rounded-lg bg-brand-50 text-brand-700 cursor-pointer"
                        @click="openCreate(d)"
                        title="Nueva cita"
                    >
                        +
                    </button>
                </div>
                <ul class="space-y-1 text-xs">
                    <li
                        v-for="a in d.appts"
                        :key="a.id"
                        class="truncate rounded bg-brand-100 px-2 py-1 text-brand-800 cursor-pointer"
                        @click="openDetail(a)"
                    >
                        {{ a.patientName }} · {{ time(a.start) }}
                    </li>
                </ul>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from "vue";
import { DateTime } from "luxon";
import { useAppointments } from "@/stores/useAppointments";
import { toTZ, fmt } from "@/lib/timezone";
import Button from "../ui/Button.vue";

const appt = useAppointments();
const zone = computed(() => appt.professional.tz);

const cursor = ref(DateTime.now());

const title = computed(() =>
    cursor.value.setZone(zone.value).setLocale("es").toFormat("LLLL yyyy")
);

const range = computed(() => {
    const start = cursor.value
        .setZone(zone.value)
        .startOf("month")
        .startOf("week");
    return Array.from({ length: 42 }).map((_, i) => start.plus({ days: i }));
});

const days = computed(() => {
    const today = DateTime.now().setZone(zone.value).startOf("day");
    return range.value.map((dt) => {
        const key = dt.toISODate();
        const appts = appt.items.filter(
            (a) =>
                toTZ(a.start, zone.value).toISODate() === key &&
                a.state !== "canceled"
        );
        return {
            key,
            num: dt.day,
            inMonth: dt.month === cursor.value.month,
            isToday: dt.hasSame(DateTime.now().setZone(zone.value), "day"),
            inPast: dt < today,
            appts,
        };
    });
});

function prev() {
    cursor.value = cursor.value.minus({ months: 1 });
}
function next() {
    cursor.value = cursor.value.plus({ months: 1 });
}
function today() {
    cursor.value = DateTime.now();
}
function time(iso) {
    return fmt(toTZ(iso, zone.value), "HH:mm");
}
function openCreate(d) {
    const date = d.key;
    window.dispatchEvent(
        new CustomEvent("open-create-modal", { detail: { date } })
    );
}
function openDetail(appt) {
    window.dispatchEvent(
        new CustomEvent("open-detail-modal", { detail: appt })
    );
}
</script>
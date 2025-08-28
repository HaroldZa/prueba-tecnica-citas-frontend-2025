<template>
    <div class="rounded-2xl border border-slate-200 bg-white p-4">
        <div class="mb-3 flex items-center justify-between">
            <h3 class="text-base font-semibold">Pacientes</h3>
        </div>

        <div class="space-y-2">
            <div
                v-for="p in patients.items"
                :key="p.id"
                class="flex items-center justify-between rounded-xl border border-slate-200 p-3"
            >
                <div>
                    <p class="font-medium">{{ p.name }}</p>
                    <p class="text-xs text-slate-500">TZ: {{ p.tz }}</p>
                </div>
                <div class="flex items-center gap-2">
                    <button
                        class="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        @click="openExternalPat(p)"
                        title="Abrir calendario externo del paciente"
                    >
                        Ver externo
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { useAppointments } from "@/stores/useAppointments";
import { usePatients } from "@/stores/usePatients";
import { buildICS, downloadICS } from "@/lib/ics";

const baseUrl = window.location.origin;

const appt = useAppointments();
const patients = usePatients();

function copyPatientUrl(p) {
    const url = `${baseUrl}/ics/pat/${p.id}.ics`;
    navigator.clipboard.writeText(url);
}

function exportPatientICS(p) {
    const events = appt.items.filter(
        (a) => a.patientId === p.id && a.state !== "canceled"
    );
    const ics = buildICS(events, p.tz, `PAC - ${p.name}`);
    downloadICS(`paciente-${p.id}.ics`, ics);
}
function openExternalPat(p) {
    const url = `${window.location.origin}/external?type=pat&id=${p.id}`;
    window.open(url, "_blank");
}
</script>
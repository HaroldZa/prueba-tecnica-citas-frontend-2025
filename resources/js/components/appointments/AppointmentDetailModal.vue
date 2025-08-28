<template>
    <div
        v-if="open"
        class="fixed inset-0 z-30 grid place-items-center bg-black/30 p-4"
    >
        <div class="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div class="mb-3 flex items-center justify-between">
                <h3 class="text-lg font-semibold">Detalle de Cita</h3>
                <button @click="open = false">✕</button>
            </div>

            <div v-if="appt">
                <p><strong>Paciente:</strong> {{ appt.patientName }}</p>
                <p><strong>Inicio:</strong> {{ format(appt.start) }}</p>
                <p><strong>Fin:</strong> {{ format(appt.end) }}</p>
            </div>

            <div class="mt-4 flex justify-end gap-2">
                <Button type="button" @click="open = false">Cerrar</Button>
                <Button
                    v-if="appt && appt.state !== 'canceled'"
                    @click="cancel(appt.id)"
                    class="!bg-red-600 !text-white hover:!bg-red-700"
                >
                    Cancelar cita
                </Button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useAppointments } from "@/stores/useAppointments";
import { toTZ, fmt } from "@/lib/timezone";
import Button from "../ui/Button.vue";

const apptStore = useAppointments();
const open = ref(false);
const appt = ref(null);

function format(iso) {
    return fmt(toTZ(iso, apptStore.professional.tz), "dd LLL yyyy HH:mm");
}

function handleOpen(e) {
    appt.value = e.detail;
    open.value = true;
}

function cancel(id) {
    apptStore.cancel(id);
    open.value = false;
}

onMounted(() => window.addEventListener("open-detail-modal", handleOpen));
onBeforeUnmount(() =>
    window.removeEventListener("open-detail-modal", handleOpen)
);
</script>
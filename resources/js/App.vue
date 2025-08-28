<template>
    <div class="min-h-screen bg-slate-50">
        <!-- Topbar visible -->
        <TopBar />
        <div class="mx-auto max-w-7xl space-y-6 p-4">
            <!-- Stat cards -->
            <section class="grid gap-4 md:grid-cols-5">
                <StatCard label="Pacientes" :value="patients.items.length">
                    <template #icon>
                        <!-- 👥 Users -->
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke-width="1.5"
                            stroke="currentColor"
                            class="h-5 w-5 text-sky-600"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M15 19.128v-1.256A4.875 4.875 0 0010.125 13H5.25
                 A4.125 4.125 0 001 17.125v1.003M18.75 19.128v-1.256
                 A4.875 4.875 0 0014 13h-2.25m4.5 6.128
                 a2.625 2.625 0 10-5.25 0 2.625 2.625 0 005.25 0zM10.125 8.25
                 a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm7.5 0
                 a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0z"
                            />
                        </svg>
                    </template>
                </StatCard>

                <StatCard label="Citas totales" :value="appt.total">
                    <template #icon>
                        <!-- 📅 Calendar -->
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke-width="1.5"
                            stroke="currentColor"
                            class="h-5 w-5 text-teal-600"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M6.75 3v1.5M17.25 3v1.5M3 8.25h18M4.5 
                 21h15a1.5 1.5 0 001.5-1.5V7.5a1.5 
                 1.5 0 00-1.5-1.5h-15A1.5 1.5 0 003 
                 7.5v12a1.5 1.5 0 001.5 1.5z"
                            />
                        </svg>
                    </template>
                </StatCard>

                <StatCard label="Agendadas" :value="appt.scheduled">
                    <template #icon>
                        <!-- ✅ CheckCircle -->
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke-width="1.5"
                            stroke="currentColor"
                            class="h-5 w-5 text-green-600"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M9 12.75l2.25 2.25L15 9.75M21 
                 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </template>
                </StatCard>

                <StatCard label="Canceladas" :value="appt.canceled">
                    <template #icon>
                        <!-- ❌ XCircle -->
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke-width="1.5"
                            stroke="currentColor"
                            class="h-5 w-5 text-red-600"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 
                 4.5M21 12a9 9 0 11-18 0 9 9 0 
                 0118 0z"
                            />
                        </svg>
                    </template>
                </StatCard>

                <StatCard
                    label="Próxima cita"
                    :value="nextValue"
                    :sub="nextWhen"
                >
                    <template #icon>
                        <!-- 🕒 Clock -->
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke-width="1.5"
                            stroke="currentColor"
                            class="h-5 w-5 text-amber-600"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 
                 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </template>
                </StatCard>
            </section>

            <section class="grid gap-6 md:grid-cols-12">
                <div class="md:col-span-5">
                    <PatientList />
                </div>
                <div class="md:col-span-7">
                    <AppointmentList />
                </div>
            </section>

            <section>
                <MonthCalendar />
            </section>

            <!-- Modales -->
            <CreateAppointmentModal />
            <AppointmentDetailModal />
        </div>
        <Toaster />
    </div>
</template>

<script setup>
import Toaster from "@/components/ui/Toaster.vue"
import TopBar from "@/components/topbar/TopBar.vue";
import StatCard from "@/components/ui/StatCard.vue";
import PatientList from "@/components/patients/PatientList.vue";
import AppointmentList from "@/components/appointments/AppointmentList.vue";
import CreateAppointmentModal from "@/components/appointments/CreateAppointmentModal.vue";
import AppointmentDetailModal from "@/components/appointments/AppointmentDetailModal.vue";
import MonthCalendar from "@/components/calendar/MonthCalendar.vue";
import { onMounted, computed } from "vue";
import { useAppointments } from "@/stores/useAppointments";
import { usePatients } from "@/stores/usePatients";
import { toTZ, fmt } from "@/lib/timezone";

const appt = useAppointments();
const patients = usePatients();

onMounted(() => {
    appt.load();
    patients.load();
});

const nextValue = computed(() =>
    appt.nextAppointment ? appt.nextAppointment.patientName : "—"
);
const nextWhen = computed(() =>
    appt.nextAppointment
        ? fmt(toTZ(appt.nextAppointment.start, appt.professional.tz)) +
          "–" +
          fmt(toTZ(appt.nextAppointment.end, appt.professional.tz), "HH:mm")
        : "Sin próximas citas"
);
</script>

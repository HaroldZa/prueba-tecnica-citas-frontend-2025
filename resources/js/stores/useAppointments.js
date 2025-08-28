import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { fakeApi } from "../lib/fakeApi";
import { DateTime } from "luxon";
import { usePatients } from "@/stores/usePatients";

const API_BASE = import.meta.env.VITE_API_BASE || window.location.origin;

export const useAppointments = defineStore("appointments", () => {
    const defaultTZ =
        (typeof Intl !== "undefined" &&
            Intl.DateTimeFormat().resolvedOptions().timeZone) ||
        "America/El_Salvador";

    const professional = ref({
        id: "pro1",
        name: "Dra. Leslie Alexander",
        tz: defaultTZ,
    });

    const items = ref([]);

    async function load() {
        const list = await fakeApi.listAppointments();
        items.value = list.sort((a, b) => a.start.localeCompare(b.start));

        if (typeof fakeApi.rebuildCalendars === "function") {
            fakeApi.rebuildCalendars(items.value);
        }
    }

    async function persist() {
        await fakeApi.saveAppointments(items.value);
    }

    function overlap(start, end) {
        const s = DateTime.fromISO(start);
        const e = DateTime.fromISO(end);
        return items.value.some((a) => {
            if (a.state === "canceled") return false;
            const as = DateTime.fromISO(a.start);
            const ae = DateTime.fromISO(a.end);
            return s < ae && e > as;
        });
    }

    async function create(appt) {
        if (overlap(appt.start, appt.end))
            throw new Error(
                "La franja seleccionada se superpone con otra cita"
            );

        try {
            const pats = usePatients();
            const p = pats.byId(appt.patientId);
            const patientTZ = p?.tz || "UTC";
            const professionalTZ = professional.value.tz || "UTC";

            const res = await fetch(
                `${API_BASE}/api/notify/appointment-created`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        appointment_id: appt.id,
                        patient_name: appt.patientName,
                        patient_email: "paciente@demoopcionyo.test",
                        patient_tz: patientTZ,
                        professional_name: professional.value.name,
                        professional_email: "profesional@demoopcionyo.test",
                        professional_tz: professionalTZ,
                        start_utc: appt.start,
                        end_utc: appt.end,
                    }),
                }
            );

            if (!res.ok) {
                const txt = await res.text().catch(() => "");
                throw new Error(
                    `Error al enviar correo (${res.status}): ${txt}`
                );
            }
        } catch (e) {
            throw e;
        }

        items.value.push(appt);
        items.value.sort((a, b) => a.start.localeCompare(b.start));
        await persist();
        fakeApi.syncToCalendars(appt);

        toast("Cita creada correctamente", "success");
    }

    async function cancel(id) {
        const idx = items.value.findIndex((a) => a.id === id);
        if (idx > -1) {
            items.value[idx].state = "canceled";
            await persist();
            fakeApi.syncToCalendars(items.value[idx]);

            const a = items.value[idx];
            const pats = usePatients();
            const p = pats.byId(a.patientId);
            const patientTZ = p?.tz || "UTC";
            const professionalTZ = professional.value.tz || "UTC";

            try {
                await fetch(
                    `${API_BASE}/api/notify/appointment-canceled`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            appointment_id: a.id,
                            patient_name: a.patientName,
                            patient_email: "paciente@demoopcionyo.test",
                            patient_tz: patientTZ,
                            professional_name: professional.value.name,
                            professional_email: "profesional@demoopcionyo.test",
                            professional_tz: professionalTZ,
                            start_utc: a.start,
                            end_utc: a.end,
                        }),
                    }
                );
            } catch (e) {
                console.warn("Mail canceled failed", e);
            }

            toast("Cita cancelada", "warning");
        }
    }

    const total = computed(() => items.value.length);

    const scheduled = computed(
        () => items.value.filter((a) => a.state !== "canceled").length
    );
    const canceled = computed(
        () => items.value.filter((a) => a.state === "canceled").length
    );

    const nextAppointment = computed(() => {
        const now = DateTime.now();
        const future = items.value.filter(
            (a) => a.state !== "canceled" && DateTime.fromISO(a.start) > now
        );
        future.sort((a, b) => a.start.localeCompare(b.start));
        return future[0] || null;
    });

    function toast(text, type = "success") {
        window.dispatchEvent(
            new CustomEvent("toast", { detail: { text, type } })
        );
    }

    return {
        professional,
        items,
        load,
        create,
        cancel,
        total,
        scheduled,
        canceled,
        nextAppointment,
    };
});

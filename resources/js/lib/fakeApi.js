const KEY = "oy-demo-appointments-v1";
const PATIENTS_KEY = "oy-demo-patients-v1";

export const fakeApi = {
    async listAppointments() {
        const raw = localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : [];
    },

    async saveAppointments(items) {
        localStorage.setItem(KEY, JSON.stringify(items));
        return items;
    },

    async listPatients() {
        const raw = localStorage.getItem(PATIENTS_KEY);

        if (raw) {
            return JSON.parse(raw);
        }

        const seed = [
            {
                id: "p1",
                name: "Ana Gómez",
                tz: "America/Mexico_City",
                status: "active",
            },
            {
                id: "p2",
                name: "Luis Pérez",
                tz: "America/Bogota",
                status: "active",
            },
            {
                id: "p3",
                name: "María Ruiz",
                tz: "America/Argentina/Buenos_Aires",
                status: "active",
            },
            {
                id: "p4",
                name: "Carlos Díaz",
                tz: "Europe/Madrid",
                status: "active",
            },
            {
                id: "p5",
                name: "Sofía Herrera",
                tz: "America/El_Salvador",
                status: "active",
            },
        ];

        localStorage.setItem(PATIENTS_KEY, JSON.stringify(seed));
        return seed;
    },

    syncToCalendars(appt) {
        const k1 = `cal:pro:${appt.professionalId}`;
        const k2 = `cal:pat:${appt.patientId}`;
        const a1 = JSON.parse(localStorage.getItem(k1) || "[]");
        const a2 = JSON.parse(localStorage.getItem(k2) || "[]");
        const save = (k, arr) => localStorage.setItem(k, JSON.stringify(arr));

        if (appt.state !== "canceled") {
            save(k1, [...a1.filter((x) => x.id !== appt.id), appt]);
            save(k2, [...a2.filter((x) => x.id !== appt.id), appt]);
        } else {
            save(
                k1,
                a1.filter((x) => x.id !== appt.id)
            );
            save(
                k2,
                a2.filter((x) => x.id !== appt.id)
            );
        }
    },

    async clearAppointments() {
        localStorage.removeItem(KEY);

        Object.keys(localStorage)
            .filter((k) => k.startsWith("cal:pro:") || k.startsWith("cal:pat:"))
            .forEach((k) => localStorage.removeItem(k));
    },

    rebuildCalendars(appts) {
        Object.keys(localStorage)
            .filter((k) => k.startsWith("cal:pro:") || k.startsWith("cal:pat:"))
            .forEach((k) => localStorage.removeItem(k));
        const byKey = {};
        for (const a of appts) {
            if (a.state === "canceled") continue;
            const kp = `cal:pro:${a.professionalId}`;
            const kt = `cal:pat:${a.patientId}`;
            (byKey[kp] ||= []).push(a);
            (byKey[kt] ||= []).push(a);
        }
        for (const k of Object.keys(byKey)) {
            localStorage.setItem(k, JSON.stringify(byKey[k]));
        }
    },
};
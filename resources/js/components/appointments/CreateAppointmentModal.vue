<template>
  <div
    v-if="open"
    class="fixed inset-0 z-20 grid place-items-center bg-black/30 p-4"
    @keydown.esc.prevent.stop="close"
  >
    <div class="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
      <div class="mb-3 flex items-center justify-between">
        <h3 class="text-lg font-semibold">Nueva Cita</h3>
        <button class="cursor-pointer" @click="close">✕</button>
      </div>

      <form @submit.prevent="submit">
        <label class="block text-sm font-medium">Paciente</label>
        <select v-model="patientId" required class="mt-1 w-full rounded-xl border-slate-200">
          <option disabled value="">Selecciona…</option>
          <option v-for="p in patients.items" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>

        <div class="mt-3 grid grid-cols-3 gap-3">
          <div>
            <label class="block text-sm font-medium">Fecha</label>
            <input
              v-model="date"
              type="date"
              :min="todayISO"
              required
              class="mt-1 w-full rounded-xl border-slate-200"
            />
          </div>
          <div>
            <label class="block text-sm font-medium">Hora</label>
            <select v-model="time" required class="mt-1 w-full rounded-xl border-slate-200">
              <option v-for="h in hours" :key="h" :value="h">{{ h }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium">Duración</label>
            <select v-model.number="duration" class="mt-1 w-full rounded-xl border-slate-200">
              <option v-for="d in durations" :key="d" :value="d">{{ d }} min</option>
            </select>
          </div>
        </div>

        <p v-if="errorMsg" class="mt-3 text-sm text-red-600">{{ errorMsg }}</p>

        <div class="mt-4 flex justify-end gap-2">
          <Button type="button" :disabled="isSaving" @click="close">Cerrar</Button>
          <Button
            type="submit"
            :disabled="isSaving"
            class="!bg-brand-600 !text-white hover:!bg-brand-700 disabled:opacity-60"
          >
            <span v-if="!isSaving">Crear cita</span>
            <span v-else>Creando…</span>
          </Button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from "vue";
import { DateTime } from "luxon";
import Button from "../ui/Button.vue";
import { useAppointments } from "../../stores/useAppointments";
import { usePatients } from "../../stores/usePatients";

const appt = useAppointments();
const patients = usePatients();

const open = ref(false);
const isSaving = ref(false);
const errorMsg = ref("");

const patientId = ref("");
const date = ref("");
const time = ref("09:00");
const duration = ref(30);
const durations = [30, 45, 60, 90];

const zone = computed(() => appt.professional.tz);
const todayISO = computed(() => DateTime.now().setZone(zone.value).toISODate());

const hours = computed(() => {
  const base = Array.from({ length: 48 }, (_, i) => {
    const h = String(Math.floor(i / 2)).padStart(2, "0");
    const m = i % 2 === 0 ? "00" : "30";
    return `${h}:${m}`;
  });
  const today = DateTime.now().setZone(zone.value);
  if (date.value === today.toISODate()) {
    const cutoffMin = today.minute < 30 ? 30 : 60;
    const minAllowed = today.set({ minute: 0, second: 0, millisecond: 0 }).plus({ minutes: cutoffMin });
    return base.filter((t) => {
      const [hh, mm] = t.split(":").map(Number);
      const candidate = today.set({ hour: hh, minute: mm, second: 0, millisecond: 0 });
      return candidate >= minAllowed;
    });
  }
  return base;
});

function resetForm(defaultDate = null) {
  isSaving.value = false;
  errorMsg.value = "";
  patientId.value = "";
  duration.value = 30;

  const now = DateTime.now().setZone(zone.value);
  const d = defaultDate
    ? DateTime.fromISO(defaultDate).setZone(zone.value)
    : now;
  date.value = d.toISODate();

  const h = (hours.value && hours.value[0]) || "09:00";
  time.value = h;
}

function close() {
  open.value = false;
  resetForm();
}

function handleOpen(e) {
  resetForm(e?.detail?.date || null);
  open.value = true;
}

onMounted(() => window.addEventListener("open-create-modal", handleOpen));
onBeforeUnmount(() => window.removeEventListener("open-create-modal", handleOpen));

async function submit() {
  errorMsg.value = "";
  try {
    if (!patientId.value) throw new Error("Selecciona un paciente.");

    const [hh, mm] = time.value.split(":").map(Number);
    const startLocal = DateTime.fromISO(date.value, { zone: zone.value }).set({
      hour: hh,
      minute: mm,
      second: 0,
      millisecond: 0,
    });

    const now = DateTime.now().setZone(zone.value);
    if (startLocal < now) throw new Error("No se pueden crear citas en el pasado.");

    const endLocal = startLocal.plus({ minutes: duration.value });
    const start = startLocal.toUTC().toISO();
    const end = endLocal.toUTC().toISO();

    const p = patients.byId(patientId.value);
    const apptData = {
      id: crypto.randomUUID(),
      professionalId: appt.professional.id,
      patientId: p.id,
      patientName: p.name,
      start,
      end,
      state: "scheduled",
    };

    isSaving.value = true;
    await appt.create(apptData);
    close();
  } catch (e) {
    errorMsg.value = e?.message || "No se pudo crear la cita";
  } finally {
    isSaving.value = false;
  }
}
</script>
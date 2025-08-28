import { defineStore } from "pinia";
import { ref } from "vue";
import { fakeApi } from "../lib/fakeApi";

export const usePatients = defineStore("patients", () => {
    const items = ref([]);
    async function load() {
        items.value = await fakeApi.listPatients();
    }
    function byId(id) {
        return items.value.find((p) => p.id === id);
    }
    return { items, load, byId };
});
import { createApp } from 'vue'
import ExternalCalendar from './components/external/ExternalCalendar.vue'

const el = document.getElementById('external')
const type = el.dataset.type 
const id   = el.dataset.id  
createApp(ExternalCalendar, { type, id }).mount('#external')

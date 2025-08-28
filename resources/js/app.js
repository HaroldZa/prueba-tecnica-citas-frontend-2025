import './app.css' 
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { Settings } from 'luxon'
Settings.defaultLocale = 'es'

createApp(App).use(createPinia()).mount('#app')
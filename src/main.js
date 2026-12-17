import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import PrimeVue from 'primevue/config'
import { definePreset } from '@primeuix/themes';
import Nora from '@primeuix/themes/nora';   // тема
import Lara from '@primeuix/themes/lara';   // тема
import Aura from '@primeuix/themes/aura';   // тема
import Material from '@primeuix/themes/material';   // тема
import 'primeicons/primeicons.css'                        // иконки
//import 'primeflex/primeflex.css'                          // утилиты (по желанию)

import { DataTable, Column, ColumnGroup, Row } from 'primevue'
import { Toast, ToastService,  ConfirmationService, ConfirmDialog, Dialog} from 'primevue'
import {  Menu, Button, ToggleSwitch  } from 'primevue'
import {  InputNumber, InputText  } from 'primevue'

const app = createApp(App)
const MyPreset = definePreset(Aura, {
    semantic: {
        primary: {
            50: '{zinc.50}',
            100: '{zinc.100}',
            200: '{zinc.200}',
            300: '{zinc.300}',
            400: '{zinc.400}',
            500: '{zinc.500}',
            600: '{zinc.600}',
            700: '{zinc.700}',
            800: '{zinc.800}',
            900: '{zinc.900}',
            950: '{zinc.950}'
        }
    }
});

app.use(PrimeVue, {
    theme: {
        preset: MyPreset
    }
});

app.component('DataTable', DataTable)
app.component('Column', Column)
app.component('ColumnGroup',ColumnGroup)
app.component('Row',Row)
app.component('Toast',Toast)
app.component('Menu', Menu)
app.component('Button', Button)
app.component('ToggleSwitch', ToggleSwitch)
app.component('ConfirmDialog', ConfirmDialog)
app.component('Dialog', Dialog)
app.component('InputNumber', InputNumber).component('InputText',InputText)

app.use(router)
app.use(ToastService)
app.use(ConfirmationService)

app.mount('#app')

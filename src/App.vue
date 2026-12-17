<script setup>
import CurrentPeriodInfo from './components/CurrentPeriodInfo.vue'
import NavigationMenu from './components/NavigationMenu.vue'
import ActionMenu from './components/ActionMenu.vue';
import {ref, onMounted} from 'vue'
import { apiRoutes} from '@/router/api.routes.js'
import { useToast } from 'primevue/usetoast'
const toast = useToast()
const errors = ref("")
const success = ref(true)



const period = ref(null);

onMounted(async () => {
  try{
    const res = await fetch(apiRoutes.getPeriod)
    // 1. Ловим HTTP-ошибки (404, 500 и т.д.), пока не начали парсить JSON
    if (!res.ok) {
      throw new Error(`Ошибка сервера: ${res.status}`)
    }
    const result = await res.json()
    period.value = result['data']
    errors.value = '';
    success.value = true;
  }
  catch (err) {
    toast.add({
      severity: 'error',
      summary: 'Ошибка сервера',
      detail: err,
      group: 'tl',
      life: 30000
    })  
    errors.value = err;
    success.value = false;
  }
    
    
})

async function newPeriod(value)
{
    const res = await fetch(apiRoutes.getPeriod)
    period.value = await res.json()
    toast.add({
        severity: 'success',
        summary: 'Изменение периода',
        detail: `Новый период ${period.value?.pname}`,
        group: 'tl',
        life: 3000
    })
}

</script>

<template>
  <Toast position="top-right" group="tl" />
  <header>
    <ActionMenu  :period @changePeriod="newPeriod"/><CurrentPeriodInfo :period /> 
    <NavigationMenu  />
  </header>
  <main>
    <Toast/>
   
    <router-view v-slot="{ Component }">
      <component :is="Component" :period="period" />
    </router-view>
  </main>
  <footer>
    <div class="pt-10"></div>
  </footer>

  <div>   
    <div v-if="!success">
      <p>{{errors}}</p>
    </div>
</div>
</template>

<style>
.section2 {background-color:YellowGreen !important;  }
.section3 {background-color:Salmon !important;}
.section4 {background-color:Goldenrod !important;}
.section5 {background-color:SkyBlue !important;}

.ochargedfull {background-color: #FFCCFF;}
.opaidbase {background-color: #CCFFFF;}
.orestout {background-color: #CCFF66; cursor: pointer;}
.orestout span {border-bottom: 1px dashed;}

.editable {text-decoration-line: underline; cursor: pointer;}

a {text-decoration: underline; cursor:pointer;}

input[type="number"]:invalid+span:after {
	content: '✖';
	padding-left: 5px;
	color: red;
}
 
input[type="number"]:valid+span:after {
	content: '✓';
	padding-left: 5px;
	color: green;
}

input {
  border: gray solid 1px;
  
}

.bordered {border:gray solid 1px;}

.active-link {
  font-weight: bolder;
  text-decoration:underline;


}
</style>

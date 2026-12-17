<script setup>
import {ref, onMounted, computed, watch, nextTick  } from 'vue'
import { apiRoutes} from '@/router/api.routes.js'
import { formatItem, submitJSON, rowClass  } from '@/common'
import { useToast } from 'primevue/usetoast'
const toast = useToast()
const props = defineProps({period:Object})
const lines = ref([])
const errors = ref("")
const success = ref(true)
const fieldsToSum = ['orest-in', 'op2','ocharged-full', 'opaid-base',  'orest-out'];
const fieldsToEdit = [  'opaid-base', 'ocharged-full'];

// Реф для ссылки на редактируемый input
const activeInput = ref(null)
const columns = [
  { field: 'lfio', header: 'Имя',  },
  { field: 'orest-in', header: 'На начало', },
  { field: 'op2', header: 'Оплачено в прошлом', },
  { field: 'ocharged-full', header: 'Начислено за период', },
  { field: 'opaid-base', header: 'Оплачено', },
  { field: 'orest-out', header: 'Расчетный остаток', },
]

// вычисляемое реактивное 
const sumRO = computed(() => {
  if (!lines.value) return fieldsToSum.map(() => 0);
  return lines.value.reduce((acc, line) => {
    fieldsToSum.forEach((field, i) => {
      const value = Number(line[field] || 0);
      if (field === 'orest-out') {
        if (value >= 0) acc[i] += value;
      } else {
        acc[i] += value;
      }
    });
    return acc;
  }, fieldsToSum.map(() => 0));
});

// По завершении редактирования
async function onCellEditComplete(event) {
  const { data, field, newValue, originalEvent } = event
  //console.log(newValue, isNaN(newValue))
  if(newValue===''){
    toast.add({
      severity: 'error',
      summary: 'Ошибка',
      detail:'Нужно ввести число!',
      group: 'tl',
      life: 3000
    }) 
    return false
  }

  if(newValue>999000000 || newValue<-999000000){
    toast.add({
      severity: 'error',
      summary: 'Ошибка',
      detail:'Число не соответствует диапазону',
      group: 'tl',
      life: 3000
    }) 
    return false
  }

  const fields = {
    'opaid-base':'Оплата дополнительно',
    'ocharged-full':'Начислено за период'
  }

  if (originalEvent?.key === 'Enter') {

    const values = {[field]:newValue}
    const result = await submitJSON(apiRoutes.putOPValues,'POST',data.oid,values)
    if(result['error']){
      toast.add({
        severity: 'error',
        summary: 'Ошибка',
        detail: result['error'],
        group: 'tl',
        life: 3000
      });            
    }

    const row = lines.value.find(r => r['oid'] === data.oid)      
    
    if (row){
      row[field] = result['data'][field]
      row['orest-out'] = result['data']['orest-out'] 
      row['eq'] = (Number(row['ocharged-full'])===Number(row['lpfull']))?1:0
      toast.add({
          severity: 'success',
          summary: 'Обновление',
          detail:`'${row['lfio']}', изменили "${fields[field]}" новое значение: ${row[field]}`,
          group: 'tl',
          life: 3000
      })
    } 

  }
}


// При нажатии на "заполнить остатком"
async function fillValue(oid,oldValue, addValue,field) {
  if(!oldValue) {oldValue=0}
  oldValue = parseFloat(oldValue)
  if(isNaN(oldValue))oldValue=0
  const newValue = 100*Math.round(addValue/100.0+0,5)
  const fields = {
    'opaid-base':'Оплата',
    'ocharged-full':'Начислено за период'
  }

  if (newValue<100) {
    toast.add({
      severity: 'error',
      summary: 'Без изменений',
      detail: 'Нельзя вставить отрицательное число или 0',
      group: 'tl',
      life: 3000
    }) 
    return false  
  }

  if (newValue+oldValue>=999000000) {
    toast.add({
      severity: 'error',
      summary: 'Без изменений',
      detail: 'Слишком большое число!',
      group: 'tl',
      life: 3000
    }) 
    return false  
  }

  const values = {[field]:newValue+oldValue}

  const result = await submitJSON(apiRoutes.putOPValues,'POST',oid,values)
  if(result['error']){
    toast.add({
      severity: 'error',
      summary: 'Ошибка',
      detail: result['error'],
      group: 'tl',
      life: 3000
    });  
    return false            
  }

  const row = lines.value.find(r => r['oid'] === oid)

  if (row){
    row[field] = result['data'][field]
    row['orest-out'] = result['data']['orest-out'] 
    row['eq'] = (Number(row['ocharged-full'])===Number(row['lpfull']))?1:0
    toast.add({
      severity: 'success',
      summary: 'Обновление',
      detail:`'${row['lfio']}', изменили "${fields[field]}" новое значение: ${row[field]}`,
      group: 'tl',
      life: 3000
    })
  } 
}

//При старте редактирования
function onCellEditInit() {
    nextTick(() => {
        const inputEl = activeInput.value
        //activeInput.value[0]
        //activeInput.value?.$el?.querySelector('input') использовать в случае компонента vue
        if (inputEl) {
        inputEl.focus()
        inputEl.select() // Выделить всё
        }
    })
}

// Отслеживаем изменения периода, чтобы перезагрузить данные из БД
watch(
  () => props.period,            // источник отслеживания
  async (newPeriod) => {
    try {
      if (newPeriod?.pid) {
        const res = await fetch(apiRoutes.getMainList(newPeriod.pid))
        // 1. Ловим HTTP-ошибки (404, 500 и т.д.), пока не начали парсить JSON
        if (!res.ok) {
          throw new Error(`Ошибка сервера: ${res.status}`)
        }
        const data = await res.json();
        lines.value = data['data']??[];
        errors.value = data['exception']??'';
        success.value = data['success']??true;
      }     
    }
    catch (err) {
      toast.add({
        severity: 'error',
        summary: 'Ошибка сервера',
        detail: err,
        group: 'tl',
        life: 30000
      })  
      lines.value = []
      errors.value = err;
      success.value = false;  
      
    }
  },
  { immediate: true }  // запускаем сразу при инициализации
)




</script>

<template>
    
    <DataTable :value="lines" 
                stripedRows 
                editMode="cell" 
                @cell-edit-complete="onCellEditComplete" 
                @cell-edit-init="onCellEditInit"  
                tableStyle="'width:100%; min-width:70rem;"
                size="small"
                showGridlines >
       
      <ColumnGroup type="header">
        <Row>
            <Column v-for="col in columns" :header="col.header" headerStyle="text-align:right; "/>

        </Row>
        <Row>
            <Column>
            <template #header>
                <div style="text-align: right; width:100%; font-weight: bolder;">ВСЕГО:</div>
            </template>                
            </Column>
            <Column v-for="item in sumRO" > 
            <template #header>
                <div style="text-align: right; width:100%; font-weight: bolder;"> {{ formatItem(item) }}</div>
            </template>
            </Column>

        </Row>
         </ColumnGroup> 

        <Column field="lfio"
          body-style="text-align:left"
          >
          <template #body="slotProps" >
            <span :class="rowClass(slotProps.data)">{{ formatItem( slotProps.data['lfio']) }}</span>
          </template>
        </Column>
        
        <Column field="orest-in"
          body-style="text-align:right">
          <template #body="slotProps" >
            <span>
              {{ formatItem( slotProps.data['orest-in']) }}
            </span>
          </template>
        </Column>
        
        <Column field="op2"
          body-style="text-align:right"
          class= "w-1/9">
          <template #body="slotProps" >
            <span>
              {{ formatItem( slotProps.data['op2']) }}
            </span>
          </template>
        </Column>

        <Column field="ocharged-full"
          body-style="text-align:right"
          class= "w-1/9 editable ochargedfull"
         >
          <template #body="slotProps" >
            <span title="Нажмите, чтобы редактировать">
              {{ formatItem( slotProps.data['ocharged-full']) }}
            </span>
            <span  v-if="slotProps.data['eq']===0" 
            class="pi pi-asterisk" 
            :title="`Справочное значение: ${slotProps.data['lpfull']}`"/><!-- изменить начисление вручную -->
          </template>
          <template #editor="{ data, field }">
            <input v-model="data[field]"  
              type="number" 
              step="0.01" 
              ref="activeInput" 
              class="max-w-20"/>
            </template>
        </Column>

        <Column field="opaid-base"
          body-style="text-align:right"
          class= "w-1/9 editable opaidbase"
          >
          <template #body="slotProps" >
            <span title="Нажмите, чтобы редактировать">
              {{ formatItem( slotProps.data['opaid-base']) }}
            </span>
          </template>
          <template #editor="{ data, field }">
            <input v-model="data[field]"  
              type="number" 
              step="0.01" 
              ref="activeInput" 
              class="max-w-20"/>
            </template>
        </Column>



        <Column field="orest-out"
          body-style="text-align:right"
          class="orestout"  
          >
          <template #body="slotProps" >
            <span :title="'Добавить к оплате ' + (100*Math.round(slotProps.data['orest-out']/100.0+0,5))"
            @click="() => fillValue(slotProps.data['oid'],
              slotProps.data['orest-out'],
              )">
              {{ formatItem( slotProps.data['orest-out']) }}
            </span>
          </template>
        </Column>
    </DataTable>
    <div>

      <div v-if="!success">
        <p>{errors}</p>
      </div>
    </div>
</template>





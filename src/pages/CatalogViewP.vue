<script setup>
import {ref, onMounted, computed, watch, nextTick  } from 'vue'
import { apiRoutes} from '@/router/api.routes.js'
import { formatItem, submitJSON, rowClass  } from '@/common'
import { useToast } from 'primevue'
import { useConfirm } from "primevue/useconfirm";

//Попап подтверждения
const confirmToggle = (id,lfio,type) => {
    confirm.require ({
        message: (type==='delete')?`Удалить запись '${lfio}'?`:`Восстановить запись '${lfio}'?`,
        header: 'Внимание!',
        icon: 'pi pi-exclamation-triangle',
        rejectProps: {
            label: 'Отменить',
        },
        acceptProps: {
            label: 'Подтвердить'
        },
        accept: () => deleteToggle(id,lfio,type) 
        ,
        reject: () => {
            //Пусто, ничего не будем делать
        }

    })
}


const confirm = useConfirm();
const toast = useToast()
const props = defineProps({period:Object})
const lexicon = ref([]) // таблица словаря
const checked = ref(false) // переключатель "отображать удаленные элементы"
const fieldsToEdit = [ 'lfio', 'lpfull', 'lsection'];

// отображаемые строки таблицы, в зависимости от переключателя checked
const lexFiltered = computed(() => {
  if (!checked.value) {
    return lexicon.value.filter(row => row.loff === 0)
  } else {
    return lexicon.value.filter(row => row.loff === 1)
  }
})

// Реф для ссылки на редактируемый input (для выделения при начале редактирования)
const activeInput = ref(null)

// колонки основной таблицы
const columns = [
  { field: 'lfio', header: 'ФИО',  },
  { field: 'lpfull', header: 'Всего', },
  { field: 'lsection', header: 'Отдел', },

]

//функция обновления таблицы с сервера
async function reloadTable() {
    const res = await fetch(apiRoutes.getLexEditList)
    lexicon.value = await res.json()
}

// При монтировании загружаем словарь
onMounted(async () => {
    reloadTable()
})


// По завершении редактирования
async function onCellEditComplete(event) {
    const { data, field, newValue, originalEvent } = event
    
    if(newValue===''){
      toast.add({
        severity: 'error',
        summary: 'Ошибка',
        detail:'Ошибочный ввод',
        group: 'tl',
        life: 3000
        }) 
        return false
    }
    if(field==='lpfull'&&(newValue>999000000 || newValue<=0)){
      toast.add({
        severity: 'error',
        summary: 'Ошибка',
        detail:'Число не соответствует диапазону ',
        group: 'tl',
        life: 3000
        }) 
        return false
    }


    if (originalEvent?.key === 'Enter') {
        const values = {[field]:newValue}
        const result = await submitJSON(apiRoutes.putLexValues,'POST',data.lid,values)
        const row = lexicon.value.find(r => r['lid'] === data.lid)
        if(result['error']){
            toast.add({
                severity: 'error',
                summary: 'Ошибка',
                detail: result['error'],
                group: 'tl',
                life: 3000
                });
            return false;            
        }
        const srvVal = result['srvValue']
        if (row){
            row[field] = srvVal
            toast.add({
                severity: 'success',
                summary: 'Обновление',
                detail: `Изменен элемент '${row['lfio']}', новое значение: ${srvVal}`,
                group: 'tl',
                life: 3000
                })
        } 
    }
}

//При старте редактирования
function onCellEditInit() {
    nextTick(() => {
        const inputEl = activeInput.value[0]
        
        //activeInput.value?.$el?.querySelector('input') использовать в случае компонента vue
        if (inputEl) {
            if(inputEl.type==="select-one") return false
            //
            inputEl.focus()
            inputEl.select() 
        }
    })
}


const addUserDialog = ref({
    visible: false,
    lfio: String,
    lpfull: Number
});

    // вызвать модальное окно добавления пользователя
function openAddUser()
{

    addUserDialog.value = {
        visible:true
    }
}

    // закрыть модальное окно добавления пользователя
function closeAddUser(){

    addUserDialog.value = {
        visible:false
    }
}

// Добавляем пользователя
async function submitAddUser(){
    const {lfio, lpfull} =addUserDialog.value
    const data = {'lfio':lfio, 'lpfull':lpfull}
    
    const result =await submitJSON(apiRoutes.putLexCreate,0,'POST',data);
    if(result['error']){
        toast.add({
            severity: 'error',
            summary: 'Ошибка',
            detail: result['error'],
            group: 'tl',
            life: 3000
            });
        return false;            
    }    
    if (result.data.id!=-1){
        toast.add({
                severity: 'success',
                summary: 'Обновление',
                detail: `Добавлена запись: ${result.data.id}`,
                group: 'tl',
                life: 3000
                }) 
         reloadTable()           
    } else {
                toast.add({
                severity: 'error',
                summary: 'Ошибка',
                detail: 'Запись не была добавлена',
                group: 'tl',
                life: 3000
                })      
    }   
    closeAddUser()
}

async function deleteToggle(data,lfio,type) {
        
        const summary = (type==='delete')?'Удаление':"Восстановление"
        const detail = (type==='delete')?`Удалена запись '${lfio}'`:`Восстановлена запись '${lfio}'`
        const result = await submitJSON(apiRoutes.deleteToggle,'POST',data,[])
        if (result.success) {
             toast.add({
                severity: 'success',
                summary: summary,
                detail: detail,
                group: 'tl',
                life: 3000
                }) 
            reloadTable()            
        } else {
                toast.add({
                severity: 'error',
                summary: 'Ошибка',
                detail: 'Запись не была изменена',
                group: 'tl',
                life: 3000
                })      
        } 
}
</script>



<template>
    <Dialog v-model:visible="addUserDialog.visible" modal header="Добавить пользователя" :style="{ width: '25rem' }">
        <span class="text-surface-500 dark:text-surface-400 block mb-8">Введите данные</span>
        <form  @submit.prevent="submitAddUser" @keyup.esc="closeAddUser">
            <div class="flex items-center gap-4 mb-4">
                <label for="fio" class="font-semibold w-24">ФИО</label>
                <InputText id="fio" v-model="addUserDialog.lfio" class="flex-auto"  required />
            </div>
            <div class="flex items-center gap-4 mb-8">
                <label for="pfull" class="font-semibold w-24">Сумма</label>
                <InputNumber id="pfull" v-model="addUserDialog.lpfull" :minFractionDigits="2" :maxFractionDigits="5" class="flex-auto" required />
            </div> <br>
            <div class="flex justify-end gap-2">
                <Button type="button" label="Отмена" severity="secondary" @click="closeAddUser" size="small"></Button>
                <Button type="button" label="Сохранить" @click="submitAddUser"  size="small"></Button>
            </div>
        </form> 

    </Dialog>
    



    <DataTable :value="lexFiltered" 
                stripedRows 
                editMode="cell" 
                @cell-edit-complete="onCellEditComplete" 
                @cell-edit-init="onCellEditInit"
                :rowClass="rowClass"
                tableStyle="'width:100%; min-width:70rem;"
                size="small"
                showGridlines>
      <ColumnGroup type="header">
        <Row>
        <Column class="w-1/12">
                <template #header>
                <div class="w-full flex justify-start">
                    <Button title="Добавить пользователя" icon='pi pi-user-plus' variant="text" raised size="small"  @click="openAddUser"/>
                    
                    
                </div>
                </template>
        </Column>
        <Column header="ФИО"  class="w-1/4 "></Column>
        <Column class="w-1/4 flexbox justify-end">
                         <template #header>
                <div class="w-full flex justify-end">
                    
                <span style="font-weight: bolder;">Всего</span>
                    
                </div>
                </template> 
        </Column>
        <Column>
                 <template #header>
                <div class="w-full flex justify-end">
                    
                Показывать удаленных:    <ToggleSwitch v-model="checked"/>
                    
                </div>
                </template>       
        
        </Column>
        </Row>
         </ColumnGroup> 
        <Column class="w-1/12 ">
               <template #body="{ data, field }">
                    <template v-if="data['loff']===0">
                        <Button  title="Удалить" icon="pi pi-trash" variant="text" raised size="small" @click="() => confirmToggle(data['lid'],data['lfio'],'delete')" :value="data['lid']"></Button><!-- удалить -->
                    </template>
                    <template v-else>
                        <Button  title="Восстановить" icon="pi pi-undo" variant="text" raised size="small" @click="() => confirmToggle(data['lid'],data['lfio'],'restore')" :value="data['lid']"></Button><!-- восстановить -->
                    </template>
                </template>
        </Column>
        <Column
            v-for="col in columns"
            :key="col.field"
            :field="col.field"
            :bodyStyle="col.field==='lfio'?'text-align:left':'text-align:right'"
            :class= "fieldsToEdit.includes(col.field)?'underline w-1/4 cursor-pointer':'w-1/4'"
                    
        >
            <template #body="{ data, field }">
                <span title="Нажмите, чтобы редактировать">
                <template v-if="field==='lpfull'">
                    {{ formatItem(data[field]) }}
                </template>
                <template v-else-if="field==='lsection'">
                    Отдел: {{ data[field] }}
                </template>
                <template v-else-if="field==='lfio'">
                     {{ data[field] }}
                </template>
                </span>
            </template>
            <template #editor="{ data, field }" >
                <template v-if="field==='lsection'">
                
                    <select v-model="data[field]"
                        ref="activeInput">
                        <option v-for="opt in [1,2,3,4,5]">
                            {{ opt }}
                        </option>
                    </select>
                </template>
                <template v-else-if="field==='lfio'">   
                    <input v-model="data[field]" 
                        type="text" 
                        step="0.01" 
                        ref="activeInput" 
                        class=""/>
                </template>
                <template v-else>   
                    <input v-model="data[field]" 
                        type="number" 
                        step="0.01" 
                        ref="activeInput" 
                        class=""/>
                </template>
            </template>
        </Column>

    </DataTable>


</template>





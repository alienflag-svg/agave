<script setup>
import { ref } from "vue";
import { apiRoutes} from '@/router/api.routes.js'
import { useConfirm } from "primevue/useconfirm";
const confirm = useConfirm();
const props = defineProps({period:Object})
const menu = ref();
const emit = defineEmits(['changePeriod'])

//------описание меню
const items = ref([
    {
        label: 'Следующий период',
        items: [
            {
                label: 'Закрыть и перейти к следующему периоду',
                icon: 'pi pi-arrow-right',
                command: () => {confirmAction(
                    apiRoutes.putNextPeriod(props.period.pid),
                    'Прежде, чем перейти к следующему периоду, убедитесь, что вы ввели все оплаты в текущем. Продолжить? ')}
            },
            {
                label: 'Удалить и вернуться к предыдущему периоду',
                icon: 'pi pi-delete-left',
                command: () => {confirmAction(
                    apiRoutes.delPeriod(props.period.pid),
                    'Период будет удален! Продолжить? ')}
            },

        ]
    },
    {
        label: 'Переначислить из справочника: ',
        items: [
            {
                label: 'Для всех, кто включен в период',
                icon: 'pi pi-sync',
                command: () => {confirmAction(
                    apiRoutes.recount(props.period.pid,0),
                    'Заменить начисления текущего периода значениями из справочника?')}
            },
            {
                label: 'Только для новых (тех, кто с нулевым начислением)',
                icon: 'pi pi-undo',
                command: () => {confirmAction(
                    apiRoutes.recount(props.period.pid,1),
                    'Заменить нулевые начисления текущего периода значениями из справочника?')}
            },

        ],
        
    },
    {
        label: 'Оплаты',
        items: [

            {
                label: 'Сбросить все оплаты',
                icon: 'pi pi-arrow-right',
                command: () => {confirmAction(
                    apiRoutes.resetPay(props.period.pid),
                    'Все оплаты в текущем периоде обнулятся. Продолжить? ')}
            },
        ]
    }
]);
//-----конец меню


//Попап подтверждения
const confirmAction = (route, message) => {
    confirm.require ({
        message: message,
        header: 'Внимание!',
        icon: 'pi pi-exclamation-triangle',
        rejectProps: {
            label: 'Отменить',
        },
        acceptProps: {
            label: 'Продолжить'
        },
        accept: async () => {
                const res = await fetch(route)
                const result = await res.json()
                emit('changePeriod', {
                    value: result.period,
                })
        },
        reject: () => {
            //Пусто, ничего не будем делать
        }

    })
}

// вызов меню по нажатию кнопки
const toggle = (event) => {
    menu.value.toggle(event);
};


</script>

<template>
   <div class="float-left pr-2">
        <ConfirmDialog></ConfirmDialog>
        <Button  @click="toggle" icon="pi pi-bars"  size="small" variant="text"  raised></button>
        <Menu ref="menu" id="overlay_menu" :model="items" :popup="true" />
        </div>
</template>
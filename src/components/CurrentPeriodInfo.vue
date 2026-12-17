<script setup>
    const props = defineProps({period:Object})


</script>

<template>
    <div class="p-2">
        Текущий период:   <span style="font-weight: bolder;">{{ props.period?.pname??"Не получен период" }}</span>
    </div>
 
</template>
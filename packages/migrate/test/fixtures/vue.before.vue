<!-- Vue: event and prop bindings on the wrappers. -->
<template>
  <any-data-table :value="rows" @column-resize="onResize" @columnReorder.once="onReorder"></any-data-table>
  <AnyDropdown v-model="city" :options="cities" :is-opened="open" @value-change="save" />
</template>

<script setup lang="ts">
import { ref } from "vue";
import { AnyDataTable, AnyDropdown } from "@anywhere-ui/vue";

const open = ref(false);
</script>

<style scoped>
any-dropdown::part(any-dropdown) { width: 100%; }
</style>

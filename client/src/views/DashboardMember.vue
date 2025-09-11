<template>
  <h2>Member Dashboard</h2>
  <h3>Pending Orders</h3>
  <ul>
    <li v-for="o in orders" :key="o._id">
      {{ o._id }} — <em>{{ o.status }}</em>
      <button v-if="o.status==='pending'" @click="accept(o._id)">Accept</button>
    </li>
  </ul>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { http } from '../lib/http';
const orders = ref([]);
async function load() {
  const { data } = await http.get('/orders?role=member');
  orders.value = data;
}
async function accept(id) {
  await http.post(`/orders/${id}/accept`);
  await load();
}
onMounted(load);
</script>
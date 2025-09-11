<template>
  <h2>Beneficiary Dashboard</h2>
  <p><strong>Token balance:</strong> {{ auth.tokenBalance }}</p>
  <h3>Your Orders</h3>
  <ul>
    <li v-for="o in orders" :key="o._id">
      {{ o.mealId?.title || o.mealId }} — <em>{{ o.status }}</em>
    </li>
  </ul>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { http } from '../lib/http';
import { useAuthStore } from '../stores/auth';
const auth = useAuthStore();
const orders = ref([]);
async function load() {
  const { data } = await http.get('/orders?role=beneficiary');
  orders.value = data;
  // refresh /me to pick up new tokenBalance after orders
  await auth.fetchMe();
}
onMounted(load);
</script>
<template>
  <h2>Meals</h2>
  <div v-if="auth.role==='member'" class="card">
    <h3>Create meal</h3>
    <form @submit.prevent="create">
      <input v-model="title" placeholder="Title" required minlength="2"/>
      <input v-model="description" placeholder="Description"/>
      <input v-model.number="qtyAvailable" type="number" min="0" placeholder="Qty"/>
      <button>Create</button>
    </form>
  </div>

  <div v-for="m in meals" :key="m._id" class="card">
    <h3>{{ m.title }}</h3>
    <p>{{ m.description }}</p>
    <small>Available: {{ m.qtyAvailable ?? 0 }}</small>
    <div v-if="auth.role==='beneficiary'">
      <button
      :disabled="placing || m.qtyAvailable < 1"
      @click="order(m._id)"
>
      Order (1 token)
      </button>
      <small v-if="m.qtyAvailable < 1" style="color:#b00">Out of stock</small>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { http } from '../lib/http';
import { useAuthStore } from '../stores/auth';
const auth = useAuthStore();
const meals = ref([]);
const title = ref(''); const description = ref(''); const qtyAvailable = ref(0);
const placing = ref(false);

async function load() {
  const { data } = await http.get('/meals'); meals.value = data;
}
async function create() {
  await http.post('/meals', { title: title.value, description: description.value, qtyAvailable: qtyAvailable.value });
  title.value=''; description.value=''; qtyAvailable.value=0; await load();
}
async function order(mealId) {
  placing.value = true;
  try {
    await http.post('/orders', { mealId });
    await load(); // refresh list so qtyAvailable decrements
  } catch (e) {
    // show the exact server message (great for debugging)
    alert(e.response?.data?.error || 'Order failed');
  } finally {
    placing.value = false;
  }
}
onMounted(load);
</script>

<style>
.card{ border:1px solid #ddd; padding:1rem; margin-bottom:1rem; border-radius:8px; }
</style>
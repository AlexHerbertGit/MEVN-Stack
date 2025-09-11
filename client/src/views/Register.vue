<template>
  <h2>Register</h2>
  <form @submit.prevent="submit">
    <input v-model="name" placeholder="Name" required minlength="2"/>
    <input v-model="email" type="email" placeholder="Email" required />
    <input v-model="password" type="password" placeholder="Password" required minlength="6"/>
    <select v-model="role">
      <option value="beneficiary">Beneficiary</option>
      <option value="member">Member</option>
    </select>
    <button :disabled="auth.loading">Create account</button>
    <p v-if="auth.error" style="color:red">{{ auth.error }}</p>
  </form>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';
const auth = useAuthStore(); const router = useRouter();
const name = ref(''); const email = ref(''); const password = ref('');
const role = ref('beneficiary');
async function submit() {
  await auth.register({ name: name.value, email: email.value, password: password.value, role: role.value });
  if (auth.isAuthed) router.push('/');
}
</script>
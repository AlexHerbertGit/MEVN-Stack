<template>
  <h2>Login</h2>
  <form @submit.prevent="submit">
    <input v-model="email" type="email" placeholder="Email" required />
    <input v-model="password" type="password" placeholder="Password" required minlength="6"/>
    <button :disabled="auth.loading">Login</button>
    <p v-if="auth.error" style="color:red">{{ auth.error }}</p>
  </form>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';
const auth = useAuthStore(); const router = useRouter();
const email = ref(''); const password = ref('');
async function submit() {
  await auth.login({ email: email.value, password: password.value });
  if (auth.isAuthed) router.push('/');
}
</script>
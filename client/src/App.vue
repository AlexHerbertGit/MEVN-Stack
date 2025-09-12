<template>
  <div class="container" v-if="auth.hydrated">
    <nav class="nav">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/meals">Meals</RouterLink>

      <RouterLink v-if="!auth.isAuthed" to="/login">Login</RouterLink>
      <RouterLink v-if="!auth.isAuthed" to="/register">Register</RouterLink>

      <RouterLink
        v-if="auth.isAuthed && auth.role==='beneficiary'"
        to="/dashboard/beneficiary"
      >Beneficiary</RouterLink>

      <RouterLink
        v-if="auth.isAuthed && auth.role==='member'"
        to="/dashboard/member"
      >Member</RouterLink>

      <!-- IMPORTANT: plain button, not a link -->
      <button
        v-if="auth.isAuthed"
        type="button"
        @click="handleLogout"
      >Logout</button>
    </nav>

    <RouterView />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from './stores/auth';

const auth = useAuthStore();
const router = useRouter();

// Hydrate auth from cookie once, on app boot
onMounted(() => {
  if (!auth.hydrated) auth.fetchMe(); // sets hydrated=true when done
});

async function handleLogout() {
  await auth.logout();           // calls POST /api/auth/logout via axios
  router.push('/');              // optional: send user home
}
</script>

<style>
.container { max-width: 960px; margin: 0 auto; padding: 1rem; }
.nav { display: flex; gap: 1rem; margin-bottom: 1rem; }
</style>
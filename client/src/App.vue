<template>
  <div class="container">
    <nav class="nav">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/meals">Meals</RouterLink>
      <RouterLink v-if="!auth.isAuthed" to="/login">Login</RouterLink>
      <RouterLink v-if="!auth.isAuthed" to="/register">Register</RouterLink>
      <RouterLink v-if="auth.isAuthed && auth.user.role==='beneficiary'" to="/dashboard/beneficiary">Beneficiary</RouterLink>
      <RouterLink v-if="auth.isAuthed && auth.user.role==='member'" to="/dashboard/member">Member</RouterLink>
      <button v-if="auth.isAuthed" @click="auth.logout()">Logout</button>
    </nav>
    <RouterView/>
  </div>
</template>

<script setup>
import { useAuthStore } from './stores/auth';
const auth = useAuthStore();
</script>

<style>
.container{ max-width: 960px; margin: 0 auto; padding: 1rem; }
.nav { display:flex; gap:1rem; margin-bottom:1rem; }
</style>
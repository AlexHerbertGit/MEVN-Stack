import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const Login = () => import('../views/Login.vue');
const Register = () => import('../views/Register.vue');
const Meals = () => import('../views/Meals.vue');
const DashBeneficiary = () => import('../views/DashboardBeneficiary.vue');
const DashMember = () => import('../views/DashboardMember.vue');
const Home = () => import('../views/Home.vue');

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/login', component: Login, meta: { guestOnly: true } },
    { path: '/register', component: Register, meta: { guestOnly: true } },
    { path: '/meals', component: Meals },
    { path: '/dashboard/beneficiary', component: DashBeneficiary, meta: { auth: true, role: 'beneficiary' } },
    { path: '/dashboard/member', component: DashMember, meta: { auth: true, role: 'member' } },

    // NEW: absorb accidental visits to /auth/logout
    {
      path: '/auth/logout',
      async beforeEnter() {
        const auth = useAuthStore();
        await auth.logout();            // -> POST /api/auth/logout
        return '/';                     // redirect home
      }
    },
  ]
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (auth.user === null) { await auth.fetchMe(); }       // hydrate from cookie
  if (to.meta.guestOnly && auth.isAuthed) return '/';
  if (to.meta.auth && !auth.isAuthed) return '/login';
  if (to.meta.role && auth.role !== to.meta.role) return '/';
});

export default router;
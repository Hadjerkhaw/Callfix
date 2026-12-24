import { createRouter, createWebHistory } from 'vue-router';
import Career from '../views/Career.vue';
import Signin from '../views/Signin.vue';
import Signup from '../views/Signup.vue';
import Home from '../views/Home.vue';
import About from '../views/About.vue';
import Guide from '../views/Guide.vue';
import Services from '../views/Services.vue';
import Dashboard from '../views/Dashboard.vue';
import Formulaire from '../views/Formulaire.vue';
import Profile from '../views/Profile.vue';
import ResetPassword from '../views/ResetPassword.vue';
import { initAuth, useAuth } from '../stores/auth';

const routes = [
  { path: '/', name: 'Career', component: Career },
  { path: '/signin', name: 'Signin', component: Signin, meta: { guestOnly: true } },
  { path: '/signup', name: 'Signup', component: Signup, meta: { guestOnly: true } },
  { path: '/reset-password', name: 'ResetPassword', component: ResetPassword },
  { path: '/home', name: 'Home', component: Home },
  { path: '/about', name: 'About', component: About },
  { path: '/guide', name: 'Guide', component: Guide },
  { path: '/services', name: 'Services', component: Services },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { requiresAuth: true },
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true },
  },
  {
    path: '/dashboard/formulaire',
    name: 'Formulaire',
    component: Formulaire,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  await initAuth();
  const { isAuthenticated } = useAuth();

  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { name: 'Signin', query: { redirect: to.fullPath } };
  }

  if (to.meta.guestOnly && isAuthenticated.value) {
    return { name: 'Home' };
  }

  return true;
});

export default router;

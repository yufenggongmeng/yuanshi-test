import { createRouter, createWebHistory } from 'vue-router';
import Login from '../components/Login.vue';
import MainPage from '../components/MainPage.vue';

const routes = [
  {
    path: '/',
    name: 'Login',
    component: Login
  },
  {
    path: '/main',
    name: 'MainPage',
    component: MainPage,
    beforeEnter: (to, from, next) => {
      const username = sessionStorage.getItem('username');
      if (username) {
        next();
      } else {
        next('/');
      }
    }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
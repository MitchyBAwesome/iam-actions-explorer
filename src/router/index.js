import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import ServiceActions from '../views/ServiceActions.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home
  },
  {
    path: '/service/:serviceName',
    name: 'ServiceActions',
    component: ServiceActions,
    props: true
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
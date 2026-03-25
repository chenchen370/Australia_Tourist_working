import { createRouter, createWebHistory } from 'vue-router'
import SentenceList from '../views/SentenceList.vue'
import SentenceDetail from '../views/SentenceDetail.vue'

const routes = [
  {
    path: '/',
    name: 'SentenceList',
    component: SentenceList
  },
  {
    path: '/sentence/:id',
    name: 'SentenceDetail',
    component: SentenceDetail
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
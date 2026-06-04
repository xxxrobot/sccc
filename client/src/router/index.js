import { createRouter, createWebHashHistory } from 'vue-router'
import CertificateCreate from '../views/CertificateCreate.vue'
import CertificateList from '../views/CertificateList.vue'
import CertificateDetail from '../views/CertificateDetail.vue'

const routes = [
  {
    path: '/',
    redirect: '/certificate/create',
  },
  {
    path: '/certificate/create',
    name: 'CertificateCreate',
    component: CertificateCreate,
    meta: { title: '开具合格证' },
  },
  {
    path: '/certificate/list',
    name: 'CertificateList',
    component: CertificateList,
    meta: { title: '合格证列表' },
  },
  {
    path: '/certificate/detail/:id',
    name: 'CertificateDetail',
    component: CertificateDetail,
    meta: { title: '合格证详情' },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router

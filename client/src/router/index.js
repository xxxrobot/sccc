import { createRouter, createWebHashHistory } from 'vue-router'
import CertificateCreate from '../views/CertificateCreate.vue'
import CertificateList from '../views/CertificateList.vue'
import CertificateDetail from '../views/CertificateDetail.vue'
import Login from '../views/Login.vue'
import { isAuthenticated } from '../services/authService.js'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '用户登录', guest: true },
  },
  {
    path: '/',
    redirect: '/certificate/create',
  },
  {
    path: '/certificate/create',
    name: 'CertificateCreate',
    component: CertificateCreate,
    meta: { title: '开具合格证', requiresAuth: true },
  },
  {
    path: '/certificate/list',
    name: 'CertificateList',
    component: CertificateList,
    meta: { title: '合格证列表', requiresAuth: true },
  },
  {
    path: '/certificate/detail/:id',
    name: 'CertificateDetail',
    component: CertificateDetail,
    meta: { title: '合格证详情', requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

/**
 * Route guard - redirect to login if not authenticated.
 */
router.beforeEach((to, from, next) => {
  // Set document title
  document.title = to.meta.title ? `${to.meta.title} - 农产品承诺达标合格证管理系统` : '农产品承诺达标合格证管理系统'

  // Check authentication for protected routes
  if (to.meta.requiresAuth && !isAuthenticated()) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router

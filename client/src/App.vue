<template>
  <div id="app-container">
    <header v-if="showHeader" class="app-header">
      <div class="header-content">
        <h1 class="app-title">农产品承诺达标合格证管理系统</h1>
        <nav class="app-nav">
          <router-link to="/certificate/create" class="nav-link">开具合格证</router-link>
          <router-link to="/certificate/list" class="nav-link">合格证列表</router-link>
          <div class="user-section" v-if="user">
            <span class="user-info">
              <span class="user-icon">&#128100;</span>
              {{ user.name }}
            </span>
            <button class="btn-logout" @click="handleLogout">退出</button>
          </div>
        </nav>
      </div>
    </header>
    <main class="app-main">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { currentUser, loggedIn, logout } from './api/auth.js'

const router = useRouter()
const user = ref(null)

/**
 * Check if the current route should show the header.
 * Hide header on login page.
 */
const showHeader = computed(() => {
  return router.currentRoute.value.name !== 'Login'
})

/**
 * Initialize user state on mount.
 */
onMounted(() => {
  if (loggedIn()) {
    user.value = currentUser()
  }
})

/**
 * Handle logout action.
 */
function handleLogout() {
  logout()
  user.value = null
  router.push('/login')
}

/**
 * Watch for route changes to update user state (e.g., after login redirect).
 */
router.afterEach(() => {
  if (loggedIn() && !user.value) {
    user.value = currentUser()
  }
})
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: "Microsoft YaHei", "PingFang SC", -apple-system, sans-serif;
  background-color: #f5f7fa;
  color: #333;
}

#app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #1a6b3c, #2d8f5e);
  color: white;
  padding: 0 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}

.app-title {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 1px;
  white-space: nowrap;
}

.app-nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-link {
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s;
}

.nav-link:hover,
.nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: 16px;
  padding-left: 16px;
  border-left: 1px solid rgba(255, 255, 255, 0.2);
}

.user-info {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.95);
  display: flex;
  align-items: center;
  gap: 4px;
}

.user-icon {
  font-size: 16px;
}

.btn-logout {
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 5px 14px;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-logout:hover {
  background: rgba(255, 255, 255, 0.25);
}

.app-main {
  flex: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  width: 100%;
}
</style>

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { initDatabase } from './services/database.js'

/**
 * Initialize the app.
 * Database is initialized before mounting to ensure data is ready.
 */
async function bootstrap() {
  try {
    await initDatabase()
    console.log('[App] Database initialized successfully')
  } catch (error) {
    console.error('[App] Database initialization failed:', error)
  }

  const app = createApp(App)
  app.use(router)
  router.isReady().then(() => {
    app.mount('#app')
  })
}

bootstrap()

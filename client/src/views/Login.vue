<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h2 class="login-title">农产品承诺达标合格证管理系统</h2>
        <p class="login-subtitle">{{ isRegister ? '注册新账号' : '用户登录' }}</p>
      </div>

      <!-- Error message -->
      <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
      <!-- Success message -->
      <div v-if="successMessage" class="success-message">{{ successMessage }}</div>

      <form @submit.prevent="handleSubmit" class="login-form">
        <!-- Phone -->
        <div class="form-group">
          <label class="form-label">手机号</label>
          <input
            v-model="form.phone"
            type="tel"
            maxlength="11"
            placeholder="请输入手机号"
            class="form-input"
            required
          />
        </div>

        <!-- Password -->
        <div class="form-group">
          <label class="form-label">密码</label>
          <input
            v-model="form.password"
            type="password"
            maxlength="32"
            placeholder="请输入密码（至少6位）"
            class="form-input"
            required
          />
        </div>

        <!-- Register-only fields -->
        <template v-if="isRegister">
          <div class="form-row">
            <div class="form-group flex-1">
              <label class="form-label">主体名称</label>
              <input
                v-model="form.name"
                type="text"
                placeholder="请输入名称"
                class="form-input"
                required
              />
            </div>
            <div class="form-group flex-1">
              <label class="form-label">用户类型</label>
              <select v-model="form.userType" class="form-input" required>
                <option value="" disabled>请选择</option>
                <option :value="1">生产企业</option>
                <option :value="2">合作社</option>
                <option :value="3">农户</option>
                <option :value="4">收购单位</option>
                <option :value="5">屠宰经营者</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">地址（选填）</label>
            <input
              v-model="form.address"
              type="text"
              placeholder="请输入地址"
              class="form-input"
            />
          </div>
          <div class="form-row">
            <div class="form-group flex-1">
              <label class="form-label">信用代码（选填）</label>
              <input
                v-model="form.creditCode"
                type="text"
                placeholder="统一社会信用代码"
                class="form-input"
              />
            </div>
            <div class="form-group flex-1">
              <label class="form-label">身份证号（选填）</label>
              <input
                v-model="form.idCard"
                type="text"
                placeholder="个人身份证号"
                class="form-input"
              />
            </div>
          </div>
        </template>

        <!-- Submit button -->
        <button type="submit" class="btn-submit" :disabled="loading">
          {{ loading ? '处理中...' : (isRegister ? '注 册' : '登 录') }}
        </button>
      </form>

      <!-- Toggle login/register -->
      <div class="toggle-mode">
        <span v-if="isRegister">已有账号？</span>
        <span v-else>还没有账号？</span>
        <a href="#" @click.prevent="toggleMode" class="toggle-link">
          {{ isRegister ? '立即登录' : '立即注册' }}
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { login, register } from '../api/auth.js'

const router = useRouter()
const isRegister = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const form = reactive({
  phone: '',
  password: '',
  name: '',
  userType: '',
  address: '',
  creditCode: '',
  idCard: '',
})

/**
 * Toggle between login and register mode.
 * Clears form fields when switching.
 */
function toggleMode() {
  isRegister.value = !isRegister.value
  errorMessage.value = ''
  successMessage.value = ''
  // Clear register-only fields when switching to login
  if (!isRegister.value) {
    form.name = ''
    form.userType = ''
    form.address = ''
    form.creditCode = ''
    form.idCard = ''
  }
}

/**
 * Handle form submission (login or register).
 */
async function handleSubmit() {
  errorMessage.value = ''
  successMessage.value = ''

  // Basic validation
  if (!form.phone || !form.password) {
    errorMessage.value = '请填写手机号和密码'
    return
  }

  if (!/^1[3-9]\d{9}$/.test(form.phone)) {
    errorMessage.value = '手机号格式不正确'
    return
  }

  if (form.password.length < 6) {
    errorMessage.value = '密码长度不能少于6位'
    return
  }

  loading.value = true

  try {
    let result
    if (isRegister.value) {
      if (!form.name || !form.userType) {
        errorMessage.value = '请填写主体名称和选择用户类型'
        loading.value = false
        return
      }
      result = await register({
        phone: form.phone,
        password: form.password,
        name: form.name,
        userType: form.userType,
        address: form.address,
        creditCode: form.creditCode,
        idCard: form.idCard,
      })
    } else {
      result = await login(form.phone, form.password)
    }

    if (result.success) {
      successMessage.value = result.message
      // Redirect to certificate create page after a short delay
      setTimeout(() => {
        router.push('/certificate/create')
      }, 800)
    } else {
      errorMessage.value = result.message
    }
  } catch (error) {
    errorMessage.value = '操作失败，请稍后重试'
    console.error('[Login] Error:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 40px 16px;
  min-height: calc(100vh - 64px);
}

.login-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 480px;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-title {
  font-size: 20px;
  color: #1a6b3c;
  margin-bottom: 8px;
}

.login-subtitle {
  font-size: 14px;
  color: #888;
}

.error-message {
  background: #fef2f2;
  color: #dc2626;
  padding: 10px 16px;
  border-radius: 6px;
  font-size: 13px;
  margin-bottom: 16px;
  border: 1px solid #fecaca;
}

.success-message {
  background: #f0fdf4;
  color: #16a34a;
  padding: 10px 16px;
  border-radius: 6px;
  font-size: 13px;
  margin-bottom: 16px;
  border: 1px solid #bbf7d0;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-row {
  display: flex;
  gap: 12px;
}

.flex-1 {
  flex: 1;
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: #555;
}

.form-input {
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  background: #fafafa;
  width: 100%;
}

.form-input:focus {
  border-color: #2d8f5e;
  background: white;
  box-shadow: 0 0 0 3px rgba(45, 143, 94, 0.1);
}

.btn-submit {
  padding: 12px;
  background: linear-gradient(135deg, #1a6b3c, #2d8f5e);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.2s;
  margin-top: 8px;
}

.btn-submit:hover {
  opacity: 0.9;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.toggle-mode {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #888;
}

.toggle-link {
  color: #2d8f5e;
  text-decoration: none;
  font-weight: 500;
  margin-left: 4px;
}

.toggle-link:hover {
  text-decoration: underline;
}
</style>

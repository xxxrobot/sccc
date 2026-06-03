<template>
  <div class="create-container">
    <div class="page-card">
      <h2 class="page-title">开具承诺达标合格证</h2>
      <p class="page-desc">请填写以下信息，生成符合农业农村部规范的承诺达标合格证</p>

      <form @submit.prevent="handleSubmit" class="cert-form">
        <!-- Product Info Section -->
        <fieldset class="form-section">
          <legend class="section-title">产品信息</legend>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">产品名称 <span class="required">*</span></label>
              <input
                v-model="form.productName"
                type="text"
                class="form-input"
                placeholder="如：富士苹果"
                required
              />
            </div>
            <div class="form-group">
              <label class="form-label">产品分类</label>
              <select v-model="form.productCategory" class="form-input">
                <option value="01">蔬菜（含人工种植的食用菌）</option>
                <option value="02">水果</option>
                <option value="03">茶鲜叶</option>
                <option value="04">畜禽</option>
                <option value="05">禽蛋</option>
                <option value="06">养殖水产品</option>
                <option value="99">其他</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">产品数量 <span class="required">*</span></label>
              <input
                v-model.number="form.productQty"
                type="number"
                step="0.01"
                min="0"
                class="form-input"
                placeholder="如：100"
                required
              />
            </div>
            <div class="form-group">
              <label class="form-label">计量单位 <span class="required">*</span></label>
              <select v-model="form.unit" class="form-input" required>
                <option value="">请选择单位</option>
                <option value="公斤">公斤</option>
                <option value="斤">斤</option>
                <option value="吨">吨</option>
                <option value="箱">箱</option>
                <option value="个">个</option>
                <option value="只">只</option>
                <option value="头">头</option>
              </select>
            </div>
            <div class="form-group full-width">
              <label class="form-label">产 地 <span class="required">*</span></label>
              <input
                v-model="form.origin"
                type="text"
                class="form-input"
                placeholder="如：XX省XX市XX县XX村"
                required
              />
            </div>
          </div>
        </fieldset>

        <!-- Promise Content Section -->
        <fieldset class="form-section">
          <legend class="section-title">承诺事项</legend>
          <div class="promise-content">
            <p class="promise-item">☑ 未使用禁用农药、兽药及其他化合物</p>
            <p class="promise-item">☑ 使用的常规农药、兽药残留不超标</p>
          </div>
        </fieldset>

        <!-- Promise Basis Section -->
        <fieldset class="form-section">
          <legend class="section-title">承诺依据 <span class="required">*</span></legend>
          <div class="radio-group">
            <label class="radio-item" v-for="basis in promiseBasisOptions" :key="basis.value">
              <input
                type="radio"
                :value="basis.value"
                v-model="form.promiseBasis"
              />
              <span class="radio-label">{{ basis.label }}</span>
            </label>
          </div>
        </fieldset>

        <!-- Issuer Info Section -->
        <fieldset class="form-section">
          <legend class="section-title">开具信息</legend>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">承诺主体名称 <span class="required">*</span></label>
              <input
                v-model="form.issuerName"
                type="text"
                class="form-input"
                placeholder="企业/合作社/个人名称"
                required
              />
            </div>
            <div class="form-group">
              <label class="form-label">联系方式</label>
              <input
                v-model="form.issuerPhone"
                type="tel"
                class="form-input"
                placeholder="手机号码"
              />
            </div>
          </div>
        </fieldset>

        <!-- Submit -->
        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="submitting">
            {{ submitting ? '生成中...' : '生成合格证' }}
          </button>
          <button type="reset" class="btn btn-secondary" @click="resetForm">重置</button>
        </div>
      </form>

      <!-- Result Modal -->
      <div v-if="showResult" class="result-overlay" @click.self="showResult = false">
        <div class="result-modal">
          <h3 class="result-title">合格证生成成功</h3>
          <div class="result-info">
            <p><strong>合格证编号：</strong>{{ result.certNo }}</p>
            <p><strong>产品名称：</strong>{{ result.productName }}</p>
            <p><strong>产品数量：</strong>{{ result.productQty }} {{ result.unit }}</p>
            <p><strong>产 地：</strong>{{ result.origin }}</p>
            <p><strong>承诺主体：</strong>{{ result.issuerName }}</p>
          </div>
          <div class="result-image" v-if="result.imageUrl">
            <p class="image-label">合格证样式：</p>
            <img :src="result.imageUrl" alt="合格证" class="cert-image" />
          </div>
          <div class="result-actions">
            <button class="btn btn-primary" @click="showResult = false">关闭</button>
            <router-link to="/certificate/list" class="btn btn-secondary">查看列表</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { createCertificate } from '../api/index.js'

const form = reactive({
  productName: '',
  productCategory: '02',
  productQty: null,
  unit: '',
  origin: '',
  promiseBasis: 1,
  issuerName: '',
  issuerPhone: '',
})

const promiseBasisOptions = [
  { value: 1, label: '质量安全控制符合要求' },
  { value: 2, label: '自行检测合格' },
  { value: 3, label: '委托检测合格' },
]

const submitting = ref(false)
const showResult = ref(false)
const result = ref({})

async function handleSubmit() {
  submitting.value = true
  try {
    const response = await createCertificate(form)
    result.value = response.data.data
    showResult.value = true
  } catch (error) {
    alert('生成失败：' + (error.response?.data?.message || error.message))
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  form.productName = ''
  form.productCategory = '02'
  form.productQty = null
  form.unit = ''
  form.origin = ''
  form.promiseBasis = 1
  form.issuerName = ''
  form.issuerPhone = ''
}
</script>

<style scoped>
.create-container {
  max-width: 800px;
  margin: 0 auto;
}

.page-card {
  background: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.page-title {
  font-size: 22px;
  color: #1a6b3c;
  margin-bottom: 8px;
}

.page-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 28px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.form-section {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #1a6b3c;
  padding: 0 8px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.full-width {
  grid-column: 1 / -1;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: #555;
}

.required {
  color: #e74c3c;
}

.form-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
  outline: none;
  font-family: inherit;
}

.form-input:focus {
  border-color: #2d8f5e;
  box-shadow: 0 0 0 2px rgba(45, 143, 94, 0.1);
}

.promise-content {
  padding: 8px 0;
}

.promise-item {
  font-size: 14px;
  color: #333;
  padding: 4px 0;
}

.radio-group {
  display: flex;
  gap: 24px;
  padding: 8px 0;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
}

.radio-label {
  color: #333;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  padding-top: 8px;
}

.btn {
  padding: 10px 32px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  display: inline-block;
}

.btn-primary {
  background: #1a6b3c;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2d8f5e;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: #f0f0f0;
  color: #555;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

/* Result Modal */
.result-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.result-modal {
  background: white;
  border-radius: 12px;
  padding: 32px;
  max-width: 500px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.result-title {
  font-size: 20px;
  color: #1a6b3c;
  margin-bottom: 16px;
  text-align: center;
}

.result-info p {
  font-size: 14px;
  padding: 4px 0;
  border-bottom: 1px solid #f5f5f5;
}

.result-image {
  margin-top: 16px;
}

.image-label {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 8px;
  color: #555;
}

.cert-image {
  width: 100%;
  border: 1px solid #eee;
  border-radius: 8px;
}

.result-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 20px;
}
</style>

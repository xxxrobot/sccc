<template>
  <div class="detail-container">
    <div class="page-card">
      <div class="page-header">
        <h2 class="page-title">合格证详情</h2>
        <div class="header-actions">
          <button v-if="cert" class="btn btn-print" @click="printLabel">打印标签</button>
          <router-link to="/certificate/list" class="btn btn-secondary">返回列表</router-link>
        </div>
      </div>

      <div v-if="loading" class="loading">加载中...</div>

      <div v-else-if="!cert" class="empty">未找到该合格证</div>

      <div v-else class="detail-content">
        <div class="detail-image-section">
          <h3>合格证样式</h3>
          <img
            v-if="cert.imageUrl"
            :src="cert.imageUrl"
            alt="合格证"
            class="cert-image"
          />
          <p v-else class="no-image">暂未生成图片</p>
        </div>

        <div class="detail-info-section">
          <h3>基本信息</h3>
          <table class="info-table">
            <tbody>
              <tr>
                <td class="label">合格证编号</td>
                <td class="value cert-no">{{ cert.certNo }}</td>
              </tr>
              <tr>
                <td class="label">产品名称</td>
                <td class="value">{{ cert.productName }}</td>
              </tr>
              <tr>
                <td class="label">产品分类</td>
                <td class="value">{{ categoryMap[cert.productCategory] || '其他' }}</td>
              </tr>
              <tr>
                <td class="label">产品数量</td>
                <td class="value">{{ cert.productQty }} {{ cert.unit }}</td>
              </tr>
              <tr>
                <td class="label">产地</td>
                <td class="value">{{ cert.origin }}</td>
              </tr>
              <tr>
                <td class="label">承诺依据</td>
                <td class="value">{{ basisMap[cert.promiseBasis] || '-' }}</td>
              </tr>
              <tr>
                <td class="label">承诺主体</td>
                <td class="value">{{ cert.issuerName }}</td>
              </tr>
              <tr>
                <td class="label">联系方式</td>
                <td class="value">{{ cert.issuerPhone || '-' }}</td>
              </tr>
              <tr>
                <td class="label">开具时间</td>
                <td class="value">{{ formatDate(cert.issueTime) }}</td>
              </tr>
              <tr>
                <td class="label">有效期至</td>
                <td class="value">{{ formatDate(cert.validUntil) }}</td>
              </tr>
              <tr>
                <td class="label">状态</td>
                <td class="value">
                  <span :class="['status-tag', cert.status === 1 ? 'active' : 'void']">
                    {{ cert.status === 1 ? '有效' : '已作废' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getCertificateDetail, getCertificateLabel } from '../api/index.js'

const route = useRoute()
const cert = ref(null)
const loading = ref(true)

const categoryMap = {
  '01': '蔬菜（含人工种植的食用菌）',
  '02': '水果',
  '03': '茶鲜叶',
  '04': '畜禽',
  '05': '禽蛋',
  '06': '养殖水产品',
  '99': '其他',
}

const basisMap = {
  1: '质量安全控制符合要求',
  2: '自行检测合格',
  3: '委托检测合格',
}

function formatDate(dateStr) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/**
 * Open a print-friendly window with the certificate label.
 * The label is generated locally as a data URL and the print dialog is triggered.
 */
async function printLabel() {
  if (!cert.value) return
  try {
    const labelDataUrl = await getCertificateLabel(route.params.id)
    if (!labelDataUrl) {
      alert('无法生成标签')
      return
    }
    const printWindow = window.open('', '_blank', 'width=500,height=700')
    if (!printWindow) {
      alert('请允许弹出窗口以打印标签')
      return
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head><title>打印合格证标签</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; min-height: 100vh; font-family: sans-serif;
        }
        .print-container { padding: 20px; text-align: center; }
        img { max-width: 100%; height: auto; border: 1px solid #ddd; }
        .hint { margin-top: 16px; color: #999; font-size: 13px; }
        @media print {
          body { min-height: auto; }
          .print-container { padding: 0; }
          .hint { display: none; }
        }
      </style>
      </head>
      <body>
        <div class="print-container">
          <img src="${labelDataUrl}" alt="合格证标签" />
          <p class="hint">按 Ctrl+P 打印 / 按 Esc 关闭</p>
        </div>
        <script>
          window.onload = function() {
            setTimeout(function() {
              var h = document.querySelector('.hint');
              h.textContent = '按 Ctrl+P 打印 / 按 Esc 关闭';
            }, 500);
          };
        <\\/script>
      </body>
      </html>
    `)
    printWindow.document.close()
  } catch (error) {
    alert('打印失败：' + error.message)
  }
}

onMounted(async () => {
  try {
    const res = await getCertificateDetail(route.params.id)
    cert.value = res.data.data
  } catch (error) {
    console.error('Failed to load certificate:', error)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.detail-container {
  max-width: 900px;
  margin: 0 auto;
}

.page-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.page-title {
  font-size: 20px;
  color: #1a6b3c;
}

.loading, .empty {
  text-align: center;
  padding: 48px;
  color: #999;
}

.detail-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

@media (max-width: 768px) {
  .detail-content {
    grid-template-columns: 1fr;
  }
}

.detail-image-section h3,
.detail-info-section h3 {
  font-size: 16px;
  color: #333;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #1a6b3c;
}

.cert-image {
  width: 100%;
  border: 1px solid #eee;
  border-radius: 8px;
}

.no-image {
  text-align: center;
  padding: 48px;
  color: #999;
  background: #f9f9f9;
  border-radius: 8px;
}

.info-table {
  width: 100%;
  font-size: 14px;
}

.info-table td {
  padding: 10px 8px;
  border-bottom: 1px solid #f5f5f5;
}

.info-table .label {
  color: #888;
  width: 100px;
  white-space: nowrap;
}

.info-table .value {
  color: #333;
}

.cert-no {
  font-family: monospace;
  font-size: 13px;
  word-break: break-all;
}

.status-tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 12px;
}

.status-tag.active {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-tag.void {
  background: #fbe9e7;
  color: #c62828;
}

.btn {
  padding: 8px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
}

.btn-print {
  background: #1a6b3c;
  color: white;
}

.btn-print:hover {
  background: #145530;
}

.btn-secondary {
  background: #f0f0f0;
  color: #555;
}

.btn-secondary:hover {
  background: #e0e0e0;
}
</style>

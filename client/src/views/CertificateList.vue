<template>
  <div class="list-container">
    <div class="page-card">
      <div class="page-header">
        <h2 class="page-title">合格证列表</h2>
        <router-link to="/certificate/create" class="btn btn-primary">
          + 开具新合格证
        </router-link>
      </div>

      <div v-if="loading" class="loading">加载中...</div>

      <div v-else-if="list.length === 0" class="empty">
        <p>暂无合格证记录</p>
        <router-link to="/certificate/create" class="btn btn-primary">立即开具</router-link>
      </div>

      <table v-else class="cert-table">
        <thead>
          <tr>
            <th>合格证编号</th>
            <th>产品名称</th>
            <th>数量</th>
            <th>承诺主体</th>
            <th>开具时间</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in list" :key="item.id">
            <td class="cert-no">{{ item.certNo }}</td>
            <td>{{ item.productName }}</td>
            <td>{{ item.productQty }} {{ item.unit }}</td>
            <td>{{ item.issuerName }}</td>
            <td>{{ formatDate(item.issueTime) }}</td>
            <td>
              <span :class="['status-tag', item.status === 1 ? 'active' : 'void']">
                {{ item.status === 1 ? '有效' : '已作废' }}
              </span>
            </td>
            <td>
              <router-link :to="`/certificate/detail/${item.id}`" class="action-link">详情</router-link>
              <button
                v-if="item.status === 1"
                class="action-link void"
                @click="handleVoid(item.id)"
              >作废</button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="total > pageSize" class="pagination">
        <button
          :disabled="page <= 1"
          @click="loadList(page - 1)"
          class="btn btn-secondary"
        >上一页</button>
        <span class="page-info">第 {{ page }} / {{ totalPages }} 页</span>
        <button
          :disabled="page >= totalPages"
          @click="loadList(page + 1)"
          class="btn btn-secondary"
        >下一页</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { listCertificates, voidCertificate } from '../api/index.js'

const list = ref([])
const loading = ref(true)
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

async function loadList(p) {
  loading.value = true
  page.value = p
  try {
    const res = await listCertificates({ page: p, pageSize: pageSize.value })
    list.value = res.data.data.list
    total.value = res.data.data.total
  } catch (error) {
    console.error('Failed to load list:', error)
  } finally {
    loading.value = false
  }
}

async function handleVoid(id) {
  if (!confirm('确定要作废该合格证吗？')) return
  try {
    await voidCertificate(id)
    await loadList(page.value)
  } catch (error) {
    alert('作废失败：' + (error.response?.data?.message || error.message))
  }
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

onMounted(() => loadList(1))
</script>

<style scoped>
.list-container {
  max-width: 1100px;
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

.page-title {
  font-size: 20px;
  color: #1a6b3c;
}

.loading, .empty {
  text-align: center;
  padding: 48px;
  color: #999;
}

.empty .btn {
  margin-top: 16px;
}

.cert-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.cert-table th {
  background: #f8f9fa;
  padding: 12px 10px;
  text-align: left;
  font-weight: 600;
  color: #555;
  border-bottom: 2px solid #eee;
}

.cert-table td {
  padding: 12px 10px;
  border-bottom: 1px solid #f0f0f0;
}

.cert-no {
  font-family: monospace;
  font-size: 12px;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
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

.action-link {
  color: #2d8f5e;
  text-decoration: none;
  cursor: pointer;
  background: none;
  border: none;
  font-size: 13px;
  padding: 4px 8px;
  margin-right: 4px;
}

.action-link:hover {
  text-decoration: underline;
}

.action-link.void {
  color: #c62828;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.page-info {
  font-size: 14px;
  color: #666;
}

.btn {
  padding: 8px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
  transition: all 0.2s;
}

.btn-primary {
  background: #1a6b3c;
  color: white;
}

.btn-primary:hover {
  background: #2d8f5e;
}

.btn-secondary {
  background: #f0f0f0;
  color: #555;
}

.btn-secondary:hover:not(:disabled) {
  background: #e0e0e0;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>

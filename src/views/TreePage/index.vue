<template>
  <div class="tree-page">
    <el-row :gutter="16">
      <!-- 左侧树形结构 -->
      <el-col :span="8">
        <div class="card tree-card">
          <h3 class="card-title">BOM 结构树</h3>
          <el-input v-model="filterText" placeholder="搜索关键字" clearable class="mb-10" />
          <el-tree
            ref="treeRef"
            :data="treeData"
            :props="{ children: 'children', label: 'label' }"
            node-key="id"
            :filter-node-method="filterNode"
            :expand-on-click-node="false"
            highlight-current
            default-expand-all
            @node-click="handleNodeClick"
          >
            <template #default="{ node, data }">
              <div class="tree-node flex-between">
                <span class="tree-node-label">
                  <el-icon class="node-icon" v-if="data.type === 'product'"><Box /></el-icon>
                  <el-icon class="node-icon" v-else-if="data.type === 'assembly'"><Coin /></el-icon>
                  <el-icon class="node-icon" v-else><ComponentIcon /></el-icon>
                  {{ node.label }}
                </span>
                <span class="tree-node-ops">
                  <el-button type="primary" link size="small" @click.stop="handleAddNode(data)">
                    <el-icon><Plus /></el-icon>
                  </el-button>
                  <el-button type="danger" link size="small" @click.stop="handleDeleteNode(data)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </span>
              </div>
            </template>
          </el-tree>
        </div>
      </el-col>

      <!-- 右侧详情 -->
      <el-col :span="16">
        <div class="card detail-card" v-if="currentNode">
          <h3 class="card-title">节点详情</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="名称">{{ currentNode.label }}</el-descriptions-item>
            <el-descriptions-item label="编码">{{ currentNode.code }}</el-descriptions-item>
            <el-descriptions-item label="类型">
              <el-tag :type="typeTagMap[currentNode.type]?.type">
                {{ typeTagMap[currentNode.type]?.label }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="数量">{{ currentNode.quantity }}</el-descriptions-item>
            <el-descriptions-item label="规格">{{ currentNode.spec || '-' }}</el-descriptions-item>
            <el-descriptions-item label="单位">{{ currentNode.unit || '-' }}</el-descriptions-item>
            <el-descriptions-item label="描述" :span="2">{{ currentNode.description || '-' }}</el-descriptions-item>
          </el-descriptions>

          <!-- 子节点列表 -->
          <h4 class="sub-title mt-20" v-if="currentNode.children?.length">子组件列表</h4>
          <el-table v-if="currentNode.children?.length" :data="currentNode.children" border stripe size="small">
            <el-table-column prop="label" label="名称" />
            <el-table-column prop="code" label="编码" width="120" />
            <el-table-column prop="type" label="类型" width="100" align="center">
              <template #default="{ row }">
                <el-tag size="small" :type="typeTagMap[row.type]?.type">{{ typeTagMap[row.type]?.label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="80" align="center" />
            <el-table-column prop="unit" label="单位" width="80" align="center" />
          </el-table>
        </div>

        <div class="card flex-center" style="height: 400px" v-else>
          <el-empty description="请选择左侧树节点查看详情" />
        </div>
      </el-col>
    </el-row>

    <!-- 新增节点弹窗 -->
    <ProDialog v-model="dialogVisible" title="新增节点" width="500px" @confirm="handleAddSubmit">
      <el-form ref="addFormRef" :model="addForm" :rules="addFormRules" label-width="80px">
        <el-form-item label="名称" prop="label">
          <el-input v-model="addForm.label" placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="编码" prop="code">
          <el-input v-model="addForm.code" placeholder="请输入编码" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="addForm.type" placeholder="请选择类型" style="width: 100%">
            <el-option label="产品" value="product" />
            <el-option label="装配件" value="assembly" />
            <el-option label="零件" value="part" />
          </el-select>
        </el-form-item>
        <el-form-item label="数量" prop="quantity">
          <el-input-number v-model="addForm.quantity" :min="1" />
        </el-form-item>
        <el-form-item label="规格" prop="spec">
          <el-input v-model="addForm.spec" placeholder="请输入规格" />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="addForm.unit" placeholder="请输入单位" />
        </el-form-item>
      </el-form>
    </ProDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Delete, Box, Coin } from '@element-plus/icons-vue'
import ProDialog from '@/components/ProDialog.vue'
import type { FormInstance, FormRules } from 'element-plus'

// 使用 Component 作为图标名避免与 Vue 的 component 冲突
import { Cpu as ComponentIcon } from '@element-plus/icons-vue'

const filterText = ref('')
const treeRef = ref()
const currentNode = ref<any>(null)

const typeTagMap: Record<string, { label: string; type: string }> = {
  product: { label: '产品', type: 'primary' },
  assembly: { label: '装配件', type: 'warning' },
  part: { label: '零件', type: 'info' }
}

const treeData = ref([
  {
    id: 1, label: '智能终端设备 A', code: 'P-001', type: 'product', quantity: 1, spec: 'V2.0', unit: '台', description: '智能终端设备整机',
    children: [
      {
        id: 11, label: '主控模块', code: 'A-001', type: 'assembly', quantity: 1, spec: 'MCU-V3', unit: '个', description: '主控板组件',
        children: [
          { id: 111, label: '主控芯片', code: 'C-001', type: 'part', quantity: 1, spec: 'ARM Cortex-A72', unit: '个', description: '核心处理器' },
          { id: 112, label: '存储芯片', code: 'C-002', type: 'part', quantity: 2, spec: '4GB DDR4', unit: '个', description: '运行内存' },
          { id: 113, label: '电源管理IC', code: 'C-003', type: 'part', quantity: 1, spec: 'DC-DC 5V/3A', unit: '个', description: '电源管理' }
        ]
      },
      {
        id: 12, label: '显示模块', code: 'A-002', type: 'assembly', quantity: 1, spec: '7-inch', unit: '个', description: '显示屏组件',
        children: [
          { id: 121, label: 'LCD屏幕', code: 'C-004', type: 'part', quantity: 1, spec: '7寸 1024x600', unit: '个', description: '液晶显示屏' },
          { id: 122, label: '触摸面板', code: 'C-005', type: 'part', quantity: 1, spec: '电容式多点', unit: '个', description: '触摸输入' }
        ]
      },
      {
        id: 13, label: '通信模块', code: 'A-003', type: 'assembly', quantity: 1, spec: '4G+WiFi', unit: '个', description: '通信组件',
        children: [
          { id: 131, label: '4G模组', code: 'C-006', type: 'part', quantity: 1, spec: 'Cat.4', unit: '个', description: '蜂窝网络' },
          { id: 132, label: 'WiFi模组', code: 'C-007', type: 'part', quantity: 1, spec: 'WiFi6', unit: '个', description: '无线局域网' }
        ]
      },
      {
        id: 14, label: '外壳组件', code: 'A-004', type: 'assembly', quantity: 1, spec: '铝合金', unit: '套', description: '外壳及结构件',
        children: [
          { id: 141, label: '前面板', code: 'C-008', type: 'part', quantity: 1, spec: '铝合金阳极氧化', unit: '个', description: '前面板' },
          { id: 142, label: '后盖板', code: 'C-009', type: 'part', quantity: 1, spec: '铝合金阳极氧化', unit: '个', description: '后盖板' },
          { id: 143, label: '紧固件套', code: 'C-010', type: 'part', quantity: 1, spec: 'M3x8 不锈钢', unit: '套', description: '螺丝螺母等' }
        ]
      }
    ]
  }
])

const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.label.includes(value)
}

watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

const handleNodeClick = (data: any) => {
  currentNode.value = data
}

// 新增节点
const dialogVisible = ref(false)
const addFormRef = ref<FormInstance>()
const parentId = ref<number>(0)

const addForm = reactive({
  label: '',
  code: '',
  type: 'part',
  quantity: 1,
  spec: '',
  unit: '个',
  description: ''
})

const addFormRules: FormRules = {
  label: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入编码', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }]
}

const handleAddNode = (data: any) => {
  parentId.value = data.id
  addForm.label = ''
  addForm.code = ''
  addForm.type = 'part'
  addForm.quantity = 1
  addForm.spec = ''
  addForm.unit = '个'
  addForm.description = ''
  dialogVisible.value = true
}

const handleAddSubmit = () => {
  addFormRef.value?.validate((valid) => {
    if (valid) {
      ElMessage.success('新增成功')
      dialogVisible.value = false
    }
  })
}

const handleDeleteNode = (data: any) => {
  ElMessageBox.confirm(`确定删除「${data.label}」？`, '提示', { type: 'warning' }).then(() => {
    ElMessage.success('删除成功')
  })
}
</script>

<style scoped>
.tree-card {
  height: calc(100vh - 140px);
  overflow-y: auto;
}
.card-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #303133;
}
.tree-node {
  flex: 1;
  padding-right: 8px;
}
.tree-node-label {
  display: flex;
  align-items: center;
  gap: 4px;
}
.node-icon {
  font-size: 14px;
  color: var(--primary-color);
}
.tree-node-ops {
  display: none;
}
.tree-node:hover .tree-node-ops {
  display: inline-flex;
}
.sub-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
}
</style>

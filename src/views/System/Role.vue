<template>
  <div class="system-role">
    <ProTable
      :columns="columns"
      :request-api="getRoleList"
      :operate-width="200"
    >
      <template #tableHeader>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增角色
        </el-button>
      </template>
      <template #status="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'danger'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </el-tag>
      </template>
      <template #operate="{ row }">
        <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
        <el-button type="warning" link @click="handlePermission(row)">分配权限</el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </ProTable>

    <!-- 新增/编辑弹窗 -->
    <ProDialog v-model="dialogVisible" :title="dialogTitle" width="500px" @confirm="handleSubmit">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色标识" prop="roleKey">
          <el-input v-model="form.roleKey" placeholder="请输入角色标识" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="form.sort" :min="0" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
    </ProDialog>

    <!-- 分配权限弹窗 -->
    <ProDialog v-model="permDialogVisible" title="分配权限" width="400px" @confirm="handlePermSubmit">
      <el-tree
        ref="permTreeRef"
        :data="menuTree"
        show-checkbox
        node-key="id"
        :default-checked-keys="checkedKeys"
        :props="{ children: 'children', label: 'label' }"
      />
    </ProDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import ProTable from '@/components/ProTable.vue'
import ProDialog from '@/components/ProDialog.vue'
import type { FormInstance, FormRules } from 'element-plus'

const columns = [
  { prop: 'roleName', label: '角色名称', searchType: 'input' as const },
  { prop: 'roleKey', label: '角色标识' },
  { prop: 'sort', label: '排序', width: 80 },
  { prop: 'status', label: '状态', slot: true, width: 100 },
  { prop: 'createTime', label: '创建时间', minWidth: 160 }
]

const getRoleList = async (params: any) => {
  await new Promise((r) => setTimeout(r, 500))
  const list = [
    { id: 1, roleName: '超级管理员', roleKey: 'admin', sort: 1, status: 1, createTime: '2024-01-01 00:00' },
    { id: 2, roleName: '编辑员', roleKey: 'editor', sort: 2, status: 1, createTime: '2024-01-05 10:30' },
    { id: 3, roleName: '普通用户', roleKey: 'user', sort: 3, status: 1, createTime: '2024-01-10 14:20' }
  ]
  return { code: 200, data: { list, total: list.length }, message: 'ok' }
}

const dialogVisible = ref(false)
const dialogTitle = ref('新增角色')
const formRef = ref<FormInstance>()

const form = reactive({
  roleName: '',
  roleKey: '',
  sort: 0,
  status: 1,
  remark: ''
})

const formRules: FormRules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleKey: [{ required: true, message: '请输入角色标识', trigger: 'blur' }]
}

const handleAdd = () => {
  dialogTitle.value = '新增角色'
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  dialogTitle.value = '编辑角色'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定删除角色「${row.roleName}」？`, '提示', {
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleSubmit = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      ElMessage.success('操作成功')
      dialogVisible.value = false
    }
  })
}

// 权限分配
const permDialogVisible = ref(false)
const permTreeRef = ref()
const checkedKeys = ref<number[]>([])

const menuTree = ref([
  { id: 1, label: '首页' },
  {
    id: 2, label: '权限管理',
    children: [
      { id: 21, label: '用户管理' },
      { id: 22, label: '角色管理' },
      { id: 23, label: '菜单管理' }
    ]
  },
  { id: 3, label: '表单表格' },
  { id: 4, label: '树形结构' },
  { id: 5, label: '可视化大屏' },
  { id: 6, label: '实时消息' }
])

const handlePermission = (row: any) => {
  checkedKeys.value = row.id === 1 ? [1, 21, 22, 23, 3, 4, 5, 6] : [1]
  permDialogVisible.value = true
}

const handlePermSubmit = () => {
  ElMessage.success('权限分配成功')
  permDialogVisible.value = false
}
</script>

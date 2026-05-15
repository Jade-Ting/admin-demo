<template>
  <div class="system-user">
    <ProTable
      :columns="columns"
      :request-api="getUserList"
      :show-selection="true"
      :operate-width="200"
    >
      <template #tableHeader>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增用户
        </el-button>
        <el-button type="danger" plain>批量删除</el-button>
      </template>
      <template #status="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'danger'">
          {{ row.status === 1 ? '启用' : '禁用' }}
        </el-tag>
      </template>
      <template #operate="{ row }">
        <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
        <el-button type="warning" link @click="handleResetPwd(row)">重置密码</el-button>
        <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
      </template>
    </ProTable>

    <!-- 新增/编辑弹窗 -->
    <ProDialog v-model="dialogVisible" :title="dialogTitle" width="500px" @confirm="handleSubmit">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" placeholder="请选择角色" style="width: 100%">
            <el-option label="管理员" value="admin" />
            <el-option label="编辑员" value="editor" />
            <el-option label="普通用户" value="user" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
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
  { prop: 'username', label: '用户名', searchType: 'input' as const },
  { prop: 'nickname', label: '昵称' },
  { prop: 'role', label: '角色', searchType: 'select' as const, enum: [
    { label: '管理员', value: 'admin' },
    { label: '编辑员', value: 'editor' },
    { label: '普通用户', value: 'user' }
  ]},
  { prop: 'status', label: '状态', slot: true },
  { prop: 'createTime', label: '创建时间', minWidth: 160 }
]

// 模拟接口
const getUserList = async (params: any) => {
  await new Promise((r) => setTimeout(r, 500))
  const list = [
    { id: 1, username: 'admin', nickname: '超级管理员', role: 'admin', status: 1, createTime: '2024-01-01 00:00' },
    { id: 2, username: 'editor', nickname: '编辑员', role: 'editor', status: 1, createTime: '2024-01-05 10:30' },
    { id: 3, username: 'user01', nickname: '普通用户', role: 'user', status: 0, createTime: '2024-01-10 14:20' }
  ]
  return { code: 200, data: { list, total: list.length }, message: 'ok' }
}

const dialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const formRef = ref<FormInstance>()

const form = reactive({
  username: '',
  nickname: '',
  role: '',
  status: 1
})

const formRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const handleAdd = () => {
  dialogTitle.value = '新增用户'
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  dialogTitle.value = '编辑用户'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleResetPwd = (row: any) => {
  ElMessageBox.confirm(`确定重置用户「${row.username}」的密码？`, '提示', {
    type: 'warning'
  }).then(() => {
    ElMessage.success('密码已重置')
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定删除用户「${row.username}」？`, '提示', {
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
</script>

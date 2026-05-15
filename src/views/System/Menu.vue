<template>
  <div class="system-menu">
    <div class="card">
      <div class="table-header flex-between mb-10">
        <h3 class="card-title">菜单管理</h3>
        <el-button type="primary" @click="handleAdd(null)">
          <el-icon><Plus /></el-icon> 新增菜单
        </el-button>
      </div>
      <el-table
        :data="menuList"
        row-key="id"
        border
        :tree-props="{ children: 'children' }"
        default-expand-all
      >
        <el-table-column prop="label" label="菜单名称" min-width="180" />
        <el-table-column prop="icon" label="图标" width="80" align="center">
          <template #default="{ row }">
            <el-icon v-if="row.icon"><component :is="row.icon" /></el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路由路径" min-width="150" />
        <el-table-column prop="component" label="组件路径" min-width="180" />
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleAdd(row)">新增</el-button>
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <ProDialog v-model="dialogVisible" :title="dialogTitle" width="600px" @confirm="handleSubmit">
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="form.parentId"
            :data="menuTreeOptions"
            :props="{ children: 'children', label: 'label', value: 'id' }"
            placeholder="请选择上级菜单（空为顶级）"
            check-strictly
            clearable
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="菜单类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="directory">目录</el-radio>
            <el-radio value="menu">菜单</el-radio>
            <el-radio value="button">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="菜单名称" prop="label">
          <el-input v-model="form.label" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入图标名称" />
        </el-form-item>
        <el-form-item label="路由路径" prop="path">
          <el-input v-model="form.path" placeholder="请输入路由路径" />
        </el-form-item>
        <el-form-item label="组件路径" prop="component" v-if="form.type === 'menu'">
          <el-input v-model="form.component" placeholder="如：views/System/User.vue" />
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
      </el-form>
    </ProDialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import ProDialog from '@/components/ProDialog.vue'
import type { FormInstance, FormRules } from 'element-plus'

const menuList = ref([
  {
    id: 1, label: '首页', icon: 'HomeFilled', path: '/home', component: 'views/Home/index.vue', sort: 1, status: 1,
    children: []
  },
  {
    id: 2, label: '权限管理', icon: 'Setting', path: '/system', component: '', sort: 2, status: 1,
    children: [
      { id: 21, label: '用户管理', icon: 'User', path: '/system/user', component: 'views/System/User.vue', sort: 1, status: 1, children: [] },
      { id: 22, label: '角色管理', icon: 'UserFilled', path: '/system/role', component: 'views/System/Role.vue', sort: 2, status: 1, children: [] },
      { id: 23, label: '菜单管理', icon: 'Menu', path: '/system/menu', component: 'views/System/Menu.vue', sort: 3, status: 1, children: [] }
    ]
  },
  {
    id: 3, label: '表单表格', icon: 'Document', path: '/form-table', component: 'views/FormTable/index.vue', sort: 3, status: 1,
    children: []
  },
  {
    id: 4, label: '树形结构', icon: 'Share', path: '/tree-page', component: 'views/TreePage/index.vue', sort: 4, status: 1,
    children: []
  },
  {
    id: 5, label: '可视化大屏', icon: 'DataAnalysis', path: '/data-screen', component: 'views/DataScreen/index.vue', sort: 5, status: 1,
    children: []
  },
  {
    id: 6, label: '实时消息', icon: 'ChatDotRound', path: '/message', component: 'views/Message/index.vue', sort: 6, status: 1,
    children: []
  }
])

const menuTreeOptions = computed(() => {
  return [{ id: 0, label: '顶级菜单', children: menuList.value }]
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增菜单')
const formRef = ref<FormInstance>()

const form = reactive({
  parentId: 0,
  type: 'menu',
  label: '',
  icon: '',
  path: '',
  component: '',
  sort: 0,
  status: 1
})

const formRules: FormRules = {
  label: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择菜单类型', trigger: 'change' }]
}

const handleAdd = (row: any) => {
  dialogTitle.value = '新增菜单'
  form.parentId = row?.id ?? 0
  form.type = 'menu'
  form.label = ''
  form.icon = ''
  form.path = ''
  form.component = ''
  form.sort = 0
  form.status = 1
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  dialogTitle.value = '编辑菜单'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定删除菜单「${row.label}」？`, '提示', {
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

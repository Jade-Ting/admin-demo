<template>
  <div class="form-table-page">
    <!-- 复杂表单 -->
    <div class="card mb-20">
      <h3 class="card-title">复杂表单</h3>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="120px" :inline="false">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="form.projectName" placeholder="请输入项目名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目编号" prop="projectCode">
              <el-input v-model="form.projectCode" placeholder="请输入项目编号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="负责人" prop="leader">
              <el-select v-model="form.leader" placeholder="请选择负责人" style="width: 100%">
                <el-option label="张三" value="zhangsan" />
                <el-option label="李四" value="lisi" />
                <el-option label="王五" value="wangwu" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="form.priority" placeholder="请选择优先级" style="width: 100%">
                <el-option label="高" value="high" />
                <el-option label="中" value="medium" />
                <el-option label="低" value="low" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker
                v-model="form.startDate"
                type="date"
                placeholder="请选择开始日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="endDate">
              <el-date-picker
                v-model="form.endDate"
                type="date"
                placeholder="请选择结束日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio value="draft">草稿</el-radio>
                <el-radio value="active">进行中</el-radio>
                <el-radio value="completed">已完成</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否公开">
              <el-switch v-model="form.isPublic" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="项目描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入项目描述"
          />
        </el-form-item>
        <el-form-item label="附件上传">
          <el-upload action="#" :auto-upload="false" :limit="3">
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">最多上传3个文件，单个文件不超过10MB</div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmitForm">提交</el-button>
          <el-button @click="handleResetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 高级表格 -->
    <div class="card">
      <h3 class="card-title">高级表格</h3>
      <ProTable
        :columns="columns"
        :request-api="getTableList"
        :show-selection="true"
        :operate-width="180"
      >
        <template #tableHeader>
          <el-button type="primary" @click="handleExport">导出数据</el-button>
        </template>
        <template #priority="{ row }">
          <el-tag :type="priorityMap[row.priority]?.type">{{ priorityMap[row.priority]?.label }}</el-tag>
        </template>
        <template #status="{ row }">
          <el-tag :type="statusMap[row.status]?.type">{{ statusMap[row.status]?.label }}</el-tag>
        </template>
        <template #progress="{ row }">
          <el-progress :percentage="row.progress" :stroke-width="8" />
        </template>
        <template #operate="{ row }">
          <el-button type="primary" link @click="handleView(row)">查看</el-button>
          <el-button type="primary" link @click="handleEditRow(row)">编辑</el-button>
          <el-button type="danger" link @click="handleDeleteRow(row)">删除</el-button>
        </template>
      </ProTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import ProTable from '@/components/ProTable.vue'
import type { FormInstance, FormRules } from 'element-plus'

// 表单相关
const formRef = ref<FormInstance>()

const form = reactive({
  projectName: '',
  projectCode: '',
  leader: '',
  priority: '',
  startDate: '',
  endDate: '',
  status: 'draft',
  isPublic: false,
  description: ''
})

const formRules: FormRules = {
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  projectCode: [{ required: true, message: '请输入项目编号', trigger: 'blur' }],
  leader: [{ required: true, message: '请选择负责人', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }]
}

const handleSubmitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      ElMessage.success('表单提交成功')
    }
  })
}

const handleResetForm = () => {
  formRef.value?.resetFields()
}

// 表格相关
const columns = [
  { prop: 'projectName', label: '项目名称', searchType: 'input' as const, minWidth: 150 },
  { prop: 'projectCode', label: '项目编号', width: 120 },
  { prop: 'leader', label: '负责人', width: 100 },
  { prop: 'priority', label: '优先级', slot: true, width: 100, searchType: 'select' as const, enum: [
    { label: '高', value: 'high' },
    { label: '中', value: 'medium' },
    { label: '低', value: 'low' }
  ]},
  { prop: 'status', label: '状态', slot: true, width: 100, searchType: 'select' as const, enum: [
    { label: '草稿', value: 'draft' },
    { label: '进行中', value: 'active' },
    { label: '已完成', value: 'completed' }
  ]},
  { prop: 'progress', label: '进度', slot: true, minWidth: 150 },
  { prop: 'createTime', label: '创建时间', minWidth: 160 }
]

const priorityMap: Record<string, { label: string; type: string }> = {
  high: { label: '高', type: 'danger' },
  medium: { label: '中', type: 'warning' },
  low: { label: '低', type: 'info' }
}

const statusMap: Record<string, { label: string; type: string }> = {
  draft: { label: '草稿', type: 'info' },
  active: { label: '进行中', type: 'primary' },
  completed: { label: '已完成', type: 'success' }
}

const getTableList = async (params: any) => {
  await new Promise((r) => setTimeout(r, 500))
  const list = [
    { id: 1, projectName: '智慧城市平台', projectCode: 'P001', leader: '张三', priority: 'high', status: 'active', progress: 65, createTime: '2024-01-10 09:00' },
    { id: 2, projectName: '数据中台建设', projectCode: 'P002', leader: '李四', priority: 'medium', status: 'active', progress: 40, createTime: '2024-01-12 14:30' },
    { id: 3, projectName: '移动端APP', projectCode: 'P003', leader: '王五', priority: 'low', status: 'draft', progress: 10, createTime: '2024-01-15 10:00' },
    { id: 4, projectName: '运维监控平台', projectCode: 'P004', leader: '张三', priority: 'high', status: 'completed', progress: 100, createTime: '2024-01-08 16:00' },
    { id: 5, projectName: '权限管理系统', projectCode: 'P005', leader: '李四', priority: 'medium', status: 'active', progress: 80, createTime: '2024-01-20 11:30' }
  ]
  return { code: 200, data: { list, total: list.length }, message: 'ok' }
}

const handleExport = () => {
  ElMessage.success('导出成功')
}

const handleView = (row: any) => {
  ElMessage.info(`查看项目：${row.projectName}`)
}

const handleEditRow = (row: any) => {
  ElMessage.info(`编辑项目：${row.projectName}`)
}

const handleDeleteRow = (row: any) => {
  ElMessage.success('删除成功')
}
</script>

<style scoped>
.card-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #303133;
}
</style>

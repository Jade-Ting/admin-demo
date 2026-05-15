<template>
  <div class="pro-table">
    <!-- 搜索区域 -->
    <div class="search-wrapper" v-if="searchColumns.length">
      <el-form :model="searchForm" inline>
        <el-form-item v-for="col in searchColumns" :key="col.prop" :label="col.label">
          <el-input
            v-if="col.searchType === 'input' || !col.searchType"
            v-model="searchForm[col.prop]"
            :placeholder="'请输入' + col.label"
            clearable
          />
          <el-select
            v-else-if="col.searchType === 'select'"
            v-model="searchForm[col.prop]"
            :placeholder="'请选择' + col.label"
            clearable
          >
            <el-option
              v-for="opt in col.enum"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <el-date-picker
            v-else-if="col.searchType === 'date'"
            v-model="searchForm[col.prop]"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 工具栏 -->
    <div class="table-header flex-between mb-10">
      <div class="table-header-left">
        <slot name="tableHeader" />
      </div>
    </div>

    <!-- 表格 -->
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      stripe
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" v-if="showSelection" />
      <el-table-column type="index" label="序号" width="60" align="center" v-if="showIndex" />
      <el-table-column
        v-for="col in tableColumns"
        :key="col.prop"
        :prop="col.prop"
        :label="col.label"
        :width="col.width"
        :min-width="col.minWidth"
        :fixed="col.fixed"
        align="center"
        show-overflow-tooltip
      >
        <template #default="scope" v-if="col.slot">
          <slot :name="col.prop" :row="scope.row" />
        </template>
      </el-table-column>
      <el-table-column
        v-if="operateWidth"
        label="操作"
        :width="operateWidth"
        fixed="right"
        align="center"
      >
        <template #default="scope">
          <slot name="operate" :row="scope.row" />
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-wrapper flex-end mt-10" v-if="pagination">
      <el-pagination
        v-model:current-page="pageParams.pageNum"
        v-model:page-size="pageParams.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        background
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'

interface ColumnItem {
  prop: string
  label: string
  width?: number | string
  minWidth?: number | string
  fixed?: boolean | string
  slot?: boolean
  searchType?: 'input' | 'select' | 'date'
  enum?: Array<{ label: string; value: any }>
}

interface Props {
  columns: ColumnItem[]
  requestApi?: (params: any) => Promise<any>
  showSelection?: boolean
  showIndex?: boolean
  operateWidth?: number | string
  pagination?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showSelection: false,
  showIndex: true,
  operateWidth: 0,
  pagination: true
})

const emit = defineEmits(['search', 'reset', 'selectionChange'])

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const searchForm = reactive<Record<string, any>>({})
const pageParams = reactive({
  pageNum: 1,
  pageSize: 10
})

const searchColumns = computed(() => props.columns.filter(col => col.searchType))
const tableColumns = computed(() => props.columns.filter(col => !col.searchType || col.searchType))

const handleSearch = () => {
  pageParams.pageNum = 1
  emit('search', { ...searchForm, ...pageParams })
  fetchTableData()
}

const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = undefined
  })
  handleSearch()
  emit('reset')
}

const handleSelectionChange = (val: any[]) => {
  emit('selectionChange', val)
}

const handleSizeChange = () => {
  fetchTableData()
}

const handleCurrentChange = () => {
  fetchTableData()
}

const fetchTableData = async () => {
  if (!props.requestApi) return
  loading.value = true
  try {
    const res = await props.requestApi({ ...searchForm, ...pageParams })
    tableData.value = res?.data?.list ?? []
    total.value = res?.data?.total ?? 0
  } catch (error) {
    console.error('请求表格数据失败:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTableData()
})

defineExpose({ fetchTableData, tableData, searchForm, pageParams })
</script>

<style scoped>
.pro-table {
  padding: 20px;
  background: #fff;
  border-radius: var(--border-radius);
}
.pagination-wrapper {
  justify-content: flex-end;
}
</style>

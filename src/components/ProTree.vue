<template>
  <div class="pro-tree">
    <div class="tree-header flex-between mb-10" v-if="title || $slots.header">
      <span class="tree-title" v-if="title">{{ title }}</span>
      <slot name="header" />
    </div>
    <el-input
      v-if="showSearch"
      v-model="filterText"
      placeholder="搜索关键字"
      clearable
      class="mb-10"
    />
    <el-tree
      ref="treeRef"
      :data="treeData"
      :props="treeProps"
      :node-key="nodeKey"
      :default-expand-all="defaultExpandAll"
      :expand-on-click-node="expandOnClickNode"
      :filter-node-method="filterNode"
      highlight-current
      v-bind="$attrs"
    >
      <template #default="{ node, data }">
        <slot :node="node" :data="data">
          <span class="tree-node-label">{{ node.label }}</span>
        </slot>
      </template>
    </el-tree>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

interface Props {
  title?: string
  treeData: any[]
  treeProps?: Record<string, any>
  nodeKey?: string
  showSearch?: boolean
  defaultExpandAll?: boolean
  expandOnClickNode?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  treeProps: () => ({ children: 'children', label: 'label' }),
  nodeKey: 'id',
  showSearch: true,
  defaultExpandAll: true,
  expandOnClickNode: false
})

const treeRef = ref()
const filterText = ref('')

const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data[props.treeProps.label || 'label'].includes(value)
}

watch(filterText, (val) => {
  treeRef.value?.filter(val)
})

defineExpose({ treeRef, filterText })
</script>

<style scoped>
.pro-tree {
  padding: 20px;
  background: #fff;
  border-radius: var(--border-radius);
}
.tree-title {
  font-size: 16px;
  font-weight: 600;
}
.tree-node-label {
  font-size: 14px;
}
</style>

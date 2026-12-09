# Vue 弹窗状态的三种写法

## 以后优先用：父组件控制，子组件单向 watch

适合大多数业务弹窗。父组件持有开关状态；子组件通过 `visible` 接收状态，取消时发出 `close`，成功时发出 `refresh`。子组件不维护第二份弹窗可见状态。

父组件：

```vue
<EditDialog
  :visible="dialogVisible"
  :record="currentRecord"
  @close="dialogVisible = false"
  @refresh="handleDialogRefresh"
/>
```

```js
const dialogVisible = ref(false);
const currentRecord = ref(null);

const openDialog = (record) => {
  currentRecord.value = record || null;
  dialogVisible.value = true;
};

const handleDialogRefresh = () => {
  dialogVisible.value = false;
  fetchList();
};
```

子组件：

```vue
<el-dialog
  :model-value="props.visible"
  @close="emit('close')"
>
  <!-- 表单 -->
  <el-button @click="emit('close')">取消</el-button>
</el-dialog>
```

```js
const props = defineProps({
  visible: { type: Boolean, default: false },
  record: { type: Object, default: null },
});
const emit = defineEmits(["close", "refresh"]);

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      form.value = props.record ? { ...props.record } : createEmptyForm();
      formRef.value?.clearValidate();
    } else {
      form.value = createEmptyForm();
      formRef.value?.clearValidate();//formRef.value?.resetFields();
    }
  },
  { immediate: true }
);
```

保存成功后只需 `emit("refresh")`，由父组件统一关闭并刷新。取消时发 `close`。如果成功不需要刷新列表，可以直接发 `close` 或另外定义语义明确的成功事件。

## `computed(get/set)`：子组件直接使用 `v-model`

适合希望父子组件都通过 `v-model` 修改开关，且不需要在同步时执行复杂初始化逻辑的弹窗。

父组件：

```vue
<EditDialog v-model:visible="dialogVisible" />
```

子组件：

```js
const props = defineProps({
  visible: { type: Boolean, default: false },
});
const emit = defineEmits(["update:visible"]);
const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit("update:visible", value),
});
```

```vue
<el-dialog v-model="dialogVisible" />
```

`get` 读取父组件状态，`set` 把弹窗内部的开关变化通知父组件。

## （3） `ref + 双 watch`：手动双向同步

父组件：

```vue
<EditDialog v-model:visible="dialogVisible" />
```

子组件：

```js
const props = defineProps({
  visible: { type: Boolean, default: false },
});
const emit = defineEmits(["update:visible"]);
const dialogVisible = ref(props.visible);

watch(
  () => props.visible,
  (value) => {
    dialogVisible.value = value;
  }
);

watch(dialogVisible, (value) => {
  emit("update:visible", value);
});
```

这和 `computed(get/set)` 都是在双向同步同一个开关。除非同步两边确实需要各自的副作用，否则不建议用两个 `watch`，避免重复状态和回环难排查。

## 选择规则

- 默认选“父组件控制 + 子组件单向 watch + 关闭/刷新事件”。父组件负责开关，子组件负责表单；符合当前 Demo 弹窗的实现。
- 需要标准 `v-model` 双向绑定时，优先用 `computed(get/set)`。
- `ref + 双 watch` 只在必须手工处理双向同步时使用，通常可以被 `computed(get/set)` 替代。
- 新增和编辑共用弹窗时，在打开时根据记录 ID 回填或初始化空表单；关闭时清表单和校验。纯新增弹窗不需要 ID 判断。

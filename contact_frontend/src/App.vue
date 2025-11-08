<template>
  <div class="app-container">
    <el-container style="height: 100vh;">
      <el-header style="background: #1989fa; color: white; text-align: center; line-height: 60px;">
        <h2>通讯录管理系统</h2>
      </el-header>
      <el-main>
        <!-- 添加联系人表单 -->
        <el-card shadow="hover" style="margin-bottom: 20px;">
          <h3>添加联系人</h3>
          <el-form :model="addForm" :rules="formRules" ref="addFormRef" label-width="80px">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="addForm.name" placeholder="请输入联系人姓名"></el-input>
            </el-form-item>
            <el-form-item label="电话" prop="phone">
              <el-input v-model="addForm.phone" placeholder="请输入联系人电话号码"></el-input>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleAdd">添加</el-button>
              <el-button @click="resetAddForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 联系人列表 -->
        <el-card shadow="hover">
          <h3>联系人列表</h3>
          <el-table :data="contactList" border stripe style="width: 100%;">
            <el-table-column label="ID" prop="id" width="80"></el-table-column>
            <el-table-column label="姓名" prop="name"></el-table-column>
            <el-table-column label="电话号码" prop="phone"></el-table-column>
            <el-table-column label="添加时间" prop="created_at" width="200">
              <template #default="scope">
                {{ formatTime(scope.row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="scope">
                <el-button type="text" @click="handleEdit(scope.row.id)">修改</el-button>
                <el-button type="text" style="color: red;" @click="handleDelete(scope.row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-main>
    </el-container>

    <!-- 修改联系人弹窗 -->
    <el-dialog title="修改联系人" v-model="editDialogVisible" width="500px">
      <el-form :model="editForm" :rules="formRules" ref="editFormRef" label-width="80px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="editForm.name" placeholder="请输入联系人姓名"></el-input>
        </el-form-item>
        <el-form-item label="电话" prop="phone">
          <el-input v-model="editForm.phone" placeholder="请输入联系人电话号码"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleUpdate">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, getCurrentInstance } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';

// 获取全局axios
const { proxy } = getCurrentInstance();
const axios = proxy.$axios;

// 添加表单数据
const addForm = ref({
  name: '',
  phone: ''
});

// 修改表单数据
const editForm = ref({
  id: '',
  name: '',
  phone: ''
});

// 表单校验规则
const formRules = ref({
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入电话号码', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ]
});

// 表单引用
const addFormRef = ref(null);
const editFormRef = ref(null);

// 联系人列表
const contactList = ref([]);
// 修改弹窗显示状态
const editDialogVisible = ref(false);

// 页面加载时查询所有联系人
onMounted(() => {
  getContactList();
});

// 格式化时间
const formatTime = (timeStr) => {
  return new Date(timeStr).toLocaleString();
};

// 1. 查询所有联系人
const getContactList = async () => {
  try {
    const res = await axios.get('/all');
    contactList.value = res.data;
  } catch (err) {
    ElMessage.error(err.response?.data?.msg || '获取联系人失败');
  }
};

// 2. 添加联系人
const handleAdd = async () => {
  try {
    // 表单校验
    await addFormRef.value.validate();
    // 调用后端接口
    const res = await axios.post('/add', addForm.value);
    ElMessage.success(res.data.msg);
    // 重置表单+刷新列表
    resetAddForm();
    getContactList();
  } catch (err) {
    if (err.name === 'Error') {
      ElMessage.error(err.response?.data?.msg || '添加失败');
    }
    // 校验失败会自动提示，无需额外处理
  }
};

// 重置添加表单
const resetAddForm = () => {
  addFormRef.value.resetFields();
  addForm.value = { name: '', phone: '' };
};

// 3. 打开修改弹窗（先查询联系人数据）
const handleEdit = async (id) => {
  try {
    // 调用接口查询联系人（读库，无缓存）
    const res = await axios.get(`/${id}`);
    editForm.value = { ...res.data };
    editDialogVisible.value = true;
  } catch (err) {
    ElMessage.error(err.response?.data?.msg || '获取联系人信息失败');
  }
};

// 提交修改
const handleUpdate = async () => {
  try {
    // 表单校验
    await editFormRef.value.validate();
    // 调用修改接口
    const res = await axios.put(`/update/${editForm.value.id}`, editForm.value);
    ElMessage.success(res.data.msg);
    // 关闭弹窗+刷新列表
    editDialogVisible.value = false;
    getContactList();
  } catch (err) {
    if (err.name === 'Error') {
      ElMessage.error(err.response?.data?.msg || '修改失败');
    }
  }
};

// 4. 删除联系人
const handleDelete = async (id) => {
  try {
    // 确认弹窗
    await ElMessageBox.confirm(
      '确定要删除该联系人吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    // 调用删除接口
    const res = await axios.delete(`/delete/${id}`);
    ElMessage.success(res.data.msg);
    // 刷新列表
    getContactList();
  } catch (err) {
    if (err.name !== 'Cancel') {
      ElMessage.error(err.response?.data?.msg || '删除失败');
    }
  }
};
</script>

<style scoped>
.app-container {
  padding: 0;
  margin: 0;
}
.el-card {
  border-radius: 8px;
}
.el-table {
  margin-top: 10px;
}
</style>
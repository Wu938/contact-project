import { createApp } from 'vue';
import App from './App.vue';
// 引入Element Plus和样式
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
// 引入Element Plus图标
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
// 引入axios
import axios from 'axios';

const app = createApp(App);

// 全局注册Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 配置axios基础路径（后端接口地址）
app.config.globalProperties.$axios = axios;
axios.defaults.baseURL = 'http://localhost:3000/api/contact';

// 安装插件
app.use(ElementPlus);
app.mount('#app');
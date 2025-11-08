const express = require('express');
const cors = require('cors');
const contactRouter = require('./routes/contact');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 挂载路由
app.use('/api/contact', contactRouter);

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 后端服务启动成功！地址：http://localhost:${PORT}`);
}).on('error', (err) => {
  console.error('❌ 服务器启动失败：', err);
});
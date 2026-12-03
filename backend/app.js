// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const path = require('path');
const express = require('express');
const cors = require('cors');

const rongPageRoute = require('./routes/rong_page_route');
const rongDbRoute = require('./routes/rong_db_route');
const rongArticleRoute = require('./routes/rong_article_route');
const rongCategoryRoute = require('./routes/rong_category_route');
const rongUserRoute = require('./routes/rong_user_route');
const rongCommentRoute = require('./routes/rong_comment_route');
const rongAdminRoute = require('./routes/rong_admin_route');
const rongAiRoute = require('./routes/rong_ai_route');
const { rongInitDatabase } = require('./config/rong_db_init');

// 启动前确保数据库表与测试数据就绪
rongInitDatabase();

const rongApp = express();

// 支持所有跨域访问
rongApp.use(cors());
rongApp.use(express.json());
rongApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
rongApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 业务接口，统一 /api/ 前缀
rongApp.use('/api/rong/page', rongPageRoute);
rongApp.use('/api/rong/db', rongDbRoute);
rongApp.use('/api/rong/article', rongArticleRoute);
rongApp.use('/api/rong/category', rongCategoryRoute);
rongApp.use('/api/rong/user', rongUserRoute);
rongApp.use('/api/rong/comment', rongCommentRoute);
rongApp.use('/api/rong/admin', rongAdminRoute);
rongApp.use('/api/rong/ai', rongAiRoute);

// 404 统一 JSON 响应
rongApp.use((req, res) => {
  res.status(404).json({ code: 404, msg: '接口或页面不存在', data: null });
});

// 全局错误处理
rongApp.use((rongErr, req, res, next) => {
  console.error('[rong_server_error]', rongErr);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

module.exports = rongApp;

// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const express = require('express');
const rongAdminController = require('../controllers/rong_admin_controller');
const { rongAdminAuth } = require('../middlewares/rong_auth');

const rongAdminRoute = express.Router();

// 后台全部接口统一鉴权
rongAdminRoute.use(rongAdminAuth);

// 文章管理
rongAdminRoute.get('/article/list', rongAdminController.rongArticleList);
rongAdminRoute.get('/article/detail', rongAdminController.rongArticleDetail);
rongAdminRoute.post('/article/create', rongAdminController.rongArticleCreate);
rongAdminRoute.post('/article/update', rongAdminController.rongArticleUpdate);
rongAdminRoute.post('/article/delete', rongAdminController.rongArticleDelete);

// 分类管理
rongAdminRoute.get('/category/list', rongAdminController.rongCategoryList);
rongAdminRoute.post('/category/create', rongAdminController.rongCategoryCreate);
rongAdminRoute.post('/category/update', rongAdminController.rongCategoryUpdate);
rongAdminRoute.post('/category/delete', rongAdminController.rongCategoryDelete);

// 用户管理
rongAdminRoute.get('/user/list', rongAdminController.rongUserList);
rongAdminRoute.post('/user/create', rongAdminController.rongUserCreate);
rongAdminRoute.post('/user/update', rongAdminController.rongUserUpdate);
rongAdminRoute.post('/user/delete', rongAdminController.rongUserDelete);

// 评论管理
rongAdminRoute.get('/comment/list', rongAdminController.rongCommentList);
rongAdminRoute.post('/comment/update', rongAdminController.rongCommentUpdate);
rongAdminRoute.post('/comment/delete', rongAdminController.rongCommentDelete);

// 数据统计
rongAdminRoute.get('/stat/overview', rongAdminController.rongStatOverview);

module.exports = rongAdminRoute;

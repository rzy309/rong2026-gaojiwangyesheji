// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const express = require('express');
const rongCategoryController = require('../controllers/rong_category_controller');

const rongCategoryRoute = express.Router();

// 分类列表：GET /api/rong/category/list
rongCategoryRoute.get('/list', rongCategoryController.rongListCategories);

module.exports = rongCategoryRoute;

// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const express = require('express');
const rongPageController = require('../controllers/rong_page_controller');

const rongPageRoute = express.Router();

// 页面列表：GET /api/rong/page/list
rongPageRoute.get('/list', rongPageController.rongListPages);

module.exports = rongPageRoute;

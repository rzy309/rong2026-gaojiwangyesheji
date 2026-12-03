// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const express = require('express');
const rongDbController = require('../controllers/rong_db_controller');

const rongDbRoute = express.Router();

// 连接数据库：POST /api/rong/db/connect
rongDbRoute.post('/connect', rongDbController.rongConnect);

module.exports = rongDbRoute;

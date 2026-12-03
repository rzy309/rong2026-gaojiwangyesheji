// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const express = require('express');
const rongAiController = require('../controllers/rong_ai_controller');

const rongAiRoute = express.Router();

// AI 写作助手：POST /api/rong/ai/write
rongAiRoute.post('/write', rongAiController.rongWrite);

module.exports = rongAiRoute;

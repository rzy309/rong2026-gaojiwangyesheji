// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const express = require('express');
const rongCommentController = require('../controllers/rong_comment_controller');

const rongCommentRoute = express.Router();

// 提交评论：POST /api/rong/comment/add
rongCommentRoute.post('/add', rongCommentController.rongAddComment);

module.exports = rongCommentRoute;

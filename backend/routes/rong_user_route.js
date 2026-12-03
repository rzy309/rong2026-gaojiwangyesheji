// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const express = require('express');
const rongUserController = require('../controllers/rong_user_controller');
const rongAuth = require('../middlewares/rong_auth');

const rongUserRoute = express.Router();

// 用户注册：POST /api/rong/user/register
rongUserRoute.post('/register', rongUserController.rongRegister);

// 用户登录：POST /api/rong/user/login
rongUserRoute.post('/login', rongUserController.rongLogin);

// 当前用户信息：GET /api/rong/user/info（需要登录）
rongUserRoute.get('/info', rongAuth, rongUserController.rongInfo);

module.exports = rongUserRoute;

// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const rongUserModel = require('../models/rong_user_model');
const { rongHashPassword, rongVerifyPassword } = require('../utils/rong_password');
const { rongCreateToken } = require('../utils/rong_token');
const { rongNowText } = require('../utils/rong_time');

const RONG_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
const RONG_PHONE_REG = /^1[3-9]\d{9}$/;

const rongUserController = {
  /** POST /api/rong/user/register 用户注册 */
  rongRegister(req, res) {
    const rongBody = req.body || {};
    const rongUsername = String(rongBody.rong_username || '').trim();
    const rongPassword = String(rongBody.rong_password || '');
    const rongNickname = String(rongBody.rong_nickname || '').trim();
    const rongPhone = String(rongBody.rong_phone || '').trim();

    if (!RONG_USERNAME_REG.test(rongUsername)) {
      return res.json({ code: 400, msg: '用户名需为 3-20 位字母、数字或下划线', data: null });
    }

    if (rongPassword.length < 6 || rongPassword.length > 20) {
      return res.json({ code: 400, msg: '密码长度需为 6-20 位', data: null });
    }

    if (!RONG_PHONE_REG.test(rongPhone)) {
      return res.json({ code: 400, msg: '手机号格式不正确', data: null });
    }

    if (rongUserModel.rongFindByUsername(rongUsername)) {
      return res.json({ code: 400, msg: '用户名已存在', data: null });
    }

    const rongId = rongUserModel.rongCreate({
      rong_username: rongUsername,
      rong_password: rongHashPassword(rongPassword),
      rong_nickname: rongNickname || rongUsername,
      rong_phone: rongPhone,
      rong_role: 'user',
      rong_status: 'active',
      rong_created_at: rongNowText()
    });

    res.json({ code: 0, msg: '注册成功', data: { rong_id: rongId, rong_username: rongUsername } });
  },

  /** POST /api/rong/user/login 用户登录 */
  rongLogin(req, res) {
    const rongBody = req.body || {};
    const rongUsername = String(rongBody.rong_username || '').trim();
    const rongPassword = String(rongBody.rong_password || '');

    const rongUser = rongUserModel.rongFindByUsername(rongUsername);
    if (!rongUser || !rongVerifyPassword(rongPassword, rongUser.rong_password)) {
      return res.json({ code: 401, msg: '用户名或密码错误', data: null });
    }

    if (rongUser.rong_status !== 'active') {
      return res.json({ code: 403, msg: '账号已被禁用', data: null });
    }

    res.json({
      code: 0,
      msg: '登录成功',
      data: {
        rong_token: rongCreateToken(rongUser),
        rong_user: {
          rong_id: rongUser.rong_id,
          rong_username: rongUser.rong_username,
          rong_nickname: rongUser.rong_nickname,
          rong_phone: rongUser.rong_phone,
          rong_role: rongUser.rong_role,
          rong_created_at: rongUser.rong_created_at
        }
      }
    });
  },

  /** GET /api/rong/user/info 当前登录用户信息 */
  rongInfo(req, res) {
    const rongUser = rongUserModel.rongFindById(req.rongUser.rong_id);
    if (!rongUser) {
      return res.json({ code: 401, msg: '未登录或登录已过期', data: null });
    }

    res.json({
      code: 0,
      msg: '用户信息获取成功',
      data: {
        rong_id: rongUser.rong_id,
        rong_username: rongUser.rong_username,
        rong_nickname: rongUser.rong_nickname,
        rong_phone: rongUser.rong_phone,
        rong_role: rongUser.rong_role,
        rong_status: rongUser.rong_status,
        rong_created_at: rongUser.rong_created_at
      }
    });
  }
};

module.exports = rongUserController;

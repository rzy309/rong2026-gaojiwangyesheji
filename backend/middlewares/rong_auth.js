// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const { rongVerifyToken } = require('../utils/rong_token');

/**
 * 登录鉴权中间件：校验 Authorization: Bearer <token>
 * 失败统一返回 HTTP 200 + 业务码 401
 */
function rongAuth(req, res, next) {
  const rongHeader = req.headers.authorization || '';
  const rongToken = rongHeader.startsWith('Bearer ') ? rongHeader.slice(7).trim() : '';
  const rongPayload = rongToken ? rongVerifyToken(rongToken) : null;

  if (!rongPayload) {
    return res.json({ code: 401, msg: '未登录或登录已过期', data: null });
  }

  req.rongUser = rongPayload;
  next();
}

/**
 * 管理员鉴权中间件：在登录态基础上校验 rong_role === 'admin'
 * 未登录返回 401；已登录但非管理员返回 403
 */
function rongAdminAuth(req, res, next) {
  rongAuth(req, res, function () {
    if (!req.rongUser || req.rongUser.rong_role !== 'admin') {
      return res.json({ code: 403, msg: '无管理员权限', data: null });
    }
    next();
  });
}

module.exports = rongAuth;
module.exports.rongAdminAuth = rongAdminAuth;

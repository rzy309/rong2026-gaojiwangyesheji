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

module.exports = rongAuth;

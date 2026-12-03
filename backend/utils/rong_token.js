// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const crypto = require('crypto');

// Token 有效期：7 天（毫秒）
const RONG_TOKEN_TTL = 7 * 24 * 60 * 60 * 1000;

/** 读取签名密钥（来自环境变量，禁止写死在业务代码中） */
function rongGetSecret() {
  return process.env.RONG_TOKEN_SECRET || 'rong_blog_default_secret';
}

/** 生成 HMAC-SHA256 签名（base64url） */
function rongSign(rongBody) {
  return crypto.createHmac('sha256', rongGetSecret()).update(rongBody).digest('base64url');
}

/**
 * 创建登录 Token：base64url(payload).签名
 * @param {object} rongUser 用户对象（至少包含 rong_id / rong_username / rong_role）
 * @returns {string}
 */
function rongCreateToken(rongUser) {
  const rongPayload = {
    rong_id: Number(rongUser.rong_id),
    rong_username: rongUser.rong_username,
    rong_role: rongUser.rong_role || 'user',
    exp: Date.now() + RONG_TOKEN_TTL
  };

  const rongBody = Buffer.from(JSON.stringify(rongPayload), 'utf8').toString('base64url');
  return rongBody + '.' + rongSign(rongBody);
}

/**
 * 校验 Token：签名一致且未过期时返回 payload，否则返回 null
 * @param {string} rongToken
 * @returns {object|null}
 */
function rongVerifyToken(rongToken) {
  try {
    if (typeof rongToken !== 'string') {
      return null;
    }

    const rongParts = rongToken.split('.');
    if (rongParts.length !== 2) {
      return null;
    }

    const rongBody = rongParts[0];
    const rongExpected = rongSign(rongBody);
    const rongSigBuf = Buffer.from(rongParts[1], 'utf8');
    const rongExpectedBuf = Buffer.from(rongExpected, 'utf8');

    if (rongSigBuf.length !== rongExpectedBuf.length) {
      return null;
    }

    if (!crypto.timingSafeEqual(rongSigBuf, rongExpectedBuf)) {
      return null;
    }

    const rongPayload = JSON.parse(Buffer.from(rongBody, 'base64url').toString('utf8'));

    if (!rongPayload || typeof rongPayload.exp !== 'number' || rongPayload.exp < Date.now()) {
      return null;
    }

    return rongPayload;
  } catch (rongErr) {
    return null;
  }
}

module.exports = { rongCreateToken, rongVerifyToken };

// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const crypto = require('crypto');

/**
 * 使用 scrypt 加盐哈希密码
 * @param {string} plain 明文密码
 * @returns {string} 形如 salt:hash 的十六进制字符串
 */
function rongHashPassword(plain) {
  const rongSalt = crypto.randomBytes(16).toString('hex');
  const rongHash = crypto.scryptSync(String(plain), rongSalt, 64).toString('hex');
  return rongSalt + ':' + rongHash;
}

/**
 * 校验密码是否与存储的哈希匹配（恒定时间比较）
 * @param {string} plain 明文密码
 * @param {string} stored 数据库中的 salt:hash
 * @returns {boolean}
 */
function rongVerifyPassword(plain, stored) {
  if (typeof stored !== 'string') {
    return false;
  }

  const rongParts = stored.split(':');
  if (rongParts.length !== 2) {
    return false;
  }

  const rongSalt = rongParts[0];
  const rongStoredBuf = Buffer.from(rongParts[1], 'hex');
  const rongInputBuf = crypto.scryptSync(String(plain), rongSalt, 64);

  if (rongStoredBuf.length !== rongInputBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(rongStoredBuf, rongInputBuf);
}

module.exports = { rongHashPassword, rongVerifyPassword };

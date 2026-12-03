// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/** 数字补零 */
function rongPad(rongValue) {
  return String(rongValue).padStart(2, '0');
}

/**
 * 当前时间文本：YYYY-MM-DD HH:mm:ss（本地时区）
 * @returns {string}
 */
function rongNowText() {
  const rongDate = new Date();
  return (
    rongDate.getFullYear() +
    '-' + rongPad(rongDate.getMonth() + 1) +
    '-' + rongPad(rongDate.getDate()) +
    ' ' + rongPad(rongDate.getHours()) +
    ':' + rongPad(rongDate.getMinutes()) +
    ':' + rongPad(rongDate.getSeconds())
  );
}

/**
 * 日期文本：YYYY-MM-DD（本地时区）
 * @param {Date} rongDate
 * @returns {string}
 */
function rongFormatDay(rongDate) {
  return (
    rongDate.getFullYear() +
    '-' + rongPad(rongDate.getMonth() + 1) +
    '-' + rongPad(rongDate.getDate())
  );
}

module.exports = { rongNowText, rongFormatDay };

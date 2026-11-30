// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const { rongDb } = require('../config/rong_db');

const rongPageModel = {
  /** 查询全部页面 */
  rongListAll() {
    return rongDb
      .prepare('SELECT * FROM rong_page ORDER BY rong_id ASC')
      .all();
  },

  /** 按状态查询页面（published / draft） */
  rongListByStatus(rongStatus) {
    return rongDb
      .prepare('SELECT * FROM rong_page WHERE rong_page_status = ? ORDER BY rong_id ASC')
      .all(rongStatus);
  }
};

module.exports = rongPageModel;

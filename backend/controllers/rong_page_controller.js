// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const rongPageModel = require('../models/rong_page_model');

const rongPageController = {
  /** GET /api/rong/page/list 页面列表 */
  rongListPages(req, res) {
    const rongStatus = String(req.query.rong_status || '').trim();
    const rongList = rongStatus
      ? rongPageModel.rongListByStatus(rongStatus)
      : rongPageModel.rongListAll();

    res.json({
      code: 0,
      msg: '页面列表获取成功',
      data: {
        rong_total: rongList.length,
        rong_list: rongList
      }
    });
  }
};

module.exports = rongPageController;

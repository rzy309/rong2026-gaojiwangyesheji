// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const rongCategoryModel = require('../models/rong_category_model');

const rongCategoryController = {
  /** GET /api/rong/category/list 前台分类列表 */
  rongListCategories(req, res) {
    const rongList = rongCategoryModel.rongListWithCount();

    res.json({
      code: 0,
      msg: '分类列表获取成功',
      data: { rong_total: rongList.length, rong_list: rongList }
    });
  }
};

module.exports = rongCategoryController;

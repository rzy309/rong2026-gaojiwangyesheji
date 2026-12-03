// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const rongArticleModel = require('../models/rong_article_model');

/** 解析分页参数 */
function rongParsePage(rongQuery, rongDefaultSize) {
  let rongPage = parseInt(rongQuery.page, 10);
  if (!Number.isFinite(rongPage) || rongPage < 1) {
    rongPage = 1;
  }

  let rongSize = parseInt(rongQuery.size, 10);
  if (!Number.isFinite(rongSize) || rongSize < 1) {
    rongSize = rongDefaultSize;
  }
  if (rongSize > 50) {
    rongSize = 50;
  }

  return { rongPage, rongSize, rongOffset: (rongPage - 1) * rongSize };
}

const rongArticleController = {
  /** GET /api/rong/article/list 前台文章列表 */
  rongListArticles(req, res) {
    const { rongPage, rongSize, rongOffset } = rongParsePage(req.query, 6);
    const rongCategoryId = parseInt(req.query.rong_category_id, 10) || 0;
    const rongSort = req.query.rong_sort === 'hot' ? 'hot' : 'latest';

    const rongTotal = rongArticleModel.rongPublicCount(rongCategoryId);
    const rongList = rongArticleModel.rongPublicList(rongCategoryId, rongSort, rongOffset, rongSize);

    res.json({
      code: 0,
      msg: '文章列表获取成功',
      data: { rong_total: rongTotal, rong_page: rongPage, rong_size: rongSize, rong_list: rongList }
    });
  },

  /** GET /api/rong/article/detail 前台文章详情 */
  rongDetail(req, res) {
    const rongId = parseInt(req.query.id, 10);
    if (!rongId) {
      return res.json({ code: 404, msg: '文章不存在', data: null });
    }

    const rongArticle = rongArticleModel.rongPublicDetail(rongId);
    if (!rongArticle) {
      return res.json({ code: 404, msg: '文章不存在', data: null });
    }

    rongArticleModel.rongIncreaseViews(rongId);
    rongArticle.rong_views = Number(rongArticle.rong_views) + 1;

    res.json({ code: 0, msg: '文章详情获取成功', data: rongArticle });
  },

  /** GET /api/rong/article/search 前台文章搜索 */
  rongSearch(req, res) {
    const rongKeyword = String(req.query.kw || '').trim();
    if (!rongKeyword) {
      return res.json({ code: 400, msg: '搜索关键词不能为空', data: null });
    }

    const { rongPage, rongSize, rongOffset } = rongParsePage(req.query, 6);
    const rongTotal = rongArticleModel.rongSearchCount(rongKeyword);
    const rongList = rongArticleModel.rongSearch(rongKeyword, rongOffset, rongSize);

    res.json({
      code: 0,
      msg: '搜索成功',
      data: {
        rong_kw: rongKeyword,
        rong_total: rongTotal,
        rong_page: rongPage,
        rong_size: rongSize,
        rong_list: rongList
      }
    });
  }
};

module.exports = rongArticleController;

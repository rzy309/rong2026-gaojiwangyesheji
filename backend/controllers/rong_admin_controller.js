// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const rongArticleModel = require('../models/rong_article_model');
const rongCategoryModel = require('../models/rong_category_model');
const rongUserModel = require('../models/rong_user_model');
const rongCommentModel = require('../models/rong_comment_model');
const { rongHashPassword } = require('../utils/rong_password');
const { rongNowText, rongFormatDay } = require('../utils/rong_time');

const RONG_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;

/** 解析分页参数（后台默认 10 条） */
function rongParsePage(rongQuery) {
  let rongPage = parseInt(rongQuery.page, 10);
  if (!Number.isFinite(rongPage) || rongPage < 1) {
    rongPage = 1;
  }

  let rongSize = parseInt(rongQuery.size, 10);
  if (!Number.isFinite(rongSize) || rongSize < 1) {
    rongSize = 10;
  }
  if (rongSize > 50) {
    rongSize = 50;
  }

  return { rongPage, rongSize, rongOffset: (rongPage - 1) * rongSize };
}

/** 取整数字段，非法时使用默认值 */
function rongToInt(rongValue, rongDefault) {
  const rongNumber = parseInt(rongValue, 10);
  return Number.isFinite(rongNumber) && rongNumber >= 0 ? rongNumber : rongDefault;
}

const rongAdminController = {
  /* ==================== 文章管理 ==================== */

  /** GET /api/rong/admin/article/list */
  rongArticleList(req, res) {
    const { rongPage, rongSize, rongOffset } = rongParsePage(req.query);
    const rongKeyword = String(req.query.rong_kw || '').trim();
    const rongCategoryId = parseInt(req.query.rong_category_id, 10) || 0;

    const rongTotal = rongArticleModel.rongAdminCount(rongKeyword, rongCategoryId);
    const rongList = rongArticleModel.rongAdminList(rongKeyword, rongCategoryId, rongOffset, rongSize);

    res.json({
      code: 0,
      msg: '后台文章列表获取成功',
      data: { rong_total: rongTotal, rong_page: rongPage, rong_size: rongSize, rong_list: rongList }
    });
  },

  /** GET /api/rong/admin/article/detail */
  rongArticleDetail(req, res) {
    const rongId = parseInt(req.query.id, 10);
    const rongArticle = rongId ? rongArticleModel.rongAdminDetail(rongId) : null;

    if (!rongArticle) {
      return res.json({ code: 404, msg: '文章不存在', data: null });
    }

    res.json({ code: 0, msg: '文章详情获取成功', data: rongArticle });
  },

  /** POST /api/rong/admin/article/create */
  rongArticleCreate(req, res) {
    const rongBody = req.body || {};
    const rongTitle = String(rongBody.rong_title || '').trim();
    const rongCategoryId = parseInt(rongBody.rong_category_id, 10);

    if (!rongTitle) {
      return res.json({ code: 400, msg: '文章标题不能为空', data: null });
    }

    if (!rongCategoryId || !rongCategoryModel.rongFindById(rongCategoryId)) {
      return res.json({ code: 400, msg: '文章分类不存在', data: null });
    }

    const rongNow = rongNowText();
    const rongId = rongArticleModel.rongCreate({
      rong_title: rongTitle,
      rong_summary: String(rongBody.rong_summary || ''),
      rong_content: String(rongBody.rong_content || ''),
      rong_cover: String(rongBody.rong_cover || ''),
      rong_category_id: rongCategoryId,
      rong_author: String(rongBody.rong_author || '荣子祎'),
      rong_tags: String(rongBody.rong_tags || ''),
      rong_views: rongToInt(rongBody.rong_views, 0),
      rong_likes: rongToInt(rongBody.rong_likes, 0),
      rong_status: String(rongBody.rong_status || 'published'),
      rong_created_at: rongNow,
      rong_updated_at: rongNow
    });

    res.json({ code: 0, msg: '文章创建成功', data: { rong_id: rongId } });
  },

  /** POST /api/rong/admin/article/update */
  rongArticleUpdate(req, res) {
    const rongBody = req.body || {};
    const rongId = parseInt(rongBody.rong_id, 10);
    const rongExist = rongId ? rongArticleModel.rongAdminDetail(rongId) : null;

    if (!rongExist) {
      return res.json({ code: 404, msg: '文章不存在', data: null });
    }

    const rongTitle = rongBody.rong_title !== undefined ? String(rongBody.rong_title).trim() : rongExist.rong_title;
    if (!rongTitle) {
      return res.json({ code: 400, msg: '文章标题不能为空', data: null });
    }

    const rongCategoryId = rongBody.rong_category_id !== undefined
      ? parseInt(rongBody.rong_category_id, 10)
      : rongExist.rong_category_id;

    if (!rongCategoryId || !rongCategoryModel.rongFindById(rongCategoryId)) {
      return res.json({ code: 400, msg: '文章分类不存在', data: null });
    }

    rongArticleModel.rongUpdate({
      rong_id: rongId,
      rong_title: rongTitle,
      rong_summary: rongBody.rong_summary !== undefined ? String(rongBody.rong_summary) : rongExist.rong_summary,
      rong_content: rongBody.rong_content !== undefined ? String(rongBody.rong_content) : rongExist.rong_content,
      rong_cover: rongBody.rong_cover !== undefined ? String(rongBody.rong_cover) : rongExist.rong_cover,
      rong_category_id: rongCategoryId,
      rong_author: rongBody.rong_author !== undefined ? String(rongBody.rong_author) : rongExist.rong_author,
      rong_tags: rongBody.rong_tags !== undefined ? String(rongBody.rong_tags) : rongExist.rong_tags,
      rong_views: rongBody.rong_views !== undefined ? rongToInt(rongBody.rong_views, rongExist.rong_views) : rongExist.rong_views,
      rong_likes: rongBody.rong_likes !== undefined ? rongToInt(rongBody.rong_likes, rongExist.rong_likes) : rongExist.rong_likes,
      rong_status: rongBody.rong_status !== undefined ? String(rongBody.rong_status) : rongExist.rong_status,
      rong_updated_at: rongNowText()
    });

    res.json({ code: 0, msg: '文章更新成功', data: { rong_id: rongId } });
  },

  /** POST /api/rong/admin/article/delete */
  rongArticleDelete(req, res) {
    const rongId = parseInt((req.body || {}).rong_id, 10);
    const rongExist = rongId ? rongArticleModel.rongAdminDetail(rongId) : null;

    if (!rongExist) {
      return res.json({ code: 404, msg: '文章不存在', data: null });
    }

    rongArticleModel.rongDelete(rongId);
    res.json({ code: 0, msg: '文章删除成功', data: { rong_id: rongId } });
  },

  /* ==================== 分类管理 ==================== */

  /** GET /api/rong/admin/category/list */
  rongCategoryList(req, res) {
    const { rongPage, rongSize, rongOffset } = rongParsePage(req.query);
    const rongKeyword = String(req.query.rong_kw || '').trim();

    const rongTotal = rongCategoryModel.rongAdminCount(rongKeyword);
    const rongList = rongCategoryModel.rongAdminList(rongKeyword, rongOffset, rongSize);

    res.json({
      code: 0,
      msg: '后台分类列表获取成功',
      data: { rong_total: rongTotal, rong_page: rongPage, rong_size: rongSize, rong_list: rongList }
    });
  },

  /** POST /api/rong/admin/category/create */
  rongCategoryCreate(req, res) {
    const rongBody = req.body || {};
    const rongName = String(rongBody.rong_name || '').trim();

    if (!rongName) {
      return res.json({ code: 400, msg: '分类名称不能为空', data: null });
    }

    if (rongCategoryModel.rongFindByName(rongName)) {
      return res.json({ code: 400, msg: '分类名称已存在', data: null });
    }

    const rongId = rongCategoryModel.rongCreate({
      rong_name: rongName,
      rong_slug: String(rongBody.rong_slug || '').trim(),
      rong_desc: String(rongBody.rong_desc || ''),
      rong_sort: rongToInt(rongBody.rong_sort, 0),
      rong_created_at: rongNowText()
    });

    res.json({ code: 0, msg: '分类创建成功', data: { rong_id: rongId } });
  },

  /** POST /api/rong/admin/category/update */
  rongCategoryUpdate(req, res) {
    const rongBody = req.body || {};
    const rongId = parseInt(rongBody.rong_id, 10);
    const rongExist = rongId ? rongCategoryModel.rongFindById(rongId) : null;

    if (!rongExist) {
      return res.json({ code: 404, msg: '分类不存在', data: null });
    }

    const rongName = rongBody.rong_name !== undefined ? String(rongBody.rong_name).trim() : rongExist.rong_name;
    if (!rongName) {
      return res.json({ code: 400, msg: '分类名称不能为空', data: null });
    }

    const rongDuplicate = rongCategoryModel.rongFindByName(rongName);
    if (rongDuplicate && rongDuplicate.rong_id !== rongId) {
      return res.json({ code: 400, msg: '分类名称已存在', data: null });
    }

    rongCategoryModel.rongUpdate({
      rong_id: rongId,
      rong_name: rongName,
      rong_slug: rongBody.rong_slug !== undefined ? String(rongBody.rong_slug) : rongExist.rong_slug,
      rong_desc: rongBody.rong_desc !== undefined ? String(rongBody.rong_desc) : rongExist.rong_desc,
      rong_sort: rongBody.rong_sort !== undefined ? rongToInt(rongBody.rong_sort, rongExist.rong_sort) : rongExist.rong_sort
    });

    res.json({ code: 0, msg: '分类更新成功', data: { rong_id: rongId } });
  },

  /** POST /api/rong/admin/category/delete */
  rongCategoryDelete(req, res) {
    const rongId = parseInt((req.body || {}).rong_id, 10);
    const rongExist = rongId ? rongCategoryModel.rongFindById(rongId) : null;

    if (!rongExist) {
      return res.json({ code: 404, msg: '分类不存在', data: null });
    }

    rongCategoryModel.rongDelete(rongId);
    res.json({ code: 0, msg: '分类删除成功', data: { rong_id: rongId } });
  },

  /* ==================== 用户管理 ==================== */

  /** GET /api/rong/admin/user/list */
  rongUserList(req, res) {
    const { rongPage, rongSize, rongOffset } = rongParsePage(req.query);
    const rongKeyword = String(req.query.rong_kw || '').trim();

    const rongTotal = rongUserModel.rongAdminCount(rongKeyword);
    const rongList = rongUserModel.rongAdminList(rongKeyword, rongOffset, rongSize);

    res.json({
      code: 0,
      msg: '后台用户列表获取成功',
      data: { rong_total: rongTotal, rong_page: rongPage, rong_size: rongSize, rong_list: rongList }
    });
  },

  /** POST /api/rong/admin/user/create */
  rongUserCreate(req, res) {
    const rongBody = req.body || {};
    const rongUsername = String(rongBody.rong_username || '').trim();
    const rongPassword = String(rongBody.rong_password || '');
    const rongPhone = String(rongBody.rong_phone || '').trim();

    if (!RONG_USERNAME_REG.test(rongUsername)) {
      return res.json({ code: 400, msg: '用户名需为 3-20 位字母、数字或下划线', data: null });
    }

    if (rongPassword.length < 6 || rongPassword.length > 20) {
      return res.json({ code: 400, msg: '密码长度需为 6-20 位', data: null });
    }

    if (rongPhone && !/^1[3-9]\d{9}$/.test(rongPhone)) {
      return res.json({ code: 400, msg: '手机号格式不正确', data: null });
    }

    if (rongUserModel.rongFindByUsername(rongUsername)) {
      return res.json({ code: 400, msg: '用户名已存在', data: null });
    }

    const rongId = rongUserModel.rongCreate({
      rong_username: rongUsername,
      rong_password: rongHashPassword(rongPassword),
      rong_nickname: String(rongBody.rong_nickname || '').trim() || rongUsername,
      rong_phone: rongPhone,
      rong_role: String(rongBody.rong_role || 'user'),
      rong_status: String(rongBody.rong_status || 'active'),
      rong_created_at: rongNowText()
    });

    res.json({ code: 0, msg: '用户创建成功', data: { rong_id: rongId } });
  },

  /** POST /api/rong/admin/user/update */
  rongUserUpdate(req, res) {
    const rongBody = req.body || {};
    const rongId = parseInt(rongBody.rong_id, 10);
    const rongExist = rongId ? rongUserModel.rongFindById(rongId) : null;

    if (!rongExist) {
      return res.json({ code: 404, msg: '用户不存在', data: null });
    }

    let rongPasswordHash = rongExist.rong_password;
    if (rongBody.rong_password !== undefined && String(rongBody.rong_password) !== '') {
      const rongPassword = String(rongBody.rong_password);
      if (rongPassword.length < 6 || rongPassword.length > 20) {
        return res.json({ code: 400, msg: '密码长度需为 6-20 位', data: null });
      }
      rongPasswordHash = rongHashPassword(rongPassword);
    }

    const rongPhone = rongBody.rong_phone !== undefined ? String(rongBody.rong_phone).trim() : rongExist.rong_phone;
    if (rongPhone && !/^1[3-9]\d{9}$/.test(rongPhone)) {
      return res.json({ code: 400, msg: '手机号格式不正确', data: null });
    }

    rongUserModel.rongUpdate({
      rong_id: rongId,
      rong_password: rongPasswordHash,
      rong_nickname: rongBody.rong_nickname !== undefined ? String(rongBody.rong_nickname) : rongExist.rong_nickname,
      rong_phone: rongPhone,
      rong_role: rongBody.rong_role !== undefined ? String(rongBody.rong_role) : rongExist.rong_role,
      rong_status: rongBody.rong_status !== undefined ? String(rongBody.rong_status) : rongExist.rong_status
    });

    res.json({ code: 0, msg: '用户更新成功', data: { rong_id: rongId } });
  },

  /** POST /api/rong/admin/user/delete */
  rongUserDelete(req, res) {
    const rongId = parseInt((req.body || {}).rong_id, 10);

    if (rongId === Number(req.rongUser.rong_id)) {
      return res.json({ code: 400, msg: '不能删除当前登录账号', data: null });
    }

    const rongExist = rongId ? rongUserModel.rongFindById(rongId) : null;
    if (!rongExist) {
      return res.json({ code: 404, msg: '用户不存在', data: null });
    }

    rongUserModel.rongDelete(rongId);
    res.json({ code: 0, msg: '用户删除成功', data: { rong_id: rongId } });
  },

  /* ==================== 评论管理 ==================== */

  /** GET /api/rong/admin/comment/list */
  rongCommentList(req, res) {
    const { rongPage, rongSize, rongOffset } = rongParsePage(req.query);
    const rongKeyword = String(req.query.rong_kw || '').trim();
    const rongStatus = String(req.query.rong_status || '').trim();

    const rongTotal = rongCommentModel.rongAdminCount(rongKeyword, rongStatus);
    const rongList = rongCommentModel.rongAdminList(rongKeyword, rongStatus, rongOffset, rongSize);

    res.json({
      code: 0,
      msg: '后台评论列表获取成功',
      data: { rong_total: rongTotal, rong_page: rongPage, rong_size: rongSize, rong_list: rongList }
    });
  },

  /** POST /api/rong/admin/comment/update */
  rongCommentUpdate(req, res) {
    const rongBody = req.body || {};
    const rongId = parseInt(rongBody.rong_id, 10);
    const rongExist = rongId ? rongCommentModel.rongFindById(rongId) : null;

    if (!rongExist) {
      return res.json({ code: 404, msg: '评论不存在', data: null });
    }

    const rongContent = rongBody.rong_content !== undefined ? String(rongBody.rong_content).trim() : rongExist.rong_content;
    if (!rongContent) {
      return res.json({ code: 400, msg: '评论内容不能为空', data: null });
    }

    rongCommentModel.rongUpdate({
      rong_id: rongId,
      rong_status: rongBody.rong_status !== undefined ? String(rongBody.rong_status) : rongExist.rong_status,
      rong_content: rongContent
    });

    res.json({ code: 0, msg: '评论更新成功', data: { rong_id: rongId } });
  },

  /** POST /api/rong/admin/comment/delete */
  rongCommentDelete(req, res) {
    const rongId = parseInt((req.body || {}).rong_id, 10);
    const rongExist = rongId ? rongCommentModel.rongFindById(rongId) : null;

    if (!rongExist) {
      return res.json({ code: 404, msg: '评论不存在', data: null });
    }

    rongCommentModel.rongDelete(rongId);
    res.json({ code: 0, msg: '评论删除成功', data: { rong_id: rongId } });
  },

  /* ==================== 数据统计 ==================== */

  /** GET /api/rong/admin/stat/overview */
  rongStatOverview(req, res) {
    const rongCategoryStat = rongArticleModel.rongCategoryStat();

    // 最近 7 天（含今天）每天新增文章数，无数据补 0
    const rongDayList = [];
    const rongToday = new Date();
    for (let rongIndex = 6; rongIndex >= 0; rongIndex -= 1) {
      const rongDay = new Date(rongToday.getFullYear(), rongToday.getMonth(), rongToday.getDate() - rongIndex);
      rongDayList.push(rongFormatDay(rongDay));
    }

    const rongRows = rongArticleModel.rongCountByDay(rongDayList[0], rongDayList[rongDayList.length - 1]);
    const rongDayMap = {};
    for (const rongRow of rongRows) {
      rongDayMap[rongRow.rong_date] = rongRow.rong_count;
    }

    const rongRecentStat = rongDayList.map((rongDay) => ({
      rong_date: rongDay.slice(5),
      rong_count: rongDayMap[rongDay] || 0
    }));

    res.json({
      code: 0,
      msg: '统计数据获取成功',
      data: {
        rong_total_article: rongArticleModel.rongAdminCount('', 0),
        rong_total_category: rongCategoryModel.rongCount(),
        rong_total_user: rongUserModel.rongCount(),
        rong_total_comment: rongCommentModel.rongCount(),
        rong_total_views: rongArticleModel.rongTotalViews(),
        rong_category_stat: rongCategoryStat,
        rong_recent_stat: rongRecentStat
      }
    });
  }
};

module.exports = rongAdminController;

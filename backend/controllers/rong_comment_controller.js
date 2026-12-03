// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const rongCommentModel = require('../models/rong_comment_model');
const { rongNowText } = require('../utils/rong_time');

const rongCommentController = {
  /** GET /api/rong/article/comments 文章评论列表（仅 approved） */
  rongListArticleComments(req, res) {
    const rongArticleId = parseInt(req.query.rong_article_id, 10);
    if (!rongArticleId) {
      return res.json({ code: 400, msg: '文章ID不能为空', data: null });
    }

    const rongList = rongCommentModel.rongListApproved(rongArticleId);

    res.json({
      code: 0,
      msg: '评论列表获取成功',
      data: { rong_total: rongList.length, rong_list: rongList }
    });
  },

  /** POST /api/rong/comment/add 提交评论 */
  rongAddComment(req, res) {
    const rongBody = req.body || {};
    const rongArticleId = parseInt(rongBody.rong_article_id, 10);
    const rongNickname = String(rongBody.rong_nickname || '').trim();
    const rongContent = String(rongBody.rong_content || '').trim();

    if (!rongArticleId || !rongNickname || !rongContent) {
      return res.json({ code: 400, msg: '文章ID、昵称和评论内容不能为空', data: null });
    }

    const rongId = rongCommentModel.rongCreate({
      rong_article_id: rongArticleId,
      rong_user_id: 0,
      rong_nickname: rongNickname,
      rong_content: rongContent,
      rong_status: 'pending',
      rong_created_at: rongNowText()
    });

    res.json({ code: 0, msg: '评论已提交，待审核', data: { rong_id: rongId } });
  }
};

module.exports = rongCommentController;

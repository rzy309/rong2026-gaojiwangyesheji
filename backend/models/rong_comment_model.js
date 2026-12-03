// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const { rongDb } = require('../config/rong_db');

const rongCommentModel = {
  /** 某篇文章已通过审核的评论 */
  rongListApproved(rongArticleId) {
    return rongDb
      .prepare(`
        SELECT rong_id, rong_nickname, rong_content, rong_created_at
        FROM rong_comment
        WHERE rong_article_id = ? AND rong_status = 'approved'
        ORDER BY rong_created_at ASC, rong_id ASC
      `)
      .all(rongArticleId);
  },

  /** 新增评论 */
  rongCreate(rongData) {
    const rongResult = rongDb
      .prepare(`
        INSERT INTO rong_comment
          (rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .run(
        rongData.rong_article_id,
        rongData.rong_user_id,
        rongData.rong_nickname,
        rongData.rong_content,
        rongData.rong_status,
        rongData.rong_created_at
      );

    return Number(rongResult.lastInsertRowid);
  },

  /** 后台评论列表 */
  rongAdminList(rongKeyword, rongStatus, rongOffset, rongSize) {
    const rongWhere = ['1 = 1'];
    const rongParams = [];

    if (rongKeyword) {
      const rongLike = '%' + rongKeyword + '%';
      rongWhere.push('(k.rong_nickname LIKE ? OR k.rong_content LIKE ?)');
      rongParams.push(rongLike, rongLike);
    }

    if (rongStatus) {
      rongWhere.push('k.rong_status = ?');
      rongParams.push(rongStatus);
    }

    return rongDb
      .prepare(`
        SELECT
          k.rong_id, k.rong_article_id, k.rong_user_id, k.rong_nickname, k.rong_content,
          k.rong_status, k.rong_created_at, a.rong_title
        FROM rong_comment k
        LEFT JOIN rong_article a ON a.rong_id = k.rong_article_id
        WHERE ${rongWhere.join(' AND ')}
        ORDER BY k.rong_created_at DESC, k.rong_id DESC
        LIMIT ? OFFSET ?
      `)
      .all(...rongParams, rongSize, rongOffset);
  },

  /** 后台评论总数 */
  rongAdminCount(rongKeyword, rongStatus) {
    const rongWhere = ['1 = 1'];
    const rongParams = [];

    if (rongKeyword) {
      const rongLike = '%' + rongKeyword + '%';
      rongWhere.push('(rong_nickname LIKE ? OR rong_content LIKE ?)');
      rongParams.push(rongLike, rongLike);
    }

    if (rongStatus) {
      rongWhere.push('rong_status = ?');
      rongParams.push(rongStatus);
    }

    return rongDb
      .prepare(`SELECT COUNT(*) AS rong_total FROM rong_comment WHERE ${rongWhere.join(' AND ')}`)
      .get(...rongParams).rong_total;
  },

  /** 按 id 查询 */
  rongFindById(rongId) {
    return rongDb.prepare('SELECT * FROM rong_comment WHERE rong_id = ?').get(rongId);
  },

  /** 评论总数 */
  rongCount() {
    return rongDb.prepare('SELECT COUNT(*) AS rong_total FROM rong_comment').get().rong_total;
  },

  /** 更新评论状态与内容 */
  rongUpdate(rongData) {
    return rongDb
      .prepare('UPDATE rong_comment SET rong_status = ?, rong_content = ? WHERE rong_id = ?')
      .run(rongData.rong_status, rongData.rong_content, rongData.rong_id).changes;
  },

  /** 删除评论 */
  rongDelete(rongId) {
    return rongDb.prepare('DELETE FROM rong_comment WHERE rong_id = ?').run(rongId).changes;
  }
};

module.exports = rongCommentModel;

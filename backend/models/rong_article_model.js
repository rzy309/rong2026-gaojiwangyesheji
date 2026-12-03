// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const { rongDb } = require('../config/rong_db');

// 列表查询公共字段（不含正文）
const RONG_LIST_FIELDS = `
  a.rong_id, a.rong_title, a.rong_summary, a.rong_cover, a.rong_category_id,
  c.rong_name AS rong_category_name, a.rong_author, a.rong_tags,
  a.rong_views, a.rong_likes, a.rong_status, a.rong_created_at, a.rong_updated_at
`;

const rongArticleModel = {
  /** 前台文章列表（仅 published） */
  rongPublicList(rongCategoryId, rongSort, rongOffset, rongSize) {
    const rongWhere = ["a.rong_status = 'published'"];
    const rongParams = [];

    if (rongCategoryId) {
      rongWhere.push('a.rong_category_id = ?');
      rongParams.push(rongCategoryId);
    }

    const rongOrder = rongSort === 'hot'
      ? 'a.rong_views DESC, a.rong_id DESC'
      : 'a.rong_created_at DESC, a.rong_id DESC';

    const rongSql = `
      SELECT ${RONG_LIST_FIELDS}
      FROM rong_article a
      LEFT JOIN rong_category c ON c.rong_id = a.rong_category_id
      WHERE ${rongWhere.join(' AND ')}
      ORDER BY ${rongOrder}
      LIMIT ? OFFSET ?
    `;

    return rongDb.prepare(rongSql).all(...rongParams, rongSize, rongOffset);
  },

  /** 前台文章总数（仅 published） */
  rongPublicCount(rongCategoryId) {
    const rongWhere = ["rong_status = 'published'"];
    const rongParams = [];

    if (rongCategoryId) {
      rongWhere.push('rong_category_id = ?');
      rongParams.push(rongCategoryId);
    }

    const rongRow = rongDb
      .prepare(`SELECT COUNT(*) AS rong_total FROM rong_article WHERE ${rongWhere.join(' AND ')}`)
      .get(...rongParams);

    return rongRow.rong_total;
  },

  /** 前台文章详情（仅 published，含正文） */
  rongPublicDetail(rongId) {
    return rongDb
      .prepare(`
        SELECT a.*, c.rong_name AS rong_category_name
        FROM rong_article a
        LEFT JOIN rong_category c ON c.rong_id = a.rong_category_id
        WHERE a.rong_id = ? AND a.rong_status = 'published'
      `)
      .get(rongId);
  },

  /** 浏览量 +1 */
  rongIncreaseViews(rongId) {
    rongDb.prepare('UPDATE rong_article SET rong_views = rong_views + 1 WHERE rong_id = ?').run(rongId);
  },

  /** 搜索文章（仅 published） */
  rongSearch(rongKeyword, rongOffset, rongSize) {
    const rongLike = '%' + rongKeyword + '%';
    return rongDb
      .prepare(`
        SELECT ${RONG_LIST_FIELDS}
        FROM rong_article a
        LEFT JOIN rong_category c ON c.rong_id = a.rong_category_id
        WHERE a.rong_status = 'published'
          AND (a.rong_title LIKE ? OR a.rong_summary LIKE ? OR a.rong_content LIKE ?)
        ORDER BY a.rong_created_at DESC, a.rong_id DESC
        LIMIT ? OFFSET ?
      `)
      .all(rongLike, rongLike, rongLike, rongSize, rongOffset);
  },

  /** 搜索结果总数（仅 published） */
  rongSearchCount(rongKeyword) {
    const rongLike = '%' + rongKeyword + '%';
    const rongRow = rongDb
      .prepare(`
        SELECT COUNT(*) AS rong_total
        FROM rong_article
        WHERE rong_status = 'published'
          AND (rong_title LIKE ? OR rong_summary LIKE ? OR rong_content LIKE ?)
      `)
      .get(rongLike, rongLike, rongLike);

    return rongRow.rong_total;
  },

  /** 后台文章列表（全部状态） */
  rongAdminList(rongKeyword, rongCategoryId, rongOffset, rongSize) {
    const rongWhere = ['1 = 1'];
    const rongParams = [];

    if (rongKeyword) {
      const rongLike = '%' + rongKeyword + '%';
      rongWhere.push('(a.rong_title LIKE ? OR a.rong_summary LIKE ? OR a.rong_author LIKE ?)');
      rongParams.push(rongLike, rongLike, rongLike);
    }

    if (rongCategoryId) {
      rongWhere.push('a.rong_category_id = ?');
      rongParams.push(rongCategoryId);
    }

    const rongSql = `
      SELECT ${RONG_LIST_FIELDS}
      FROM rong_article a
      LEFT JOIN rong_category c ON c.rong_id = a.rong_category_id
      WHERE ${rongWhere.join(' AND ')}
      ORDER BY a.rong_created_at DESC, a.rong_id DESC
      LIMIT ? OFFSET ?
    `;

    return rongDb.prepare(rongSql).all(...rongParams, rongSize, rongOffset);
  },

  /** 后台文章总数 */
  rongAdminCount(rongKeyword, rongCategoryId) {
    const rongWhere = ['1 = 1'];
    const rongParams = [];

    if (rongKeyword) {
      const rongLike = '%' + rongKeyword + '%';
      rongWhere.push('(rong_title LIKE ? OR rong_summary LIKE ? OR rong_author LIKE ?)');
      rongParams.push(rongLike, rongLike, rongLike);
    }

    if (rongCategoryId) {
      rongWhere.push('rong_category_id = ?');
      rongParams.push(rongCategoryId);
    }

    const rongRow = rongDb
      .prepare(`SELECT COUNT(*) AS rong_total FROM rong_article WHERE ${rongWhere.join(' AND ')}`)
      .get(...rongParams);

    return rongRow.rong_total;
  },

  /** 后台文章详情（含正文） */
  rongAdminDetail(rongId) {
    return rongDb
      .prepare(`
        SELECT a.*, c.rong_name AS rong_category_name
        FROM rong_article a
        LEFT JOIN rong_category c ON c.rong_id = a.rong_category_id
        WHERE a.rong_id = ?
      `)
      .get(rongId);
  },

  /** 新增文章 */
  rongCreate(rongData) {
    const rongResult = rongDb
      .prepare(`
        INSERT INTO rong_article
          (rong_title, rong_summary, rong_content, rong_cover, rong_category_id,
           rong_author, rong_tags, rong_views, rong_likes, rong_status,
           rong_created_at, rong_updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        rongData.rong_title,
        rongData.rong_summary,
        rongData.rong_content,
        rongData.rong_cover,
        rongData.rong_category_id,
        rongData.rong_author,
        rongData.rong_tags,
        rongData.rong_views,
        rongData.rong_likes,
        rongData.rong_status,
        rongData.rong_created_at,
        rongData.rong_updated_at
      );

    return Number(rongResult.lastInsertRowid);
  },

  /** 更新文章（全字段覆盖） */
  rongUpdate(rongData) {
    const rongResult = rongDb
      .prepare(`
        UPDATE rong_article SET
          rong_title = ?,
          rong_summary = ?,
          rong_content = ?,
          rong_cover = ?,
          rong_category_id = ?,
          rong_author = ?,
          rong_tags = ?,
          rong_views = ?,
          rong_likes = ?,
          rong_status = ?,
          rong_updated_at = ?
        WHERE rong_id = ?
      `)
      .run(
        rongData.rong_title,
        rongData.rong_summary,
        rongData.rong_content,
        rongData.rong_cover,
        rongData.rong_category_id,
        rongData.rong_author,
        rongData.rong_tags,
        rongData.rong_views,
        rongData.rong_likes,
        rongData.rong_status,
        rongData.rong_updated_at,
        rongData.rong_id
      );

    return rongResult.changes;
  },

  /** 删除文章 */
  rongDelete(rongId) {
    return rongDb.prepare('DELETE FROM rong_article WHERE rong_id = ?').run(rongId).changes;
  },

  /** 总浏览量 */
  rongTotalViews() {
    return rongDb.prepare('SELECT COALESCE(SUM(rong_views), 0) AS rong_total FROM rong_article').get().rong_total;
  },

  /** 分类文章数统计 */
  rongCategoryStat() {
    return rongDb
      .prepare(`
        SELECT c.rong_id, c.rong_name, COUNT(a.rong_id) AS rong_count
        FROM rong_category c
        LEFT JOIN rong_article a ON a.rong_category_id = c.rong_id
        GROUP BY c.rong_id, c.rong_name
        ORDER BY c.rong_sort ASC, c.rong_id ASC
      `)
      .all();
  },

  /** 指定日期区间内每天新增文章数 */
  rongCountByDay(rongStartDay, rongEndDay) {
    return rongDb
      .prepare(`
        SELECT SUBSTR(rong_created_at, 1, 10) AS rong_date, COUNT(*) AS rong_count
        FROM rong_article
        WHERE SUBSTR(rong_created_at, 1, 10) >= ? AND SUBSTR(rong_created_at, 1, 10) <= ?
        GROUP BY rong_date
      `)
      .all(rongStartDay, rongEndDay);
  }
};

module.exports = rongArticleModel;

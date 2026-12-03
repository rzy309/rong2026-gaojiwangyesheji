// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const { rongDb } = require('../config/rong_db');

const rongCategoryModel = {
  /** 前台分类列表（含已发布文章数） */
  rongListWithCount() {
    return rongDb
      .prepare(`
        SELECT
          c.rong_id, c.rong_name, c.rong_slug, c.rong_desc, c.rong_sort,
          (
            SELECT COUNT(*) FROM rong_article a
            WHERE a.rong_category_id = c.rong_id AND a.rong_status = 'published'
          ) AS rong_article_count
        FROM rong_category c
        ORDER BY c.rong_sort ASC, c.rong_id ASC
      `)
      .all();
  },

  /** 后台分类列表（含全部状态文章数） */
  rongAdminList(rongKeyword, rongOffset, rongSize) {
    const rongWhere = ['1 = 1'];
    const rongParams = [];

    if (rongKeyword) {
      const rongLike = '%' + rongKeyword + '%';
      rongWhere.push('(c.rong_name LIKE ? OR c.rong_slug LIKE ? OR c.rong_desc LIKE ?)');
      rongParams.push(rongLike, rongLike, rongLike);
    }

    return rongDb
      .prepare(`
        SELECT
          c.rong_id, c.rong_name, c.rong_slug, c.rong_desc, c.rong_sort, c.rong_created_at,
          (
            SELECT COUNT(*) FROM rong_article a WHERE a.rong_category_id = c.rong_id
          ) AS rong_article_count
        FROM rong_category c
        WHERE ${rongWhere.join(' AND ')}
        ORDER BY c.rong_sort ASC, c.rong_id ASC
        LIMIT ? OFFSET ?
      `)
      .all(...rongParams, rongSize, rongOffset);
  },

  /** 后台分类总数 */
  rongAdminCount(rongKeyword) {
    const rongWhere = ['1 = 1'];
    const rongParams = [];

    if (rongKeyword) {
      const rongLike = '%' + rongKeyword + '%';
      rongWhere.push('(rong_name LIKE ? OR rong_slug LIKE ? OR rong_desc LIKE ?)');
      rongParams.push(rongLike, rongLike, rongLike);
    }

    return rongDb
      .prepare(`SELECT COUNT(*) AS rong_total FROM rong_category WHERE ${rongWhere.join(' AND ')}`)
      .get(...rongParams).rong_total;
  },

  /** 按 id 查询 */
  rongFindById(rongId) {
    return rongDb.prepare('SELECT * FROM rong_category WHERE rong_id = ?').get(rongId);
  },

  /** 按名称查询 */
  rongFindByName(rongName) {
    return rongDb.prepare('SELECT * FROM rong_category WHERE rong_name = ?').get(rongName);
  },

  /** 分类总数 */
  rongCount() {
    return rongDb.prepare('SELECT COUNT(*) AS rong_total FROM rong_category').get().rong_total;
  },

  /** 新增分类 */
  rongCreate(rongData) {
    const rongResult = rongDb
      .prepare(`
        INSERT INTO rong_category (rong_name, rong_slug, rong_desc, rong_sort, rong_created_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(
        rongData.rong_name,
        rongData.rong_slug,
        rongData.rong_desc,
        rongData.rong_sort,
        rongData.rong_created_at
      );

    return Number(rongResult.lastInsertRowid);
  },

  /** 更新分类（全字段覆盖） */
  rongUpdate(rongData) {
    return rongDb
      .prepare(`
        UPDATE rong_category SET
          rong_name = ?, rong_slug = ?, rong_desc = ?, rong_sort = ?
        WHERE rong_id = ?
      `)
      .run(
        rongData.rong_name,
        rongData.rong_slug,
        rongData.rong_desc,
        rongData.rong_sort,
        rongData.rong_id
      ).changes;
  },

  /** 删除分类 */
  rongDelete(rongId) {
    return rongDb.prepare('DELETE FROM rong_category WHERE rong_id = ?').run(rongId).changes;
  }
};

module.exports = rongCategoryModel;

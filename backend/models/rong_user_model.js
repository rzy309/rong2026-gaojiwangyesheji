// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const { rongDb } = require('../config/rong_db');

const rongUserModel = {
  /** 按用户名查询（登录用） */
  rongFindByUsername(rongUsername) {
    return rongDb.prepare('SELECT * FROM rong_user WHERE rong_username = ?').get(rongUsername);
  },

  /** 按 id 查询 */
  rongFindById(rongId) {
    return rongDb.prepare('SELECT * FROM rong_user WHERE rong_id = ?').get(rongId);
  },

  /** 后台用户列表（不返回密码） */
  rongAdminList(rongKeyword, rongOffset, rongSize) {
    const rongWhere = ['1 = 1'];
    const rongParams = [];

    if (rongKeyword) {
      const rongLike = '%' + rongKeyword + '%';
      rongWhere.push('(rong_username LIKE ? OR rong_nickname LIKE ? OR rong_phone LIKE ?)');
      rongParams.push(rongLike, rongLike, rongLike);
    }

    return rongDb
      .prepare(`
        SELECT rong_id, rong_username, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at
        FROM rong_user
        WHERE ${rongWhere.join(' AND ')}
        ORDER BY rong_id ASC
        LIMIT ? OFFSET ?
      `)
      .all(...rongParams, rongSize, rongOffset);
  },

  /** 后台用户总数 */
  rongAdminCount(rongKeyword) {
    const rongWhere = ['1 = 1'];
    const rongParams = [];

    if (rongKeyword) {
      const rongLike = '%' + rongKeyword + '%';
      rongWhere.push('(rong_username LIKE ? OR rong_nickname LIKE ? OR rong_phone LIKE ?)');
      rongParams.push(rongLike, rongLike, rongLike);
    }

    return rongDb
      .prepare(`SELECT COUNT(*) AS rong_total FROM rong_user WHERE ${rongWhere.join(' AND ')}`)
      .get(...rongParams).rong_total;
  },

  /** 用户总数 */
  rongCount() {
    return rongDb.prepare('SELECT COUNT(*) AS rong_total FROM rong_user').get().rong_total;
  },

  /** 新增用户 */
  rongCreate(rongData) {
    const rongResult = rongDb
      .prepare(`
        INSERT INTO rong_user
          (rong_username, rong_password, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        rongData.rong_username,
        rongData.rong_password,
        rongData.rong_nickname,
        rongData.rong_phone,
        rongData.rong_role,
        rongData.rong_status,
        rongData.rong_created_at
      );

    return Number(rongResult.lastInsertRowid);
  },

  /** 更新用户（密码由调用方决定是否覆盖） */
  rongUpdate(rongData) {
    return rongDb
      .prepare(`
        UPDATE rong_user SET
          rong_password = ?,
          rong_nickname = ?,
          rong_phone = ?,
          rong_role = ?,
          rong_status = ?
        WHERE rong_id = ?
      `)
      .run(
        rongData.rong_password,
        rongData.rong_nickname,
        rongData.rong_phone,
        rongData.rong_role,
        rongData.rong_status,
        rongData.rong_id
      ).changes;
  },

  /** 删除用户 */
  rongDelete(rongId) {
    return rongDb.prepare('DELETE FROM rong_user WHERE rong_id = ?').run(rongId).changes;
  }
};

module.exports = rongUserModel;

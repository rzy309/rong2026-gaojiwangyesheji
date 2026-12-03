// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const path = require('path');
const { rongDb, rongDbFile, rongDbName } = require('../config/rong_db');

const rongDbController = {
  /** POST /api/rong/db/connect 校验用户名密码并测试 SQLite 连接 */
  rongConnect(req, res) {
    const rongUsername = String((req.body && req.body.rong_username) || '').trim();
    const rongPassword = String((req.body && req.body.rong_password) || '');

    if (!rongUsername || !rongPassword) {
      return res.json({ code: 400, msg: '用户名和密码不能为空', data: null });
    }

    if (rongUsername !== process.env.DB_USER || rongPassword !== process.env.DB_PASSWORD) {
      return res.json({ code: 401, msg: '用户名或密码错误', data: null });
    }

    try {
      const rongTables = rongDb
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
        .all()
        .map((rongRow) => rongRow.name);

      const rongVersion = rongDb.prepare('SELECT sqlite_version() AS rong_version').get().rong_version;

      res.json({
        code: 0,
        msg: 'SQLite 数据库连接成功',
        data: {
          rong_user: rongUsername,
          rong_db_name: rongDbName,
          rong_db_file: path.basename(rongDbFile),
          rong_sqlite_version: rongVersion,
          rong_table_count: rongTables.length,
          rong_tables: rongTables
        }
      });
    } catch (rongErr) {
      console.error('[rong_db_connect_error]', rongErr);
      res.json({ code: 500, msg: '数据库连接异常：' + rongErr.message, data: null });
    }
  }
};

module.exports = rongDbController;

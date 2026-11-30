// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const path = require('path');
const fs = require('fs');

// 加载数据库凭据（backend/.env，已被 .gitignore 排除）
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { DatabaseSync } = require('node:sqlite');

// 数据目录与数据库文件
const rongDataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(rongDataDir)) {
  fs.mkdirSync(rongDataDir, { recursive: true });
}

const rongDbName = process.env.DB_NAME || 'rong_blog_24001010309';
const rongDbFile = path.join(rongDataDir, rongDbName + '.db');
const rongDb = new DatabaseSync(rongDbFile);

module.exports = { rongDb, rongDbFile, rongDbName };

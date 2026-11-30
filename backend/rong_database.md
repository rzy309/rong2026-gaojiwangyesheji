# rong_database.md

> 姓名：荣子祎 | 学号：24001010309 | 本文件一律追加写入，禁止覆盖已有内容
> 数据库：SQLite（文件：backend/data/rong_blog_24001010309.db）
> 说明：仅凭本文件中的 SQL 即可在新机器上完整重建数据库
> 驱动：Node 内置 `node:sqlite`（sqlite3 原生模块在 Node 24 下安装失败）

---

## 2026-11-30 建表

### 1. 页面导航表 rong_page

```sql
CREATE TABLE IF NOT EXISTS rong_page (
  rong_id            INTEGER PRIMARY KEY AUTOINCREMENT,
  rong_page_title    TEXT NOT NULL,
  rong_page_file     TEXT NOT NULL,
  rong_page_category TEXT NOT NULL DEFAULT '博客元素',
  rong_page_desc     TEXT NOT NULL DEFAULT '',
  rong_page_status   TEXT NOT NULL DEFAULT 'draft',
  rong_created_at    TEXT NOT NULL
);
```

### 2. 测试数据（8 条）

```sql
INSERT INTO rong_page
  (rong_page_title, rong_page_file, rong_page_category, rong_page_desc, rong_page_status, rong_created_at)
VALUES
  ('首页导航', 'index.html', '页面导航', '项目首页，展示个人信息与全部已完成页面的导航入口', 'published', '2026-11-30'),
  ('文章卡片列表', 'article-list.html', '文章卡片', '博客正文流中使用的文章摘要卡片排版', 'draft', '2026-11-30'),
  ('作者名片侧边栏', 'author-card.html', '侧边栏', '博客侧边栏中的博主头像、简介与关注按钮', 'draft', '2026-11-30'),
  ('标签云', 'tag-cloud.html', '标签', '按热度展示的分类标签集合', 'draft', '2026-11-30'),
  ('评论区样式', 'comment-block.html', '评论', '文章底部的评论列表与回复输入区域', 'draft', '2026-11-30'),
  ('归档时间轴', 'archive-timeline.html', '归档', '按月份归类的文章时间轴布局', 'draft', '2026-11-30'),
  ('登录注册表单', 'login-form.html', '表单', '博客后台入口的登录与注册表单样式', 'draft', '2026-11-30'),
  ('页脚信息栏', 'site-footer.html', '页脚', '版权信息、友情链接与订阅入口的页脚', 'draft', '2026-11-30');
```

### 3. 验证查询

```sql
SELECT COUNT(*) FROM rong_page;                                  -- 结果：8
SELECT * FROM rong_page WHERE rong_page_status = 'published';    -- 结果：1 条（index.html）
```

---

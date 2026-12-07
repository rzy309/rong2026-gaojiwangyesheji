# rong_interface.md

> 姓名：荣子祎 | 学号：24001010309 | 本文件一律追加写入，禁止覆盖已有内容
> 后端端口：9309　接口前缀：/api/

---

## 2026-11-30

### 1. 获取页面列表

- **接口路径**：`/api/rong/page/list`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_status | string | 否 | 页面状态过滤，`published` / `draft`，不传则返回全部 |

请求示例：

```
GET http://localhost:9309/api/rong/page/list?rong_status=published
```

- **响应格式**：

```json
{
  "code": 0,
  "msg": "页面列表获取成功",
  "data": {
    "rong_total": 1,
    "rong_list": [
      {
        "rong_id": 1,
        "rong_page_title": "首页导航",
        "rong_page_file": "index.html",
        "rong_page_category": "页面导航",
        "rong_page_desc": "项目首页，展示个人信息与全部已完成页面的导航入口",
        "rong_page_status": "published",
        "rong_created_at": "2026-11-30"
      }
    ]
  }
}
```

- **修改时间**：2026-11-30

---

### 2. 全局兜底响应

- **接口路径**：未匹配的任意路径
- **HTTP 方法**：GET / POST / PUT / DELETE
- **请求参数**：无
- **响应格式**：

```json
{ "code": 404, "msg": "接口或页面不存在", "data": null }
```

服务器异常时：

```json
{ "code": 500, "msg": "服务器内部错误", "data": null }
```

- **修改时间**：2026-11-30

---

## 2026-11-30

### 3. 连接数据库

- **接口路径**：`/api/rong/db/connect`
- **HTTP 方法**：POST
- **请求参数**（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_username | string | 是 | 数据库用户名 |
| rong_password | string | 是 | 数据库密码 |

请求示例：

```json
{ "rong_username": "root", "rong_password": "root" }
```

- **响应格式（成功）**：

```json
{
  "code": 0,
  "msg": "SQLite 数据库连接成功",
  "data": {
    "rong_user": "root",
    "rong_db_name": "rong_blog_24001010309",
    "rong_db_file": "rong_blog_24001010309.db",
    "rong_sqlite_version": "3.53.4",
    "rong_table_count": 1,
    "rong_tables": ["rong_page"]
  }
}
```

- **响应格式（失败）**：

```json
{ "code": 400, "msg": "用户名和密码不能为空", "data": null }
```

```json
{ "code": 401, "msg": "用户名或密码错误", "data": null }
```

```json
{ "code": 500, "msg": "数据库连接异常：...", "data": null }
```

- **修改时间**：2026-11-30

---

## 2026-12-03 博客业务接口

> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {} }`，`code=0` 表示成功。
> 需要登录的接口通过请求头 `Authorization: Bearer <token>` 鉴权；鉴权失败返回 HTTP 200 + `{ "code": 401, "msg": "未登录或登录已过期", "data": null }`。
> Token 由登录接口签发，有效期 7 天。

### 一、前台接口

#### 1. 分类列表

- **接口路径**：`/api/rong/category/list`
- **HTTP 方法**：GET
- **请求参数**：无
- **请求示例**：

```
GET http://localhost:9309/api/rong/category/list
```

- **成功响应**（列表仅展示第 1 条，实际返回 8 条）：

```json
{
  "code": 0,
  "msg": "分类列表获取成功",
  "data": {
    "rong_total": 8,
    "rong_list": [
      {
        "rong_id": 1,
        "rong_name": "前端开发",
        "rong_slug": "frontend",
        "rong_desc": "聚焦 HTML、CSS 与原生 JavaScript 的页面实现与交互细节",
        "rong_sort": 1,
        "rong_article_count": 3
      }
    ]
  }
}
```

- **修改时间**：2026-12-03

#### 2. 文章列表

- **接口路径**：`/api/rong/article/list`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 6，最大 50 |
| rong_category_id | number | 否 | 按分类过滤 |
| rong_sort | string | 否 | `latest`（默认，按创建时间倒序） / `hot`（按浏览量倒序） |

- **请求示例**：

```
GET http://localhost:9309/api/rong/article/list?page=1&size=3
GET http://localhost:9309/api/rong/article/list?page=1&size=2&rong_sort=hot
```

- **成功响应**（列表仅展示第 1 条；不返回正文）：

```json
{
  "code": 0,
  "msg": "文章列表获取成功",
  "data": {
    "rong_total": 12,
    "rong_page": 1,
    "rong_size": 3,
    "rong_list": [
      {
        "rong_id": 12,
        "rong_title": "SQL 索引原理与慢查询优化",
        "rong_summary": "从 B 树结构讲到联合索引与最左前缀原则，分析慢查询的常见成因，并给出使用执行计划定位问题的具体步骤与优化建议。",
        "rong_cover": "images/rong_blog_avatar.jpg",
        "rong_category_id": 3,
        "rong_category_name": "数据库",
        "rong_author": "荣子祎",
        "rong_tags": "SQL,索引,数据库优化",
        "rong_views": 621,
        "rong_likes": 76,
        "rong_status": "published",
        "rong_created_at": "2026-12-03 08:30:00",
        "rong_updated_at": "2026-12-03 08:30:00"
      }
    ]
  }
}
```

- **修改时间**：2026-12-03

#### 3. 文章详情

- **接口路径**：`/api/rong/article/detail`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | number | 是 | 文章 id |

- **请求示例**：

```
GET http://localhost:9309/api/rong/article/detail?id=1
```

- **成功响应**：返回完整文章（含 `rong_content`、`rong_category_name`），并将 `rong_views` 加 1 后返回。

```json
{
  "code": 0,
  "msg": "文章详情获取成功",
  "data": {
    "rong_id": 1,
    "rong_title": "用原生 JavaScript 实现一个丝滑的轮播组件",
    "rong_summary": "不依赖任何第三方库，只用原生 JavaScript 与 CSS 实现一个支持自动播放、手动切换和悬停暂停的丝滑轮播组件，并处理索引边界与连点节流问题。",
    "rong_content": "轮播图几乎是每个博客首页的标配。……（正文若干段）",
    "rong_cover": "images/rong_blog_cover.jpg",
    "rong_category_id": 1,
    "rong_author": "荣子祎",
    "rong_tags": "JavaScript,组件开发,前端",
    "rong_views": 863,
    "rong_likes": 96,
    "rong_status": "published",
    "rong_created_at": "2026-11-28 10:20:00",
    "rong_updated_at": "2026-11-28 10:20:00",
    "rong_category_name": "前端开发"
  }
}
```

- **失败响应**：

```json
{ "code": 404, "msg": "文章不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 4. 文章搜索

- **接口路径**：`/api/rong/article/search`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| kw | string | 是 | 关键词，匹配标题、摘要、正文 |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 6，最大 50 |

- **请求示例**：

```
GET http://localhost:9309/api/rong/article/search?kw=JavaScript&page=1&size=2
```

- **成功响应**：结构与文章列表一致，并额外返回 `rong_kw`。

```json
{
  "code": 0,
  "msg": "搜索成功",
  "data": {
    "rong_kw": "JavaScript",
    "rong_total": 2,
    "rong_page": 1,
    "rong_size": 2,
    "rong_list": [
      {
        "rong_id": 5,
        "rong_title": "从零理解 TF-IDF 与余弦相似度",
        "rong_summary": "用通俗的例子解释 TF-IDF 如何为词语加权、余弦相似度如何衡量文本接近程度，并附上可以运行的原生 JavaScript 计算实现思路。",
        "rong_cover": "images/rong_blog_comment.jpg",
        "rong_category_id": 5,
        "rong_category_name": "算法与数据结构",
        "rong_author": "荣子祎",
        "rong_tags": "算法,TF-IDF,相似度",
        "rong_views": 596,
        "rong_likes": 67,
        "rong_status": "published",
        "rong_created_at": "2026-11-30 11:05:00",
        "rong_updated_at": "2026-11-30 11:05:00"
      }
    ]
  }
}
```

- **失败响应**：

```json
{ "code": 400, "msg": "搜索关键词不能为空", "data": null }
```

- **修改时间**：2026-12-03

#### 5. 文章评论列表

- **接口路径**：`/api/rong/article/comments`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_article_id | number | 是 | 文章 id，仅返回 approved 评论 |

- **请求示例**：

```
GET http://localhost:9309/api/rong/article/comments?rong_article_id=1
```

- **成功响应**：

```json
{
  "code": 0,
  "msg": "评论列表获取成功",
  "data": {
    "rong_total": 2,
    "rong_list": [
      {
        "rong_id": 1,
        "rong_nickname": "小明",
        "rong_content": "轮播组件的边界处理讲得很清楚，我之前就是快速点击时动画会错乱，用锁标记的方法确实能解决。",
        "rong_created_at": "2026-11-28 11:42:00"
      }
    ]
  }
}
```

- **失败响应**：

```json
{ "code": 400, "msg": "文章ID不能为空", "data": null }
```

- **修改时间**：2026-12-03

#### 6. 提交评论

- **接口路径**：`/api/rong/comment/add`
- **HTTP 方法**：POST
- **请求参数**（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_article_id | number | 是 | 文章 id |
| rong_nickname | string | 是 | 昵称 |
| rong_content | string | 是 | 评论内容 |

- **请求示例**：

```json
{ "rong_article_id": 1, "rong_nickname": "小明", "rong_content": "写得很清楚，学习了。" }
```

- **成功响应**（新评论状态为 pending，需后台审核）：

```json
{ "code": 0, "msg": "评论已提交，待审核", "data": { "rong_id": 11 } }
```

- **失败响应**：

```json
{ "code": 400, "msg": "文章ID、昵称和评论内容不能为空", "data": null }
```

- **修改时间**：2026-12-03

### 二、用户接口

#### 7. 用户注册

- **接口路径**：`/api/rong/user/register`
- **HTTP 方法**：POST
- **请求参数**（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_username | string | 是 | 3-20 位字母、数字或下划线，唯一 |
| rong_password | string | 是 | 6-20 位 |
| rong_nickname | string | 否 | 昵称，默认与用户名相同 |
| rong_phone | string | 是 | 手机号，需匹配 `/^1[3-9]\d{9}$/` |

- **请求示例**：

```json
{ "rong_username": "rongtest1203", "rong_password": "rong123456", "rong_nickname": "荣测试", "rong_phone": "13900000001" }
```

- **成功响应**：

```json
{ "code": 0, "msg": "注册成功", "data": { "rong_id": 10, "rong_username": "rongtest1203" } }
```

- **失败响应**：

```json
{ "code": 400, "msg": "用户名需为 3-20 位字母、数字或下划线", "data": null }
{ "code": 400, "msg": "密码长度需为 6-20 位", "data": null }
{ "code": 400, "msg": "手机号格式不正确", "data": null }
{ "code": 400, "msg": "用户名已存在", "data": null }
```

- **修改时间**：2026-12-03

#### 8. 用户登录

- **接口路径**：`/api/rong/user/login`
- **HTTP 方法**：POST
- **请求参数**（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_username | string | 是 | 用户名 |
| rong_password | string | 是 | 密码 |

- **请求示例**：

```json
{ "rong_username": "admin", "rong_password": "rong123456" }
```

- **成功响应**（token 已省略示意）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "rong_token": "eyJyb25nX2lkIjoxLC...（后续签名省略）",
    "rong_user": {
      "rong_id": 1,
      "rong_username": "admin",
      "rong_nickname": "荣子祎",
      "rong_phone": "13800000001",
      "rong_role": "admin",
      "rong_created_at": "2026-10-01"
    }
  }
}
```

- **失败响应**：

```json
{ "code": 401, "msg": "用户名或密码错误", "data": null }
{ "code": 403, "msg": "账号已被禁用", "data": null }
```

- **修改时间**：2026-12-03

#### 9. 当前用户信息

- **接口路径**：`/api/rong/user/info`
- **HTTP 方法**：GET
- **请求参数**：无（需请求头 `Authorization: Bearer <token>`）
- **请求示例**：

```
GET http://localhost:9309/api/rong/user/info
Authorization: Bearer <token>
```

- **成功响应**（不返回密码）：

```json
{
  "code": 0,
  "msg": "用户信息获取成功",
  "data": {
    "rong_id": 1,
    "rong_username": "admin",
    "rong_nickname": "荣子祎",
    "rong_phone": "13800000001",
    "rong_role": "admin",
    "rong_status": "active",
    "rong_created_at": "2026-10-01"
  }
}
```

- **失败响应**：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- **修改时间**：2026-12-03

### 三、后台管理接口

> 统一前缀 `/api/rong/admin`，全部子路由挂载 `rongAuth` 鉴权中间件。
> 分页默认 `size=10`、最大 50；`rong_kw` 为模糊搜索关键词。

#### 10. 后台文章列表

- **接口路径**：`/api/rong/admin/article/list`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10，最大 50 |
| rong_kw | string | 否 | 按标题、摘要、作者模糊搜索 |
| rong_category_id | number | 否 | 分类过滤 |

- **请求示例**：

```
GET http://localhost:9309/api/rong/admin/article/list?page=1&size=2&rong_kw=SQL
```

- **成功响应**：包含全部状态的文章，列表不含正文但含 `rong_status`（结构同前台列表）。

```json
{
  "code": 0,
  "msg": "后台文章列表获取成功",
  "data": {
    "rong_total": 2,
    "rong_page": 1,
    "rong_size": 2,
    "rong_list": [
      {
        "rong_id": 12,
        "rong_title": "SQL 索引原理与慢查询优化",
        "rong_summary": "从 B 树结构讲到联合索引与最左前缀原则，分析慢查询的常见成因，并给出使用执行计划定位问题的具体步骤与优化建议。",
        "rong_cover": "images/rong_blog_avatar.jpg",
        "rong_category_id": 3,
        "rong_category_name": "数据库",
        "rong_author": "荣子祎",
        "rong_tags": "SQL,索引,数据库优化",
        "rong_views": 621,
        "rong_likes": 76,
        "rong_status": "published",
        "rong_created_at": "2026-12-03 08:30:00",
        "rong_updated_at": "2026-12-03 08:30:00"
      }
    ]
  }
}
```

- **失败响应**（未登录）：

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

- **修改时间**：2026-12-03

#### 11. 后台文章详情

- **接口路径**：`/api/rong/admin/article/detail`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| id | number | 是 | 文章 id |

- **请求示例**：

```
GET http://localhost:9309/api/rong/admin/article/detail?id=1
```

- **成功响应**：完整文章，含正文与 `rong_category_name`（结构同前台详情）。
- **失败响应**：

```json
{ "code": 404, "msg": "文章不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 12. 后台新建文章

- **接口路径**：`/api/rong/admin/article/create`
- **HTTP 方法**：POST
- **请求参数**（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_title | string | 是 | 标题 |
| rong_category_id | number | 是 | 分类 id，需存在 |
| rong_summary | string | 否 | 摘要 |
| rong_content | string | 否 | 正文 |
| rong_cover | string | 否 | 封面路径 |
| rong_author | string | 否 | 作者，默认「荣子祎」 |
| rong_tags | string | 否 | 标签，逗号分隔 |
| rong_views | number | 否 | 浏览量，默认 0 |
| rong_likes | number | 否 | 点赞数，默认 0 |
| rong_status | string | 否 | 状态，默认 `published` |

- **请求示例**：

```json
{ "rong_title": "接口实测临时文章", "rong_summary": "用于验证后台接口的临时文章", "rong_content": "这是一篇接口实测使用的临时文章。", "rong_category_id": 1, "rong_tags": "测试,接口", "rong_views": 12, "rong_likes": 3, "rong_status": "published" }
```

- **成功响应**：

```json
{ "code": 0, "msg": "文章创建成功", "data": { "rong_id": 14 } }
```

- **失败响应**：

```json
{ "code": 400, "msg": "文章标题不能为空", "data": null }
{ "code": 400, "msg": "文章分类不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 13. 后台更新文章

- **接口路径**：`/api/rong/admin/article/update`
- **HTTP 方法**：POST
- **请求参数**：`rong_id` 必填，其余字段同新建，只传需要修改的字段；未传字段保持原值，`rong_updated_at` 自动更新。

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_id | number | 是 | 文章 id |
| rong_title 等 | - | 否 | 同新建文章字段 |

- **请求示例**：

```json
{ "rong_id": 14, "rong_title": "接口实测临时文章（已更新）", "rong_summary": "更新后的摘要", "rong_likes": 9 }
```

- **成功响应**：

```json
{ "code": 0, "msg": "文章更新成功", "data": { "rong_id": 14 } }
```

- **失败响应**：

```json
{ "code": 404, "msg": "文章不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 14. 后台删除文章

- **接口路径**：`/api/rong/admin/article/delete`
- **HTTP 方法**：POST
- **请求参数**（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_id | number | 是 | 文章 id |

- **请求示例**：

```json
{ "rong_id": 14 }
```

- **成功响应**：

```json
{ "code": 0, "msg": "文章删除成功", "data": { "rong_id": 14 } }
```

- **失败响应**：

```json
{ "code": 404, "msg": "文章不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 15. 后台分类列表

- **接口路径**：`/api/rong/admin/category/list`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10 |
| rong_kw | string | 否 | 按名称、slug、描述模糊搜索 |

- **请求示例**：

```
GET http://localhost:9309/api/rong/admin/category/list?page=1&size=3
```

- **成功响应**：每条含全部状态文章数 `rong_article_count`。

```json
{
  "code": 0,
  "msg": "后台分类列表获取成功",
  "data": {
    "rong_total": 8,
    "rong_page": 1,
    "rong_size": 3,
    "rong_list": [
      {
        "rong_id": 1,
        "rong_name": "前端开发",
        "rong_slug": "frontend",
        "rong_desc": "聚焦 HTML、CSS 与原生 JavaScript 的页面实现与交互细节",
        "rong_sort": 1,
        "rong_created_at": "2026-10-01",
        "rong_article_count": 3
      }
    ]
  }
}
```

- **修改时间**：2026-12-03

#### 16. 后台新建分类

- **接口路径**：`/api/rong/admin/category/create`
- **HTTP 方法**：POST
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_name | string | 是 | 分类名称，唯一 |
| rong_slug | string | 否 | 英文标识 |
| rong_desc | string | 否 | 分类描述 |
| rong_sort | number | 否 | 排序值，默认 0 |

- **请求示例**：

```json
{ "rong_name": "测试分类", "rong_slug": "test", "rong_desc": "用于接口实测的临时分类", "rong_sort": 99 }
```

- **成功响应**：

```json
{ "code": 0, "msg": "分类创建成功", "data": { "rong_id": 9 } }
```

- **失败响应**：

```json
{ "code": 400, "msg": "分类名称不能为空", "data": null }
{ "code": 400, "msg": "分类名称已存在", "data": null }
```

- **修改时间**：2026-12-03

#### 17. 后台更新分类

- **接口路径**：`/api/rong/admin/category/update`
- **HTTP 方法**：POST
- **请求参数**：`rong_id` 必填，其余同新建分类，未传字段保持原值。
- **请求示例**：

```json
{ "rong_id": 9, "rong_name": "测试分类（已更新）", "rong_sort": 98 }
```

- **成功响应**：

```json
{ "code": 0, "msg": "分类更新成功", "data": { "rong_id": 9 } }
```

- **失败响应**：

```json
{ "code": 404, "msg": "分类不存在", "data": null }
{ "code": 400, "msg": "分类名称已存在", "data": null }
```

- **修改时间**：2026-12-03

#### 18. 后台删除分类

- **接口路径**：`/api/rong/admin/category/delete`
- **HTTP 方法**：POST
- **请求参数**：`{ "rong_id": 9 }`
- **成功响应**：

```json
{ "code": 0, "msg": "分类删除成功", "data": { "rong_id": 9 } }
```

- **失败响应**：

```json
{ "code": 404, "msg": "分类不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 19. 后台用户列表

- **接口路径**：`/api/rong/admin/user/list`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10 |
| rong_kw | string | 否 | 按用户名、昵称、手机号模糊搜索 |

- **请求示例**：

```
GET http://localhost:9309/api/rong/admin/user/list?page=1&size=3
```

- **成功响应**（不返回 `rong_password`）：

```json
{
  "code": 0,
  "msg": "后台用户列表获取成功",
  "data": {
    "rong_total": 8,
    "rong_page": 1,
    "rong_size": 3,
    "rong_list": [
      {
        "rong_id": 1,
        "rong_username": "admin",
        "rong_nickname": "荣子祎",
        "rong_phone": "13800000001",
        "rong_role": "admin",
        "rong_status": "active",
        "rong_created_at": "2026-10-01"
      }
    ]
  }
}
```

- **修改时间**：2026-12-03

#### 20. 后台新建用户

- **接口路径**：`/api/rong/admin/user/create`
- **HTTP 方法**：POST
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_username | string | 是 | 3-20 位字母、数字或下划线 |
| rong_password | string | 是 | 6-20 位 |
| rong_nickname | string | 否 | 昵称 |
| rong_phone | string | 否 | 手机号 |
| rong_role | string | 否 | 角色，默认 `user` |
| rong_status | string | 否 | 状态，默认 `active` |

- **请求示例**：

```json
{ "rong_username": "rongtemp", "rong_password": "rong123456", "rong_nickname": "临时用户", "rong_phone": "13900000002" }
```

- **成功响应**：

```json
{ "code": 0, "msg": "用户创建成功", "data": { "rong_id": 10 } }
```

- **失败响应**：

```json
{ "code": 400, "msg": "用户名已存在", "data": null }
{ "code": 400, "msg": "密码长度需为 6-20 位", "data": null }
```

- **修改时间**：2026-12-03

#### 21. 后台更新用户

- **接口路径**：`/api/rong/admin/user/update`
- **HTTP 方法**：POST
- **请求参数**：`rong_id` 必填；`rong_password` 可选，传了才重新哈希并修改；其余字段未传保持原值。
- **请求示例**：

```json
{ "rong_id": 10, "rong_nickname": "临时用户（已更新）", "rong_status": "disabled" }
```

- **成功响应**：

```json
{ "code": 0, "msg": "用户更新成功", "data": { "rong_id": 10 } }
```

- **失败响应**：

```json
{ "code": 404, "msg": "用户不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 22. 后台删除用户

- **接口路径**：`/api/rong/admin/user/delete`
- **HTTP 方法**：POST
- **请求参数**：`{ "rong_id": 10 }`
- **说明**：禁止删除当前登录账号（以 token 中的 `rong_id` 判断）。
- **成功响应**：

```json
{ "code": 0, "msg": "用户删除成功", "data": { "rong_id": 10 } }
```

- **失败响应**：

```json
{ "code": 400, "msg": "不能删除当前登录账号", "data": null }
{ "code": 404, "msg": "用户不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 23. 后台评论列表

- **接口路径**：`/api/rong/admin/comment/list`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10 |
| rong_kw | string | 否 | 按昵称、内容模糊搜索 |
| rong_status | string | 否 | `pending` / `approved` |

- **请求示例**：

```
GET http://localhost:9309/api/rong/admin/comment/list?page=1&size=3&rong_status=pending
```

- **成功响应**：附文章标题 `rong_title`。

```json
{
  "code": 0,
  "msg": "后台评论列表获取成功",
  "data": {
    "rong_total": 2,
    "rong_page": 1,
    "rong_size": 3,
    "rong_list": [
      {
        "rong_id": 10,
        "rong_article_id": 3,
        "rong_user_id": 5,
        "rong_nickname": "小李",
        "rong_content": "希望后续能加一篇讲 Refresh Token 的文章，目前只有单一 Token 感觉不太够用。",
        "rong_status": "pending",
        "rong_created_at": "2026-12-03 08:12:00",
        "rong_title": "Express 中间件机制与鉴权设计"
      }
    ]
  }
}
```

- **修改时间**：2026-12-03

#### 24. 后台更新评论

- **接口路径**：`/api/rong/admin/comment/update`
- **HTTP 方法**：POST
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_id | number | 是 | 评论 id |
| rong_status | string | 否 | 审核状态 |
| rong_content | string | 否 | 评论内容 |

- **请求示例**：

```json
{ "rong_id": 10, "rong_status": "approved" }
```

- **成功响应**：

```json
{ "code": 0, "msg": "评论更新成功", "data": { "rong_id": 10 } }
```

- **失败响应**：

```json
{ "code": 404, "msg": "评论不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 25. 后台删除评论

- **接口路径**：`/api/rong/admin/comment/delete`
- **HTTP 方法**：POST
- **请求参数**：`{ "rong_id": 10 }`
- **成功响应**：

```json
{ "code": 0, "msg": "评论删除成功", "data": { "rong_id": 10 } }
```

- **失败响应**：

```json
{ "code": 404, "msg": "评论不存在", "data": null }
```

- **修改时间**：2026-12-03

#### 26. 后台统计概览

- **接口路径**：`/api/rong/admin/stat/overview`
- **HTTP 方法**：GET
- **请求参数**：无
- **请求示例**：

```
GET http://localhost:9309/api/rong/admin/stat/overview
```

- **成功响应**（`rong_recent_stat` 固定 7 项，最近 7 天含今天，无数据补 0）：

```json
{
  "code": 0,
  "msg": "统计数据获取成功",
  "data": {
    "rong_total_article": 12,
    "rong_total_category": 8,
    "rong_total_user": 8,
    "rong_total_comment": 10,
    "rong_total_views": 8076,
    "rong_category_stat": [
      { "rong_id": 1, "rong_name": "前端开发", "rong_count": 3 },
      { "rong_id": 2, "rong_name": "后端技术", "rong_count": 2 }
    ],
    "rong_recent_stat": [
      { "rong_date": "11-27", "rong_count": 1 },
      { "rong_date": "11-28", "rong_count": 1 },
      { "rong_date": "11-29", "rong_count": 1 },
      { "rong_date": "11-30", "rong_count": 1 },
      { "rong_date": "12-01", "rong_count": 1 },
      { "rong_date": "12-02", "rong_count": 1 },
      { "rong_date": "12-03", "rong_count": 1 }
    ]
  }
}
```

- **修改时间**：2026-12-03

### 四、AI 写作助手

#### 27. AI 写作

- **接口路径**：`/api/rong/ai/write`
- **HTTP 方法**：POST
- **请求参数**（JSON Body）：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_mode | string | 是 | `generate` / `polish` / `summary` / `continue` |
| rong_topic | string | 条件 | generate 模式必填 |
| rong_style | string | 否 | 文风要求 |
| rong_content | string | 条件 | polish / summary / continue 模式必填 |
| rong_count | number | 否 | 目标字数，默认 600 |

- **请求示例**：

```json
{ "rong_mode": "generate", "rong_topic": "原生 JavaScript 的模块化实践", "rong_style": "技术分享", "rong_count": 200 }
```

- **成功响应**（密钥仅保存在服务端环境变量中，响应不包含密钥）：

```json
{
  "code": 0,
  "msg": "AI 生成成功",
  "data": {
    "rong_mode": "generate",
    "rong_result": "关于原生 JS 的模块化，我现在的默认方案依然是 ES Modules……（AI 生成正文）",
    "rong_model": "deepseek-ai/DeepSeek-V4-Flash"
  }
}
```

- **失败响应**：

```json
{ "code": 400, "msg": "生成模式需要填写文章主题", "data": null }
{ "code": 400, "msg": "该模式需要填写文章内容", "data": null }
{ "code": 400, "msg": "AI 模式不合法", "data": null }
{ "code": 502, "msg": "AI 服务暂不可用", "data": null }
```

- **说明**：使用 Node 全局 fetch 调用环境变量 `SILICONFLOW_BASE_URL` 指定的接口，模型取自 `SILICONFLOW_MODEL`，超时 60 秒；失败或超时统一返回 502 并在服务端打印错误日志。
- **修改时间**：2026-12-03

### 五、2026-12-03 实测记录

> 测试方式：PowerShell `Start-Process node server.js` 启动后端（端口 9309），使用 `Invoke-RestMethod` 依次调用。以下为实际请求与响应示例，列表类响应仅保留首条（已注明），长文本已截断。

| 序号 | 请求 | 结果 |
| --- | --- | --- |
| 1 | `GET /api/rong/category/list` | code 0，8 个分类，前端开发文章数 3 |
| 2 | `GET /api/rong/article/list?page=1&size=3` | code 0，rong_total 12，首条为 id 12《SQL 索引原理与慢查询优化》 |
| 3 | `GET /api/rong/article/list?page=1&size=2&rong_sort=hot` | code 0，按浏览量倒序，首条 id 6（889 次浏览） |
| 4 | `GET /api/rong/article/detail?id=1` | code 0，返回正文，rong_views 由 862 递增为 863 |
| 5 | `GET /api/rong/article/search?kw=JavaScript&page=1&size=2` | code 0，命中 2 条（id 5、id 1） |
| 6 | `GET /api/rong/article/comments?rong_article_id=1` | code 0，2 条 approved 评论 |
| 7 | `POST /api/rong/user/register`（rongtest1203） | code 0，注册成功，rong_id 10 |
| 8 | `POST /api/rong/user/login`（admin/rong123456） | code 0，签发 token，返回 admin 信息 |
| 9 | `GET /api/rong/user/info`（带 token） | code 0，返回当前用户，不含密码 |
| 10 | `GET /api/rong/admin/article/list`（无 token） | code 401，未登录或登录已过期 |
| 11 | `GET /api/rong/admin/article/list?page=1&size=2&rong_kw=SQL` | code 0，命中 2 条 |
| 12 | `POST /api/rong/admin/article/create` | code 0，新建文章 id 14 |
| 13 | `POST /api/rong/admin/article/update` | code 0，更新文章 id 14 |
| 14 | `POST /api/rong/admin/article/delete` | code 0，删除文章 id 14 |
| 15 | `GET /api/rong/admin/category/list?page=1&size=3` | code 0，分类总数 8 |
| 16 | `GET /api/rong/admin/user/list?page=1&size=3` | code 0，测试期间总数 9（含测试用户） |
| 17 | `GET /api/rong/admin/comment/list?page=1&size=3&rong_status=pending` | code 0，待审核 2 条 |
| 18 | `GET /api/rong/admin/stat/overview` | code 0，文章 12、分类 8、评论 10、浏览 8078，近期统计 7 项 |
| 19 | `POST /api/rong/ai/write`（generate） | code 0，AI 生成成功，模型 deepseek-ai/DeepSeek-V4-Flash |
| 20 | `POST /api/rong/admin/user/delete`（清理测试用户） | code 0，测试用户已删除，用户总数恢复为 8 |

关键响应示例：

```json
{ "code": 0, "msg": "分类列表获取成功", "data": { "rong_total": 8, "rong_list": [ { "rong_id": 1, "rong_name": "前端开发", "rong_slug": "frontend", "rong_desc": "聚焦 HTML、CSS 与原生 JavaScript 的页面实现与交互细节", "rong_sort": 1, "rong_article_count": 3 } ] } }
```

```json
{ "code": 0, "msg": "文章详情获取成功", "data": { "rong_id": 1, "rong_title": "用原生 JavaScript 实现一个丝滑的轮播组件", "rong_views": 863, "rong_category_name": "前端开发" } }
```

```json
{ "code": 0, "msg": "登录成功", "data": { "rong_token": "eyJyb25nX2lkIjoxLC...（省略）", "rong_user": { "rong_id": 1, "rong_username": "admin", "rong_nickname": "荣子祎", "rong_phone": "13800000001", "rong_role": "admin", "rong_created_at": "2026-10-01" } } }
```

```json
{ "code": 401, "msg": "未登录或登录已过期", "data": null }
```

```json
{ "code": 0, "msg": "文章创建成功", "data": { "rong_id": 14 } }
```

```json
{ "code": 0, "msg": "统计数据获取成功", "data": { "rong_total_article": 12, "rong_total_category": 8, "rong_total_user": 9, "rong_total_comment": 10, "rong_total_views": 8078, "rong_category_stat": [ { "rong_id": 1, "rong_name": "前端开发", "rong_count": 3 } ], "rong_recent_stat": [ { "rong_date": "11-27", "rong_count": 1 }, { "rong_date": "11-28", "rong_count": 1 }, { "rong_date": "11-29", "rong_count": 1 }, { "rong_date": "11-30", "rong_count": 1 }, { "rong_date": "12-01", "rong_count": 1 }, { "rong_date": "12-02", "rong_count": 1 }, { "rong_date": "12-03", "rong_count": 1 } ] } }
```

```json
{ "code": 0, "msg": "AI 生成成功", "data": { "rong_mode": "generate", "rong_result": "关于原生 JS 的模块化，我现在的默认方案依然是 ES Modules，而非打包器。……（后续内容省略）", "rong_model": "deepseek-ai/DeepSeek-V4-Flash" } }
```

> 说明：测试过程中文章详情接口会使 `rong_views` 递增，测试结束后已将 id=1 的浏览量恢复为种子值 862；统计接口所示的用户数 9 为测试用户尚未清理时的瞬时值，清理后为 8。

---

---

## 2026-12-07 管理员角色鉴权调整

| 项目 | 内容 |
| --- | --- |
| 接口 | `/api/rong/admin/*` |
| 方法 | 全部后台接口 |
| 请求参数 | `Authorization: Bearer <token>`（token 需为 admin 角色） |
| 成功响应 | 保持原接口响应不变 |
| 未登录响应 | `{ "code": 401, "msg": "未登录或登录已过期", "data": null }` |
| 非管理员响应 | `{ "code": 403, "msg": "无管理员权限", "data": null }` |
| 修改时间 | 2026-12-07 15:38 |
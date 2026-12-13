# 博客静态网页元素实现

> 姓名：荣子祎 | 学号：24001010309
> 项目类别：模仿 | 端类型：PC 端
> 技术栈：原生 HTML / CSS / JavaScript + Node.js + Express + SQLite + ECharts + 大模型
> 时间：2026-12-03

## 一、项目简介

本项目使用原生 HTML、CSS、JavaScript 实现一个 PC 端博客站点，覆盖页头、轮播、文章卡片、侧边栏、详情正文、评论、登录注册、个人中心等常见博客网页元素。后端使用 Node.js + Express 提供 RESTful 接口，数据库使用 SQLite，后台管理端提供 4 个业务实体的增删改查与 ECharts 数据仪表盘，并接入大模型实现 AI 写作助手。

全站不引入任何 CDN、Vue/React/jQuery/Bootstrap，图标与图片均为本地资源，ECharts 使用本地 `js/echarts.min.js`。

## 二、功能清单

### 前台（8 个主页面）

| 页面 | 文件 | 主要功能 |
| --- | --- | --- |
| 首页 | `index.html` | 项目介绍、推荐轮播、分类入口、文章卡片流、页面导航、侧边栏、Canvas 粒子背景 |
| 文章列表 | `list.html` | 分类 tab 筛选、最新/最热排序、分页 |
| 文章详情 | `detail.html?id=` | URL 传参加载正文、阅读量、标签、TF-IDF 关键词、相似文章推荐、评论、收藏 |
| 登录 | `login.html` | 表单校验、登录、token 持久化、来源页回跳 |
| 注册 | `register.html` | 用户名/手机号/密码正则校验、注册后跳登录 |
| 我的 | `profile.html` | 登录态校验、用户信息、我的收藏、账号设置、**管理端首页入口** |
| 搜索 | `search.html` | 关键词搜索、结果高亮、搜索历史、分页 |
| 关于 | `about.html` | 项目介绍、技术栈、功能清单、联系方式 |

扩展页面：`database.html`（数据库连接演示）。

### 后台管理（单独计算，5 个页面）

| 页面 | 文件 | 主要功能 |
| --- | --- | --- |
| 仪表盘 | `admin/index.html` | 5 个统计卡 + 分类分布柱状图 + 近 7 天新增折线图（ECharts，数据来自接口） |
| 文章管理 | `admin/article.html` | 列表、搜索、分类筛选、分页、新增、编辑、删除 |
| 分类管理 | `admin/category.html` | 列表、搜索、分页、新增、编辑、删除 |
| 用户管理 | `admin/user.html` | 列表、搜索、分页、新增、编辑、删除 |
| 评论管理 | `admin/comment.html` | 列表、关键词/状态筛选、分页、审核、删除 |

### 其他能力

- 用户注册登录：密码使用 `scrypt` 加盐哈希，登录返回 HMAC 签名 token，后台接口统一鉴权，未登录返回 `code=401`
- AI 写作助手：生成草稿 / 润色改写 / 文章摘要 / 智能续写，后端代理硅基流动大模型，密钥仅存 `backend/.env`
- TF-IDF：`frontend/js/rong_tfidf.js` 自行实现中文 2-gram 分词、TF-IDF 与余弦相似度，详情页输出 5 个关键词与 3 篇相似文章
- JS 效果：轮播、tab、搜索过滤、滚动监听/返回顶部、localStorage（主题/搜索历史/收藏/草稿）、表单校验、分页
- 动画：Canvas 粒子、CSS transition、@keyframes

## 三、目录结构

```
24001010309-荣子祎/
├── AGENTS.md                    项目开发规则
├── README.md                    项目说明
├── rongziyi_prompt.md           开发指令记录（追加写入）
├── rong_start.bat               一键启动后端并打开首页
├── frontend/                    前端静态资源
│   ├── index.html               首页
│   ├── list.html                文章列表
│   ├── detail.html              文章详情
│   ├── login.html               登录
│   ├── register.html            注册
│   ├── profile.html             我的（含管理端入口）
│   ├── search.html              搜索
│   ├── about.html               关于
│   ├── database.html            数据库连接（扩展页）
│   ├── admin/                   后台管理页面与样式脚本
│   ├── css/                     公共与各页面样式
│   ├── js/                      公共脚本、页面脚本、TF-IDF、AI、本地 ECharts
│   ├── fonts/                   iconfont SVG 图标
│   └── images/                  本地配图
└── backend/                     后端服务
    ├── server.js                启动入口，端口 9309
    ├── app.js                   Express 应用（跨域、静态托管、路由、错误处理）
    ├── .env                     数据库凭据与大模型密钥（已被 .gitignore 排除）
    ├── config/                  数据库连接与初始化
    ├── models/                  数据模型
    ├── controllers/             控制器
    ├── routes/                  路由
    ├── middlewares/             鉴权中间件
    ├── utils/                   密码、token、时间工具
    ├── data/                    SQLite 数据库文件
    ├── rong_interface.md        接口记录（追加写入）
    └── rong_database.md         数据库记录（追加写入）
```

## 四、接口清单

统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code=0` 表示成功，非 0 表示失败（400 参数错误、401 未登录、404 不存在、500 服务异常、502 AI 服务不可用）。

### 前台与用户接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/rong/page/list` | 页面导航列表，可选 `rong_status=published` |
| GET | `/api/rong/category/list` | 分类列表及文章数 |
| GET | `/api/rong/article/list` | 文章分页列表，参数 `page/size/rong_category_id/rong_sort` |
| GET | `/api/rong/article/detail` | 文章详情，参数 `id`，自动增加阅读量 |
| GET | `/api/rong/article/search` | 文章搜索，参数 `kw/page/size` |
| GET | `/api/rong/article/comments` | 已审核评论列表，参数 `rong_article_id` |
| POST | `/api/rong/comment/add` | 提交评论（待审核） |
| POST | `/api/rong/user/register` | 用户注册 |
| POST | `/api/rong/user/login` | 用户登录，返回 token 与用户信息 |
| GET | `/api/rong/user/info` | 当前登录用户信息（需 token） |
| POST | `/api/rong/db/connect` | 数据库连接演示 |

### 后台管理接口（需 `Authorization: Bearer <token>`）

`/api/rong/admin/article/*`、`/api/rong/admin/category/*`、`/api/rong/admin/user/*`、`/api/rong/admin/comment/*` 均提供 `list / create / update / delete`（文章另有 `detail`），以及 `GET /api/rong/admin/stat/overview` 统计接口。

### AI 接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/rong/ai/write` | AI 写作，参数 `rong_mode/rong_topic/rong_style/rong_content/rong_count` |

## 五、运行方式

### 1. 安装依赖

```bash
cd backend
npm i          # 或 cnpm i
```

### 2. 配置环境变量

`backend/.env`：

```
DB_USER=root
DB_PASSWORD=root
DB_HOST=localhost
DB_NAME=rong_blog_24001010309
SILICONFLOW_API_KEY=你的密钥
SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1/chat/completions
SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4-Flash
RONG_TOKEN_SECRET=自定义签名密钥
```

`.env` 已加入 `.gitignore`，密钥不会提交到仓库，也不会出现在前端代码中。

### 3. 初始化数据库（可选，首次启动会自动建表并插入测试数据）

```bash
cd backend
npm run initdb
```

### 4. 启动服务

```bash
cd backend
npm start
```

浏览器访问：<http://localhost:9309/>

或在项目根目录双击 `rong_start.bat`，会自动启动后端并打开前端首页（GBK 编码 + `chcp 936`，避免中文乱码）。

## 六、项目发布

| 发布方式 | 地址 |
| --- | --- |
| GitHub 公开仓库（推荐） | <https://github.com/rzy309/rong2026-gaojiwangyesheji> |
| 本地运行 | <http://localhost:9309/> |
| 管理端首页 | <http://localhost:9309/admin/index.html> |

仓库已设为 Public，可直接 `git clone https://github.com/rzy309/rong2026-gaojiwangyesheji.git` 获取源码；提交记录按功能拆分，commit message 使用 `feat:` / `fix:` / `docs:` 前缀。

## 七、管理端入口

登录普通账号或管理员账号后，进入「我的」页面 `profile.html`，页面中提供**管理端首页**卡片：

- 显示地址：`admin/index.html`
- 完整地址：<http://localhost:9309/admin/index.html>
- 未登录点击会先跳转登录页，登录后可直接进入后台

测试账号：

| 账号 | 密码 | 角色 |
| --- | --- | --- |
| admin | rong123456 | 管理员 |
| xiaoming | rong123456 | 普通用户 |

后台所有接口都要求 token，未登录或 token 失效会返回 `code=401` 并由前端跳转登录页。

## 八、数据库表

| 表名 | 说明 | 测试数据 |
| --- | --- | --- |
| `rong_page` | 页面导航 | 15 条 |
| `rong_category` | 文章分类 | 8 条 |
| `rong_article` | 博客文章 | 12 条 |
| `rong_user` | 用户 | 8 条 |
| `rong_comment` | 评论 | 10 条 |

建表与测试数据 SQL 见 `backend/rong_database.md`，仅凭该文件即可在新机器上重建数据库。

## 九、文档说明

- `backend/rong_interface.md`：每个接口的路径、方法、请求参数、成功/失败响应示例与实测记录
- `backend/rong_database.md`：按执行顺序记录建表、种子数据与验证 SQL
- `rongziyi_prompt.md`：开发指令与提示词记录

## 十、补充说明

- Node 24 环境下 `sqlite3` 原生模块安装不稳定，因此改用 Node 内置的 `node:sqlite`，数据库仍为 SQLite，文件位于 `backend/data/`。
- ECharts 使用 `frontend/js/echarts.min.js` 本地文件，不通过 CDN 加载。
- 首页背景动画由 Canvas 绘制，页面导航数据来自 `/api/rong/page/list`，加载失败时自动回退到默认入口。

### 管理员权限

- `/api/rong/admin/*` 在 token 基础上校验 `rong_role === 'admin'`。
- 未登录返回 `code=401`；普通用户返回 `code=403`，前端管理页自动跳回“我的”页面。
- “我的”页面仅对管理员显示可点击的“进入管理端”按钮，普通用户显示“仅管理员可进入”。
# 博客静态网页元素实现

> 姓名：荣子祎 | 学号：24001010309
> 项目类别：模仿
> 技术栈：原生 HTML / CSS / JavaScript + Node.js + Express + SQLite
> 时间：2026-11-30

## 一、项目简介

本项目使用原生 HTML、CSS、JavaScript 还原博客网站中的常见页面元素与排版，
后端使用 Node.js + Express 提供 RESTful 接口，数据库使用 SQLite。

## 二、目录结构

```
24001010309-荣子祎/
├── AGENTS.md                  项目开发规则
├── README.md                  项目说明
├── rongziyi_prompt.md         开发指令记录（追加写入）
├── .gitignore                 忽略 node_modules、.env、数据库文件
├── frontend/                  前端静态资源
│   ├── index.html             首页（个人信息 + 项目信息 + 页面导航 + Canvas 背景动画）
│   ├── css/rong_index.css     首页样式
│   ├── js/rong_index.js       首页脚本（Canvas 动画、导航数据渲染）
│   ├── fonts/                 iconfont 图标文件（如有）
│   └── images/                图片资源
└── backend/                   后端服务
    ├── server.js              启动入口，端口 9309
    ├── app.js                 Express 应用（跨域、静态托管、路由、错误处理）
    ├── .env                   数据库凭据（已被 .gitignore 排除）
    ├── config/                数据库连接与初始化
    ├── models/                数据模型（rong_page_model.js）
    ├── controllers/           控制器（rong_page_controller.js）
    ├── routes/                路由（rong_page_route.js）
    ├── data/                  SQLite 数据库文件
    ├── rong_interface.md      接口记录（追加写入）
    └── rong_database.md       数据库记录（追加写入）
```

## 三、运行方式

### 1. 安装依赖

```bash
cd backend
cnpm i            # 失败时改用 npm i
```

### 2. 配置数据库凭据

`backend/.env`：

```
DB_USER=...
DB_PASSWORD=...
DB_HOST=...
DB_NAME=rong_blog_24001010309
```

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

## 四、接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/rong/page/list` | 获取页面列表，可选参数 `rong_status=published` |

统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

## 五、说明

- `sqlite3` 原生模块在 Node 24 环境下安装失败（无匹配预编译包），
  因此改用 Node 内置的 `node:sqlite`，数据库仍为 SQLite，文件位于 `backend/data/`。
- 首页背景动画由 Canvas 绘制，页面导航数据来自后端接口，加载失败时自动回退到默认入口。

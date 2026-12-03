// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const express = require('express');
const rongArticleController = require('../controllers/rong_article_controller');
const rongCommentController = require('../controllers/rong_comment_controller');

const rongArticleRoute = express.Router();

// 文章列表：GET /api/rong/article/list
rongArticleRoute.get('/list', rongArticleController.rongListArticles);

// 文章详情：GET /api/rong/article/detail
rongArticleRoute.get('/detail', rongArticleController.rongDetail);

// 文章搜索：GET /api/rong/article/search
rongArticleRoute.get('/search', rongArticleController.rongSearch);

// 文章评论列表：GET /api/rong/article/comments
rongArticleRoute.get('/comments', rongCommentController.rongListArticleComments);

module.exports = rongArticleRoute;

// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 文章详情页：正文渲染、关键词、收藏、评论与 TF-IDF 推荐阅读 */

(function rongInitDetailPage() {
  var rongState = {
    id: String(rongGetQuery('id') || '').trim(),
    article: null
  };

  function rongEl(rongId) {
    return document.getElementById(rongId);
  }

  function rongShowError(rongTitle, rongDesc) {
    var rongPanel = rongEl('rongArticlePanel');
    if (rongPanel) {
      rongPanel.innerHTML = '<div class="rong_detail_state">'
        + '<strong>' + rongEscapeHtml(rongTitle) + '</strong>'
        + '<p>' + rongEscapeHtml(rongDesc) + '</p>'
        + '<div class="rong_detail_state_actions">'
        + '<a class="rong_btn rong_btn_sm" href="list.html">返回文章列表</a>'
        + '<a class="rong_btn rong_btn_sm rong_btn_ghost" href="index.html">返回首页</a>'
        + '</div></div>';
    }
    var rongComment = rongEl('rongCommentSection');
    var rongRecommend = rongEl('rongRecommendSection');
    if (rongComment) {
      rongComment.hidden = true;
    }
    if (rongRecommend) {
      rongRecommend.hidden = true;
    }
  }

  function rongRenderTags(rongArticle) {
    var rongMount = rongEl('rongDetailTags');
    if (!rongMount) {
      return;
    }
    rongMount.innerHTML = '';
    var rongTags = rongSplitTags(rongArticle.rong_tags);
    if (!rongTags.length) {
      rongMount.innerHTML = '<span class="rong_tag">暂无标签</span>';
      return;
    }
    rongTags.forEach(function (rongTag) {
      var rongLink = document.createElement('a');
      rongLink.className = 'rong_tag';
      rongLink.href = 'search.html?kw=' + encodeURIComponent(rongTag);
      rongLink.textContent = '#' + rongTag;
      rongMount.appendChild(rongLink);
    });
  }

  function rongRenderKeywords(rongArticle) {
    var rongMount = rongEl('rongDetailKeywords');
    if (!rongMount) {
      return;
    }
    rongMount.innerHTML = '';
    var rongText = [rongArticle.rong_title, rongArticle.rong_summary, rongArticle.rong_content].filter(Boolean).join(' ');
    var rongKeywords = rongGetKeywords(rongText, 5);

    if (!rongKeywords.length) {
      rongMount.hidden = true;
      return;
    }

    var rongLabel = document.createElement('span');
    rongLabel.className = 'rong_detail_keywords_label';
    rongLabel.textContent = '关键词';
    rongMount.appendChild(rongLabel);

    rongKeywords.forEach(function (rongKeyword) {
      var rongLink = document.createElement('a');
      rongLink.className = 'rong_keyword_tag';
      rongLink.href = 'search.html?kw=' + encodeURIComponent(rongKeyword.word);
      rongLink.textContent = rongKeyword.word;
      rongLink.title = 'TF-IDF 权重 ' + rongKeyword.score;
      rongMount.appendChild(rongLink);
    });
    rongMount.hidden = false;
  }

  function rongRenderContent(rongArticle) {
    var rongContent = rongEl('rongDetailContent');
    if (!rongContent) {
      return;
    }
    rongContent.innerHTML = '';
    var rongRaw = String(rongArticle.rong_content || '').trim();
    if (!rongRaw) {
      var rongEmptyP = document.createElement('p');
      rongEmptyP.textContent = '暂无正文内容。';
      rongContent.appendChild(rongEmptyP);
      return;
    }

    var rongEscaped = rongEscapeHtml(rongRaw);
    var rongLines = rongEscaped.split(/\r?\n/);
    rongLines.forEach(function (rongLine) {
      var rongP = document.createElement('p');
      if (!rongLine.trim()) {
        rongP.className = 'rong_is_blank';
      } else {
        rongP.innerHTML = rongLine;
      }
      rongContent.appendChild(rongP);
    });
  }

  function rongUpdateFavButton() {
    var rongBtn = rongEl('rongFavBtn');
    if (!rongBtn) {
      return;
    }
    var rongActive = rongIsFavorite(rongState.id);
    rongBtn.classList.toggle('rong_is_active', rongActive);
    rongBtn.textContent = rongActive ? '★ 已收藏' : '☆ 收藏文章';
  }

  function rongBindFavorite() {
    var rongBtn = rongEl('rongFavBtn');
    if (!rongBtn || rongBtn.dataset.rongBound) {
      return;
    }
    rongBtn.dataset.rongBound = '1';
    rongBtn.addEventListener('click', function () {
      if (!rongState.article) {
        return;
      }
      var rongNowFavorite = rongToggleFavorite(rongState.article);
      rongUpdateFavButton();
      rongToast(rongNowFavorite ? '已收藏文章' : '已取消收藏', 'success');
    });
    rongUpdateFavButton();
  }

  function rongRenderArticle(rongArticle) {
    rongState.article = rongArticle;

    document.title = (rongArticle.rong_title || '文章详情') + ' | 荣子祎的博客';

    var rongCat = rongEl('rongDetailCat');
    if (rongCat) {
      rongCat.textContent = rongArticle.rong_category_name || '文章';
    }
    var rongTitle = rongEl('rongDetailTitle');
    if (rongTitle) {
      rongTitle.textContent = rongArticle.rong_title || '未命名文章';
    }
    var rongAuthor = rongEl('rongDetailAuthor');
    if (rongAuthor) {
      rongAuthor.textContent = rongArticle.rong_author || '荣子祎';
    }
    var rongDate = rongEl('rongDetailDate');
    if (rongDate) {
      rongDate.textContent = '发布于 ' + (rongFormatDate(rongArticle.rong_created_at) || '—');
    }
    var rongViews = rongEl('rongDetailViews');
    if (rongViews) {
      rongViews.textContent = String(rongArticle.rong_views || 0);
    }
    var rongLikes = rongEl('rongDetailLikes');
    if (rongLikes) {
      rongLikes.textContent = String(rongArticle.rong_likes || 0);
    }

    rongRenderTags(rongArticle);
    rongRenderKeywords(rongArticle);
    rongRenderContent(rongArticle);

    var rongCover = rongEl('rongDetailCover');
    if (rongCover) {
      rongCover.src = rongAssetUrl(rongArticle.rong_cover, RONG_DEFAULT_COVER);
      rongCover.alt = rongArticle.rong_title || '文章封面';
      rongCover.hidden = false;
    }

    var rongLoading = rongEl('rongDetailLoading');
    var rongBody = rongEl('rongDetailBody');
    if (rongLoading) {
      rongLoading.hidden = true;
    }
    if (rongBody) {
      rongBody.hidden = false;
    }

    rongBindFavorite();
  }

  /* ---------------- 评论 ---------------- */

  function rongRenderComments(rongComments) {
    var rongList = rongEl('rongCommentList');
    var rongCount = rongEl('rongCommentCount');
    if (!rongList) {
      return;
    }
    rongList.innerHTML = '';
    if (rongCount) {
      rongCount.textContent = '共 ' + rongComments.length + ' 条';
    }

    if (!rongComments.length) {
      rongList.innerHTML = '<div class="rong_empty">还没有评论，来说两句吧。</div>';
      return;
    }

    rongComments.forEach(function (rongComment, rongIndex) {
      var rongItem = document.createElement('div');
      rongItem.className = 'rong_comment_item rong_fade_up';
      rongItem.style.animationDelay = (rongIndex * 0.04) + 's';

      var rongAvatar = document.createElement('div');
      rongAvatar.className = 'rong_comment_avatar';
      rongAvatar.textContent = String(rongComment.rong_nickname || '客').slice(0, 1);

      var rongBody = document.createElement('div');
      rongBody.className = 'rong_comment_body';

      var rongTop = document.createElement('div');
      rongTop.className = 'rong_comment_top';
      var rongName = document.createElement('span');
      rongName.className = 'rong_comment_name';
      rongName.textContent = rongComment.rong_nickname || '匿名访客';
      var rongDate = document.createElement('span');
      rongDate.className = 'rong_comment_date';
      rongDate.textContent = rongFormatDate(rongComment.rong_created_at);
      rongTop.appendChild(rongName);
      rongTop.appendChild(rongDate);

      var rongText = document.createElement('p');
      rongText.className = 'rong_comment_text';
      rongText.textContent = rongComment.rong_content || '';

      rongBody.appendChild(rongTop);
      rongBody.appendChild(rongText);
      rongItem.appendChild(rongAvatar);
      rongItem.appendChild(rongBody);
      rongList.appendChild(rongItem);
    });
  }

  function rongLoadComments() {
    var rongList = rongEl('rongCommentList');
    if (rongList) {
      rongList.innerHTML = '<div class="rong_loading"><span class="rong_spinner"></span>评论加载中……</div>';
    }
    rongFetch(RONG_API_BASE + '/article/comments?rong_article_id=' + encodeURIComponent(rongState.id))
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '评论数据异常');
        }
        rongRenderComments(rongJson.data.rong_list || []);
      })
      .catch(function (rongErr) {
        console.error('[rong_detail] 评论加载失败：', rongErr);
        if (rongList) {
          rongList.innerHTML = '<div class="rong_empty">评论加载失败，请稍后重试。</div>';
        }
      });
  }

  function rongSetCommentMsg(rongText, rongType) {
    var rongMsg = rongEl('rongCommentMsg');
    if (!rongMsg) {
      return;
    }
    rongMsg.textContent = rongText;
    rongMsg.className = 'rong_comment_msg' + (rongType ? ' rong_is_' + rongType : '');
  }

  function rongBindCommentForm() {
    var rongForm = rongEl('rongCommentForm');
    if (!rongForm || rongForm.dataset.rongBound) {
      return;
    }
    rongForm.dataset.rongBound = '1';

    var rongUser = rongGetUser();
    var rongNickname = rongEl('rongCommentNickname');
    if (rongUser && rongNickname && !rongNickname.value) {
      rongNickname.value = rongUser.rong_nickname || rongUser.rong_username || '';
    }

    rongForm.addEventListener('submit', function (rongEvent) {
      rongEvent.preventDefault();
      var rongNicknameEl = rongEl('rongCommentNickname');
      var rongContentEl = rongEl('rongCommentContent');
      var rongSubmit = rongEl('rongCommentSubmit');
      var rongNicknameValue = rongNicknameEl.value.trim();
      var rongContentValue = rongContentEl.value.trim();

      rongNicknameEl.classList.remove('rong_is_error');
      rongContentEl.classList.remove('rong_is_error');

      if (!rongNicknameValue) {
        rongNicknameEl.classList.add('rong_is_error');
        rongNicknameEl.focus();
        rongSetCommentMsg('请填写昵称', 'error');
        return;
      }
      if (rongContentValue.length < 2) {
        rongContentEl.classList.add('rong_is_error');
        rongContentEl.focus();
        rongSetCommentMsg('评论内容至少 2 个字', 'error');
        return;
      }

      rongSubmit.disabled = true;
      rongSetCommentMsg('正在提交评论……', '');
      rongFetch(RONG_API_BASE + '/comment/add', {
        method: 'POST',
        body: {
          rong_article_id: rongState.id,
          rong_nickname: rongNicknameValue,
          rong_content: rongContentValue
        }
      })
        .then(function (rongJson) {
          if (rongJson.code !== 0) {
            throw new Error(rongJson.msg || '评论提交失败');
          }
          rongContentEl.value = '';
          rongSetCommentMsg(rongJson.msg || '评论已提交，待审核后展示', 'success');
          rongToast('评论已提交，待审核', 'success');
        })
        .catch(function (rongErr) {
          console.error('[rong_detail] 评论提交失败：', rongErr);
          rongSetCommentMsg(rongErr.message || '评论提交失败，请稍后重试', 'error');
          rongToast('评论提交失败', 'error');
        })
        .then(function () {
          rongSubmit.disabled = false;
        });
    });
  }

  /* ---------------- 推荐阅读 ---------------- */

  function rongRenderRecommend(rongArticles) {
    var rongList = rongEl('rongRecommendList');
    var rongSection = rongEl('rongRecommendSection');
    if (!rongList || !rongSection) {
      return;
    }
    rongList.innerHTML = '';
    if (!rongArticles.length) {
      rongSection.hidden = true;
      return;
    }
    rongArticles.forEach(function (rongArticle, rongIndex) {
      var rongCard = rongRenderArticleCard(rongArticle);
      rongCard.style.animationDelay = (rongIndex * 0.06) + 's';
      rongList.appendChild(rongCard);
    });
    rongSection.hidden = false;
  }

  function rongLoadRecommend() {
    rongFetch(RONG_API_BASE + '/article/list?page=1&size=20&rong_sort=latest')
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '文章数据异常');
        }
        var rongList = rongJson.data.rong_list || [];
        var rongSimilar = rongSimilarArticles(rongState.article, rongList, 3);
        if (!rongSimilar.length && rongState.article && rongState.article.rong_category_id) {
          return rongFetch(RONG_API_BASE + '/article/list?page=1&size=6&rong_category_id=' + encodeURIComponent(rongState.article.rong_category_id))
            .then(function (rongCatJson) {
              var rongCatList = rongCatJson && rongCatJson.data ? (rongCatJson.data.rong_list || []) : [];
              rongRenderRecommend(rongSimilarArticles(rongState.article, rongCatList, 3));
            });
        }
        rongRenderRecommend(rongSimilar);
        return null;
      })
      .catch(function (rongErr) {
        console.error('[rong_detail] 推荐阅读加载失败：', rongErr);
        var rongSection = rongEl('rongRecommendSection');
        if (rongSection) {
          rongSection.hidden = true;
        }
      });
  }

  /* ---------------- 初始化 ---------------- */

  function rongLoadDetail() {
    rongFetch(RONG_API_BASE + '/article/detail?id=' + encodeURIComponent(rongState.id))
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '文章不存在');
        }
        var rongData = rongJson.data.rong_article || rongJson.data;
        if (!rongData || rongData.rong_id === undefined) {
          throw new Error('文章数据为空');
        }
        rongRenderArticle(rongData);

        var rongCommentSection = rongEl('rongCommentSection');
        if (rongCommentSection) {
          rongCommentSection.hidden = false;
        }
        rongBindCommentForm();
        rongLoadComments();
        rongLoadRecommend();
      })
      .catch(function (rongErr) {
        console.error('[rong_detail] 文章详情加载失败：', rongErr);
        rongShowError('文章加载失败', rongErr.message || '请确认后端服务已启动，或返回文章列表重新选择。');
      });
  }

  function rongInit() {
    if (!rongState.id) {
      console.error('[rong_detail] 缺少文章 id 参数');
      rongShowError('缺少文章 id', '请在地址中携带文章 id，例如 detail.html?id=1，或返回文章列表重新进入。');
      return;
    }
    rongLoadDetail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', rongInit);
  } else {
    rongInit();
  }
})();

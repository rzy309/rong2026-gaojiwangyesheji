// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 文章列表页：分类 tab、排序切换、文章卡片与分页 */

(function rongInitListPage() {
  var rongState = {
    page: 1,
    size: 6,
    total: 0,
    categoryId: String(rongGetQuery('rong_category_id') || ''),
    sort: 'latest',
    categories: []
  };

  function rongEl(rongId) {
    return document.getElementById(rongId);
  }

  function rongUpdateUrl() {
    var rongParams = new URLSearchParams();
    if (rongState.categoryId) {
      rongParams.set('rong_category_id', rongState.categoryId);
    }
    if (rongState.sort !== 'latest') {
      rongParams.set('rong_sort', rongState.sort);
    }
    var rongQuery = rongParams.toString();
    history.replaceState(null, '', 'list.html' + (rongQuery ? '?' + rongQuery : ''));
  }

  function rongSetActiveTab() {
    document.querySelectorAll('#rongCatTabs .rong_tab_btn').forEach(function (rongBtn) {
      rongBtn.classList.toggle('rong_is_active', String(rongBtn.dataset.rongCatId || '') === rongState.categoryId);
    });
  }

  function rongRenderTabs(rongCategories) {
    var rongTabs = rongEl('rongCatTabs');
    if (!rongTabs) {
      return;
    }
    rongTabs.innerHTML = '';

    var rongAllBtn = document.createElement('button');
    rongAllBtn.type = 'button';
    rongAllBtn.className = 'rong_tab_btn';
    rongAllBtn.dataset.rongCatId = '';
    rongAllBtn.textContent = '全部';
    rongTabs.appendChild(rongAllBtn);

    rongCategories.slice(0, 8).forEach(function (rongCat) {
      var rongBtn = document.createElement('button');
      rongBtn.type = 'button';
      rongBtn.className = 'rong_tab_btn';
      rongBtn.dataset.rongCatId = String(rongCat.rong_id);
      rongBtn.textContent = rongCat.rong_name;
      rongTabs.appendChild(rongBtn);
    });

    rongSetActiveTab();
  }

  function rongRenderFallbackTabs() {
    var rongTabs = rongEl('rongCatTabs');
    if (!rongTabs) {
      return;
    }
    rongTabs.innerHTML = '';
    var rongAllBtn = document.createElement('button');
    rongAllBtn.type = 'button';
    rongAllBtn.className = 'rong_tab_btn rong_is_active';
    rongAllBtn.dataset.rongCatId = '';
    rongAllBtn.textContent = '全部';
    rongTabs.appendChild(rongAllBtn);

    ['前端开发', '后端开发', '数据库', 'AI 写作', '生活随笔', '读书笔记', '教程分享', '项目复盘'].forEach(function (rongName) {
      var rongBtn = document.createElement('button');
      rongBtn.type = 'button';
      rongBtn.className = 'rong_tab_btn';
      rongBtn.textContent = rongName;
      rongBtn.disabled = true;
      rongBtn.title = '分类接口暂不可用';
      rongTabs.appendChild(rongBtn);
    });
  }

  function rongLoadCategories() {
    return rongFetch(RONG_API_BASE + '/category/list')
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '分类数据异常');
        }
        rongState.categories = rongJson.data.rong_list || [];
        rongRenderTabs(rongState.categories);
      })
      .catch(function (rongErr) {
        console.error('[rong_list] 分类加载失败：', rongErr);
        rongRenderFallbackTabs();
      });
  }

  function rongGetCategoryName() {
    var rongFound = rongState.categories.find(function (rongCat) {
      return String(rongCat.rong_id) === rongState.categoryId;
    });
    return rongFound ? rongFound.rong_name : '';
  }

  function rongRenderError() {
    var rongContainer = rongEl('rongListContainer');
    if (!rongContainer) {
      return;
    }
    rongContainer.innerHTML = '<div class="rong_empty"><strong>文章加载失败</strong>请确认后端服务已启动（端口 9309），或点击下方按钮重试。'
      + '<div style="margin-top:14px;"><button class="rong_btn rong_btn_sm" type="button" id="rongListRetry">重新加载</button></div></div>';
    var rongRetry = rongEl('rongListRetry');
    if (rongRetry) {
      rongRetry.addEventListener('click', function () {
        rongLoadArticles(rongState.page);
      });
    }
  }

  function rongLoadArticles(rongPage) {
    var rongPageValue = Math.max(1, Number(rongPage) || 1);
    var rongContainer = rongEl('rongListContainer');
    var rongSummary = rongEl('rongListSummary');
    var rongPagination = rongEl('rongListPagination');
    if (!rongContainer) {
      return;
    }

    rongContainer.innerHTML = '<div class="rong_loading"><span class="rong_spinner"></span>文章加载中……</div>';
    if (rongPagination) {
      rongPagination.innerHTML = '';
    }

    var rongUrl = RONG_API_BASE + '/article/list?page=' + rongPageValue + '&size=' + rongState.size
      + '&rong_sort=' + encodeURIComponent(rongState.sort)
      + (rongState.categoryId ? '&rong_category_id=' + encodeURIComponent(rongState.categoryId) : '');

    rongFetch(rongUrl)
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '文章数据异常');
        }
        var rongData = rongJson.data;
        var rongArticles = rongData.rong_list || [];
        rongState.page = Number(rongData.rong_page || rongPageValue);
        rongState.total = Number(rongData.rong_total || 0);

        rongContainer.innerHTML = '';

        var rongCatName = rongGetCategoryName();
        if (rongSummary) {
          rongSummary.innerHTML = '<span>' + (rongCatName ? '分类：' + rongEscapeHtml(rongCatName) : '全部文章')
            + ' · 共 <strong>' + rongState.total + '</strong> 篇 · 排序：' + (rongState.sort === 'hot' ? '最热' : '最新') + '</span>';
        }

        if (!rongArticles.length) {
          rongContainer.innerHTML = '<div class="rong_empty"><strong>该筛选条件下暂无文章</strong>可以切换其他分类，或 <a class="rong_link" href="list.html">查看全部文章</a>。</div>';
          return;
        }

        rongArticles.forEach(function (rongArticle, rongIndex) {
          var rongCard = rongRenderArticleCard(rongArticle);
          rongCard.style.animationDelay = (rongIndex * 0.05) + 's';
          rongContainer.appendChild(rongCard);
        });

        if (rongPagination) {
          rongPagination.innerHTML = '';
          rongPagination.appendChild(rongRenderPagination({
            total: rongState.total,
            page: rongState.page,
            size: rongState.size,
            onChange: function (rongTargetPage) {
              rongLoadArticles(rongTargetPage);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }));
        }
      })
      .catch(function (rongErr) {
        console.error('[rong_list] 文章加载失败：', rongErr);
        if (rongSummary) {
          rongSummary.textContent = '文章加载失败';
        }
        rongRenderError();
      });
  }

  function rongBindFilters() {
    var rongTabs = rongEl('rongCatTabs');
    if (rongTabs) {
      rongTabs.addEventListener('click', function (rongEvent) {
        var rongBtn = rongEvent.target.closest('.rong_tab_btn');
        if (!rongBtn || rongBtn.disabled) {
          return;
        }
        rongState.categoryId = String(rongBtn.dataset.rongCatId || '');
        rongState.page = 1;
        rongSetActiveTab();
        rongUpdateUrl();
        rongLoadArticles(1);
      });
    }

    var rongSortTabs = rongEl('rongSortTabs');
    if (rongSortTabs) {
      rongSortTabs.addEventListener('click', function (rongEvent) {
        var rongBtn = rongEvent.target.closest('.rong_sort_btn');
        if (!rongBtn) {
          return;
        }
        rongState.sort = rongBtn.dataset.rongSort === 'hot' ? 'hot' : 'latest';
        rongState.page = 1;
        rongSortTabs.querySelectorAll('.rong_sort_btn').forEach(function (rongItem) {
          rongItem.classList.toggle('rong_is_active', rongItem === rongBtn);
        });
        rongUpdateUrl();
        rongLoadArticles(1);
      });
    }
  }

  function rongInit() {
    // URL 中的排序参数（可选）
    if (rongGetQuery('rong_sort') === 'hot') {
      rongState.sort = 'hot';
      var rongHotBtn = document.querySelector('#rongSortTabs [data-rong-sort="hot"]');
      if (rongHotBtn) {
        rongHotBtn.classList.add('rong_is_active');
        var rongLatestBtn = document.querySelector('#rongSortTabs [data-rong-sort="latest"]');
        if (rongLatestBtn) {
          rongLatestBtn.classList.remove('rong_is_active');
        }
      }
    }

    rongBindFilters();
    rongLoadCategories().then(function () {
      rongLoadArticles(1);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', rongInit);
  } else {
    rongInit();
  }
})();

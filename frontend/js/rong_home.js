// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 首页逻辑：轮播推荐、分类入口、文章流分页、页面导航与统计 */

(function rongInitHomePage() {
  var rongState = {
    page: 1,
    size: 6,
    total: 0,
    carouselIndex: 0,
    carouselCount: 0,
    carouselTimer: null,
    categoryCount: 0
  };

  var rongFallbackCategories = [
    { rong_id: '', rong_name: '前端开发', rong_article_count: null },
    { rong_id: '', rong_name: '后端开发', rong_article_count: null },
    { rong_id: '', rong_name: '数据库', rong_article_count: null },
    { rong_id: '', rong_name: 'AI 写作', rong_article_count: null },
    { rong_id: '', rong_name: '生活随笔', rong_article_count: null },
    { rong_id: '', rong_name: '读书笔记', rong_article_count: null },
    { rong_id: '', rong_name: '教程分享', rong_article_count: null },
    { rong_id: '', rong_name: '项目复盘', rong_article_count: null }
  ];

  var rongFallbackSlides = [
    {
      rong_id: '',
      rong_title: '用原生前端搭建一个会呼吸的博客首页',
      rong_summary: '从 Canvas 粒子背景到玻璃拟态卡片，逐步拆解博客首页的视觉层次与交互细节。',
      rong_cover: 'images/rong_blog_cover.jpg',
      rong_category_name: '项目推荐'
    },
    {
      rong_id: '',
      rong_title: '博客文章列表的排序、筛选与分页设计',
      rong_summary: '分类标签、最新与最热排序，以及分页组件在前端项目中的组合方式。',
      rong_cover: 'images/rong_blog_tech.jpg',
      rong_category_name: '前端实践'
    },
    {
      rong_id: '',
      rong_title: '把 AI 写作入口放进博客侧边栏',
      rong_summary: '生成、润色、摘要、续写四种模式，让写作助手成为博客的一部分。',
      rong_cover: 'images/rong_blog_writing.jpg',
      rong_category_name: 'AI 写作'
    }
  ];

  var rongIconPool = [
    'fonts/rong_icon_boke_3.svg',
    'fonts/rong_icon_boke_news.svg',
    'fonts/rong_icon_blogger3.svg',
    'fonts/rong_icon_boke_dingyue.svg',
    'fonts/rong_icon_boke_yuan_2.svg',
    'fonts/rong_icon_xie_boke.svg',
    'fonts/rong_icon_boke_yuan.svg',
    'fonts/rong_icon_boke_3.svg'
  ];

  function rongEl(rongId) {
    return document.getElementById(rongId);
  }

  function rongSetStat(rongId, rongValue) {
    var rongTarget = rongEl(rongId);
    if (rongTarget) {
      rongTarget.textContent = String(rongValue);
    }
  }

  /* ---------------- 轮播 ---------------- */

  function rongBuildSlide(rongArticle) {
    var rongSlide = document.createElement('a');
    rongSlide.className = 'rong_carousel_slide';
    rongSlide.href = rongArticle.rong_id ? 'detail.html?id=' + encodeURIComponent(rongArticle.rong_id) : 'list.html';

    var rongImg = document.createElement('img');
    rongImg.src = rongAssetUrl(rongArticle.rong_cover, RONG_DEFAULT_COVER);
    rongImg.alt = rongArticle.rong_title || '推荐文章封面';

    var rongMask = document.createElement('div');
    rongMask.className = 'rong_carousel_mask';

    var rongContent = document.createElement('div');
    rongContent.className = 'rong_carousel_content';

    var rongCat = document.createElement('span');
    rongCat.className = 'rong_carousel_cat';
    rongCat.textContent = rongArticle.rong_category_name || '博客推荐';

    var rongTitle = document.createElement('h3');
    rongTitle.className = 'rong_carousel_title';
    rongTitle.textContent = rongArticle.rong_title || '未命名文章';

    var rongSummary = document.createElement('p');
    rongSummary.className = 'rong_carousel_summary';
    rongSummary.textContent = rongArticle.rong_summary || '暂无摘要';

    var rongMore = document.createElement('span');
    rongMore.className = 'rong_carousel_more';
    rongMore.textContent = rongArticle.rong_id ? '阅读全文 →' : '前往文章列表 →';

    rongContent.appendChild(rongCat);
    rongContent.appendChild(rongTitle);
    rongContent.appendChild(rongSummary);
    rongContent.appendChild(rongMore);

    rongSlide.appendChild(rongImg);
    rongSlide.appendChild(rongMask);
    rongSlide.appendChild(rongContent);
    return rongSlide;
  }

  function rongShowCarousel(rongIndex) {
    var rongSlides = document.querySelectorAll('.rong_carousel_slide');
    var rongDots = document.querySelectorAll('.rong_carousel_dot');
    if (!rongSlides.length) {
      return;
    }
    rongState.carouselIndex = (rongIndex + rongSlides.length) % rongSlides.length;
    rongSlides.forEach(function (rongSlide, rongI) {
      rongSlide.classList.toggle('rong_is_active', rongI === rongState.carouselIndex);
    });
    rongDots.forEach(function (rongDot, rongI) {
      rongDot.classList.toggle('rong_is_active', rongI === rongState.carouselIndex);
    });
  }

  function rongStopCarousel() {
    if (rongState.carouselTimer) {
      clearInterval(rongState.carouselTimer);
      rongState.carouselTimer = null;
    }
  }

  function rongStartCarousel() {
    rongStopCarousel();
    if (rongState.carouselCount <= 1) {
      return;
    }
    rongState.carouselTimer = setInterval(function () {
      rongShowCarousel(rongState.carouselIndex + 1);
    }, 5000);
  }

  function rongRenderCarousel(rongArticles) {
    var rongTrack = rongEl('rongCarouselTrack');
    var rongDots = rongEl('rongCarouselDots');
    if (!rongTrack || !rongDots) {
      return;
    }
    rongTrack.innerHTML = '';
    rongDots.innerHTML = '';

    var rongSlides = rongArticles.slice(0, 4);
    if (!rongSlides.length) {
      rongSlides = rongFallbackSlides;
    }

    rongState.carouselCount = rongSlides.length;
    rongState.carouselIndex = 0;

    rongSlides.forEach(function (rongArticle, rongIndex) {
      rongTrack.appendChild(rongBuildSlide(rongArticle));

      var rongDot = document.createElement('button');
      rongDot.type = 'button';
      rongDot.className = 'rong_carousel_dot';
      rongDot.setAttribute('aria-label', '切换到第 ' + (rongIndex + 1) + ' 张推荐');
      rongDot.addEventListener('click', function () {
        rongShowCarousel(rongIndex);
        rongStartCarousel();
      });
      rongDots.appendChild(rongDot);
    });

    rongShowCarousel(0);
    rongStartCarousel();
  }

  function rongBindCarousel() {
    var rongPrev = rongEl('rongCarouselPrev');
    var rongNext = rongEl('rongCarouselNext');
    var rongCarousel = rongEl('rongCarousel');

    if (rongPrev) {
      rongPrev.addEventListener('click', function () {
        rongShowCarousel(rongState.carouselIndex - 1);
        rongStartCarousel();
      });
    }
    if (rongNext) {
      rongNext.addEventListener('click', function () {
        rongShowCarousel(rongState.carouselIndex + 1);
        rongStartCarousel();
      });
    }
    if (rongCarousel) {
      rongCarousel.addEventListener('mouseenter', rongStopCarousel);
      rongCarousel.addEventListener('mouseleave', rongStartCarousel);
    }
  }

  /* ---------------- 文章流 ---------------- */

  function rongRenderFeed(rongArticles) {
    var rongList = rongEl('rongArticleList');
    if (!rongList) {
      return;
    }
    rongList.innerHTML = '';

    if (!rongArticles.length) {
      rongList.innerHTML = '<div class="rong_empty"><strong>暂无文章</strong>后端返回了空列表，可前往 <a class="rong_link" href="list.html">文章列表</a> 查看。</div>';
      return;
    }

    rongArticles.forEach(function (rongArticle, rongIndex) {
      var rongCard = rongRenderArticleCard(rongArticle);
      rongCard.style.animationDelay = (rongIndex * 0.06) + 's';
      rongList.appendChild(rongCard);
    });
  }

  function rongRenderFeedError() {
    var rongList = rongEl('rongArticleList');
    if (!rongList) {
      return;
    }
    rongList.innerHTML = '<div class="rong_empty"><strong>文章加载失败</strong>请确认后端服务已启动（端口 9309），或稍后刷新页面。</div>';
  }

  function rongLoadFeed(rongPage, rongFirstLoad) {
    var rongPageValue = Math.max(1, Number(rongPage) || 1);
    if (rongFirstLoad) {
      var rongList = rongEl('rongArticleList');
      if (rongList) {
        rongList.innerHTML = '<div class="rong_loading"><span class="rong_spinner"></span>文章加载中……</div>';
      }
    }

    rongFetch(RONG_API_BASE + '/article/list?page=' + rongPageValue + '&size=' + rongState.size + '&rong_sort=latest')
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '文章数据异常');
        }
        var rongData = rongJson.data;
        var rongArticles = rongData.rong_list || [];
        rongState.page = Number(rongData.rong_page || rongPageValue);
        rongState.total = Number(rongData.rong_total || 0);

        if (rongFirstLoad) {
          rongRenderCarousel(rongArticles);
        }
        rongRenderFeed(rongArticles);

        var rongCountEl = rongEl('rongFeedCount');
        if (rongCountEl) {
          rongCountEl.textContent = '共 ' + rongState.total + ' 篇';
        }
        rongSetStat('rongStatArticle', rongState.total);

        var rongMount = rongEl('rongPaginationMount');
        if (rongMount) {
          rongMount.innerHTML = '';
          rongMount.appendChild(rongRenderPagination({
            total: rongState.total,
            page: rongState.page,
            size: rongState.size,
            onChange: function (rongTargetPage) {
              rongLoadFeed(rongTargetPage, false);
              var rongFeed = rongEl('rongFeedSection');
              if (rongFeed && rongFeed.scrollIntoView) {
                rongFeed.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }
          }));
        }
      })
      .catch(function (rongErr) {
        console.error('[rong_home] 文章列表加载失败：', rongErr);
        if (rongFirstLoad) {
          rongRenderCarousel(rongFallbackSlides);
        }
        rongRenderFeedError();
        var rongMount = rongEl('rongPaginationMount');
        if (rongMount) {
          rongMount.innerHTML = '';
        }
      });
  }

  /* ---------------- 分类 ---------------- */

  function rongRenderCategories(rongCategories) {
    var rongGrid = rongEl('rongCategoryGrid');
    if (!rongGrid) {
      return;
    }
    rongGrid.innerHTML = '';
    rongCategories.slice(0, 8).forEach(function (rongCat, rongIndex) {
      var rongCard = document.createElement('a');
      rongCard.className = 'rong_category_card';
      rongCard.href = 'list.html' + (rongCat.rong_id ? '?rong_category_id=' + encodeURIComponent(rongCat.rong_id) : '');

      var rongIcon = document.createElement('span');
      rongIcon.className = 'rong_category_icon';
      var rongImg = document.createElement('img');
      rongImg.src = rongIconPool[rongIndex % rongIconPool.length];
      rongImg.alt = rongCat.rong_name || '分类';
      rongIcon.appendChild(rongImg);

      var rongName = document.createElement('span');
      rongName.className = 'rong_category_name';
      rongName.textContent = rongCat.rong_name || '未命名分类';

      var rongCount = document.createElement('span');
      rongCount.className = 'rong_category_count';
      rongCount.textContent = rongCat.rong_article_count === null || rongCat.rong_article_count === undefined
        ? '文章数待加载'
        : (rongCat.rong_article_count + ' 篇文章');

      rongCard.appendChild(rongIcon);
      rongCard.appendChild(rongName);
      rongCard.appendChild(rongCount);
      rongGrid.appendChild(rongCard);
    });
  }

  function rongLoadCategories() {
    rongFetch(RONG_API_BASE + '/category/list')
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '分类数据异常');
        }
        var rongCats = rongJson.data.rong_list || [];
        if (!rongCats.length) {
          throw new Error('分类列表为空');
        }
        rongState.categoryCount = rongCats.length;
        rongRenderCategories(rongCats);
        rongSetStat('rongStatCategory', rongCats.length);
      })
      .catch(function (rongErr) {
        console.error('[rong_home] 分类加载失败：', rongErr);
        rongRenderCategories(rongFallbackCategories);
        rongSetStat('rongStatCategory', rongFallbackCategories.length);
      });
  }

  /* ---------------- 页面导航 ---------------- */

  function rongBuildCorePages() {
    return [
      { title: '首页', file: 'index.html', desc: '项目首页、推荐轮播与最新文章流' },
      { title: '文章列表', file: 'list.html', desc: '分类筛选、最新 / 最热排序与分页' },
      { title: '搜索', file: 'search.html', desc: '关键词搜索、搜索历史与结果高亮' },
      { title: '关于项目', file: 'about.html', desc: '项目介绍、技术栈、参考原型与联系方式' },
      { title: '我的', file: 'profile.html', desc: '用户信息、我的收藏、主题设置与管理端入口' },
      { title: '登录', file: 'login.html', desc: '账号登录、登录态保存与回跳' },
      { title: '注册', file: 'register.html', desc: '用户名、昵称、手机号与密码校验' },
      { title: '数据库连接', file: 'database.html', desc: '输入用户名密码连接 SQLite 数据库' }
    ];
  }

  function rongRenderPages(rongApiList) {
    var rongMount = rongEl('rongPageNav');
    if (!rongMount) {
      return;
    }
    var rongCore = rongBuildCorePages();
    var rongMap = {};
    rongCore.forEach(function (rongPage) {
      rongMap[rongPage.file] = rongPage;
    });

    (rongApiList || []).forEach(function (rongItem) {
      var rongFile = String(rongItem.rong_page_file || '').replace(/^\.?\//, '');
      if (rongMap[rongFile]) {
        if (rongItem.rong_page_title) {
          rongMap[rongFile].title = rongItem.rong_page_title;
        }
        if (rongItem.rong_page_desc) {
          rongMap[rongFile].desc = rongItem.rong_page_desc;
        }
      }
    });

    rongMount.innerHTML = '';
    rongCore.forEach(function (rongPage, rongIndex) {
      var rongLink = document.createElement('a');
      rongLink.className = 'rong_page_nav_item rong_fade_up';
      rongLink.href = rongPage.file;
      rongLink.style.animationDelay = (rongIndex * 0.04) + 's';

      var rongIndexEl = document.createElement('span');
      rongIndexEl.className = 'rong_page_nav_index';
      rongIndexEl.textContent = String(rongIndex + 1).padStart(2, '0');

      var rongBody = document.createElement('span');
      rongBody.className = 'rong_page_nav_body';
      var rongTitle = document.createElement('span');
      rongTitle.className = 'rong_page_nav_title';
      rongTitle.textContent = rongPage.title;
      var rongDesc = document.createElement('span');
      rongDesc.className = 'rong_page_nav_desc';
      rongDesc.textContent = rongPage.desc;
      rongBody.appendChild(rongTitle);
      rongBody.appendChild(rongDesc);

      var rongArrow = document.createElement('span');
      rongArrow.className = 'rong_page_nav_arrow';
      rongArrow.textContent = '→';

      rongLink.appendChild(rongIndexEl);
      rongLink.appendChild(rongBody);
      rongLink.appendChild(rongArrow);
      rongMount.appendChild(rongLink);
    });

    rongSetStat('rongStatPage', rongCore.length);
  }

  function rongLoadPages() {
    rongFetch(RONG_API_BASE + '/page/list?rong_status=published')
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '页面数据异常');
        }
        var rongList = rongJson.data.rong_list || [];
        rongRenderPages(rongList);

        var rongNote = rongEl('rongNavNote');
        if (rongNote) {
          rongNote.textContent = '接口 /api/rong/page/list 返回 ' + rongList.length + ' 条记录，已合并为 ' + rongBuildCorePages().length + ' 个前台页面入口。';
        }
      })
      .catch(function (rongErr) {
        console.error('[rong_home] 页面导航加载失败：', rongErr);
        rongRenderPages([]);
        var rongNote = rongEl('rongNavNote');
        if (rongNote) {
          rongNote.textContent = '页面导航接口暂不可用，已展示本地页面入口。';
        }
      });
  }

  /* ---------------- 初始化 ---------------- */

  function rongInit() {
    rongBindCarousel();
    rongLoadCategories();
    rongLoadFeed(1, true);
    rongLoadPages();
    rongSetStat('rongStatFavorite', rongGetFavorites().length);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', rongInit);
  } else {
    rongInit();
  }
})();

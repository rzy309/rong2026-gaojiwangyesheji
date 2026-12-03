// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 公共脚本：请求封装、页头页脚、主题、Toast、文章卡片、分页、收藏与侧栏 */

var RONG_API_BASE = '/api/rong';
var RONG_DEFAULT_COVER = 'images/rong_blog_cover.jpg';

/* ---------------- 基础存储 ---------------- */

function rongGetToken() {
  return localStorage.getItem('rong_token') || '';
}

function rongGetUser() {
  try {
    var rongRaw = localStorage.getItem('rong_user');
    return rongRaw ? JSON.parse(rongRaw) : null;
  } catch (rongErr) {
    console.error('[rong_common] 用户信息解析失败：', rongErr);
    return null;
  }
}

function rongSetAuth(rongToken, rongUser) {
  localStorage.setItem('rong_token', rongToken || '');
  localStorage.setItem('rong_user', JSON.stringify(rongUser || {}));
}

function rongClearAuth() {
  localStorage.removeItem('rong_token');
  localStorage.removeItem('rong_user');
}

/* ---------------- 工具函数 ---------------- */

function rongEscapeHtml(rongText) {
  return String(rongText === null || rongText === undefined ? '' : rongText)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function rongFormatDate(rongValue) {
  if (!rongValue) {
    return '';
  }
  var rongText = String(rongValue).trim();
  var rongMatch = rongText.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (rongMatch) {
    return rongMatch[1] + '-' + String(rongMatch[2]).padStart(2, '0') + '-' + String(rongMatch[3]).padStart(2, '0');
  }
  var rongDate = new Date(rongText);
  if (isNaN(rongDate.getTime())) {
    return rongText;
  }
  return rongDate.getFullYear() + '-' + String(rongDate.getMonth() + 1).padStart(2, '0') + '-' + String(rongDate.getDate()).padStart(2, '0');
}

function rongGetQuery(rongName) {
  return new URLSearchParams(window.location.search).get(rongName);
}

function rongAssetUrl(rongPath, rongFallback) {
  var rongValue = String(rongPath || '').trim();
  if (!rongValue) {
    return rongFallback || RONG_DEFAULT_COVER;
  }
  if (/^(https?:|data:|\/)/i.test(rongValue)) {
    return rongValue;
  }
  if (rongValue.indexOf('/') === -1) {
    return 'images/' + rongValue;
  }
  return rongValue;
}

function rongSplitTags(rongTags) {
  if (!rongTags) {
    return [];
  }
  if (Array.isArray(rongTags)) {
    return rongTags.filter(Boolean);
  }
  try {
    var rongParsed = JSON.parse(rongTags);
    if (Array.isArray(rongParsed)) {
      return rongParsed.filter(Boolean);
    }
  } catch (rongErr) {
    // 非 JSON 时按分隔符继续处理
  }
  return String(rongTags).split(/[,，、\s]+/).filter(Boolean);
}

function rongCurrentPageName() {
  var rongName = window.location.pathname.split('/').pop();
  return rongName || 'index.html';
}

function rongDebounce(rongFn, rongWait) {
  var rongTimer = null;
  return function () {
    var rongArgs = arguments;
    clearTimeout(rongTimer);
    rongTimer = setTimeout(function () {
      rongFn.apply(null, rongArgs);
    }, rongWait || 260);
  };
}

/* ---------------- 网络请求 ---------------- */

function rongFetch(rongUrl, rongOptions) {
  var rongOptionsCopy = Object.assign({}, rongOptions || {});
  var rongHeaders = Object.assign({}, rongOptionsCopy.headers || {});
  var rongToken = rongGetToken();

  if (rongToken) {
    rongHeaders.Authorization = 'Bearer ' + rongToken;
  }

  if (rongOptionsCopy.body && typeof rongOptionsCopy.body === 'object' && !(rongOptionsCopy.body instanceof FormData)) {
    rongHeaders['Content-Type'] = rongHeaders['Content-Type'] || 'application/json';
    rongOptionsCopy.body = JSON.stringify(rongOptionsCopy.body);
  }

  rongOptionsCopy.headers = rongHeaders;

  return fetch(rongUrl, rongOptionsCopy)
    .then(function (rongRes) {
      return rongRes.json().catch(function () {
        return { code: rongRes.status, msg: '响应不是合法的 JSON', data: null };
      }).then(function (rongJson) {
        console.log('[rong_api] ' + rongUrl + ' ->', rongJson);
        var rongAuthFailed = rongRes.status === 401 || Number(rongJson.code) === 401;
        if (rongAuthFailed) {
          var rongPage = rongCurrentPageName();
          rongClearAuth();
          if (rongPage !== 'login.html' && rongPage !== 'register.html') {
            var rongBack = encodeURIComponent(rongPage + window.location.search);
            window.location.href = 'login.html?redirect=' + rongBack;
          }
          throw new Error(rongJson.msg || '登录状态已失效，请重新登录');
        }
        if (!rongRes.ok) {
          throw new Error(rongJson.msg || ('请求失败，状态码 ' + rongRes.status));
        }
        return rongJson;
      });
    })
    .catch(function (rongErr) {
      console.error('[rong_api] 请求异常：' + rongUrl, rongErr);
      throw rongErr;
    });
}

// 兼容任务书中的拼写
var ronqFetch = rongFetch;

/* ---------------- Toast ---------------- */

function rongToast(rongMessage, rongType, rongDuration) {
  var rongWrap = document.querySelector('.rong_toast_wrap');
  if (!rongWrap) {
    rongWrap = document.createElement('div');
    rongWrap.className = 'rong_toast_wrap';
    document.body.appendChild(rongWrap);
  }
  var rongToastEl = document.createElement('div');
  rongToastEl.className = 'rong_toast' + (rongType ? ' rong_is_' + rongType : '');
  rongToastEl.textContent = rongMessage;
  rongWrap.appendChild(rongToastEl);

  setTimeout(function () {
    rongToastEl.classList.add('rong_is_leave');
    setTimeout(function () {
      rongToastEl.remove();
    }, 300);
  }, rongDuration || 2600);
}

/* ---------------- 主题 ---------------- */

function rongSetTheme(rongTheme) {
  var rongValue = rongTheme === 'light' ? 'light' : 'dark';
  document.body.classList.toggle('rong_theme_light', rongValue === 'light');
  localStorage.setItem('rong_theme', rongValue);
  var rongBtn = document.getElementById('rongThemeBtn');
  if (rongBtn) {
    var rongImg = rongBtn.querySelector('img');
    if (rongImg) {
      rongImg.src = rongValue === 'light' ? 'fonts/rong_icon_boke_yuan_2.svg' : 'fonts/rong_icon_boke_yuan.svg';
    }
    rongBtn.setAttribute('title', rongValue === 'light' ? '切换为深色主题' : '切换为浅色主题');
    rongBtn.setAttribute('aria-label', rongValue === 'light' ? '切换为深色主题' : '切换为浅色主题');
  }
  return rongValue;
}

function rongInitTheme() {
  var rongSaved = localStorage.getItem('rong_theme') || 'dark';
  rongSetTheme(rongSaved);
  var rongBtn = document.getElementById('rongThemeBtn');
  if (rongBtn && !rongBtn.dataset.rongBound) {
    rongBtn.dataset.rongBound = '1';
    rongBtn.addEventListener('click', function () {
      var rongNext = document.body.classList.contains('rong_theme_light') ? 'dark' : 'light';
      rongSetTheme(rongNext);
    });
  }
}

/* ---------------- 页头 ---------------- */

function rongRenderHeaderAuth() {
  var rongAuth = document.getElementById('rongHeaderAuth');
  if (!rongAuth) {
    return;
  }
  var rongUser = rongGetUser();
  var rongToken = rongGetToken();
  rongAuth.innerHTML = '';

  if (rongUser && rongToken) {
    var rongUserLink = document.createElement('a');
    rongUserLink.className = 'rong_header_user';
    rongUserLink.href = 'profile.html';
    rongUserLink.title = '进入我的主页';
    var rongName = document.createElement('span');
    rongName.textContent = rongUser.rong_nickname || rongUser.rong_username || '已登录';
    rongUserLink.appendChild(rongName);
    rongAuth.appendChild(rongUserLink);

    var rongLogout = document.createElement('button');
    rongLogout.type = 'button';
    rongLogout.className = 'rong_link';
    rongLogout.textContent = '退出';
    rongLogout.addEventListener('click', function () {
      rongClearAuth();
      rongToast('已退出登录', 'success');
      setTimeout(function () {
        window.location.href = 'index.html';
      }, 350);
    });
    rongAuth.appendChild(rongLogout);
  } else {
    var rongLogin = document.createElement('a');
    rongLogin.className = 'rong_btn rong_btn_sm rong_btn_ghost';
    rongLogin.href = 'login.html';
    rongLogin.textContent = '登录';
    rongAuth.appendChild(rongLogin);

    var rongRegister = document.createElement('a');
    rongRegister.className = 'rong_btn rong_btn_sm';
    rongRegister.href = 'register.html';
    rongRegister.textContent = '注册';
    rongAuth.appendChild(rongRegister);
  }
}

function rongInitHeader() {
  var rongPageName = rongCurrentPageName();
  var rongNavLinks = document.querySelectorAll('.rong_header_nav a');
  rongNavLinks.forEach(function (rongLink) {
    var rongHref = (rongLink.getAttribute('href') || '').split('?')[0];
    if (rongHref === rongPageName) {
      rongLink.classList.add('rong_is_active');
    }
  });

  rongRenderHeaderAuth();

  // 已登录访问登录/注册页，自动回到个人中心
  if ((rongPageName === 'login.html' || rongPageName === 'register.html') && rongGetToken() && rongGetUser()) {
    window.location.href = 'profile.html';
  }

  var rongYearEls = document.querySelectorAll('[data-rong-year]');
  rongYearEls.forEach(function (rongEl) {
    rongEl.textContent = new Date().getFullYear();
  });
}

/* ---------------- 返回顶部 ---------------- */

function rongInitBackTop() {
  var rongBtn = document.querySelector('.rong_backtop');
  if (!rongBtn) {
    rongBtn = document.createElement('button');
    rongBtn.type = 'button';
    rongBtn.className = 'rong_backtop';
    rongBtn.setAttribute('aria-label', '返回顶部');
    rongBtn.textContent = '↑';
    document.body.appendChild(rongBtn);
  }

  function rongToggle() {
    rongBtn.classList.toggle('rong_is_show', window.scrollY > 320);
  }

  window.addEventListener('scroll', rongToggle, { passive: true });
  rongToggle();

  rongBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------------- 文章卡片 ---------------- */

function rongRenderArticleCard(rongArticle) {
  var rongData = rongArticle || {};
  var rongId = rongData.rong_id;
  var rongDetailUrl = 'detail.html?id=' + encodeURIComponent(rongId);
  var rongCard = document.createElement('article');
  rongCard.className = 'rong_post_card rong_fade_up';

  var rongCoverLink = document.createElement('a');
  rongCoverLink.className = 'rong_post_cover';
  rongCoverLink.href = rongDetailUrl;
  var rongCoverImg = document.createElement('img');
  rongCoverImg.src = rongAssetUrl(rongData.rong_cover, RONG_DEFAULT_COVER);
  rongCoverImg.alt = rongData.rong_title || '文章封面';
  rongCoverImg.loading = 'lazy';
  rongCoverLink.appendChild(rongCoverImg);

  var rongBody = document.createElement('div');
  rongBody.className = 'rong_post_body';

  var rongMeta = document.createElement('div');
  rongMeta.className = 'rong_post_meta';

  if (rongData.rong_category_name) {
    var rongCatLink = document.createElement('a');
    rongCatLink.className = 'rong_post_cat';
    rongCatLink.href = 'list.html?rong_category_id=' + encodeURIComponent(rongData.rong_category_id || '');
    rongCatLink.textContent = rongData.rong_category_name;
    rongMeta.appendChild(rongCatLink);
  }

  if (rongData.rong_author) {
    var rongAuthor = document.createElement('span');
    rongAuthor.textContent = rongData.rong_author;
    rongMeta.appendChild(rongAuthor);
  }

  var rongDate = document.createElement('span');
  rongDate.textContent = rongFormatDate(rongData.rong_created_at);
  rongMeta.appendChild(rongDate);

  var rongTitle = document.createElement('h3');
  rongTitle.className = 'rong_post_title';
  var rongTitleLink = document.createElement('a');
  rongTitleLink.href = rongDetailUrl;
  rongTitleLink.textContent = rongData.rong_title || '未命名文章';
  rongTitle.appendChild(rongTitleLink);

  var rongSummary = document.createElement('p');
  rongSummary.className = 'rong_post_summary';
  rongSummary.textContent = rongData.rong_summary || '暂无摘要';

  var rongFoot = document.createElement('div');
  rongFoot.className = 'rong_post_foot';

  var rongTags = document.createElement('div');
  rongTags.className = 'rong_post_tags';
  rongSplitTags(rongData.rong_tags).slice(0, 3).forEach(function (rongTag) {
    var rongTagLink = document.createElement('a');
    rongTagLink.className = 'rong_tag';
    rongTagLink.href = 'search.html?kw=' + encodeURIComponent(rongTag);
    rongTagLink.textContent = '#' + rongTag;
    rongTags.appendChild(rongTagLink);
  });

  var rongStats = document.createElement('div');
  rongStats.className = 'rong_post_stats';
  var rongViews = document.createElement('span');
  rongViews.textContent = '阅读 ' + (rongData.rong_views || 0);
  var rongLikes = document.createElement('span');
  rongLikes.textContent = '点赞 ' + (rongData.rong_likes || 0);
  rongStats.appendChild(rongViews);
  rongStats.appendChild(rongLikes);

  rongFoot.appendChild(rongTags);
  rongFoot.appendChild(rongStats);

  rongBody.appendChild(rongMeta);
  rongBody.appendChild(rongTitle);
  rongBody.appendChild(rongSummary);
  rongBody.appendChild(rongFoot);

  rongCard.appendChild(rongCoverLink);
  rongCard.appendChild(rongBody);
  return rongCard;
}

/* ---------------- 分页 ---------------- */

function rongRenderPagination(rongOptions) {
  var rongOptionsValue = rongOptions || {};
  var rongTotal = Number(rongOptionsValue.total || 0);
  var rongPage = Math.max(1, Number(rongOptionsValue.page || 1));
  var rongSize = Math.max(1, Number(rongOptionsValue.size || 10));
  var rongOnChange = typeof rongOptionsValue.onChange === 'function' ? rongOptionsValue.onChange : function () {};
  var rongTotalPages = Math.max(1, Math.ceil(rongTotal / rongSize));
  var rongWrap = document.createElement('nav');
  rongWrap.className = 'rong_pagination';
  rongWrap.setAttribute('aria-label', '分页导航');

  if (rongTotalPages <= 1) {
    return rongWrap;
  }

  function rongMakeBtn(rongText, rongTargetPage, rongDisabled, rongActive) {
    var rongBtn = document.createElement('button');
    rongBtn.type = 'button';
    rongBtn.className = 'rong_page_btn' + (rongActive ? ' rong_is_active' : '');
    rongBtn.textContent = rongText;
    rongBtn.disabled = !!rongDisabled;
    if (rongActive) {
      rongBtn.setAttribute('aria-current', 'page');
    }
    rongBtn.addEventListener('click', function () {
      if (!rongDisabled && rongTargetPage !== rongPage) {
        rongOnChange(rongTargetPage);
      }
    });
    return rongBtn;
  }

  rongWrap.appendChild(rongMakeBtn('上一页', rongPage - 1, rongPage <= 1, false));

  var rongPages = [];
  rongPages.push(1);
  for (var rongI = rongPage - 1; rongI <= rongPage + 1; rongI++) {
    if (rongI > 1 && rongI < rongTotalPages) {
      rongPages.push(rongI);
    }
  }
  if (rongTotalPages > 1) {
    rongPages.push(rongTotalPages);
  }
  rongPages = Array.from(new Set(rongPages)).sort(function (rongA, rongB) {
    return rongA - rongB;
  });

  var rongLast = 0;
  rongPages.forEach(function (rongNum) {
    if (rongLast && rongNum - rongLast > 1) {
      var rongDots = document.createElement('span');
      rongDots.className = 'rong_page_dots';
      rongDots.textContent = '…';
      rongWrap.appendChild(rongDots);
    }
    rongWrap.appendChild(rongMakeBtn(String(rongNum), rongNum, false, rongNum === rongPage));
    rongLast = rongNum;
  });

  rongWrap.appendChild(rongMakeBtn('下一页', rongPage + 1, rongPage >= rongTotalPages, false));
  return rongWrap;
}

/* ---------------- 收藏 ---------------- */

function rongGetFavorites() {
  try {
    var rongRaw = localStorage.getItem('rong_favorites');
    var rongList = rongRaw ? JSON.parse(rongRaw) : [];
    return Array.isArray(rongList) ? rongList : [];
  } catch (rongErr) {
    console.error('[rong_common] 收藏列表解析失败：', rongErr);
    return [];
  }
}

function rongIsFavorite(rongArticleId) {
  return rongGetFavorites().some(function (rongItem) {
    return String(rongItem.rong_id) === String(rongArticleId);
  });
}

function rongToggleFavorite(rongArticle) {
  var rongList = rongGetFavorites();
  var rongId = String(rongArticle.rong_id);
  var rongIndex = rongList.findIndex(function (rongItem) {
    return String(rongItem.rong_id) === rongId;
  });

  if (rongIndex >= 0) {
    rongList.splice(rongIndex, 1);
    localStorage.setItem('rong_favorites', JSON.stringify(rongList));
    return false;
  }

  rongList.unshift({
    rong_id: rongArticle.rong_id,
    rong_title: rongArticle.rong_title,
    rong_summary: rongArticle.rong_summary,
    rong_cover: rongArticle.rong_cover,
    rong_category_id: rongArticle.rong_category_id,
    rong_category_name: rongArticle.rong_category_name,
    rong_author: rongArticle.rong_author,
    rong_tags: rongArticle.rong_tags,
    rong_views: rongArticle.rong_views,
    rong_likes: rongArticle.rong_likes,
    rong_created_at: rongArticle.rong_created_at
  });
  localStorage.setItem('rong_favorites', JSON.stringify(rongList));
  return true;
}

/* ---------------- 侧栏公共数据 ---------------- */

function rongInitAside() {
  var rongCatMounts = document.querySelectorAll('[data-rong-aside-categories]');
  var rongTagMounts = document.querySelectorAll('[data-rong-aside-tags]');
  var rongActiveId = String(rongGetQuery('rong_category_id') || '');

  if (rongCatMounts.length) {
    rongFetch(RONG_API_BASE + '/category/list')
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '分类数据异常');
        }
        var rongCats = rongJson.data.rong_list || [];
        rongCatMounts.forEach(function (rongMount) {
          rongMount.innerHTML = '';
          rongCats.slice(0, 8).forEach(function (rongCat) {
            var rongLink = document.createElement('a');
            rongLink.href = 'list.html?rong_category_id=' + encodeURIComponent(rongCat.rong_id);
            if (String(rongCat.rong_id) === rongActiveId) {
              rongLink.classList.add('rong_is_active');
            }
            var rongName = document.createElement('span');
            rongName.textContent = rongCat.rong_name;
            var rongCount = document.createElement('span');
            rongCount.className = 'rong_aside_count';
            rongCount.textContent = rongCat.rong_article_count || 0;
            rongLink.appendChild(rongName);
            rongLink.appendChild(rongCount);
            rongMount.appendChild(rongLink);
          });
          if (!rongCats.length) {
            rongMount.innerHTML = '<p class="rong_footer_links">暂无分类</p>';
          }
        });
      })
      .catch(function (rongErr) {
        console.error('[rong_common] 侧栏分类加载失败：', rongErr);
        rongCatMounts.forEach(function (rongMount) {
          rongMount.innerHTML = '<p class="rong_footer_links">分类暂时无法加载</p>';
        });
      });
  }

  if (rongTagMounts.length) {
    rongFetch(RONG_API_BASE + '/article/list?page=1&size=12&rong_sort=hot')
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '文章数据异常');
        }
        var rongMap = {};
        (rongJson.data.rong_list || []).forEach(function (rongArticle) {
          rongSplitTags(rongArticle.rong_tags).forEach(function (rongTag) {
            rongMap[rongTag] = (rongMap[rongTag] || 0) + 1;
          });
        });
        var rongTags = Object.keys(rongMap).sort(function (rongA, rongB) {
          return rongMap[rongB] - rongMap[rongA];
        }).slice(0, 14);
        rongTagMounts.forEach(function (rongMount) {
          rongMount.innerHTML = '';
          if (!rongTags.length) {
            rongMount.innerHTML = '<span class="rong_tag">暂无标签</span>';
            return;
          }
          rongTags.forEach(function (rongTag) {
            var rongLink = document.createElement('a');
            rongLink.href = 'search.html?kw=' + encodeURIComponent(rongTag);
            rongLink.textContent = '#' + rongTag;
            rongMount.appendChild(rongLink);
          });
        });
      })
      .catch(function (rongErr) {
        console.error('[rong_common] 侧栏标签加载失败：', rongErr);
        rongTagMounts.forEach(function (rongMount) {
          rongMount.innerHTML = '<span class="rong_tag">标签暂时无法加载</span>';
        });
      });
  }
}

/* ---------------- 初始化 ---------------- */

document.addEventListener('DOMContentLoaded', function () {
  rongInitTheme();
  rongInitHeader();
  rongInitBackTop();
  rongInitAside();
});

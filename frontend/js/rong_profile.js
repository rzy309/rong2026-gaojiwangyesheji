// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 「我的」页面：登录态校验、用户信息、收藏管理、主题设置与管理端入口 */

(function rongInitProfilePage() {
  function rongEl(rongId) {
    return document.getElementById(rongId);
  }

  function rongRenderUser() {
    var rongUser = rongGetUser() || {};
    var rongName = rongUser.rong_nickname || rongUser.rong_username || '已登录用户';

    var rongNameEl = rongEl('rongProfileName');
    if (rongNameEl) {
      rongNameEl.textContent = rongName;
    }
    var rongAsideName = rongEl('rongAsideName');
    if (rongAsideName) {
      rongAsideName.textContent = rongName;
    }
    var rongRole = rongUser.rong_role || 'user';
    var rongIsAdmin = rongRole === 'admin';
    var rongRoleEl = rongEl('rongProfileRole');
    if (rongRoleEl) {
      rongRoleEl.textContent = rongIsAdmin ? '管理员' : '普通用户';
    }
    var rongAdminEntry = rongEl('rongAdminEntry');
    if (rongAdminEntry) {
      if (rongIsAdmin) {
        rongAdminEntry.textContent = '进入管理端';
        rongAdminEntry.setAttribute('href', 'admin/index.html');
        rongAdminEntry.classList.remove('rong_is_disabled');
      } else {
        rongAdminEntry.textContent = '仅管理员可进入';
        rongAdminEntry.removeAttribute('href');
        rongAdminEntry.classList.add('rong_is_disabled');
      }
    }
    var rongAdminLinks = document.querySelectorAll('.rong_admin_link');
    for (var rongLinkIndex = 0; rongLinkIndex < rongAdminLinks.length; rongLinkIndex++) {
      rongAdminLinks[rongLinkIndex].style.display = rongIsAdmin ? '' : 'none';
    }
    var rongUsernameEl = rongEl('rongProfileUsername');
    if (rongUsernameEl) {
      rongUsernameEl.textContent = rongUser.rong_username ? '@' + rongUser.rong_username : '@—';
    }
    var rongAccountEl = rongEl('rongProfileAccount');
    if (rongAccountEl) {
      rongAccountEl.textContent = rongUser.rong_username || '—';
    }
    var rongPhoneEl = rongEl('rongProfilePhone');
    if (rongPhoneEl) {
      rongPhoneEl.textContent = rongUser.rong_phone || '—';
    }
    var rongCreatedEl = rongEl('rongProfileCreated');
    if (rongCreatedEl) {
      rongCreatedEl.textContent = rongFormatDate(rongUser.rong_created_at) || '—';
    }
  }

  function rongReadHistoryCount() {
    try {
      var rongRaw = localStorage.getItem('rong_search_history');
      var rongList = rongRaw ? JSON.parse(rongRaw) : [];
      return Array.isArray(rongList) ? rongList.length : 0;
    } catch (rongErr) {
      console.error('[rong_profile] 搜索历史解析失败：', rongErr);
      return 0;
    }
  }

  function rongUpdateStats() {
    var rongFavorites = rongGetFavorites();
    var rongFavCount = rongEl('rongPfFavCount');
    if (rongFavCount) {
      rongFavCount.textContent = String(rongFavorites.length);
    }
    var rongHistoryCount = rongEl('rongPfHistoryCount');
    if (rongHistoryCount) {
      rongHistoryCount.textContent = String(rongReadHistoryCount());
    }
    var rongDraft = rongEl('rongPfDraft');
    if (rongDraft) {
      rongDraft.textContent = localStorage.getItem('rong_ai_draft') ? '有' : '无';
    }
    var rongTheme = rongEl('rongPfTheme');
    if (rongTheme) {
      rongTheme.textContent = document.body.classList.contains('rong_theme_light') ? '浅' : '深';
    }
  }

  function rongSyncThemeButtons() {
    var rongCurrent = document.body.classList.contains('rong_theme_light') ? 'light' : 'dark';
    document.querySelectorAll('#rongThemeChoice .rong_theme_btn').forEach(function (rongBtn) {
      rongBtn.classList.toggle('rong_is_active', rongBtn.dataset.rongThemeSet === rongCurrent);
    });
    rongUpdateStats();
  }

  function rongRenderFavorites() {
    var rongListEl = rongEl('rongFavList');
    var rongCountEl = rongEl('rongFavCount');
    if (!rongListEl) {
      return;
    }
    var rongFavorites = rongGetFavorites();
    if (rongCountEl) {
      rongCountEl.textContent = '共 ' + rongFavorites.length + ' 篇';
    }
    rongListEl.innerHTML = '';

    if (!rongFavorites.length) {
      rongListEl.innerHTML = '<div class="rong_empty"><strong>还没有收藏文章</strong>在文章详情页点击「收藏文章」即可加入这里，或去 <a class="rong_link" href="list.html">文章列表</a> 逛逛。</div>';
      rongUpdateStats();
      return;
    }

    rongFavorites.forEach(function (rongArticle, rongIndex) {
      var rongItem = document.createElement('div');
      rongItem.className = 'rong_fav_item rong_fade_up';
      rongItem.style.animationDelay = (rongIndex * 0.05) + 's';

      var rongCover = document.createElement('img');
      rongCover.className = 'rong_fav_cover';
      rongCover.src = rongAssetUrl(rongArticle.rong_cover, RONG_DEFAULT_COVER);
      rongCover.alt = rongArticle.rong_title || '文章封面';

      var rongBody = document.createElement('div');
      rongBody.className = 'rong_fav_body';
      var rongTitle = document.createElement('a');
      rongTitle.className = 'rong_fav_title';
      rongTitle.href = 'detail.html?id=' + encodeURIComponent(rongArticle.rong_id);
      rongTitle.textContent = rongArticle.rong_title || '未命名文章';
      var rongMeta = document.createElement('div');
      rongMeta.className = 'rong_fav_meta';
      var rongCat = document.createElement('span');
      rongCat.textContent = rongArticle.rong_category_name || '未分类';
      var rongDate = document.createElement('span');
      rongDate.textContent = rongFormatDate(rongArticle.rong_created_at) || '—';
      var rongViews = document.createElement('span');
      rongViews.textContent = '阅读 ' + (rongArticle.rong_views || 0);
      rongMeta.appendChild(rongCat);
      rongMeta.appendChild(rongDate);
      rongMeta.appendChild(rongViews);
      rongBody.appendChild(rongTitle);
      rongBody.appendChild(rongMeta);

      var rongActions = document.createElement('div');
      rongActions.className = 'rong_fav_actions';
      var rongView = document.createElement('a');
      rongView.className = 'rong_btn rong_btn_sm rong_btn_ghost';
      rongView.href = 'detail.html?id=' + encodeURIComponent(rongArticle.rong_id);
      rongView.textContent = '查看';
      var rongRemove = document.createElement('button');
      rongRemove.type = 'button';
      rongRemove.className = 'rong_btn rong_btn_sm rong_btn_danger';
      rongRemove.textContent = '取消收藏';
      rongRemove.addEventListener('click', function () {
        rongToggleFavorite(rongArticle);
        rongRenderFavorites();
        rongToast('已取消收藏', 'success');
      });
      rongActions.appendChild(rongView);
      rongActions.appendChild(rongRemove);

      rongItem.appendChild(rongCover);
      rongItem.appendChild(rongBody);
      rongItem.appendChild(rongActions);
      rongListEl.appendChild(rongItem);
    });

    rongUpdateStats();
  }

  function rongBindActions() {
    var rongLogout = rongEl('rongProfileLogout');
    if (rongLogout) {
      rongLogout.addEventListener('click', function () {
        rongClearAuth();
        rongToast('已退出登录', 'success');
        setTimeout(function () {
          window.location.href = 'index.html';
        }, 350);
      });
    }

    var rongAdminEntry = rongEl('rongAdminEntry');
    if (rongAdminEntry) {
      rongAdminEntry.addEventListener('click', function (rongEvent) {
        if (!rongGetToken() || !rongGetUser()) {
          rongEvent.preventDefault();
          rongToast('请先登录后再进入管理端', 'error');
          window.location.href = 'login.html?redirect=' + encodeURIComponent('admin/index.html');
          return;
        }
        var rongCurrentUser = rongGetUser() || {};
        if (rongCurrentUser.rong_role !== 'admin') {
          rongEvent.preventDefault();
          rongToast('仅管理员可进入管理端', 'error');
          return;
        }
        console.log('[rong_profile] 进入管理端：admin/index.html');
      });
    }

    var rongThemeChoice = rongEl('rongThemeChoice');
    if (rongThemeChoice) {
      rongThemeChoice.addEventListener('click', function (rongEvent) {
        var rongBtn = rongEvent.target.closest('[data-rong-theme-set]');
        if (!rongBtn) {
          return;
        }
        rongSetTheme(rongBtn.dataset.rongThemeSet);
        rongSyncThemeButtons();
        rongToast('主题已切换为' + (rongBtn.dataset.rongThemeSet === 'light' ? '浅色' : '深色'), 'success');
      });
    }

    var rongClearHistory = rongEl('rongClearHistory');
    if (rongClearHistory) {
      rongClearHistory.addEventListener('click', function () {
        localStorage.removeItem('rong_search_history');
        rongUpdateStats();
        rongToast('搜索历史已清空', 'success');
      });
    }

    var rongClearDraft = rongEl('rongClearDraft');
    if (rongClearDraft) {
      rongClearDraft.addEventListener('click', function () {
        localStorage.removeItem('rong_ai_draft');
        rongUpdateStats();
        rongToast('AI 草稿已清除', 'success');
      });
    }

    if (window.MutationObserver) {
      new MutationObserver(rongSyncThemeButtons).observe(document.body, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
  }

  function rongInit() {
    if (!rongGetToken()) {
      console.warn('[rong_profile] 未登录，跳转登录页');
      rongToast('请先登录后查看「我的」页面', 'error');
      setTimeout(function () {
        window.location.href = 'login.html?redirect=' + encodeURIComponent('profile.html');
      }, 450);
      return;
    }

    rongRenderUser();
    rongRenderFavorites();
    rongBindActions();
    rongSyncThemeButtons();

    var rongParams = new URLSearchParams(window.location.search);
    if (rongParams.get('forbidden') === '1') {
      rongToast('仅管理员可访问后台管理', 'error');
    }

    // 用后端接口刷新一次用户信息，失败时继续使用本地缓存
    rongFetch(RONG_API_BASE + '/user/info')
      .then(function (rongJson) {
        if (rongJson.code === 0 && rongJson.data && rongJson.data.rong_id !== undefined) {
          rongSetAuth(rongGetToken(), rongJson.data);
          rongRenderUser();
          rongRenderHeaderAuth();
        }
      })
      .catch(function (rongErr) {
        console.error('[rong_profile] 用户信息刷新失败：', rongErr);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', rongInit);
  } else {
    rongInit();
  }
})();

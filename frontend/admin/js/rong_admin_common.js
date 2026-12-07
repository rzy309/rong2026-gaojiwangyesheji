// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 博客后台公共脚本：鉴权、请求封装、侧边栏、Toast、弹窗、分页等 */

const rongAdminTokenKey = 'rong_token';
const rongAdminUserKey = 'rong_user';
const rongAdminLoginPage = '../login.html';
let rongAdminRedirecting = false;

/* ===== 本地登录信息 ===== */
function rongAdminGetToken() {
  return localStorage.getItem(rongAdminTokenKey) || '';
}

function rongAdminGetUser() {
  const rongRaw = localStorage.getItem(rongAdminUserKey);
  if (!rongRaw) {
    return null;
  }
  try {
    return JSON.parse(rongRaw);
  } catch (rongErr) {
    console.error('[rong_admin] 本地用户信息解析失败：', rongErr);
    return null;
  }
}

function rongAdminClearAuth() {
  localStorage.removeItem(rongAdminTokenKey);
  localStorage.removeItem(rongAdminUserKey);
}

function rongAdminCurrentFile() {
  const rongName = window.location.pathname.split('/').pop();
  return rongName && rongName.indexOf('.html') > -1 ? rongName : 'index.html';
}

function rongAdminRedirectLogin() {
  if (rongAdminRedirecting) {
    return;
  }
  rongAdminRedirecting = true;
  const rongRedirect = 'admin/' + rongAdminCurrentFile();
  const rongTarget = rongAdminLoginPage + '?redirect=' + encodeURIComponent(rongRedirect);
  console.warn('[rong_admin] 未登录或登录已失效，即将跳转：', rongTarget);
  window.location.href = rongTarget;
}

/* 页面加载鉴权：无 token 返回 false 并跳转登录页 */
function rongAdminGuard() {
  const rongToken = rongAdminGetToken();
  if (!rongToken) {
    console.error('[rong_admin] 本地未找到 rong_token，禁止访问后台页面');
    rongAdminRedirectLogin();
    return false;
  }
  const rongUser = rongAdminGetUser();
  if (!rongUser || rongUser.rong_role !== 'admin') {
    console.error('[rong_admin] 当前账号不是管理员，禁止访问后台页面：', rongUser);
    if (!rongAdminRedirecting) {
      rongAdminRedirecting = true;
      window.location.href = '../profile.html?forbidden=1';
    }
    return false;
  }
  return true;
}

/* ===== 请求封装 ===== */
async function rongAdminFetch(url, options) {
  const rongOptions = options || {};
  const rongHeaders = new Headers(rongOptions.headers || {});
  const rongToken = rongAdminGetToken();

  if (rongToken) {
    rongHeaders.set('Authorization', 'Bearer ' + rongToken);
  }

  let rongBody = rongOptions.body;
  if (rongBody && typeof rongBody === 'object' && !(rongBody instanceof FormData)) {
    rongHeaders.set('Content-Type', 'application/json');
    rongBody = JSON.stringify(rongBody);
  }

  const rongRequestUrl = url;
  console.log('[rong_admin] 发起请求：', rongRequestUrl, rongOptions.method || 'GET', rongBody || '');

  let rongRes;
  try {
    rongRes = await fetch(rongRequestUrl, {
      method: rongOptions.method || 'GET',
      headers: rongHeaders,
      body: rongBody
    });
  } catch (rongErr) {
    console.error('[rong_admin] 网络请求失败：', rongRequestUrl, rongErr);
    throw rongErr;
  }

  let rongJson;
  try {
    rongJson = await rongRes.json();
  } catch (rongErr) {
    console.error('[rong_admin] 响应不是合法 JSON：', rongRequestUrl, rongRes.status, rongErr);
    throw new Error('服务器返回格式异常');
  }

  console.log('[rong_admin] 接口返回：', rongRequestUrl, rongRes.status, rongJson);

  if (rongJson.code === 401 || rongRes.status === 401) {
    console.error('[rong_admin] 登录状态失效（401），已清除本地登录信息：', rongJson);
    rongAdminClearAuth();
    rongAdminRedirectLogin();
    throw new Error(rongJson.msg || '登录已失效，请重新登录');
  }

  if (rongJson.code === 403 || rongRes.status === 403) {
    console.error('[rong_admin] 当前账号无管理员权限（403）：', rongJson);
    rongAdminToast(rongJson.msg || '无管理员权限', 'error');
    if (!rongAdminRedirecting) {
      rongAdminRedirecting = true;
      setTimeout(function () {
        window.location.href = '../profile.html?forbidden=1';
      }, 800);
    }
    throw new Error(rongJson.msg || '无管理员权限');
  }

  if (!rongRes.ok) {
    console.error('[rong_admin] 请求返回异常状态码：', rongRes.status, rongJson);
  }

  return rongJson;
}

/* ===== 通用工具 ===== */
function rongAdminEscape(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function rongAdminAssetUrl(path) {
  if (!path) {
    return '';
  }
  const rongPath = String(path);
  if (/^(https?:)?\/\//.test(rongPath) || rongPath.indexOf('data:') === 0) {
    return rongPath;
  }
  if (rongPath.charAt(0) === '/') {
    return rongPath;
  }
  return '../' + rongPath.replace(/^\.\//, '');
}

function rongAdminDate(value) {
  if (!value) {
    return '-';
  }
  const rongText = String(value);
  const rongDate = new Date(rongText.replace(' ', 'T'));
  if (isNaN(rongDate.getTime())) {
    return rongText;
  }
  const rongPad = function (rongNum) {
    return String(rongNum).padStart(2, '0');
  };
  return rongDate.getFullYear() + '-' + rongPad(rongDate.getMonth() + 1) + '-' + rongPad(rongDate.getDate()) +
    ' ' + rongPad(rongDate.getHours()) + ':' + rongPad(rongDate.getMinutes());
}

function rongAdminStatusBadge(status) {
  const rongKey = String(status || '').toLowerCase();
  const rongMap = {
    published: { label: '已发布', type: 'success' },
    draft: { label: '草稿', type: 'neutral' },
    pending: { label: '待审核', type: 'warning' },
    approved: { label: '已通过', type: 'success' },
    rejected: { label: '已拒绝', type: 'danger' },
    active: { label: '正常', type: 'success' },
    normal: { label: '正常', type: 'success' },
    disabled: { label: '已禁用', type: 'danger' },
    banned: { label: '已封禁', type: 'danger' },
    hidden: { label: '已隐藏', type: 'neutral' },
    deleted: { label: '已删除', type: 'danger' }
  };
  const rongItem = rongMap[rongKey] || { label: status || '未知', type: 'info' };
  return '<span class="rong_badge rong_badge_' + rongItem.type + '">' + rongAdminEscape(rongItem.label) + '</span>';
}

/* ===== 侧边栏 ===== */
function rongAdminRenderSidebar(active) {
  const rongSidebar = document.getElementById('rongAdminSidebar');
  if (!rongSidebar) {
    return;
  }

  const rongMenu = [
    { key: 'index', file: 'index.html', icon: '▦', label: '仪表盘' },
    { key: 'article', file: 'article.html', icon: '✎', label: '文章管理' },
    { key: 'category', file: 'category.html', icon: '▤', label: '分类管理' },
    { key: 'user', file: 'user.html', icon: '☺', label: '用户管理' },
    { key: 'comment', file: 'comment.html', icon: '✉', label: '评论管理' }
  ];

  const rongUser = rongAdminGetUser() || {};
  const rongNickname = rongUser.rong_nickname || rongUser.rong_username || '管理员';
  const rongRoleMap = { admin: '超级管理员', editor: '内容编辑', user: '普通用户' };
  const rongRole = rongRoleMap[rongUser.rong_role] || rongUser.rong_role || '后台用户';
  const rongAvatarText = String(rongNickname).charAt(0).toUpperCase() || 'R';

  const rongNavHtml = rongMenu.map(function (rongItem) {
    const rongActiveClass = rongItem.key === active ? ' rong_active' : '';
    return '<li class="rong_admin_nav_item">' +
      '<a class="rong_admin_nav_link' + rongActiveClass + '" href="' + rongItem.file + '">' +
      '<span class="rong_admin_nav_icon">' + rongItem.icon + '</span>' +
      '<span class="rong_admin_nav_text">' + rongItem.label + '</span>' +
      '</a></li>';
  }).join('');

  rongSidebar.innerHTML =
    '<div class="rong_admin_brand">' +
      '<div class="rong_admin_brand_logo">R</div>' +
      '<div class="rong_admin_brand_text">' +
        '<span class="rong_admin_brand_name">博客后台</span>' +
        '<span class="rong_admin_brand_sub">荣子祎 · 24001010309</span>' +
      '</div>' +
    '</div>' +
    '<ul class="rong_admin_nav">' + rongNavHtml +
      '<li class="rong_admin_nav_divider"></li>' +
      '<li class="rong_admin_nav_item">' +
        '<a class="rong_admin_nav_link" href="../index.html">' +
          '<span class="rong_admin_nav_icon">↩</span>' +
          '<span class="rong_admin_nav_text">返回前台</span>' +
        '</a>' +
      '</li>' +
    '</ul>' +
    '<div class="rong_admin_user">' +
      '<div class="rong_admin_user_avatar">' + rongAdminEscape(rongAvatarText) + '</div>' +
      '<div class="rong_admin_user_meta">' +
        '<span class="rong_admin_user_name">' + rongAdminEscape(rongNickname) + '</span>' +
        '<span class="rong_admin_user_role">' + rongAdminEscape(rongRole) + '</span>' +
      '</div>' +
      '<button type="button" class="rong_admin_logout" id="rongAdminLogout">退出</button>' +
    '</div>';

  const rongLogoutBtn = document.getElementById('rongAdminLogout');
  if (rongLogoutBtn) {
    rongLogoutBtn.addEventListener('click', function () {
      console.log('[rong_admin] 用户主动退出登录');
      rongAdminClearAuth();
      window.location.href = rongAdminLoginPage;
    });
  }

  // 小屏侧边栏开关
  if (!document.querySelector('.rong_admin_menu_btn')) {
    const rongMenuBtn = document.createElement('button');
    rongMenuBtn.type = 'button';
    rongMenuBtn.className = 'rong_admin_menu_btn';
    rongMenuBtn.setAttribute('aria-label', '展开菜单');
    rongMenuBtn.innerHTML = '☰';
    document.body.appendChild(rongMenuBtn);

    const rongMask = document.createElement('div');
    rongMask.className = 'rong_admin_sidebar_mask';
    document.body.appendChild(rongMask);

    const rongToggle = function (rongOpen) {
      rongSidebar.classList.toggle('rong_admin_sidebar_open', rongOpen);
      rongMask.classList.toggle('rong_show', rongOpen);
      document.body.classList.toggle('rong_admin_sidebar_open', rongOpen);
    };

    rongMenuBtn.addEventListener('click', function () {
      rongToggle(!rongSidebar.classList.contains('rong_admin_sidebar_open'));
    });
    rongMask.addEventListener('click', function () {
      rongToggle(false);
    });
  }
}

/* ===== Toast ===== */
function rongAdminToast(msg, type) {
  const rongType = type || 'info';
  let rongWrap = document.querySelector('.rong_toast_wrap');
  if (!rongWrap) {
    rongWrap = document.createElement('div');
    rongWrap.className = 'rong_toast_wrap';
    document.body.appendChild(rongWrap);
  }

  const rongIcons = { success: '✓', error: '✕', info: 'i' };
  const rongToast = document.createElement('div');
  rongToast.className = 'rong_toast rong_toast_' + rongType;
  rongToast.innerHTML = '<span class="rong_toast_icon">' + (rongIcons[rongType] || 'i') + '</span>' +
    '<span class="rong_toast_text">' + rongAdminEscape(msg) + '</span>';
  rongWrap.appendChild(rongToast);

  const rongTimer = setTimeout(function () {
    rongToast.remove();
  }, 2800);

  rongToast.addEventListener('click', function () {
    clearTimeout(rongTimer);
    rongToast.remove();
  });
}

/* ===== 滚动锁定 ===== */
function rongAdminSyncScrollLock() {
  const rongHasModal = document.querySelector('.rong_modal.rong_show');
  document.body.classList.toggle('rong_modal_open', !!rongHasModal);
}

/* ===== 弹窗 ===== */
function rongAdminOpenModal(target) {
  const rongModal = typeof target === 'string' ? document.getElementById(target) : target;
  if (!rongModal) {
    console.error('[rong_admin] 未找到要打开的弹窗：', target);
    return;
  }
  rongModal.classList.add('rong_show');
  rongAdminSyncScrollLock();

  const rongFirstField = rongModal.querySelector('input:not([type="hidden"]), select, textarea');
  if (rongFirstField) {
    setTimeout(function () {
      rongFirstField.focus();
    }, 60);
  }
}

function rongAdminCloseModal(target) {
  const rongModal = typeof target === 'string' ? document.getElementById(target) : target;
  if (!rongModal) {
    return;
  }
  rongModal.classList.remove('rong_show');
  rongAdminSyncScrollLock();
}

/* 弹窗关闭按钮、遮罩点击、ESC 关闭 */
document.addEventListener('click', function (rongEvent) {
  const rongCloseBtn = rongEvent.target.closest('[data-rong-close]');
  if (rongCloseBtn) {
    const rongModal = rongCloseBtn.closest('.rong_modal');
    if (rongModal) {
      rongAdminCloseModal(rongModal);
    }
    return;
  }

  if (rongEvent.target.classList && rongEvent.target.classList.contains('rong_modal') &&
      !rongEvent.target.classList.contains('rong_confirm_modal')) {
    rongAdminCloseModal(rongEvent.target);
  }
});

document.addEventListener('keydown', function (rongEvent) {
  if (rongEvent.key !== 'Escape') {
    return;
  }
  const rongOpenModals = Array.prototype.slice.call(document.querySelectorAll('.rong_modal.rong_show'))
    .filter(function (rongItem) {
      return !rongItem.classList.contains('rong_confirm_modal');
    });
  if (rongOpenModals.length) {
    rongAdminCloseModal(rongOpenModals[rongOpenModals.length - 1]);
  }
});

/* ===== 确认框 ===== */
function rongAdminConfirm(msg) {
  return new Promise(function (rongResolve) {
    const rongOverlay = document.createElement('div');
    rongOverlay.className = 'rong_modal rong_show rong_confirm_modal';
    rongOverlay.innerHTML =
      '<div class="rong_modal_box rong_modal_box_sm">' +
        '<div class="rong_modal_head"><span class="rong_modal_title">操作确认</span></div>' +
        '<div class="rong_modal_body"><p>' + rongAdminEscape(msg || '确定要执行该操作吗？') + '</p></div>' +
        '<div class="rong_modal_foot">' +
          '<button type="button" class="rong_btn rong_btn_ghost" data-rong-cancel>取消</button>' +
          '<button type="button" class="rong_btn rong_btn_danger" data-rong-ok>确定</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(rongOverlay);
    rongAdminSyncScrollLock();

    const rongFinish = function (rongResult) {
      document.removeEventListener('keydown', rongOnKey);
      rongOverlay.remove();
      rongAdminSyncScrollLock();
      rongResolve(rongResult);
    };

    const rongOnKey = function (rongEvent) {
      if (rongEvent.key === 'Escape') {
        rongFinish(false);
      }
    };

    rongOverlay.querySelector('[data-rong-cancel]').addEventListener('click', function () {
      rongFinish(false);
    });
    rongOverlay.querySelector('[data-rong-ok]').addEventListener('click', function () {
      rongFinish(true);
    });
    rongOverlay.addEventListener('click', function (rongEvent) {
      if (rongEvent.target === rongOverlay) {
        rongFinish(false);
      }
    });
    document.addEventListener('keydown', rongOnKey);
  });
}

/* ===== 表单填充与重置 ===== */
function rongAdminFillForm(form, data) {
  if (!form) {
    return;
  }
  const rongData = data || {};
  Array.prototype.forEach.call(form.elements, function (rongEl) {
    const rongName = rongEl.name;
    if (!rongName) {
      return;
    }
    if (rongEl.type === 'checkbox') {
      rongEl.checked = !!rongData[rongName];
    } else if (rongEl.type === 'radio') {
      rongEl.checked = String(rongData[rongName]) === String(rongEl.value);
    } else {
      rongEl.value = rongData[rongName] === undefined || rongData[rongName] === null ? '' : rongData[rongName];
    }
    rongEl.classList.remove('rong_input_invalid');
  });

  Array.prototype.forEach.call(form.querySelectorAll('.rong_field_error'), function (rongError) {
    rongError.textContent = '';
  });
}

function rongAdminResetForm(form) {
  if (!form) {
    return;
  }
  form.reset();
  Array.prototype.forEach.call(form.querySelectorAll('.rong_input_invalid'), function (rongEl) {
    rongEl.classList.remove('rong_input_invalid');
  });
  Array.prototype.forEach.call(form.querySelectorAll('.rong_field_error'), function (rongError) {
    rongError.textContent = '';
  });
}

/* ===== 分页组件 ===== */
function rongAdminPagination(options) {
  const rongOpt = options || {};
  const rongTotal = Number(rongOpt.total) || 0;
  const rongPage = Math.max(1, Number(rongOpt.page) || 1);
  const rongSize = Math.max(1, Number(rongOpt.size) || 10);
  const rongTotalPages = Math.max(1, Math.ceil(rongTotal / rongSize));
  const rongContainer = rongOpt.container || document.getElementById('rongPagination');
  if (!rongContainer) {
    return;
  }

  rongContainer.innerHTML = '';

  const rongInfo = document.createElement('span');
  rongInfo.className = 'rong_page_info';
  rongInfo.textContent = '共 ' + rongTotal + ' 条 · 第 ' + rongPage + ' / ' + rongTotalPages + ' 页';
  rongContainer.appendChild(rongInfo);

  const rongNav = document.createElement('div');
  rongNav.className = 'rong_page_nav';

  const rongGo = function (rongTarget) {
    if (rongTarget < 1 || rongTarget > rongTotalPages || rongTarget === rongPage) {
      return;
    }
    if (typeof rongOpt.onChange === 'function') {
      rongOpt.onChange(rongTarget);
    }
  };

  const rongCreateBtn = function (rongLabel, rongTarget, rongDisabled, rongActive) {
    const rongBtn = document.createElement('button');
    rongBtn.type = 'button';
    rongBtn.className = 'rong_page_btn' + (rongActive ? ' rong_page_active' : '');
    rongBtn.textContent = rongLabel;
    rongBtn.disabled = !!rongDisabled;
    if (!rongDisabled && !rongActive) {
      rongBtn.addEventListener('click', function () {
        rongGo(rongTarget);
      });
    }
    rongNav.appendChild(rongBtn);
  };

  rongCreateBtn('上一页', rongPage - 1, rongPage <= 1, false);

  const rongPageList = [];
  if (rongTotalPages <= 7) {
    for (let rongI = 1; rongI <= rongTotalPages; rongI += 1) {
      rongPageList.push(rongI);
    }
  } else {
    rongPageList.push(1);
    if (rongPage > 3) {
      rongPageList.push('...');
    }
    const rongStart = Math.max(2, rongPage - 1);
    const rongEnd = Math.min(rongTotalPages - 1, rongPage + 1);
    for (let rongI = rongStart; rongI <= rongEnd; rongI += 1) {
      rongPageList.push(rongI);
    }
    if (rongPage < rongTotalPages - 2) {
      rongPageList.push('...');
    }
    rongPageList.push(rongTotalPages);
  }

  rongPageList.forEach(function (rongItem) {
    if (rongItem === '...') {
      const rongEllipsis = document.createElement('span');
      rongEllipsis.className = 'rong_page_ellipsis';
      rongEllipsis.textContent = '...';
      rongNav.appendChild(rongEllipsis);
      return;
    }
    rongCreateBtn(String(rongItem), rongItem, false, rongItem === rongPage);
  });

  rongCreateBtn('下一页', rongPage + 1, rongPage >= rongTotalPages, false);
  rongContainer.appendChild(rongNav);
}

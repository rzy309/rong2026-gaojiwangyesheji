// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 登录页：表单校验、调用登录接口、保存登录态与 redirect 回跳 */

(function rongInitLoginPage() {
  function rongEl(rongId) {
    return document.getElementById(rongId);
  }

  var rongForm = rongEl('rongLoginForm');
  var rongUsername = rongEl('rongLoginUsername');
  var rongPassword = rongEl('rongLoginPassword');
  var rongUsernameErr = rongEl('rongLoginUsernameErr');
  var rongPasswordErr = rongEl('rongLoginPasswordErr');
  var rongMsg = rongEl('rongLoginMsg');
  var rongSubmit = rongEl('rongLoginSubmit');

  function rongSetFieldError(rongInput, rongErrEl, rongMessage) {
    if (rongMessage) {
      rongInput.classList.add('rong_is_error');
      rongErrEl.textContent = rongMessage;
    } else {
      rongInput.classList.remove('rong_is_error');
      rongErrEl.textContent = '';
    }
  }

  function rongSetMsg(rongText, rongType) {
    rongMsg.textContent = rongText;
    rongMsg.className = 'rong_form_msg' + (rongType ? ' rong_is_' + rongType : '');
  }

  function rongGetRedirect() {
    var rongRaw = rongGetQuery('redirect') || 'profile.html';
    if (/^(https?:)?\/\//i.test(rongRaw) || /^javascript:/i.test(rongRaw) || rongRaw.indexOf('..') >= 0) {
      return 'profile.html';
    }
    if (!/^[A-Za-z0-9_\-./]+\.html(\?.*)?$/.test(rongRaw)) {
      return 'profile.html';
    }
    if (rongRaw === 'login.html' || rongRaw === 'register.html') {
      return 'profile.html';
    }
    return rongRaw;
  }

  function rongValidate() {
    var rongOk = true;
    var rongUsernameValue = rongUsername.value.trim();
    var rongPasswordValue = rongPassword.value;

    if (!rongUsernameValue) {
      rongSetFieldError(rongUsername, rongUsernameErr, '请输入用户名');
      rongOk = false;
    } else {
      rongSetFieldError(rongUsername, rongUsernameErr, '');
    }

    if (!rongPasswordValue) {
      rongSetFieldError(rongPassword, rongPasswordErr, '请输入密码');
      rongOk = false;
    } else if (rongPasswordValue.length < 6) {
      rongSetFieldError(rongPassword, rongPasswordErr, '密码长度至少 6 位');
      rongOk = false;
    } else {
      rongSetFieldError(rongPassword, rongPasswordErr, '');
    }

    if (!rongOk) {
      rongSetMsg('请检查用户名和密码后再登录', 'error');
    }
    return rongOk;
  }

  rongForm.addEventListener('submit', function (rongEvent) {
    rongEvent.preventDefault();
    if (!rongValidate()) {
      return;
    }

    rongSubmit.disabled = true;
    rongSetMsg('正在登录，请稍候……', '');

    rongFetch(RONG_API_BASE + '/user/login', {
      method: 'POST',
      body: {
        rong_username: rongUsername.value.trim(),
        rong_password: rongPassword.value
      }
    })
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '用户名或密码错误');
        }
        if (!rongJson.data.rong_token) {
          throw new Error('登录接口未返回 token');
        }
        rongSetAuth(rongJson.data.rong_token, rongJson.data.rong_user || {});
        console.log('[rong_login] 登录成功，用户信息：', rongJson.data.rong_user);
        rongSetMsg('登录成功，正在跳转……', 'success');
        rongToast('登录成功', 'success');
        var rongTarget = rongGetRedirect();
        setTimeout(function () {
          window.location.href = rongTarget;
        }, 500);
      })
      .catch(function (rongErr) {
        console.error('[rong_login] 登录失败：', rongErr);
        rongSetMsg(rongErr.message || '登录失败，请确认后端服务已启动', 'error');
        rongSetFieldError(rongUsername, rongUsernameErr, '请检查用户名');
        rongSetFieldError(rongPassword, rongPasswordErr, '请检查密码');
        rongToast('登录失败', 'error');
        rongSubmit.disabled = false;
      });
  });

  [rongUsername, rongPassword].forEach(function (rongInput) {
    rongInput.addEventListener('input', function () {
      rongInput.classList.remove('rong_is_error');
      (rongInput === rongUsername ? rongUsernameErr : rongPasswordErr).textContent = '';
      rongSetMsg('请输入账号信息后登录。', '');
    });
  });
})();

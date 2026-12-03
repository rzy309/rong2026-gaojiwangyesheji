// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 注册页：用户名、昵称、手机号、密码校验与注册接口调用 */

(function rongInitRegisterPage() {
  function rongEl(rongId) {
    return document.getElementById(rongId);
  }

  var rongFields = {
    username: { input: rongEl('rongRegUsername'), err: rongEl('rongRegUsernameErr') },
    nickname: { input: rongEl('rongRegNickname'), err: rongEl('rongRegNicknameErr') },
    phone: { input: rongEl('rongRegPhone'), err: rongEl('rongRegPhoneErr') },
    password: { input: rongEl('rongRegPassword'), err: rongEl('rongRegPasswordErr') },
    confirm: { input: rongEl('rongRegConfirm'), err: rongEl('rongRegConfirmErr') }
  };
  var rongForm = rongEl('rongRegisterForm');
  var rongMsg = rongEl('rongRegMsg');
  var rongSubmit = rongEl('rongRegSubmit');

  function rongSetFieldError(rongKey, rongMessage) {
    var rongField = rongFields[rongKey];
    if (!rongField) {
      return;
    }
    if (rongMessage) {
      rongField.input.classList.add('rong_is_error');
      rongField.err.textContent = rongMessage;
    } else {
      rongField.input.classList.remove('rong_is_error');
      rongField.err.textContent = '';
    }
  }

  function rongSetMsg(rongText, rongType) {
    rongMsg.textContent = rongText;
    rongMsg.className = 'rong_form_msg' + (rongType ? ' rong_is_' + rongType : '');
  }

  function rongValidate() {
    var rongOk = true;
    var rongUsernameValue = rongFields.username.input.value.trim();
    var rongNicknameValue = rongFields.nickname.input.value.trim();
    var rongPhoneValue = rongFields.phone.input.value.trim();
    var rongPasswordValue = rongFields.password.input.value;
    var rongConfirmValue = rongFields.confirm.input.value;

    if (!/^[A-Za-z0-9_]{3,20}$/.test(rongUsernameValue)) {
      rongSetFieldError('username', '用户名需为 3-20 位字母、数字或下划线');
      rongOk = false;
    } else {
      rongSetFieldError('username', '');
    }

    if (!rongNicknameValue) {
      rongSetFieldError('nickname', '请输入昵称');
      rongOk = false;
    } else if (rongNicknameValue.length > 20) {
      rongSetFieldError('nickname', '昵称不能超过 20 个字符');
      rongOk = false;
    } else {
      rongSetFieldError('nickname', '');
    }

    if (!/^1[3-9]\d{9}$/.test(rongPhoneValue)) {
      rongSetFieldError('phone', '请输入正确的 11 位手机号');
      rongOk = false;
    } else {
      rongSetFieldError('phone', '');
    }

    if (rongPasswordValue.length < 6 || rongPasswordValue.length > 20) {
      rongSetFieldError('password', '密码长度需为 6-20 位');
      rongOk = false;
    } else {
      rongSetFieldError('password', '');
    }

    if (!rongConfirmValue) {
      rongSetFieldError('confirm', '请再次输入密码');
      rongOk = false;
    } else if (rongConfirmValue !== rongPasswordValue) {
      rongSetFieldError('confirm', '两次输入的密码不一致');
      rongOk = false;
    } else {
      rongSetFieldError('confirm', '');
    }

    if (!rongOk) {
      rongSetMsg('表单填写有误，请按提示修改', 'error');
    }
    return rongOk;
  }

  rongForm.addEventListener('submit', function (rongEvent) {
    rongEvent.preventDefault();
    if (!rongValidate()) {
      return;
    }

    rongSubmit.disabled = true;
    rongSetMsg('正在提交注册信息……', '');

    rongFetch(RONG_API_BASE + '/user/register', {
      method: 'POST',
      body: {
        rong_username: rongFields.username.input.value.trim(),
        rong_password: rongFields.password.input.value,
        rong_nickname: rongFields.nickname.input.value.trim(),
        rong_phone: rongFields.phone.input.value.trim()
      }
    })
      .then(function (rongJson) {
        if (rongJson.code !== 0) {
          throw new Error(rongJson.msg || '注册失败');
        }
        rongSetMsg('注册成功，即将跳转到登录页……', 'success');
        rongToast('注册成功', 'success');
        setTimeout(function () {
          window.location.href = 'login.html';
        }, 900);
      })
      .catch(function (rongErr) {
        console.error('[rong_register] 注册失败：', rongErr);
        var rongMessage = rongErr.message || '注册失败，请确认后端服务已启动';
        rongSetMsg(rongMessage, 'error');
        if (rongMessage.indexOf('用户名') >= 0) {
          rongSetFieldError('username', rongMessage);
        }
        if (rongMessage.indexOf('手机') >= 0) {
          rongSetFieldError('phone', rongMessage);
        }
        rongToast('注册失败', 'error');
        rongSubmit.disabled = false;
      });
  });

  Object.keys(rongFields).forEach(function (rongKey) {
    var rongField = rongFields[rongKey];
    rongField.input.addEventListener('input', function () {
      rongSetFieldError(rongKey, '');
      rongSetMsg('填写完成后点击「注册」。', '');
    });
  });
})();

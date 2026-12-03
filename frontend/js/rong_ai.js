// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* AI 写作弹窗：生成草稿 / 润色改写 / 文章摘要 / 智能续写 */

(function rongInitAiWriter() {
  var rongModeConfig = {
    generate: { label: '生成草稿', needTopic: true, needContent: false, tip: '输入主题，AI 会生成一篇完整草稿。' },
    polish: { label: '润色改写', needTopic: false, needContent: true, tip: '输入正文，AI 会优化表达与语句流畅度。' },
    summary: { label: '文章摘要', needTopic: false, needContent: true, tip: '输入正文，AI 会提炼一段精炼摘要。' },
    continue: { label: '智能续写', needTopic: false, needContent: true, tip: '输入已有正文，AI 会顺着内容继续写下去。' }
  };

  var rongState = {
    mode: 'generate',
    lastResult: '',
    modal: null,
    trigger: null
  };

  function rongEl(rongId) {
    return document.getElementById(rongId);
  }

  function rongBuildModal() {
    var rongModal = document.createElement('div');
    rongModal.className = 'rong_modal';
    rongModal.id = 'rongAiModal';
    rongModal.setAttribute('role', 'dialog');
    rongModal.setAttribute('aria-modal', 'true');
    rongModal.setAttribute('aria-labelledby', 'rongAiTitle');
    rongModal.innerHTML = [
      '<div class="rong_modal_panel">',
      '  <div class="rong_modal_head">',
      '    <div>',
      '      <h2 class="rong_modal_title" id="rongAiTitle"><img src="fonts/rong_icon_xie_boke.svg" alt="AI 写作">AI 写作助手</h2>',
      '      <p class="rong_modal_desc">由后端大模型服务驱动，接口密钥不会出现在前端页面中</p>',
      '    </div>',
      '    <button type="button" class="rong_modal_close" id="rongAiClose" aria-label="关闭弹窗">×</button>',
      '  </div>',
      '  <div class="rong_ai_tabs" id="rongAiTabs">',
      '    <button type="button" class="rong_ai_tab rong_is_active" data-rong-mode="generate">生成草稿</button>',
      '    <button type="button" class="rong_ai_tab" data-rong-mode="polish">润色改写</button>',
      '    <button type="button" class="rong_ai_tab" data-rong-mode="summary">文章摘要</button>',
      '    <button type="button" class="rong_ai_tab" data-rong-mode="continue">智能续写</button>',
      '  </div>',
      '  <p class="rong_ai_entry_text" id="rongAiModeTip">输入主题，AI 会生成一篇完整草稿。</p>',
      '  <form class="rong_ai_form" id="rongAiForm" autocomplete="off">',
      '    <div class="rong_ai_row">',
      '      <label class="rong_field">',
      '        <span class="rong_field_label">主题</span>',
      '        <input class="rong_input" id="rongAiTopic" type="text" maxlength="80" placeholder="例如：用原生 JS 实现博客轮播图">',
      '      </label>',
      '      <label class="rong_field">',
      '        <span class="rong_field_label">风格</span>',
      '        <select class="rong_select" id="rongAiStyle">',
      '          <option value="技术">技术</option>',
      '          <option value="生活">生活</option>',
      '          <option value="教程">教程</option>',
      '          <option value="随笔">随笔</option>',
      '        </select>',
      '      </label>',
      '    </div>',
      '    <div class="rong_ai_row">',
      '      <label class="rong_field">',
      '        <span class="rong_field_label">字数</span>',
      '        <select class="rong_select" id="rongAiCount">',
      '          <option value="300">300 字</option>',
      '          <option value="600" selected>600 字</option>',
      '          <option value="1000">1000 字</option>',
      '        </select>',
      '      </label>',
      '      <div class="rong_field">',
      '        <span class="rong_field_label">当前模式</span>',
      '        <div class="rong_form_msg" id="rongAiModeName">生成草稿</div>',
      '      </div>',
      '    </div>',
      '    <label class="rong_field rong_ai_field" id="rongAiBodyField">',
      '      <span class="rong_field_label">正文内容（润色 / 摘要 / 续写时填写）</span>',
      '      <textarea class="rong_textarea" id="rongAiContent" rows="6" placeholder="粘贴需要处理的正文内容"></textarea>',
      '    </label>',
      '  </form>',
      '  <div class="rong_ai_loading" id="rongAiLoading"><span class="rong_spinner"></span><span>AI 正在思考，请稍候……</span></div>',
      '  <div class="rong_ai_result_wrap">',
      '    <div class="rong_ai_result_head"><span>生成结果</span><span id="rongAiModel"></span></div>',
      '    <div class="rong_ai_result rong_is_placeholder" id="rongAiResult">结果将在这里显示。</div>',
      '  </div>',
      '  <div class="rong_ai_toolbar">',
      '    <button type="button" class="rong_btn" id="rongAiSubmit"><img src="fonts/rong_icon_boke_3.svg" alt="" style="width:16px;height:16px;">开始生成</button>',
      '    <button type="button" class="rong_btn rong_btn_ghost rong_btn_sm" id="rongAiCopy">一键复制</button>',
      '    <button type="button" class="rong_btn rong_btn_ghost rong_btn_sm" id="rongAiSave">保存草稿</button>',
      '    <button type="button" class="rong_btn rong_btn_ghost rong_btn_sm" id="rongAiClear">清空</button>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(rongModal);
    return rongModal;
  }

  function rongSetMode(rongMode) {
    if (!rongModeConfig[rongMode]) {
      return;
    }
    rongState.mode = rongMode;
    var rongConfig = rongModeConfig[rongMode];
    document.querySelectorAll('.rong_ai_tab').forEach(function (rongTab) {
      rongTab.classList.toggle('rong_is_active', rongTab.dataset.rongMode === rongMode);
    });
    var rongTip = rongEl('rongAiModeTip');
    if (rongTip) {
      rongTip.textContent = rongConfig.tip;
    }
    var rongModeName = rongEl('rongAiModeName');
    if (rongModeName) {
      rongModeName.textContent = rongConfig.label;
    }
    var rongBodyField = rongEl('rongAiBodyField');
    if (rongBodyField) {
      rongBodyField.classList.toggle('rong_is_hidden', !rongConfig.needContent);
    }
  }

  function rongSetLoading(rongLoading) {
    var rongLoadingEl = rongEl('rongAiLoading');
    var rongSubmit = rongEl('rongAiSubmit');
    if (rongLoadingEl) {
      rongLoadingEl.classList.toggle('rong_is_show', !!rongLoading);
    }
    if (rongSubmit) {
      rongSubmit.disabled = !!rongLoading;
    }
  }

  function rongResetResult() {
    rongState.lastResult = '';
    var rongResult = rongEl('rongAiResult');
    if (rongResult) {
      rongResult.textContent = '结果将在这里显示。';
      rongResult.classList.add('rong_is_placeholder');
    }
    var rongModel = rongEl('rongAiModel');
    if (rongModel) {
      rongModel.textContent = '';
    }
  }

  function rongOpenModal(rongTrigger) {
    rongState.trigger = rongTrigger || null;
    var rongModal = rongState.modal;
    if (!rongModal) {
      return;
    }
    rongModal.classList.add('rong_is_open');
    rongState.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    var rongTopic = rongEl('rongAiTopic');
    if (rongTopic && !rongTopic.value) {
      setTimeout(function () {
        rongTopic.focus();
      }, 120);
    }
  }

  function rongCloseModal() {
    var rongModal = rongState.modal;
    if (!rongModal) {
      return;
    }
    rongModal.classList.remove('rong_is_open');
    document.body.style.overflow = rongState.previousOverflow || '';
    if (rongState.trigger && typeof rongState.trigger.focus === 'function') {
      rongState.trigger.focus();
    }
  }

  function rongValidate() {
    var rongConfig = rongModeConfig[rongState.mode];
    var rongTopic = rongEl('rongAiTopic');
    var rongContent = rongEl('rongAiContent');

    if (rongConfig.needTopic && !rongTopic.value.trim()) {
      rongTopic.classList.add('rong_is_error');
      rongTopic.focus();
      rongToast('请先填写文章主题', 'error');
      return false;
    }
    if (rongConfig.needContent && !rongContent.value.trim()) {
      rongContent.classList.add('rong_is_error');
      rongContent.focus();
      rongToast('请先填写需要处理的正文内容', 'error');
      return false;
    }
    return true;
  }

  function rongSubmit() {
    if (!rongValidate()) {
      return;
    }
    var rongTopic = rongEl('rongAiTopic').value.trim();
    var rongStyle = rongEl('rongAiStyle').value;
    var rongCount = Number(rongEl('rongAiCount').value);
    var rongContent = rongEl('rongAiContent').value.trim();
    var rongResultEl = rongEl('rongAiResult');

    rongSetLoading(true);
    rongResultEl.classList.add('rong_is_placeholder');
    rongResultEl.textContent = '正在生成，请稍候……';
    var rongModelEl = rongEl('rongAiModel');
    if (rongModelEl) {
      rongModelEl.textContent = '';
    }

    rongFetch(RONG_API_BASE + '/ai/write', {
      method: 'POST',
      body: {
        rong_mode: rongState.mode,
        rong_topic: rongTopic,
        rong_style: rongStyle,
        rong_content: rongContent,
        rong_count: rongCount
      }
    })
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || 'AI 服务暂不可用');
        }
        var rongData = rongJson.data;
        rongState.lastResult = rongData.rong_result || '';
        rongResultEl.textContent = rongState.lastResult || 'AI 返回了空结果';
        rongResultEl.classList.remove('rong_is_placeholder');
        if (rongModelEl) {
          rongModelEl.textContent = rongData.rong_model ? '模型：' + rongData.rong_model : '';
        }
        rongToast('生成完成', 'success');
      })
      .catch(function (rongErr) {
        console.error('[rong_ai] 生成失败：', rongErr);
        rongState.lastResult = '';
        rongResultEl.textContent = 'AI 服务暂不可用，请稍后再试。';
        rongResultEl.classList.remove('rong_is_placeholder');
        rongToast('AI 服务暂不可用', 'error');
      })
      .then(function () {
        rongSetLoading(false);
      });
  }

  function rongCopyResult() {
    if (!rongState.lastResult) {
      rongToast('还没有可复制的结果', 'error');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(rongState.lastResult).then(function () {
        rongToast('已复制到剪贴板', 'success');
      }).catch(function (rongErr) {
        console.error('[rong_ai] 复制失败：', rongErr);
        rongToast('复制失败，请手动选择文本', 'error');
      });
      return;
    }
    var rongTemp = document.createElement('textarea');
    rongTemp.value = rongState.lastResult;
    rongTemp.style.position = 'fixed';
    rongTemp.style.opacity = '0';
    document.body.appendChild(rongTemp);
    rongTemp.select();
    try {
      document.execCommand('copy');
      rongToast('已复制到剪贴板', 'success');
    } catch (rongErr) {
      console.error('[rong_ai] 复制失败：', rongErr);
      rongToast('复制失败，请手动选择文本', 'error');
    }
    rongTemp.remove();
  }

  function rongSaveDraft() {
    var rongDraft = {
      rong_mode: rongState.mode,
      rong_topic: rongEl('rongAiTopic').value.trim(),
      rong_style: rongEl('rongAiStyle').value,
      rong_count: Number(rongEl('rongAiCount').value),
      rong_content: rongEl('rongAiContent').value.trim(),
      rong_result: rongState.lastResult,
      rong_time: new Date().toISOString()
    };
    localStorage.setItem('rong_ai_draft', JSON.stringify(rongDraft));
    rongToast('草稿已保存到本地', 'success');
    console.log('[rong_ai] 草稿已保存：', rongDraft);
  }

  function rongClearAll() {
    rongEl('rongAiTopic').value = '';
    rongEl('rongAiContent').value = '';
    rongEl('rongAiStyle').value = '技术';
    rongEl('rongAiCount').value = '600';
    rongEl('rongAiTopic').classList.remove('rong_is_error');
    rongEl('rongAiContent').classList.remove('rong_is_error');
    if (rongEl('rongAiModel')) {
      rongEl('rongAiModel').textContent = '';
    }
    rongResetResult();
    rongToast('已清空当前内容', 'success');
  }

  function rongBind() {
    rongState.modal = rongBuildModal();

    rongEl('rongAiClose').addEventListener('click', rongCloseModal);
    rongEl('rongAiModal').addEventListener('click', function (rongEvent) {
      if (rongEvent.target === rongState.modal) {
        rongCloseModal();
      }
    });

    rongEl('rongAiTabs').addEventListener('click', function (rongEvent) {
      var rongTab = rongEvent.target.closest('.rong_ai_tab');
      if (rongTab) {
        rongSetMode(rongTab.dataset.rongMode);
      }
    });

    rongEl('rongAiSubmit').addEventListener('click', rongSubmit);
    rongEl('rongAiForm').addEventListener('submit', function (rongEvent) {
      rongEvent.preventDefault();
      rongSubmit();
    });
    rongEl('rongAiCopy').addEventListener('click', rongCopyResult);
    rongEl('rongAiSave').addEventListener('click', rongSaveDraft);
    rongEl('rongAiClear').addEventListener('click', rongClearAll);

    ['rongAiTopic', 'rongAiContent'].forEach(function (rongId) {
      var rongInput = rongEl(rongId);
      rongInput.addEventListener('input', function () {
        rongInput.classList.remove('rong_is_error');
      });
    });

    document.addEventListener('keydown', function (rongEvent) {
      if (rongEvent.key === 'Escape' && rongState.modal && rongState.modal.classList.contains('rong_is_open')) {
        rongCloseModal();
      }
    });

    document.addEventListener('click', function (rongEvent) {
      var rongTrigger = rongEvent.target.closest('[data-rong-ai-open]');
      if (rongTrigger) {
        rongEvent.preventDefault();
        rongOpenModal(rongTrigger);
      }
    });

    rongSetMode('generate');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', rongBind);
  } else {
    rongBind();
  }
})();

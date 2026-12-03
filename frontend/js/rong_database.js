// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 数据库连接页逻辑：提交用户名密码 -> 调用后端接口 -> 展示成功 / 失败提示 */
(function rongInitDatabasePage() {
  const rongForm = document.getElementById('rongDbForm');
  const rongUsername = document.getElementById('rongUsername');
  const rongPassword = document.getElementById('rongPassword');
  const rongBtn = document.getElementById('rongConnectBtn');
  const rongMsg = document.getElementById('rongDbMsg');
  const rongResult = document.getElementById('rongDbResult');
  const rongApiUrl = '/api/rong/db/connect';

  /** 设置提示状态：success / error / loading */
  function rongSetMsg(rongText, rongType) {
    rongMsg.textContent = rongText;
    rongMsg.className = 'rong_msg' + (rongType ? ' rong_msg_' + rongType : '');
  }

  /** 渲染连接成功后的数据库信息 */
  function rongRenderResult(rongData) {
    rongResult.innerHTML = '';
    const rongRows = [
      ['连接用户', rongData.rong_user],
      ['数据库名称', rongData.rong_db_name],
      ['数据库文件', rongData.rong_db_file],
      ['SQLite 版本', rongData.rong_sqlite_version],
      ['数据表数量', rongData.rong_table_count],
      ['数据表列表', rongData.rong_tables.join('、')]
    ];

    rongRows.forEach(function (rongRow) {
      const rongWrap = document.createElement('div');
      rongWrap.className = 'rong_result_item';

      const rongDt = document.createElement('dt');
      rongDt.textContent = rongRow[0];

      const rongDd = document.createElement('dd');
      rongDd.textContent = rongRow[1];

      rongWrap.appendChild(rongDt);
      rongWrap.appendChild(rongDd);
      rongResult.appendChild(rongWrap);
    });

    rongResult.hidden = false;
  }

  rongForm.addEventListener('submit', function (rongEvent) {
    rongEvent.preventDefault();

    const rongUserValue = rongUsername.value.trim();
    const rongPassValue = rongPassword.value;

    if (!rongUserValue || !rongPassValue) {
      rongSetMsg('用户名和密码不能为空', 'error');
      console.error('[rong_db] 用户名或密码为空');
      return;
    }

    rongBtn.disabled = true;
    rongResult.hidden = true;
    rongSetMsg('正在连接数据库……', 'loading');

    fetch(rongApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rong_username: rongUserValue,
        rong_password: rongPassValue
      })
    })
      .then(function (rongRes) {
        return rongRes.json();
      })
      .then(function (rongJson) {
        console.log('[rong_db] 接口返回数据：', rongJson);
        if (rongJson.code === 0) {
          rongSetMsg('连接成功：' + rongJson.msg, 'success');
          rongRenderResult(rongJson.data);
        } else {
          rongSetMsg('连接失败：' + rongJson.msg, 'error');
          console.error('[rong_db] 连接失败：', rongJson);
        }
      })
      .catch(function (rongErr) {
        rongSetMsg('连接异常：无法访问后端服务，请确认服务已启动', 'error');
        console.error('[rong_db] 请求异常：', rongErr);
      })
      .then(function () {
        rongBtn.disabled = false;
      });
  });
})();

// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 首页导航：从后端接口加载已完成页面 */
(function rongLoadNav() {
  const rongNavList = document.getElementById('rongNavList');
  const rongNavNote = document.getElementById('rongNavNote');
  const rongApiUrl = '/api/rong/page/list?rong_status=published';

  // 静态兜底：接口异常时仍保留首页入口
  const rongFallbackList = [
    { rong_page_title: '首页导航', rong_page_file: 'index.html', rong_page_desc: '项目首页，展示个人信息与全部已完成页面的导航入口' }
  ];

  function rongRender(list) {
    rongNavList.innerHTML = '';
    list.forEach((rongItem, rongIndex) => {
      const rongLi = document.createElement('li');
      rongLi.className = 'rong_nav_item';
      rongLi.style.animationDelay = (rongIndex * 0.06) + 's';

      const rongA = document.createElement('a');
      rongA.className = 'rong_nav_link';
      rongA.href = rongItem.rong_page_file;

      const rongIndexSpan = document.createElement('span');
      rongIndexSpan.className = 'rong_nav_index';
      rongIndexSpan.textContent = String(rongIndex + 1).padStart(2, '0');

      const rongBody = document.createElement('span');
      rongBody.className = 'rong_nav_body';

      const rongTitle = document.createElement('span');
      rongTitle.className = 'rong_nav_title';
      rongTitle.textContent = rongItem.rong_page_title;

      const rongDesc = document.createElement('span');
      rongDesc.className = 'rong_nav_desc';
      rongDesc.textContent = rongItem.rong_page_desc;

      rongBody.appendChild(rongTitle);
      rongBody.appendChild(rongDesc);

      const rongArrow = document.createElement('span');
      rongArrow.className = 'rong_nav_arrow';
      rongArrow.textContent = '→';

      rongA.appendChild(rongIndexSpan);
      rongA.appendChild(rongBody);
      rongA.appendChild(rongArrow);
      rongLi.appendChild(rongA);
      rongNavList.appendChild(rongLi);
    });
  }

  fetch(rongApiUrl)
    .then((rongRes) => rongRes.json())
    .then((rongJson) => {
      console.log('[rong_nav] 接口返回数据：', rongJson);
      if (rongJson.code === 0 && rongJson.data.rong_list.length > 0) {
        rongRender(rongJson.data.rong_list);
        rongNavNote.textContent = '共 ' + rongJson.data.rong_total + ' 个已完成页面，接口：/api/rong/page/list';
      } else {
        rongRender(rongFallbackList);
        rongNavNote.textContent = '接口未返回页面数据，已展示默认入口';
        console.error('[rong_nav] 接口未返回有效页面数据：', rongJson);
      }
    })
    .catch((rongErr) => {
      console.error('[rong_nav] 页面列表加载失败：', rongErr);
      rongRender(rongFallbackList);
      rongNavNote.textContent = '后端未连接，当前仅展示首页入口';
    });
})();

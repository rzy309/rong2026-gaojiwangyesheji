// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* ========== 一、Canvas 背景粒子动画 ========== */
(function rongInitCanvas() {
  const rongCanvas = document.getElementById('rongCanvas');
  if (!rongCanvas) {
    return;
  }
  const rongCtx = rongCanvas.getContext('2d');

  const rongColors = ['#4fd1c5', '#7c8cf8', '#9fe8df'];
  const rongLinkDistance = 140;
  let rongDots = [];
  let rongWidth = 0;
  let rongHeight = 0;
  let rongDpr = 1;

  function rongResize() {
    rongDpr = window.devicePixelRatio || 1;
    rongWidth = window.innerWidth;
    rongHeight = window.innerHeight;
    rongCanvas.width = rongWidth * rongDpr;
    rongCanvas.height = rongHeight * rongDpr;
    rongCtx.setTransform(rongDpr, 0, 0, rongDpr, 0, 0);

    // 粒子数量随屏幕面积自适应
    const rongCount = Math.min(110, Math.max(36, Math.floor((rongWidth * rongHeight) / 18000)));
    rongDots = [];
    for (let rongI = 0; rongI < rongCount; rongI++) {
      rongDots.push({
        rongX: Math.random() * rongWidth,
        rongY: Math.random() * rongHeight,
        rongVx: (Math.random() - 0.5) * 0.4,
        rongVy: (Math.random() - 0.5) * 0.4,
        rongR: Math.random() * 1.8 + 0.8,
        rongColor: rongColors[rongI % rongColors.length]
      });
    }
  }

  function rongDraw() {
    rongCtx.clearRect(0, 0, rongWidth, rongHeight);

    // 连线
    for (let rongI = 0; rongI < rongDots.length; rongI++) {
      for (let rongJ = rongI + 1; rongJ < rongDots.length; rongJ++) {
        const rongDx = rongDots[rongI].rongX - rongDots[rongJ].rongX;
        const rongDy = rongDots[rongI].rongY - rongDots[rongJ].rongY;
        const rongDist = Math.sqrt(rongDx * rongDx + rongDy * rongDy);
        if (rongDist < rongLinkDistance) {
          rongCtx.beginPath();
          rongCtx.strokeStyle = 'rgba(124, 140, 248, ' + (0.16 * (1 - rongDist / rongLinkDistance)).toFixed(3) + ')';
          rongCtx.lineWidth = 1;
          rongCtx.moveTo(rongDots[rongI].rongX, rongDots[rongI].rongY);
          rongCtx.lineTo(rongDots[rongJ].rongX, rongDots[rongJ].rongY);
          rongCtx.stroke();
        }
      }
    }

    // 粒子
    for (const rongDot of rongDots) {
      rongDot.rongX += rongDot.rongVx;
      rongDot.rongY += rongDot.rongVy;

      if (rongDot.rongX < -10 || rongDot.rongX > rongWidth + 10) {
        rongDot.rongVx = -rongDot.rongVx;
      }
      if (rongDot.rongY < -10 || rongDot.rongY > rongHeight + 10) {
        rongDot.rongVy = -rongDot.rongVy;
      }

      rongCtx.beginPath();
      rongCtx.arc(rongDot.rongX, rongDot.rongY, rongDot.rongR, 0, Math.PI * 2);
      rongCtx.fillStyle = rongDot.rongColor;
      rongCtx.globalAlpha = 0.75;
      rongCtx.fill();
      rongCtx.globalAlpha = 1;
    }

    window.requestAnimationFrame(rongDraw);
  }

  window.addEventListener('resize', rongResize);
  rongResize();
  rongDraw();
})();

/* ========== 二、页面导航：从后端接口加载已完成页面 ========== */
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

// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 公共 Canvas 背景粒子动画，index.html / database.html 共用 */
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

// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const rongApp = require('./app');

// 端口固定为学号后三位
const RONG_PORT = 9309;

rongApp.listen(RONG_PORT, () => {
  console.log('[rong_server] 服务已启动: http://localhost:' + RONG_PORT);
  console.log('[rong_server] 页面列表接口: http://localhost:' + RONG_PORT + '/api/rong/page/list');
});

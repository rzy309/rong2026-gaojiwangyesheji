// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

const RONG_SYSTEM_PROMPT = '你是一位资深中文博客写作助手，擅长技术文章与生活随笔。请严格按要求输出中文内容，不输出无关解释。';

/**
 * 根据模式组装用户提示词
 * @param {string} rongMode generate / polish / summary / continue
 * @param {object} rongBody 请求体
 * @returns {string}
 */
function rongBuildPrompt(rongMode, rongBody) {
  const rongTopic = String(rongBody.rong_topic || '').trim();
  const rongStyle = String(rongBody.rong_style || '').trim();
  const rongContent = String(rongBody.rong_content || '').trim();
  const rongCount = parseInt(rongBody.rong_count, 10) || 600;
  const rongStyleText = rongStyle ? '文风要求：' + rongStyle + '。' : '';

  if (rongMode === 'generate') {
    return '请围绕主题「' + rongTopic + '」写一篇中文博客文章，正文约 ' + rongCount +
      ' 字，' + rongStyleText + '要求分为自然段，内容具体、有真实经验感，只输出正文，不要输出标题和额外说明。';
  }

  if (rongMode === 'polish') {
    return '请润色下面的中文博客内容，保持原意与信息不变，让语句更通顺、更有条理，约 ' + rongCount +
      ' 字，只输出润色后的正文。\n\n' + rongContent;
  }

  if (rongMode === 'summary') {
    return '请为下面的中文博客内容写一段摘要，约 ' + rongCount +
      ' 字，概括核心信息，语言简洁，只输出摘要正文。\n\n' + rongContent;
  }

  return '请接着下面的中文博客内容继续写作，保持同一主题与文风，约 ' + rongCount +
    ' 字，只输出续写部分。\n\n' + rongContent;
}

const rongAiController = {
  /** POST /api/rong/ai/write AI 写作助手 */
  async rongWrite(req, res) {
    const rongBody = req.body || {};
    const rongMode = String(rongBody.rong_mode || '').trim();
    const rongTopic = String(rongBody.rong_topic || '').trim();
    const rongContent = String(rongBody.rong_content || '').trim();

    if (!['generate', 'polish', 'summary', 'continue'].includes(rongMode)) {
      return res.json({ code: 400, msg: 'AI 模式不合法', data: null });
    }

    if (rongMode === 'generate' && !rongTopic) {
      return res.json({ code: 400, msg: '生成模式需要填写文章主题', data: null });
    }

    if (rongMode !== 'generate' && !rongContent) {
      return res.json({ code: 400, msg: '该模式需要填写文章内容', data: null });
    }

    const rongAbort = new AbortController();
    const rongTimer = setTimeout(() => rongAbort.abort(), 60000);

    try {
      const rongResponse = await fetch(process.env.SILICONFLOW_BASE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + process.env.SILICONFLOW_API_KEY
        },
        body: JSON.stringify({
          model: process.env.SILICONFLOW_MODEL,
          messages: [
            { role: 'system', content: RONG_SYSTEM_PROMPT },
            { role: 'user', content: rongBuildPrompt(rongMode, rongBody) }
          ],
          stream: false
        }),
        signal: rongAbort.signal
      });

      if (!rongResponse.ok) {
        throw new Error('AI 接口返回状态码 ' + rongResponse.status);
      }

      const rongJson = await rongResponse.json();
      const rongResult = rongJson && rongJson.choices && rongJson.choices[0] &&
        rongJson.choices[0].message ? rongJson.choices[0].message.content : '';

      if (!rongResult) {
        throw new Error('AI 返回内容为空');
      }

      res.json({
        code: 0,
        msg: 'AI 生成成功',
        data: {
          rong_mode: rongMode,
          rong_result: rongResult,
          rong_model: process.env.SILICONFLOW_MODEL
        }
      });
    } catch (rongErr) {
      console.error('[rong_ai_write_error]', rongErr);
      res.json({ code: 502, msg: 'AI 服务暂不可用', data: null });
    } finally {
      clearTimeout(rongTimer);
    }
  }
};

module.exports = rongAiController;

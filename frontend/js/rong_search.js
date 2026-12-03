// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 搜索页：关键词搜索、历史记录（localStorage）、结果高亮与分页 */

(function rongInitSearchPage() {
  var rongState = {
    kw: String(rongGetQuery('kw') || '').trim(),
    page: 1,
    size: 6,
    total: 0
  };

  function rongEl(rongId) {
    return document.getElementById(rongId);
  }

  function rongEscapeRegExp(rongText) {
    return String(rongText).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function rongHighlight(rongText, rongKeyword) {
    var rongEscaped = rongEscapeHtml(rongText);
    var rongTerms = String(rongKeyword || '').trim().split(/\s+/).filter(Boolean);
    if (!rongTerms.length) {
      return rongEscaped;
    }
    var rongPatterns = rongTerms.map(function (rongTerm) {
      return rongEscapeRegExp(rongEscapeHtml(rongTerm));
    }).filter(Boolean);
    if (!rongPatterns.length) {
      return rongEscaped;
    }
    try {
      return rongEscaped.replace(new RegExp('(' + rongPatterns.join('|') + ')', 'gi'), '<mark class="rong_mark">$1</mark>');
    } catch (rongErr) {
      console.error('[rong_search] 关键词高亮失败：', rongErr);
      return rongEscaped;
    }
  }

  /* ---------------- 搜索历史 ---------------- */

  function rongReadHistory() {
    try {
      var rongRaw = localStorage.getItem('rong_search_history');
      var rongList = rongRaw ? JSON.parse(rongRaw) : [];
      if (!Array.isArray(rongList)) {
        return [];
      }
      return rongList.filter(function (rongItem) {
        return typeof rongItem === 'string' && rongItem.trim();
      }).slice(0, 10);
    } catch (rongErr) {
      console.error('[rong_search] 搜索历史解析失败：', rongErr);
      return [];
    }
  }

  function rongWriteHistory(rongList) {
    localStorage.setItem('rong_search_history', JSON.stringify(rongList.slice(0, 10)));
  }

  function rongAddHistory(rongKeyword) {
    var rongKeywordValue = String(rongKeyword || '').trim();
    if (!rongKeywordValue) {
      return;
    }
    var rongList = rongReadHistory().filter(function (rongItem) {
      return rongItem !== rongKeywordValue;
    });
    rongList.unshift(rongKeywordValue);
    rongWriteHistory(rongList);
    console.log('[rong_search] 搜索历史已更新：', rongList);
  }

  function rongRenderHistory() {
    var rongMount = rongEl('rongHistoryList');
    if (!rongMount) {
      return;
    }
    var rongList = rongReadHistory();
    rongMount.innerHTML = '';
    if (!rongList.length) {
      var rongEmpty = document.createElement('span');
      rongEmpty.className = 'rong_search_hint';
      rongEmpty.textContent = '暂无搜索历史';
      rongMount.appendChild(rongEmpty);
      return;
    }
    rongList.forEach(function (rongKeyword) {
      var rongChip = document.createElement('button');
      rongChip.type = 'button';
      rongChip.className = 'rong_history_chip';
      rongChip.textContent = rongKeyword;
      rongChip.addEventListener('click', function () {
        rongEl('rongSearchInput').value = rongKeyword;
        rongDoSearch(rongKeyword, true);
      });
      rongMount.appendChild(rongChip);
    });
  }

  /* ---------------- 搜索结果 ---------------- */

  function rongRenderError() {
    var rongResults = rongEl('rongSearchResults');
    if (!rongResults) {
      return;
    }
    rongResults.innerHTML = '<div class="rong_empty"><strong>搜索失败</strong>请确认后端服务已启动（端口 9309），或点击下方按钮重试。'
      + '<div style="margin-top:14px;"><button class="rong_btn rong_btn_sm" type="button" id="rongSearchRetry">重新搜索</button></div></div>';
    var rongRetry = rongEl('rongSearchRetry');
    if (rongRetry) {
      rongRetry.addEventListener('click', function () {
        rongLoadResults(rongState.page);
      });
    }
  }

  function rongLoadResults(rongPage) {
    var rongPageValue = Math.max(1, Number(rongPage) || 1);
    var rongResults = rongEl('rongSearchResults');
    var rongSummary = rongEl('rongSearchSummary');
    var rongPagination = rongEl('rongSearchPagination');
    if (!rongResults) {
      return;
    }

    rongResults.innerHTML = '<div class="rong_loading"><span class="rong_spinner"></span>正在搜索……</div>';
    if (rongPagination) {
      rongPagination.innerHTML = '';
    }
    if (rongSummary) {
      rongSummary.textContent = '正在搜索「' + rongState.kw + '」……';
    }

    var rongUrl = RONG_API_BASE + '/article/search?kw=' + encodeURIComponent(rongState.kw)
      + '&page=' + rongPageValue + '&size=' + rongState.size;

    rongFetch(rongUrl)
      .then(function (rongJson) {
        if (rongJson.code !== 0 || !rongJson.data) {
          throw new Error(rongJson.msg || '搜索数据异常');
        }
        var rongData = rongJson.data;
        var rongArticles = rongData.rong_list || [];
        var rongKeyword = rongData.rong_kw || rongState.kw;
        rongState.page = Number(rongData.rong_page || rongPageValue);
        rongState.total = Number(rongData.rong_total || 0);

        if (rongSummary) {
          rongSummary.innerHTML = '关键词「<span class="rong_search_kw">' + rongEscapeHtml(rongKeyword)
            + '</span>」共 <strong>' + rongState.total + '</strong> 条结果';
        }

        rongResults.innerHTML = '';
        if (!rongArticles.length) {
          rongResults.innerHTML = '<div class="rong_empty rong_search_empty"><strong>没有找到相关文章</strong>换个关键词试试，例如「Canvas」「SQLite」「博客」。</div>';
          return;
        }

        rongArticles.forEach(function (rongArticle, rongIndex) {
          var rongCard = rongRenderArticleCard(rongArticle);
          rongCard.style.animationDelay = (rongIndex * 0.05) + 's';

          var rongTitleLink = rongCard.querySelector('.rong_post_title a');
          if (rongTitleLink) {
            rongTitleLink.innerHTML = rongHighlight(rongArticle.rong_title, rongKeyword);
          }
          var rongSummaryEl = rongCard.querySelector('.rong_post_summary');
          if (rongSummaryEl) {
            rongSummaryEl.innerHTML = rongHighlight(rongArticle.rong_summary, rongKeyword);
          }
          rongResults.appendChild(rongCard);
        });

        if (rongPagination) {
          rongPagination.innerHTML = '';
          rongPagination.appendChild(rongRenderPagination({
            total: rongState.total,
            page: rongState.page,
            size: rongState.size,
            onChange: function (rongTargetPage) {
              rongLoadResults(rongTargetPage);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }));
        }
      })
      .catch(function (rongErr) {
        console.error('[rong_search] 搜索失败：', rongErr);
        if (rongSummary) {
          rongSummary.textContent = '搜索失败';
        }
        rongRenderError();
      });
  }

  function rongDoSearch(rongKeyword, rongAddToHistory) {
    var rongKeywordValue = String(rongKeyword || '').trim();
    if (!rongKeywordValue) {
      rongToast('请输入搜索关键词', 'error');
      rongEl('rongSearchInput').focus();
      return;
    }
    rongState.kw = rongKeywordValue;
    rongState.page = 1;
    if (rongAddToHistory) {
      rongAddHistory(rongKeywordValue);
      rongRenderHistory();
    }
    history.replaceState(null, '', 'search.html?kw=' + encodeURIComponent(rongKeywordValue));
    rongLoadResults(1);
  }

  function rongBind() {
    var rongForm = rongEl('rongSearchForm');
    var rongInput = rongEl('rongSearchInput');
    var rongClear = rongEl('rongHistoryClear');

    if (rongForm) {
      rongForm.addEventListener('submit', function (rongEvent) {
        rongEvent.preventDefault();
        rongDoSearch(rongInput.value, true);
      });
    }

    if (rongClear) {
      rongClear.addEventListener('click', function () {
        localStorage.removeItem('rong_search_history');
        rongRenderHistory();
        rongToast('搜索历史已清空', 'success');
      });
    }

    rongRenderHistory();

    if (rongState.kw) {
      rongInput.value = rongState.kw;
      rongDoSearch(rongState.kw, true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', rongBind);
  } else {
    rongBind();
  }
})();

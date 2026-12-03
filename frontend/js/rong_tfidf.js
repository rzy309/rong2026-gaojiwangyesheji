// 姓名：荣子祎 | 学号：24001010309 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
'use strict';

/* 轻量 TF-IDF：中文 2-gram + 英文/数字分词，用于关键词提取与相似文章推荐 */

var RONG_CN_STOP_WORDS = new Set([
  '我们', '你们', '他们', '她们', '它们', '自己', '这个', '那个', '这些', '那些',
  '这里', '那里', '什么', '怎么', '为什么', '因为', '所以', '因此', '但是', '可是',
  '然而', '而且', '并且', '以及', '或者', '还是', '如果', '虽然', '不过', '然后',
  '已经', '可以', '可能', '应该', '需要', '进行', '通过', '使用', '一个', '一些',
  '一种', '一样', '各种', '这样', '那样', '就是', '不是', '没有', '还有', '其中',
  '对于', '关于', '由于', '根据', '按照', '为了', '非常', '比较', '更加', '十分',
  '同时', '之后', '之前', '以后', '以前', '现在', '目前', '今天', '时候', '方面',
  '内容', '问题', '方法', '方式', '情况', '部分', '时候', '方面', '东西', '事情',
  '它', '的', '了', '和', '是', '在', '我', '你', '他', '她', '也', '就', '都',
  '而', '及', '与', '或', '把', '被', '让', '给', '对', '从', '到', '中', '上',
  '下', '里', '为', '以', '之', '于', '很', '更', '最', '会', '能', '要', '有'
]);

var RONG_EN_STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'if', 'then', 'else', 'for', 'of', 'to',
  'in', 'on', 'at', 'by', 'with', 'from', 'as', 'is', 'are', 'was', 'were', 'be',
  'been', 'being', 'it', 'its', 'this', 'that', 'these', 'those', 'we', 'you',
  'they', 'he', 'she', 'i', 'not', 'no', 'yes', 'can', 'could', 'should', 'would',
  'will', 'shall', 'may', 'might', 'do', 'does', 'did', 'have', 'has', 'had',
  'use', 'using', 'used', 'into', 'about', 'more', 'most', 'some', 'any', 'all'
]);

/** 清理 HTML 标签与常见实体 */
function rongCleanText(rongText) {
  return String(rongText === null || rongText === undefined ? '' : rongText)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"');
}

/** 中文按 2-gram 切分，英文与数字按词切分 */
function rongTokenize(rongText) {
  var rongClean = rongCleanText(rongText).toLowerCase();
  var rongSegments = rongClean.match(/[\u4e00-\u9fa5]+|[a-z]+|\d+/g) || [];
  var rongTokens = [];

  rongSegments.forEach(function (rongSeg) {
    if (/^[\u4e00-\u9fa5]+$/.test(rongSeg)) {
      if (rongSeg.length === 1) {
        if (!RONG_CN_STOP_WORDS.has(rongSeg)) {
          rongTokens.push(rongSeg);
        }
        return;
      }
      for (var rongI = 0; rongI < rongSeg.length - 1; rongI++) {
        var rongGram = rongSeg.slice(rongI, rongI + 2);
        if (!RONG_CN_STOP_WORDS.has(rongGram)) {
          rongTokens.push(rongGram);
        }
      }
      return;
    }

    if (/^\d+$/.test(rongSeg)) {
      if (rongSeg.length > 1) {
        rongTokens.push(rongSeg);
      }
      return;
    }

    if (rongSeg.length > 1 && !RONG_EN_STOP_WORDS.has(rongSeg)) {
      rongTokens.push(rongSeg);
    }
  });

  return rongTokens;
}

/** 统计词频 */
function rongTermFrequency(rongTokens) {
  var rongMap = Object.create(null);
  rongTokens.forEach(function (rongToken) {
    rongMap[rongToken] = (rongMap[rongToken] || 0) + 1;
  });
  return rongMap;
}

/** 关键词提取：TF-IDF + 去重叠，返回 [{word,score}] */
function rongGetKeywords(rongText, rongTopN) {
  var rongLimit = Math.max(1, Number(rongTopN) || 5);
  var rongFullText = rongCleanText(rongText);
  if (!rongFullText.trim()) {
    return [];
  }

  var rongDocs = rongFullText.split(/[\n。！？!?；;]+/).map(function (rongDoc) {
    return rongDoc.trim();
  }).filter(Boolean);
  if (rongDocs.length < 2) {
    rongDocs = [rongFullText];
  }

  var rongDf = Object.create(null);
  rongDocs.forEach(function (rongDoc) {
    var rongUnique = Array.from(new Set(rongTokenize(rongDoc)));
    rongUnique.forEach(function (rongToken) {
      rongDf[rongToken] = (rongDf[rongToken] || 0) + 1;
    });
  });

  var rongTotalDocs = rongDocs.length;
  var rongTf = rongTermFrequency(rongTokenize(rongFullText));
  var rongScored = Object.keys(rongTf).map(function (rongWord) {
    var rongIdf = Math.log((rongTotalDocs + 1) / ((rongDf[rongWord] || 1) + 1)) + 1;
    return {
      word: rongWord,
      score: Number((rongTf[rongWord] * rongIdf).toFixed(4))
    };
  });

  rongScored.sort(function (rongA, rongB) {
    return rongB.score - rongA.score;
  });

  var rongSelected = [];
  rongScored.forEach(function (rongItem) {
    if (rongSelected.length >= rongLimit) {
      return;
    }
    if (/^\d+$/.test(rongItem.word)) {
      return;
    }
    var rongIsCjk = /[\u4e00-\u9fa5]/.test(rongItem.word);
    var rongOverlap = rongSelected.some(function (rongChoosed) {
      if (!rongIsCjk || !/[\u4e00-\u9fa5]/.test(rongChoosed.word)) {
        return rongChoosed.word === rongItem.word;
      }
      return rongItem.word.split('').some(function (rongChar) {
        return rongChoosed.word.indexOf(rongChar) >= 0;
      });
    });
    if (!rongOverlap) {
      rongSelected.push(rongItem);
    }
  });

  if (rongSelected.length < rongLimit) {
    rongScored.forEach(function (rongItem) {
      if (rongSelected.length >= rongLimit) {
        return;
      }
      var rongExists = rongSelected.some(function (rongChoosed) {
        return rongChoosed.word === rongItem.word;
      });
      if (!rongExists && !/^\d+$/.test(rongItem.word)) {
        rongSelected.push(rongItem);
      }
    });
  }

  return rongSelected.slice(0, rongLimit);
}

/** 生成 TF-IDF 权重向量 */
function rongBuildVector(rongTokens, rongDf, rongTotalDocs) {
  var rongTf = rongTermFrequency(rongTokens);
  var rongVector = Object.create(null);
  Object.keys(rongTf).forEach(function (rongWord) {
    var rongIdf = Math.log((rongTotalDocs + 1) / ((rongDf[rongWord] || 1) + 1)) + 1;
    rongVector[rongWord] = rongTf[rongWord] * rongIdf;
  });
  return rongVector;
}

/** 余弦相似度 */
function rongCosineSimilarity(rongVecA, rongVecB) {
  var rongDot = 0;
  var rongNormA = 0;
  var rongNormB = 0;
  Object.keys(rongVecA).forEach(function (rongWord) {
    rongNormA += rongVecA[rongWord] * rongVecA[rongWord];
    if (rongVecB[rongWord]) {
      rongDot += rongVecA[rongWord] * rongVecB[rongWord];
    }
  });
  Object.keys(rongVecB).forEach(function (rongWord) {
    rongNormB += rongVecB[rongWord] * rongVecB[rongWord];
  });
  if (!rongNormA || !rongNormB) {
    return 0;
  }
  return rongDot / (Math.sqrt(rongNormA) * Math.sqrt(rongNormB));
}

/** 组合文章文本：标题 + 摘要 + 正文 */
function rongArticleText(rongArticle) {
  var rongItem = rongArticle || {};
  return [rongItem.rong_title, rongItem.rong_summary, rongItem.rong_content].filter(Boolean).join(' ');
}

/** 计算最相似文章，数据不足时按同分类 / 最新补足 */
function rongSimilarArticles(rongCurrent, rongArticles, rongTopN) {
  var rongLimit = Math.max(1, Number(rongTopN) || 3);
  var rongCurrentId = rongCurrent && rongCurrent.rong_id !== undefined ? String(rongCurrent.rong_id) : '';
  var rongCandidates = (Array.isArray(rongArticles) ? rongArticles : []).filter(function (rongItem) {
    return rongItem && String(rongItem.rong_id) !== rongCurrentId;
  });

  if (!rongCandidates.length) {
    return [];
  }

  var rongTexts = [rongArticleText(rongCurrent)].concat(rongCandidates.map(rongArticleText));
  var rongTokenDocs = rongTexts.map(function (rongText) {
    return rongTokenize(rongText);
  });

  var rongDf = Object.create(null);
  rongTokenDocs.forEach(function (rongTokens) {
    Array.from(new Set(rongTokens)).forEach(function (rongWord) {
      rongDf[rongWord] = (rongDf[rongWord] || 0) + 1;
    });
  });

  var rongTotalDocs = rongTokenDocs.length;
  var rongCurrentVector = rongBuildVector(rongTokenDocs[0], rongDf, rongTotalDocs);

  var rongScored = rongCandidates.map(function (rongArticle, rongIndex) {
    var rongVector = rongBuildVector(rongTokenDocs[rongIndex + 1], rongDf, rongTotalDocs);
    return {
      article: rongArticle,
      score: rongCosineSimilarity(rongCurrentVector, rongVector)
    };
  });

  rongScored.sort(function (rongA, rongB) {
    return rongB.score - rongA.score;
  });

  var rongResult = [];
  var rongUsed = Object.create(null);

  rongScored.forEach(function (rongItem) {
    if (rongResult.length >= rongLimit) {
      return;
    }
    if (rongItem.score > 0) {
      rongResult.push(rongItem.article);
      rongUsed[String(rongItem.article.rong_id)] = true;
    }
  });

  if (rongResult.length < rongLimit) {
    var rongCurrentCat = rongCurrent ? String(rongCurrent.rong_category_id || '') : '';
    var rongFallback = rongCandidates.filter(function (rongArticle) {
      return !rongUsed[String(rongArticle.rong_id)];
    }).sort(function (rongA, rongB) {
      var rongSameA = rongCurrentCat && String(rongA.rong_category_id) === rongCurrentCat ? 1 : 0;
      var rongSameB = rongCurrentCat && String(rongB.rong_category_id) === rongCurrentCat ? 1 : 0;
      if (rongSameA !== rongSameB) {
        return rongSameB - rongSameA;
      }
      return String(rongB.rong_created_at || '').localeCompare(String(rongA.rong_created_at || ''));
    });

    rongFallback.forEach(function (rongArticle) {
      if (rongResult.length >= rongLimit) {
        return;
      }
      rongResult.push(rongArticle);
    });
  }

  return rongResult.slice(0, rongLimit);
}

// 挂载到全局，便于非模块脚本直接调用
window.rongTokenize = rongTokenize;
window.rongGetKeywords = rongGetKeywords;
window.rongSimilarArticles = rongSimilarArticles;

# rong_database.md

> 姓名：荣子祎 | 学号：24001010309 | 本文件一律追加写入，禁止覆盖已有内容
> 数据库：SQLite（文件：backend/data/rong_blog_24001010309.db）
> 说明：仅凭本文件中的 SQL 即可在新机器上完整重建数据库
> 驱动：Node 内置 `node:sqlite`（sqlite3 原生模块在 Node 24 下安装失败）

---

## 2026-11-30 建表

### 1. 页面导航表 rong_page

```sql
CREATE TABLE IF NOT EXISTS rong_page (
  rong_id            INTEGER PRIMARY KEY AUTOINCREMENT,
  rong_page_title    TEXT NOT NULL,
  rong_page_file     TEXT NOT NULL,
  rong_page_category TEXT NOT NULL DEFAULT '博客元素',
  rong_page_desc     TEXT NOT NULL DEFAULT '',
  rong_page_status   TEXT NOT NULL DEFAULT 'draft',
  rong_created_at    TEXT NOT NULL
);
```

### 2. 测试数据（8 条）

```sql
INSERT INTO rong_page
  (rong_page_title, rong_page_file, rong_page_category, rong_page_desc, rong_page_status, rong_created_at)
VALUES
  ('首页导航', 'index.html', '页面导航', '项目首页，展示个人信息与全部已完成页面的导航入口', 'published', '2026-11-30'),
  ('文章卡片列表', 'article-list.html', '文章卡片', '博客正文流中使用的文章摘要卡片排版', 'draft', '2026-11-30'),
  ('作者名片侧边栏', 'author-card.html', '侧边栏', '博客侧边栏中的博主头像、简介与关注按钮', 'draft', '2026-11-30'),
  ('标签云', 'tag-cloud.html', '标签', '按热度展示的分类标签集合', 'draft', '2026-11-30'),
  ('评论区样式', 'comment-block.html', '评论', '文章底部的评论列表与回复输入区域', 'draft', '2026-11-30'),
  ('归档时间轴', 'archive-timeline.html', '归档', '按月份归类的文章时间轴布局', 'draft', '2026-11-30'),
  ('登录注册表单', 'login-form.html', '表单', '博客后台入口的登录与注册表单样式', 'draft', '2026-11-30'),
  ('页脚信息栏', 'site-footer.html', '页脚', '版权信息、友情链接与订阅入口的页脚', 'draft', '2026-11-30');
```

### 3. 验证查询

```sql
SELECT COUNT(*) FROM rong_page;                                  -- 结果：8
SELECT * FROM rong_page WHERE rong_page_status = 'published';    -- 结果：1 条（index.html）
```

---

## 2026-11-30 追加数据（数据库连接页）

新增页面 `database.html` 的导航记录（已存在则跳过，兼容旧数据库）：

```sql
INSERT INTO rong_page
  (rong_page_title, rong_page_file, rong_page_category, rong_page_desc, rong_page_status, rong_created_at)
SELECT '数据库连接', 'database.html', '页面导航', '输入用户名与密码连接 SQLite 数据库，并展示连接结果', 'published', '2026-11-30'
WHERE NOT EXISTS (
  SELECT 1 FROM rong_page WHERE rong_page_file = 'database.html'
);
```

验证查询：

```sql
SELECT COUNT(*) FROM rong_page;                                  -- 结果：9
SELECT * FROM rong_page WHERE rong_page_status = 'published';    -- 结果：2 条（index.html、database.html）
```

---

## 2026-12-03 博客业务数据表

> 说明：以下建表语句均使用 `CREATE TABLE IF NOT EXISTS`；种子数据仅在对应表为空时插入。
> 正常启动后端时由 `config/rong_db_init.js` 中的 `rongInitDatabase()` 自动执行，也可按顺序手动执行本节的 SQL 完整重建。
> 用户密码为明文 `rong123456` 经 scrypt 加盐哈希后的结果，格式为 `salt:hash`，可直接用于登录验证。

### 1. 分类表 rong_category

```sql
CREATE TABLE IF NOT EXISTS rong_category (
  rong_id         INTEGER PRIMARY KEY AUTOINCREMENT,
  rong_name       TEXT NOT NULL UNIQUE,
  rong_slug       TEXT NOT NULL,
  rong_desc       TEXT DEFAULT '',
  rong_sort       INTEGER DEFAULT 0,
  rong_created_at TEXT NOT NULL
);
```

### 2. 文章表 rong_article

```sql
CREATE TABLE IF NOT EXISTS rong_article (
  rong_id          INTEGER PRIMARY KEY AUTOINCREMENT,
  rong_title       TEXT NOT NULL,
  rong_summary     TEXT NOT NULL DEFAULT '',
  rong_content     TEXT NOT NULL DEFAULT '',
  rong_cover       TEXT DEFAULT '',
  rong_category_id INTEGER NOT NULL,
  rong_author      TEXT NOT NULL DEFAULT '荣子祎',
  rong_tags        TEXT DEFAULT '',
  rong_views       INTEGER DEFAULT 0,
  rong_likes       INTEGER DEFAULT 0,
  rong_status      TEXT DEFAULT 'published',
  rong_created_at  TEXT NOT NULL,
  rong_updated_at  TEXT NOT NULL
);
```

### 3. 用户表 rong_user

```sql
CREATE TABLE IF NOT EXISTS rong_user (
  rong_id         INTEGER PRIMARY KEY AUTOINCREMENT,
  rong_username   TEXT NOT NULL UNIQUE,
  rong_password   TEXT NOT NULL,
  rong_nickname   TEXT DEFAULT '',
  rong_phone      TEXT DEFAULT '',
  rong_role       TEXT DEFAULT 'user',
  rong_status     TEXT DEFAULT 'active',
  rong_created_at TEXT NOT NULL
);
```

### 4. 评论表 rong_comment

```sql
CREATE TABLE IF NOT EXISTS rong_comment (
  rong_id         INTEGER PRIMARY KEY AUTOINCREMENT,
  rong_article_id INTEGER NOT NULL,
  rong_user_id    INTEGER DEFAULT 0,
  rong_nickname   TEXT NOT NULL,
  rong_content    TEXT NOT NULL,
  rong_status     TEXT DEFAULT 'pending',
  rong_created_at TEXT NOT NULL
);
```

### 5. 页面导航补充（published，已存在则跳过）

```sql
INSERT INTO rong_page (rong_page_title, rong_page_file, rong_page_category, rong_page_desc, rong_page_status, rong_created_at)
SELECT '文章列表页', 'list.html', '博客页面', '按分类与排序浏览全部已发布文章', 'published', '2026-12-03'
WHERE NOT EXISTS (SELECT 1 FROM rong_page WHERE rong_page_file = 'list.html');

INSERT INTO rong_page (rong_page_title, rong_page_file, rong_page_category, rong_page_desc, rong_page_status, rong_created_at)
SELECT '文章搜索页', 'search.html', '博客页面', '输入关键词搜索文章标题、摘要与正文', 'published', '2026-12-03'
WHERE NOT EXISTS (SELECT 1 FROM rong_page WHERE rong_page_file = 'search.html');

INSERT INTO rong_page (rong_page_title, rong_page_file, rong_page_category, rong_page_desc, rong_page_status, rong_created_at)
SELECT '关于页面', 'about.html', '博客页面', '介绍博主信息、技术方向与联系方式', 'published', '2026-12-03'
WHERE NOT EXISTS (SELECT 1 FROM rong_page WHERE rong_page_file = 'about.html');

INSERT INTO rong_page (rong_page_title, rong_page_file, rong_page_category, rong_page_desc, rong_page_status, rong_created_at)
SELECT '登录页面', 'login.html', '博客页面', '用户登录入口，登录后可进入个人中心', 'published', '2026-12-03'
WHERE NOT EXISTS (SELECT 1 FROM rong_page WHERE rong_page_file = 'login.html');

INSERT INTO rong_page (rong_page_title, rong_page_file, rong_page_category, rong_page_desc, rong_page_status, rong_created_at)
SELECT '注册页面', 'register.html', '博客页面', '新用户注册入口，填写用户名、密码与手机号', 'published', '2026-12-03'
WHERE NOT EXISTS (SELECT 1 FROM rong_page WHERE rong_page_file = 'register.html');

INSERT INTO rong_page (rong_page_title, rong_page_file, rong_page_category, rong_page_desc, rong_page_status, rong_created_at)
SELECT '个人中心页', 'profile.html', '博客页面', '登录后查看个人信息与账号资料', 'published', '2026-12-03'
WHERE NOT EXISTS (SELECT 1 FROM rong_page WHERE rong_page_file = 'profile.html');
```

### 6. 种子数据

#### 6.1 分类（8 条）

```sql
INSERT INTO rong_category (rong_id, rong_name, rong_slug, rong_desc, rong_sort, rong_created_at) VALUES (1, '前端开发', 'frontend', '聚焦 HTML、CSS 与原生 JavaScript 的页面实现与交互细节', 1, '2026-10-01');
INSERT INTO rong_category (rong_id, rong_name, rong_slug, rong_desc, rong_sort, rong_created_at) VALUES (2, '后端技术', 'backend', '记录 Node.js、Express 与接口设计中的工程实践', 2, '2026-10-01');
INSERT INTO rong_category (rong_id, rong_name, rong_slug, rong_desc, rong_sort, rong_created_at) VALUES (3, '数据库', 'database', 'SQLite 建表、查询优化与数据建模的经验总结', 3, '2026-10-01');
INSERT INTO rong_category (rong_id, rong_name, rong_slug, rong_desc, rong_sort, rong_created_at) VALUES (4, '人工智能', 'ai', '大模型接入、提示词设计与 AI 应用落地的思考', 4, '2026-10-01');
INSERT INTO rong_category (rong_id, rong_name, rong_slug, rong_desc, rong_sort, rong_created_at) VALUES (5, '算法与数据结构', 'algorithm', '常用算法原理、复杂度分析与手写实现笔记', 5, '2026-10-01');
INSERT INTO rong_category (rong_id, rong_name, rong_slug, rong_desc, rong_sort, rong_created_at) VALUES (6, '读书笔记', 'reading', '技术书籍与人文读物的阅读摘录和心得整理', 6, '2026-10-01');
INSERT INTO rong_category (rong_id, rong_name, rong_slug, rong_desc, rong_sort, rong_created_at) VALUES (7, '生活随笔', 'life', '记录代码之外的生活片段与个人成长感悟', 7, '2026-10-01');
INSERT INTO rong_category (rong_id, rong_name, rong_slug, rong_desc, rong_sort, rong_created_at) VALUES (8, '项目实战', 'project', '从需求分析到部署上线的完整项目复盘', 8, '2026-10-01');
```

#### 6.2 文章（12 条，正文中的空行即段落分隔）

```sql
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (1, '用原生 JavaScript 实现一个丝滑的轮播组件', '不依赖任何第三方库，只用原生 JavaScript 与 CSS 实现一个支持自动播放、手动切换和悬停暂停的丝滑轮播组件，并处理索引边界与连点节流问题。', '轮播图几乎是每个博客首页的标配。很多同学第一反应是引入一个现成的插件，但课程项目要求不使用第三方库，这反而是一次理解动画与事件机制的好机会。下面记录我用原生 JavaScript 写一个丝滑轮播组件的完整思路。

结构上只需要三层：最外层容器负责裁切，内层轨道负责横向排列所有图片，每张图片用 flex 均分轨道宽度。把轨道的 transform 设置为 translateX 负的索引乘以百分之百，再用 CSS transition 控制过渡时间，切换动画就自然完成了。

交互部分要处理三个细节：自动播放、手动切换和鼠标悬停暂停。自动播放用 setInterval 定时递增索引；左右按钮点击时先清除定时器，切换完成后重新计时。鼠标移入容器时暂停，移出时恢复，避免用户正在看图时画面突然跳走。

最后是边界处理。索引到达最后一张时回到 0，需要判断方向避免反向滑动；快速连点时用节流或者锁标记防止动画错乱。把这些细节补齐后，一个不到两百行、零依赖的轮播组件就可以稳定运行在博客首页了。', 'images/rong_blog_cover.jpg', 1, '荣子祎', 'JavaScript,组件开发,前端', 862, 96, 'published', '2026-11-28 10:20:00', '2026-11-28 10:20:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (2, 'CSS Grid 与 Flex 布局实战对比', '通过同一个页面布局需求，分别用 CSS Grid 与 Flex 完成实现，对比两者在行列控制、响应式换行和代码可读性上的差异，并给出日常开发的选型建议。', '刚接触页面布局时，我习惯用 float 加清除浮动，后来转向 Flex，最近又刻意用 Grid 重写了几套页面。同一个需求写两遍之后，才真正体会到两者并不是替代关系，而是各自擅长的场景不同。

Flex 是一维布局，核心是把子元素沿主轴排列，再通过 justify-content 与 align-items 控制对齐。导航栏、按钮组、卡片内部的图标加文字，这类只需要处理一行或一列的场景，Flex 写起来最短。

Grid 是二维布局，可以同时定义行和列。做博客首页那种左侧文章列表、右侧作者名片、底部页脚的整体骨架时，用 grid-template-areas 把区域名字画出来，代码几乎和设计稿一一对应，后期调整顺序也不用改 HTML 结构。

响应式方面，Grid 的 repeat(auto-fit, minmax(280px, 1fr)) 能自动根据容器宽度决定列数，比手写媒体查询优雅得多；而 Flex 的 flex-wrap 更适合子项宽度不一致的标签流。

我的结论是：页面级骨架优先用 Grid，组件内部排列优先用 Flex，两者混用完全没有问题。选型时先问自己一句，我要控制的是一行还是一个区域，答案通常就清楚了。', 'images/rong_blog_tech.jpg', 1, '荣子祎', 'CSS,布局,前端', 735, 88, 'published', '2026-10-08 09:15:00', '2026-10-08 09:15:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (3, 'Express 中间件机制与鉴权设计', '从 Express 中间件的执行顺序讲起，梳理日志、跨域、身份校验等中间件的组合方式，并给出基于 Token 的鉴权设计与常见踩坑记录。', 'Express 最核心的设计就是中间件。一个请求进入后，会按照注册顺序依次经过每个中间件，每个中间件都可以选择继续交给下一个，或者直接结束响应。理解这条流水线，很多问题就迎刃而解。

以博客后端为例，cors 负责跨域、express.json 负责解析请求体、express.static 负责静态资源，它们都写在业务路由之前。顺序非常关键，如果鉴权中间件排在静态资源之后，那么访问页面时也会被要求登录。

鉴权中间件通常这样写：从请求头取出 Authorization，判断是否以 Bearer 开头，取出 Token 后校验签名和过期时间，成功则把用户信息挂到 req 上并调用 next，失败则直接返回未登录的业务码。这样后续接口只要读取 req 上的用户信息即可。

需要注意几个坑：一是 Token 校验失败时不要抛出异常，否则会被全局错误处理捕获成服务器错误；二是后台管理路由要统一挂载鉴权，而不是每个接口单独写；三是密钥必须放在环境变量里，绝不能出现在代码或前端。

把中间件当成一条可以自由拼装的管道，按照通用、鉴权、业务的顺序组织，代码结构会清晰很多，新增接口时也不容易漏掉校验。', 'images/rong_blog_writing.jpg', 2, '荣子祎', 'Express,中间件,鉴权,Node.js', 648, 74, 'published', '2026-11-29 14:30:00', '2026-11-29 14:30:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (4, 'Node.js 原生 SQLite 模块上手指南', '介绍 Node 24 内置的 node:sqlite 模块，演示数据库连接、预编译语句、事务和参数绑定，并说明它在课程项目中的适用范围与限制。', 'Node 24 内置了 node:sqlite 模块，终于可以不依赖第三方驱动直接操作 SQLite。对于课程项目这种单机、轻量的场景，它足够稳定，也省去了编译原生模块的麻烦。

使用时先引入 DatabaseSync，传入数据库文件路径即可创建连接，路径不存在时会自动新建。执行建表语句用 exec，查询用 prepare 预编译后再调用 all 或 get，写入则用 run，返回值里包含插入 id 和受影响行数。

参数绑定要使用占位符，例如插入文章时用问号占位，再把值作为第二个参数传入。这样既能防止 SQL 注入，也能避免中文引号带来的转义问题。

初始化逻辑一定要写成幂等的：建表用 CREATE TABLE IF NOT EXISTS，插入种子数据前先查询表内是否有记录，只有空表才写入。这样每次启动服务都不会重复插入，也能兼容已经存在的旧数据库。

它也有局限，比如没有连接池、不支持异步回调风格的 API，复杂项目仍建议使用成熟的 ORM。但对博客这类小型应用来说，内置模块已经能覆盖建表、查询、统计的全部需求。', 'images/rong_blog_reading.jpg', 3, '荣子祎', 'SQLite,Node.js,数据库', 712, 79, 'published', '2026-10-15 16:40:00', '2026-10-15 16:40:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (5, '从零理解 TF-IDF 与余弦相似度', '用通俗的例子解释 TF-IDF 如何为词语加权、余弦相似度如何衡量文本接近程度，并附上可以运行的原生 JavaScript 计算实现思路。', '做搜索功能时，如果只用 LIKE 匹配关键词，结果往往不够精准。TF-IDF 提供了一种更合理的思路：一个词在本文中出现得越多越重要，但在所有文档中越常见反而越不重要。

TF 是词频，表示某个词在当前文档中出现的次数占比；IDF 是逆文档频率，用总文档数除以包含该词的文档数再取对数。两者相乘得到权重，把所有词的权重组成向量，就完成了文本的数值化。

余弦相似度衡量的是两个向量方向的接近程度，公式是点积除以模长的乘积。它的好处是不受文本长度影响，即使一篇文章很长，也不会仅仅因为词多就获得更高的相似度。

在原生 JavaScript 中实现时，先做分词和去停用词，再统计每篇文档的词频，计算 IDF 后构建权重向量，最后两两计算余弦值排序即可。中文分词可以先用简单的二元切分，够用且不需要额外依赖。

这个算法并不完美，它忽略了词序和语义，但作为入门信息检索的第一课，理解 TF-IDF 与余弦相似度之后，再看 BM25 或向量检索就会轻松很多。', 'images/rong_blog_comment.jpg', 5, '荣子祎', '算法,TF-IDF,相似度', 596, 67, 'published', '2026-11-30 11:05:00', '2026-11-30 11:05:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (6, '大模型 API 接入与提示词设计', '总结调用大模型接口的完整流程，包括请求结构、超时处理和错误兜底，并分享生成、润色、摘要、续写四类提示词的设计经验。', '接入大模型接口本身并不复杂，难的是把提示词设计得稳定可控。我的做法是把每次调用都当成一次接口约定：明确输入、明确输出格式、明确失败时的兜底行为。

请求结构通常是一个消息数组，system 角色用来设定身份和边界，例如你是一位资深中文博客写作助手，只输出正文，不要解释过程；user 角色则承载具体任务和素材。把角色设定和任务内容分开，效果会比混在一段话里好很多。

针对不同场景，我准备了四类提示词：生成模式根据主题生成文章，润色模式对已有段落做优化，摘要模式提炼核心内容，续写模式接续后文。每类都约定字数范围和输出格式，避免模型自由发挥导致前端无法解析。

工程上还要处理超时和异常。使用 AbortController 设置六十秒超时，捕获网络错误和解析错误后统一返回 AI 服务暂不可用，同时在服务端打印日志。密钥只从环境变量读取，绝不返回给前端。

大模型是助手而不是替代品。它擅长提供结构和初稿，真正决定文章质量的仍然是作者自己的判断、取舍和修改。', 'images/rong_blog_avatar.jpg', 4, '荣子祎', '大模型,API,提示词', 889, 118, 'published', '2026-12-01 09:50:00', '2026-12-01 09:50:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (7, '我的 2026 读书清单与笔记方法', '分享 2026 年的读书清单与笔记方法，介绍如何用主题阅读、卡片笔记和定期回顾，把读过的书真正转化为可以调用的知识。', '年初给自己定了读十二本书的目标，不追求数量，只希望每本都能留下点什么。现在临近年底，回看读书笔记，最大的收获不是记住了多少知识点，而是建立起了一套可持续的阅读方法。

我把书分成三类：技术书、思维方法和文学随笔。技术书按主题集中读，比如这个月集中看数据库，把索引、事务、查询优化串起来；思维方法类慢慢读，一次一章；文学随笔则放在睡前，当作放松。

笔记采用卡片法。每读完一个有启发的段落，就用自己的话写一张卡片，只写一个观点，并标注出处。卡片积累到一定数量后，再按主题重新排列，往往能拼出一篇完整的文章。

每周日晚上花二十分钟回顾本周卡片，删除重复的、补充遗漏的，并挑一张最有价值的展开写。这个过程看起来费时，实际上大幅提高了输入转化为输出的比例。

读书不是为了打卡。把节奏放慢，把笔记写厚，让书里的东西真正参与到自己做事和思考的方式里，这才是阅读最值得的部分。', 'images/rong_blog_cover.jpg', 6, '荣子祎', '读书笔记,方法论', 532, 61, 'published', '2026-10-22 20:10:00', '2026-10-22 20:10:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (8, '在代码与生活之间寻找平衡', '写代码久了容易忽略生活本身，这篇文章记录我在项目压力与日常节奏之间寻找平衡的一些尝试与体会，也写给同样在赶进度的你。', '有段时间我几乎把所有空闲时间都用来写代码，项目进度确实很快，但人也变得急躁，遇到 bug 容易情绪化。后来才意识到，持续输出需要稳定的生活节奏作为支撑。

我开始给自己设定边界：晚上十点之后不再打开编辑器，周末至少留半天完全不碰电脑。刚开始很不适应，总觉得少了几个小时就会落后，但事实证明，休息之后的效率反而更高。

运动是最有效的调节方式。写代码卡住时，出去快走二十分钟，回来往往能换个角度看待问题。很多想不通的设计，其实不是能力问题，而是注意力被困在同一个循环里。

我也重新捡起了做饭和散步这些小事。它们不产出任何代码，却让人重新感受到生活的具体质感。保持对日常的感知，写出来的文字才不会干瘪。

在代码与生活之间寻找平衡，不是让自己变懒，而是承认人不是机器。把节奏调匀，才能走得更远。', 'images/rong_blog_tech.jpg', 7, '荣子祎', '生活,随笔,效率', 468, 52, 'published', '2026-11-27 21:35:00', '2026-11-27 21:35:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (9, '博客系统从需求到上线的完整复盘', '从需求梳理、数据库设计、接口开发到部署上线，完整复盘博客系统的开发过程，总结做得好的地方与踩过的坑，供后来者参考。', '这个博客系统从一句做个静态页面的需求开始，最后演变成一个带数据库、登录和后台管理的小型全栈项目。整个过程踩了不少坑，趁记忆还清晰，完整复盘一遍。

需求阶段最大的教训是不要急着写代码。最初我直接开始画页面，做到一半才发现文章、分类、评论之间需要关联，只能回头重新设计表结构。先画出实体关系图，再动手会省很多返工。

接口开发阶段，我坚持前后端分离，所有数据通过统一前缀的接口获取，并统一使用业务码、提示信息、数据三个字段的响应格式。统一格式带来的好处在联调时体现得淋漓尽致，前端只需要写一套判断逻辑。

部署阶段也遇到问题：端口被占用、静态资源路径错误、环境变量没有加载。这些都不是技术难点，却最消耗时间。后来我把启动步骤写成清单，每次部署照着检查，问题就少了很多。

复盘下来，做得最好的是坚持记录接口文档和数据库脚本；做得不够的是测试覆盖不足，很多边界情况靠手动点击才发现。下一次做项目，我会更早地引入自动化测试。', 'images/rong_blog_writing.jpg', 8, '荣子祎', '项目复盘,全栈,博客', 776, 91, 'published', '2026-12-02 15:20:00', '2026-12-02 15:20:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (10, '前端性能优化：从首屏到交互', '围绕首屏加载与交互流畅度，整理图片压缩、资源合并、懒加载与减少重排等前端性能优化手段，并说明如何用开发者工具验证效果。', '博客上线后，我发现首屏要等两三秒才出现内容，图片还会突然跳动。性能优化不是高级技巧的堆砌，而是先把问题量化，再逐项解决。

第一步是压缩资源。图片统一转成合适的尺寸并使用现代格式，样式与脚本尽量合并，减少请求数量。仅这一项，首屏时间就下降了一半。

第二步是懒加载。文章列表中的封面图只有当滚动到可视区域附近时才加载，使用 IntersectionObserver 监听即可，不需要监听滚动事件，性能更好。

第三步是减少重排与重绘。给图片预留宽高、用 transform 代替定位属性做动画、避免在循环中读取布局属性，这些细节能明显改善交互的流畅度。

最后要用数据验证效果。打开开发者工具的性能面板，对比优化前后的加载时间和帧率，确认改动真的有效。性能优化没有终点，但每一次可度量的提升都值得记录。', 'images/rong_blog_reading.jpg', 1, '荣子祎', '性能优化,前端,首屏', 654, 83, 'published', '2026-11-26 10:00:00', '2026-11-26 10:00:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (11, 'RESTful 接口设计规范与实践', '梳理 RESTful 接口的资源命名、HTTP 方法语义、状态码使用与统一响应格式，并结合博客项目给出可以直接落地的实践清单。', '接口设计得是否清晰，直接决定了前后端协作的效率。RESTful 并不是一套强制标准，而是一种围绕资源组织接口的思路：用名词表示资源，用 HTTP 方法表示操作。

以文章为例，列表接口表示获取集合，详情接口表示获取单个资源，新增、修改、删除则分别对应独立的动作路径。虽然不完全符合严格的 REST 风格，但在课程项目中足够直观。

状态码要与业务码分离。HTTP 状态码描述传输层结果，业务码描述业务结果，例如参数错误返回 400，未登录返回 401。前端只判断业务码，不必依赖 HTTP 状态。

统一响应格式是另一个关键点。所有接口都返回业务码、提示信息、数据三个字段，成功时业务码为 0，失败时给出中文提示。这样前端可以写一个通用的请求封装，集中处理错误提示。

最后别忘了文档。每新增一个接口，就把路径、方法、参数、示例响应追加到接口文档中。写文档的过程本身也是自查，很多设计问题在落笔时就会暴露出来。', 'images/rong_blog_comment.jpg', 2, '荣子祎', 'RESTful,接口设计,后端', 583, 70, 'published', '2026-10-28 17:45:00', '2026-10-28 17:45:00');
INSERT INTO rong_article (rong_id, rong_title, rong_summary, rong_content, rong_cover, rong_category_id, rong_author, rong_tags, rong_views, rong_likes, rong_status, rong_created_at, rong_updated_at) VALUES (12, 'SQL 索引原理与慢查询优化', '从 B 树结构讲到联合索引与最左前缀原则，分析慢查询的常见成因，并给出使用执行计划定位问题的具体步骤与优化建议。', '当文章数据还只有几十条时，查询快得感觉不到差异；但当数据量增长后，一条没有索引的模糊查询就可能拖慢整个页面。理解索引原理，是写好后端查询的必修课。

SQLite 的索引通常基于 B 树结构，它把索引列的值排序存储，查询时通过树形查找快速定位，避免全表扫描。代价是占用额外空间，并且每次写入都要维护索引。

联合索引要遵循最左前缀原则。如果建立了分类与状态的联合索引，那么只查分类可以用上索引，只查状态则用不上。设计索引前先梳理实际查询条件。

定位慢查询可以用执行计划，观察是否出现全表扫描。常见的优化手段包括：给过滤和排序字段加索引、避免在索引列上使用函数、减少查询全部列只取需要的字段。

索引不是越多越好。我的经验是：先保证核心列表查询和详情查询的效率，再根据实际慢日志补充索引，用数据说话，而不是凭感觉堆索引。', 'images/rong_blog_avatar.jpg', 3, '荣子祎', 'SQL,索引,数据库优化', 621, 76, 'published', '2026-12-03 08:30:00', '2026-12-03 08:30:00');
```

#### 6.3 用户（8 条，密码均为明文 rong123456 的 scrypt 哈希）

```sql
INSERT INTO rong_user (rong_id, rong_username, rong_password, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at) VALUES (1, 'admin', '13ae1ece39f40d078f3870f514f367c8:e12a9e8e33d9bf64e9f2b43e4d70b75ce74f259e2c4573ca4e940a0c26910a8aa0dfe85314e6dfd76e6615937c4f592d38a65758431598bb15b6299eaabe464c', '荣子祎', '13800000001', 'admin', 'active', '2026-10-01');
INSERT INTO rong_user (rong_id, rong_username, rong_password, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at) VALUES (2, 'xiaoming', '61e621aceb8258063db3dc64b3bfbf75:31e75301408ae5bc10db9fd8768df20e56ceb1e457a8e749f41f017cd78ee9750249562cc5f1a06687ec1271f195762ec50716fec604963cb62808fe534bb324', '小明', '13800000002', 'user', 'active', '2026-10-01');
INSERT INTO rong_user (rong_id, rong_username, rong_password, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at) VALUES (3, 'xiaohong', 'cd503ba4d4f9be03296a46c0e93217ed:550a9d19ae6cd5425f7477d28a94de52bfdcddf8031f749b625cd2cd49ce985cf37cfcbf47204963174710b0d70b3b0b8a6100780621c7b8df0442baf0484028', '小红', '13800000003', 'user', 'active', '2026-10-01');
INSERT INTO rong_user (rong_id, rong_username, rong_password, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at) VALUES (4, 'xiaogang', '4be2191c87fe6b5108e82fd52ca87381:4b569950146d0936fb85646df95389a7f9f521b0c9a10502b26d5e17fb08f648ff9c8681418702ced1cd4ddf2c96ea4dacfad75e34055d7109f8bebf1abfe3f5', '小刚', '13800000004', 'user', 'active', '2026-10-01');
INSERT INTO rong_user (rong_id, rong_username, rong_password, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at) VALUES (5, 'xiaoli', '32734a9516187fa2832a79333053b4f6:7613ef797354504ac5424f8aa12326bbd40df37e1e5935f86b196c42c26d591d03c9cfc02b7dd81da08e58e4df3287df692182b9a8704a626d27ef9ce9498d1d', '小李', '13800000005', 'user', 'active', '2026-10-01');
INSERT INTO rong_user (rong_id, rong_username, rong_password, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at) VALUES (6, 'xiaowang', '580c5eceba63de6a69ab22626e05df03:c9fb6e97e01b35727ac87c6f774971cdf276c0b481336d72a528af65e1278d6a9b6f3648f32799f0eeeb7ef323aab164328e4d03fd27b8ae322f54365e8a325c', '小王', '13800000006', 'user', 'active', '2026-10-01');
INSERT INTO rong_user (rong_id, rong_username, rong_password, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at) VALUES (7, 'xiaozhang', '6b415391aa976feee1b1c9dc4a09fd19:2579bf6ddc4e3655d362be44eb0be609c5ff0bdba982bd9a76edcea93ca9868fa9981d8b4e4eeceda1e41554e9d22887895d3167a17d8b3e1a6120b9f30ec7c9', '小张', '13800000007', 'user', 'active', '2026-10-01');
INSERT INTO rong_user (rong_id, rong_username, rong_password, rong_nickname, rong_phone, rong_role, rong_status, rong_created_at) VALUES (8, 'xiaochen', '63802ffd9a2f404b9445ea5a7e04d0c1:f39975dba5a416c2f61f4ac04817fa917ea7483d003221751caf833e42c9b87a888dc2351e18256731042ec6f51350e65655e0d5bfed2855a54b82df30957089', '小陈', '13800000008', 'user', 'active', '2026-10-01');
```

#### 6.4 评论（10 条，8 条 approved / 2 条 pending）

```sql
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (1, 1, 2, '小明', '轮播组件的边界处理讲得很清楚，我之前就是快速点击时动画会错乱，用锁标记的方法确实能解决。', 'approved', '2026-11-28 11:42:00');
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (2, 2, 3, '小红', 'Grid 的区域命名那段很实用，照着把博客首页重写了一遍，媒体查询少写了一大半。', 'approved', '2026-11-22 19:05:00');
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (3, 3, 4, '小刚', '中间件顺序确实容易踩坑，我把鉴权放到静态资源后面，结果页面全部要登录才显示。', 'approved', '2026-11-29 16:18:00');
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (4, 4, 5, '小李', 'node:sqlite 的预编译语句用起来很顺手，就是出错信息比较简略，调试时建议把 SQL 也打印出来。', 'approved', '2026-11-23 10:26:00');
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (5, 5, 6, '小王', '用二元切分做中文分词的思路很接地气，课程作业里正好可以用上。', 'approved', '2026-12-01 13:11:00');
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (6, 6, 7, '小张', '请问提示词里的字数限制一般怎么写比较稳定，我每次生成的篇幅差异都很大。', 'pending', '2026-12-02 10:04:00');
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (7, 7, 8, '小陈', '卡片笔记法我试过一段时间，确实比单纯划线有效，关键是每周回顾那一步不能省。', 'approved', '2026-11-24 21:33:00');
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (8, 8, 1, '荣子祎', '写得很真诚，适当给自己留白，反而能把事情做得更长久。', 'approved', '2026-11-27 22:50:00');
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (9, 1, 6, '小王', '补充一个小技巧：切换完成后重新计时，可以避免自动播放和手动操作叠加导致的跳帧。', 'approved', '2026-12-02 09:36:00');
INSERT INTO rong_comment (rong_id, rong_article_id, rong_user_id, rong_nickname, rong_content, rong_status, rong_created_at) VALUES (10, 3, 5, '小李', '希望后续能加一篇讲 Refresh Token 的文章，目前只有单一 Token 感觉不太够用。', 'pending', '2026-12-03 08:12:00');
```

### 7. 验证查询

```sql
SELECT COUNT(*) FROM rong_category;                                  -- 结果：8
SELECT COUNT(*) FROM rong_article;                                   -- 结果：12
SELECT COUNT(*) FROM rong_user;                                      -- 结果：8
SELECT COUNT(*) FROM rong_comment;                                   -- 结果：10
SELECT COUNT(*) FROM rong_page;                                      -- 结果：15
SELECT COUNT(*) FROM rong_article WHERE rong_status = 'published';   -- 结果：12
SELECT COUNT(*) FROM rong_article WHERE rong_created_at >= '2026-11-27' AND rong_created_at < '2026-12-04'; -- 结果：7（含至少 5 篇近期文章）
SELECT rong_comment.rong_status, COUNT(*) FROM rong_comment GROUP BY rong_comment.rong_status; -- approved 8 / pending 2
SELECT SUM(rong_views) FROM rong_article;                            -- 结果：8076
```

---

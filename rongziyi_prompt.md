# rongziyi_prompt.md

> 姓名：荣子祎 | 学号：24001010309 | 本文件一律追加写入，禁止覆盖已有内容

---

## 2026-11-30

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
请初始化本项目:
git init + .gitignore(排除 node_modules、.env)+ 首次提交
按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名**、学号**、项目名称、.
项目类别(自选、模仿)，所有完成的html页面的
链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。
```

**补充确认**：项目名称 = 博客静态网页元素实现；项目类别 = 模仿。

---

## 2026-11-30

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
创建运行项目的bat文件，在根目录下，运行后跳转到前端首页，注意字符集
```

---

## 2026-11-30

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
创建database.html页面，输入用户名，密码，链接数据库，数据库使用SQLite，成功和错误都有提示，默认用户名root，密码root
```

---

## 2026-11-30

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
在iconfont目录选择图标并下载到frontend目录下的fonts目录
```

**补充说明**：iconfont.cn 官方代码包（iconfont.css/woff2）下载入口在浏览器窗口可视区外无法点击，
改为使用官方「复制 SVG 代码」导出博客相关图标 7 个，保存至 frontend/fonts/。

---

## 2026-12-03

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
在iconfont目录选择图标并下载到frontend目录下的fonts目录，寻找合适的图片并下载到frontend目录的images目录下，注意图片不要带汉字，尽量有意义
```

**补充说明**：图标沿用已导出的 7 个 SVG；配图使用文生图生成 6 张博客主题图片，
裁剪底部水印并压缩为 1280px 宽后保存至 frontend/images/，文件名为英文拼音。

---

## 2026-12-03

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
/spec `项目说明.txt``其他说明.txt``高级网页设计I 三级项目实验指导书.docx`
完成项目的规划，项目是PC端，项目名称：博客静态网页元素实现，管理端首页地址加在我的页面中
```

**补充说明**：按 spec 流程输出 spec.md、tasks.md、checklist.md，确定前台 8 页、4 张业务表、
后台 4 实体 CRUD、AI 写作助手、TF-IDF 推荐等范围，并经用户批准后开始实现。

---

## 2026-12-03

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
按已批准的 tasks.md 实现后端 Task 1-6：新增 rong_category、rong_article、rong_user、rong_comment
四张表及每表不少于 8 条真实测试数据；实现 scrypt 密码加密、token 鉴权与 401 拦截；
实现文章列表/详情/搜索/评论、用户注册/登录/信息、后台 4 实体 CRUD 与统计接口、
SiliconFlow 大模型写作代理；实测接口并追加接口与数据库文档。
```

---

## 2026-12-03

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
按 tasks.md 实现前台 Task 7-14：统一 PC 端页头页脚与两栏布局、主题切换、返回顶部；
改版首页（接口轮播、分类入口、文章卡片流、侧栏、Canvas 背景、接口驱动的页面导航）；
实现 list.html、search.html、detail.html、login.html、register.html、profile.html、about.html；
自研 js/rong_tfidf.js 输出 5 个关键词与 3 篇相似文章；实现 AI 写作弹窗四种模式；
在「我的」页面加入管理端首页 admin/index.html 入口。
```

---

## 2026-12-03

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
按 tasks.md 实现后台 Task 15：frontend/admin 下完成仪表盘与文章、分类、用户、评论管理页面；
仪表盘使用本地 echarts.min.js，统计卡、分类分布柱状图与近 7 天折线图全部读取
/api/rong/admin/stat/overview；四个实体均支持列表、搜索、分页、新增、编辑、删除；
后台页面加载校验 token，接口返回 401 时清除登录态并跳转登录页。
```

---

## 2026-12-03

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
完成联调与收尾：启动后端逐项实测前台、用户、后台与 AI 接口；用浏览器验证首页、详情页、
登录后个人中心管理端入口、后台仪表盘图表；更新 README、提示词记录与接口/数据库文档；
核对无 CDN、无中文文件名、每个文件含姓名学号注释；按功能分次进行 Git 提交。
```

---

---

## 2026-12-07

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```
根据建议帮我修改我的项目
```
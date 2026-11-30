# rong_interface.md

> 姓名：荣子祎 | 学号：24001010309 | 本文件一律追加写入，禁止覆盖已有内容
> 后端端口：9309　接口前缀：/api/

---

## 2026-11-30

### 1. 获取页面列表

- **接口路径**：`/api/rong/page/list`
- **HTTP 方法**：GET
- **请求参数**：

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| rong_status | string | 否 | 页面状态过滤，`published` / `draft`，不传则返回全部 |

请求示例：

```
GET http://localhost:9309/api/rong/page/list?rong_status=published
```

- **响应格式**：

```json
{
  "code": 0,
  "msg": "页面列表获取成功",
  "data": {
    "rong_total": 1,
    "rong_list": [
      {
        "rong_id": 1,
        "rong_page_title": "首页导航",
        "rong_page_file": "index.html",
        "rong_page_category": "页面导航",
        "rong_page_desc": "项目首页，展示个人信息与全部已完成页面的导航入口",
        "rong_page_status": "published",
        "rong_created_at": "2026-11-30"
      }
    ]
  }
}
```

- **修改时间**：2026-11-30

---

### 2. 全局兜底响应

- **接口路径**：未匹配的任意路径
- **HTTP 方法**：GET / POST / PUT / DELETE
- **请求参数**：无
- **响应格式**：

```json
{ "code": 404, "msg": "接口或页面不存在", "data": null }
```

服务器异常时：

```json
{ "code": 500, "msg": "服务器内部错误", "data": null }
```

- **修改时间**：2026-11-30

---

# Facebook Auto-Publish OpenClaw Skill

📘 Automate Facebook Page content publishing via the Graph API.

**English** | [中文](#中文文档)

---

## What This Skill Does

This OpenClaw Skill enables AI agents to automate Facebook Page content management through the Facebook Graph API (v25.0):

- **Publish text posts** — with or without a link
- **Publish photo posts** — from a public URL or a local file
- **Publish videos** — from a public URL
- **Schedule posts** — for future publishing (10 minutes to 6 months ahead)
- **List managed pages** — see all Pages the authenticated user manages
- **View recent posts** — retrieve and summarize the latest Page posts

---

## Prerequisites

1. A **Facebook Developer Account** at https://developers.facebook.com/
2. A **Facebook App** with the following permissions:
   - `pages_show_list`
   - `pages_manage_posts`
   - `pages_read_engagement`
   - `pages_read_user_content`
3. A **Page Access Token** for the target Facebook Page
4. **Node.js** v14 or later (no external npm packages required)

---

## Installation

1. Copy the skill to your OpenClaw skills directory:
   ```bash
   cp -r . ~/.openclaw/skills/facebook-auto-publish
   ```

2. Create your `.env` file from the template:
   ```bash
   cd ~/.openclaw/skills/facebook-auto-publish
   cp .env.example .env
   ```

3. Edit `.env` and fill in your credentials:
   ```
   FACEBOOK_PAGE_ID=your_page_id_here
   FACEBOOK_PAGE_ACCESS_TOKEN=your_page_access_token_here
   FACEBOOK_API_VERSION=v25.0
   ```

---

## How to Get a Facebook Page Access Token

1. Go to the **Graph API Explorer**: https://developers.facebook.com/tools/explorer/
2. Select your **App** from the top-right dropdown
3. Click **Generate Access Token** and add the required permissions:
   - `pages_show_list`
   - `pages_manage_posts`
   - `pages_read_engagement`
   - `pages_read_user_content`
4. Click **Generate Access Token** again and authorize
5. Click **Get Token → Get Page Access Token** and select your target Page
6. Copy the **Page Access Token** (not the User Access Token)
7. Paste it into your `.env` file as `FACEBOOK_PAGE_ACCESS_TOKEN`

> **Note:** For production use, generate a long-lived token (60-day) or implement token refresh. Short-lived tokens expire in ~1 hour.

---

## Command Reference

| Command | Description | Required Args | Optional Args |
|---|---|---|---|
| `publish-post.js` | Publish a text post | `--message` | `--link` |
| `publish-photo.js` | Publish a photo | `--url` or `--file` | `--caption` |
| `publish-video.js` | Publish a video | `--url` | `--title`, `--description` |
| `schedule-post.js` | Schedule a future post | `--message`, `--time` | — |
| `get-pages.js` | List managed pages | — | — |
| `get-posts.js` | Get recent posts | — | `--limit` |

All scripts also accept `--env /path/to/.env` to use a custom environment file.

---

## Usage Examples

### Publish a Text Post

```bash
node scripts/publish-post.js --message "Hello from OpenClaw! 🚀"
```

```bash
node scripts/publish-post.js \
  --message "Check out our latest blog post!" \
  --link "https://example.com/blog/post-1"
```

**Output:**
```json
{"success":true,"post_id":"123456789_987654321","message":"Post published successfully"}
```

### Publish a Photo

```bash
node scripts/publish-photo.js \
  --url "https://example.com/images/product.jpg" \
  --caption "Our new product is here! 🎉"
```

```bash
node scripts/publish-photo.js \
  --file "/home/user/photos/banner.jpg" \
  --caption "New banner design"
```

**Output:**
```json
{"success":true,"photo_id":"111222333","post_id":"123456789_444555666","message":"Photo published successfully"}
```

### Publish a Video

```bash
node scripts/publish-video.js \
  --url "https://example.com/videos/promo.mp4" \
  --title "Product Launch Video" \
  --description "Watch our exciting product launch!"
```

**Output:**
```json
{"success":true,"video_id":"777888999","message":"Video published successfully"}
```

### Schedule a Post

```bash
node scripts/schedule-post.js \
  --message "Good morning! Today's special offer is 20% off all items." \
  --time "2026-04-01T09:00:00+08:00"
```

**Output:**
```json
{"success":true,"post_id":"123456789_111222333","scheduled_for":"2026-04-01T01:00:00.000Z","message":"Post scheduled successfully"}
```

> The `--time` value must be in **ISO 8601** format and between 10 minutes and 6 months in the future.

### List Managed Pages

```bash
node scripts/get-pages.js
```

**Output:**
```json
{"pages":[{"id":"123456789","name":"My Business Page","category":"Product/Service","fans":12500}]}
```

### Get Recent Posts

```bash
node scripts/get-posts.js --limit 5
```

**Output:**
```json
{"posts":[{"id":"123456789_987654321","message":"Hello from OpenClaw!","created":"2026-03-25T10:00:00+0000","url":"https://www.facebook.com/permalink/...","likes":42,"comments":7,"shares":3}]}
```

---

## Error Handling

All scripts output JSON to **stdout** and logs to **stderr**. Exit code **0** = success, **1** = failure.

### Common Errors

| Error Code | Cause | Solution |
|---|---|---|
| `190` | Token expired | Generate a new Page Access Token |
| `200` / `230` | Permission denied | Ensure the token has the required permissions |
| `32` | Rate limit reached | Wait and retry; reduce request frequency |
| `MISSING_CONFIG` | Missing env vars | Check your `.env` file |
| `MISSING_ARGUMENT` | Required arg not provided | Check the command usage |
| `INVALID_ARGUMENT` | Invalid arg value | Check scheduled time format/range |

**Example error output:**
```json
{"error":"(#190) Error validating access token: The access token has expired.","code":190,"facebook_error":{"message":"(#190) Error validating access token...","type":"OAuthException","code":190}}
```

---

## License

MIT © jexm

---

---

## 中文文档

## 功能介绍

本 OpenClaw Skill 让 AI Agent 能够通过 Facebook Graph API (v25.0) 自动化管理 Facebook 粉丝页内容：

- **发布文字帖子** — 支持附带链接
- **发布图片帖子** — 支持公开 URL 或本地文件
- **发布视频** — 支持公开视频 URL
- **排程发布** — 设定未来发布时间（10 分钟至 6 个月之间）
- **列出管理的粉丝页** — 查看所有可管理的 Facebook 粉丝页
- **查看最近帖子** — 获取粉丝页最新发布内容

---

## 前提条件

1. 在 https://developers.facebook.com/ 创建 **Facebook 开发者账号**和 **Facebook App**
2. App 需要以下权限：
   - `pages_show_list`
   - `pages_manage_posts`
   - `pages_read_engagement`
   - `pages_read_user_content`
3. 目标 Facebook 粉丝页的 **Page Access Token**
4. **Node.js** v14 或更新版本（无需安装额外 npm 套件）

---

## 安装步骤

1. 将 Skill 复制至 OpenClaw skills 目录：
   ```bash
   cp -r . ~/.openclaw/skills/facebook-auto-publish
   ```

2. 从模板创建 `.env` 文件：
   ```bash
   cd ~/.openclaw/skills/facebook-auto-publish
   cp .env.example .env
   ```

3. 编辑 `.env` 填写你的凭证：
   ```
   FACEBOOK_PAGE_ID=你的粉丝页ID
   FACEBOOK_PAGE_ACCESS_TOKEN=你的粉丝页访问令牌
   FACEBOOK_API_VERSION=v25.0
   ```

---

## 如何获取 Page Access Token

1. 前往 **Graph API Explorer**：https://developers.facebook.com/tools/explorer/
2. 在右上角选择你的 **App**
3. 点击 **Generate Access Token**，勾选所需权限：
   - `pages_show_list`、`pages_manage_posts`、`pages_read_engagement`、`pages_read_user_content`
4. 点击 **Generate Access Token** 并授权
5. 点击 **Get Token → Get Page Access Token**，选择你的目标粉丝页
6. 复制 **Page Access Token**（不是 User Access Token）
7. 将其填写到 `.env` 文件的 `FACEBOOK_PAGE_ACCESS_TOKEN` 栏位

---

## 指令参考

| 指令 | 说明 | 必填参数 | 选填参数 |
|---|---|---|---|
| `publish-post.js` | 发布文字帖子 | `--message` | `--link` |
| `publish-photo.js` | 发布图片帖子 | `--url` 或 `--file` | `--caption` |
| `publish-video.js` | 发布视频 | `--url` | `--title`、`--description` |
| `schedule-post.js` | 排程未来发布 | `--message`、`--time` | — |
| `get-pages.js` | 列出管理的粉丝页 | — | — |
| `get-posts.js` | 获取最近帖子 | — | `--limit` |

所有指令均支持 `--env /path/to/.env` 以指定自定义环境变量文件。

---

## 使用示例

### 发布文字帖子

```bash
node scripts/publish-post.js --message "欢迎关注我们的粉丝页！🎉"
```

### 发布带链接的帖子

```bash
node scripts/publish-post.js \
  --message "我们最新的博客文章已上线，点击了解更多！" \
  --link "https://example.com/blog"
```

### 发布图片

```bash
node scripts/publish-photo.js \
  --url "https://example.com/product.jpg" \
  --caption "全新产品系列正式发布！🚀"
```

### 排程帖子

```bash
node scripts/schedule-post.js \
  --message "早安！今日特惠：全场八折优惠，限时24小时！" \
  --time "2026-04-01T09:00:00+08:00"
```

### 列出管理的粉丝页

```bash
node scripts/get-pages.js
```

### 获取最近 5 条帖子

```bash
node scripts/get-posts.js --limit 5
```

---

## 错误处理

| 错误代码 | 原因 | 解决方法 |
|---|---|---|
| `190` | Access Token 已过期 | 重新生成 Page Access Token |
| `200` / `230` | 权限不足 | 确认 Token 包含所需权限 |
| `32` | 请求频率过高 | 等待后重试，减少请求频率 |
| `MISSING_CONFIG` | 缺少环境变量 | 检查 `.env` 文件配置 |
| `MISSING_ARGUMENT` | 缺少必填参数 | 检查指令用法 |
| `INVALID_ARGUMENT` | 参数值无效 | 检查排程时间格式或范围 |

---

## 许可证

MIT © jexm
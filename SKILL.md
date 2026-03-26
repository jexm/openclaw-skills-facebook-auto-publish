---
name: facebook-auto-publish
description: |
  Automate Facebook Page publishing via the Facebook Graph API (v25.0). Use this skill when the user wants to:
  - Publish text posts (with or without a link) to a Facebook Page
  - Publish photo posts with a caption to a Facebook Page
  - Publish videos to a Facebook Page
  - Schedule posts for future publishing (10 minutes to 6 months in the future)
  - List all Facebook Pages the user manages
  - View recent posts on a Facebook Page
  Requires a Facebook App with pages_manage_posts and pages_read_engagement permissions.
---

# Facebook Auto-Publish Skill

Automate content publishing to Facebook Pages using the Facebook Graph API (v25.0).

## Prerequisites

1. A **Facebook App** created at https://developers.facebook.com/
2. A **Page Access Token** with the following permissions:
   - `pages_show_list`
   - `pages_manage_posts`
   - `pages_read_engagement`
   - `pages_read_user_content`
3. Environment variables configured in the skill's `.env` file

### How to Get a Page Access Token

1. Go to https://developers.facebook.com/tools/explorer/
2. Select your App from the dropdown
3. Click **Generate Access Token**
4. Add the required permissions: `pages_show_list`, `pages_manage_posts`, `pages_read_engagement`, `pages_read_user_content`
5. Click **Generate Access Token** again and authorize
6. Click **Get Token → Get Page Access Token** and select your Page
7. Copy the Page Access Token

## Environment Setup

Create a `.env` file in the skill directory:

```
FACEBOOK_PAGE_ID=your_page_id_here
FACEBOOK_PAGE_ACCESS_TOKEN=your_page_access_token_here
FACEBOOK_API_VERSION=v25.0
```

- `FACEBOOK_PAGE_ID`: Your Facebook Page ID (found in Page Settings → About)
- `FACEBOOK_PAGE_ACCESS_TOKEN`: The Page Access Token obtained above
- `FACEBOOK_API_VERSION`: Facebook Graph API version (default: `v25.0`)

You can also pass a custom `.env` path with `--env /path/to/.env`.

## Available Commands

### Publish a Text Post

```bash
node scripts/publish-post.js --message "Hello, World!"
node scripts/publish-post.js --message "Check this out!" --link "https://example.com"
```

Parameters:
- `--message` (required): The text content of the post
- `--link` (optional): A URL to attach to the post

### Publish a Photo Post

```bash
node scripts/publish-photo.js --url "https://example.com/image.jpg" --caption "My photo caption"
node scripts/publish-photo.js --file "/path/to/local/image.jpg" --caption "Local photo"
```

Parameters:
- `--url` (optional): Public URL of the image to publish
- `--file` (optional): Local file path of the image to upload
- `--caption` (optional): Caption for the photo

### Publish a Video

```bash
node scripts/publish-video.js --url "https://example.com/video.mp4" --title "My Video" --description "Video description"
```

Parameters:
- `--url` (required): Public URL of the video file
- `--title` (optional): Title for the video
- `--description` (optional): Description for the video

### Schedule a Post

```bash
node scripts/schedule-post.js --message "Scheduled post content" --time "2026-04-01T09:00:00+08:00"
```

Parameters:
- `--message` (required): The text content of the post
- `--time` (required): ISO 8601 datetime string for when to publish (must be 10 minutes to 6 months in the future)

### List Managed Pages

```bash
node scripts/get-pages.js
```

Returns a list of all Facebook Pages the authenticated user manages.

### Get Recent Posts

```bash
node scripts/get-posts.js
node scripts/get-posts.js --limit 20
```

Parameters:
- `--limit` (optional): Number of posts to retrieve (default: 10)

## Workflow Examples

### 示例 1：发布一条推广帖子

**用户**: 帮我在 Facebook 粉丝页发布一条推广帖子："我们的新产品今日正式上线！点击链接了解更多 👉 https://example.com/product"

**Agent 步骤**:
1. 确认用户要发布的内容和链接
2. 向用户确认："我将在你的 Facebook 粉丝页发布以下内容，请确认：\n内容：我们的新产品今日正式上线！点击链接了解更多 👉\n链接：https://example.com/product"
3. 用户确认后，执行：
   ```bash
   node scripts/publish-post.js --message "我们的新产品今日正式上线！点击链接了解更多 👉" --link "https://example.com/product"
   ```
4. 返回成功消息和帖子 ID

### 示例 2：排程一周的帖子（周一至周五早上 9 点）

**用户**: 帮我安排下周一到周五每天早上 9 点发一条帖子，内容分别是：周一问候、周二分享、周三促销、周四故事、周五总结

**Agent 步骤**:
1. 计算下周一到周五早上 9 点的具体时间（ISO 8601 格式）
2. 向用户确认排程计划
3. 用户确认后，依次执行每条排程：
   ```bash
   node scripts/schedule-post.js --message "周一问候" --time "2026-03-30T09:00:00+08:00"
   node scripts/schedule-post.js --message "周二分享" --time "2026-03-31T09:00:00+08:00"
   node scripts/schedule-post.js --message "周三促销" --time "2026-04-01T09:00:00+08:00"
   node scripts/schedule-post.js --message "周四故事" --time "2026-04-02T09:00:00+08:00"
   node scripts/schedule-post.js --message "周五总结" --time "2026-04-03T09:00:00+08:00"
   ```
4. 汇报所有排程的帖子 ID 和排程时间

### 示例 3：发布带说明的图片

**用户**: 帮我发布这张产品图片 https://example.com/product.jpg，说明文字是"全新产品系列正式发布！"

**Agent 步骤**:
1. 确认图片 URL 和说明文字
2. 向用户确认："我将发布以下图片帖子，请确认：\n图片：https://example.com/product.jpg\n说明：全新产品系列正式发布！"
3. 用户确认后，执行：
   ```bash
   node scripts/publish-photo.js --url "https://example.com/product.jpg" --caption "全新产品系列正式发布！"
   ```
4. 返回成功消息、照片 ID 和帖子 ID

## Error Handling

### Token Expired (Error Code 190)

The Page Access Token has expired. Obtain a new one from the Graph API Explorer:
https://developers.facebook.com/tools/explorer/

Update the `FACEBOOK_PAGE_ACCESS_TOKEN` in your `.env` file.

### Permission Denied

Ensure the Page Access Token has all required permissions:
- `pages_show_list`
- `pages_manage_posts`
- `pages_read_engagement`
- `pages_read_user_content`

Re-generate the token with the correct permissions.

### Rate Limited (Error Code 32)

The Facebook API rate limit has been reached. Wait before retrying. Facebook's rate limits are typically based on the number of calls per hour per token.

## Notes

- All scripts output **JSON to stdout** on success or failure
- Diagnostic logs are written to **stderr** with the `[fb-skill]` prefix
- Exit code **0** = success, exit code **1** = failure
- **Always confirm with the user before publishing or scheduling** any content
- Scheduled posts must be between **10 minutes and 6 months** in the future
- The `--env` flag can be used on any script to specify a custom `.env` file path

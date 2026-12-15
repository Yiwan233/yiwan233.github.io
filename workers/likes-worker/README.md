# PRISM 点赞计数后端（Cloudflare Worker + KV）

对应前端 [Profile.tsx](../site/src/components/home/Profile.tsx) 的 `GET`（返回 `{ count }`）与 `POST { delta: 1 | -1 }` 接口。

## 方式 A：命令行 3 步部署（推荐）

在当前目录（`likes-worker/`）执行：

```bash
# 1. 登录 Cloudflare（浏览器授权）
npx wrangler login

# 2. 创建 KV 命名空间，把输出的 id 填入 wrangler.toml 的 id = "<YOUR_KV_NAMESPACE_ID>"
npx wrangler kv namespace create LIKES_KV

# 3. 部署 Worker，终端会输出访问地址（如 https://prism-likes.<子域名>.workers.dev）
npx wrangler deploy
```

## 方式 B：Cloudflare Dashboard 网页部署（免命令行）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 左侧 **Workers & Pages** → **KV** → 点击 **Create a namespace**，名称填 `LIKES_KV`。
2. 回到 **Workers & Pages** → **Create** → **Create Worker**，名称填 `prism-likes`，先点 Deploy。
3. 点击 **Edit code**，将 [src/index.js](src/index.js) 的内容完整粘贴进去并点 **Deploy**。
4. 进入该 Worker 的 **Settings**：
   - **Bindings** → Add **KV Namespace**：Variable name 填 `LIKES_KV`，选择刚才创建的命名空间。
   - **Variables and Secrets** → Add 变量：`ALLOWED_ORIGINS`，值填 `https://yiwan233.github.io,http://127.0.0.1:43687,http://localhost:3000`。

## 接入网站

将部署后的 Worker URL 填入站点配置 [content/config.toml](../site/content/config.toml) 的 `[features]` 下：

```toml
[features]
enable_likes = true
enable_one_page_mode = false
likes_endpoint = "https://prism-likes.<your-subdomain>.workers.dev"
```

> 正式上线合入 `/Users/esquare/PRISM` 时，建议将 `ALLOWED_ORIGINS` 中的本地预览地址删去，仅保留 `https://yiwan233.github.io`（如有自定义域名可一并用英文逗号分隔填入）。

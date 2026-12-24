# r2-custom-errors

Cloudflare Worker 代理 R2 桶 `shanwen`，提供自定义 403/404 错误页。

- 文件存在 → 200 正常返回
- 根目录/目录路径 → 403 自定义页
- 文件不存在 → 404 自定义页

## 部署

1. Cloudflare Workers 连接本仓库
2. 构建设置：Framework None，Deploy command `npx wrangler deploy`
3. 绑定 R2 桶 `shanwen`，变量名 `BUCKET`
4. 绑定自定义域名到该 Worker
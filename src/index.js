export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const key = decodeURIComponent(url.pathname.slice(1));

    // 根目录 或 以 / 结尾的目录路径 → 403
    if (key === "" || key.endsWith("/")) {
      return forbiddenPage();
    }

    const object = await env.BUCKET.get(key);

    if (object === null) {
      // 无扩展名路径视作目录 → 403；其余 → 404
      const looksLikeDir = !key.includes(".");
      return looksLikeDir ? forbiddenPage() : notFoundPage();
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("Cache-Control", "public, max-age=3600");

    return new Response(object.body, {
      status: 200,
      headers,
    });
  },
};

function forbiddenPage() {
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>403 Forbidden</title>
<style>
  body{font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f5f5f5;color:#333}
  .box{text-align:center}
  h1{font-size:72px;margin:0;color:#e74c3c}
  p{font-size:18px;color:#666}
</style>
</head>
<body>
  <div class="box">
    <h1>403</h1>
    <p>禁止访问该目录</p>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 403,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

function notFoundPage() {
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>404 Not Found</title>
<style>
  body{font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f5f5f5;color:#333}
  .box{text-align:center}
  h1{font-size:72px;margin:0;color:#3498db}
  p{font-size:18px;color:#666}
</style>
</head>
<body>
  <div class="box">
    <h1>404</h1>
    <p>文件不存在</p>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
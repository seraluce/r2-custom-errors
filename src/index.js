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
  const body = `403 Forbidden\n\n禁止访问该目录\n`;
  return new Response(body, {
    status: 403,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function notFoundPage() {
  const body = `404 Not Found\n\n文件不存在\n`;
  return new Response(body, {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
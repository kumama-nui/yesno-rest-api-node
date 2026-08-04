const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const host = process.env.HOST || "0.0.0.0";
const port = Number.parseInt(process.env.PORT || "3000", 10);
const publicDir = path.join(__dirname, "public");

const staticFiles = new Map([
  ["/", { file: "index.html", type: "text/html; charset=utf-8" }],
  ["/index.html", { file: "index.html", type: "text/html; charset=utf-8" }],
  ["/styles.css", { file: "styles.css", type: "text/css; charset=utf-8" }],
  ["/app.js", { file: "app.js", type: "text/javascript; charset=utf-8" }],
]);

const securityHeaders = {
  "Content-Security-Policy": [
    "default-src 'self'",
    "img-src 'self' https://yesno.wtf data:",
    "script-src 'self'",
    "style-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; "),
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};

function sendJson(response, statusCode, payload, extraHeaders = {}) {
  response.writeHead(statusCode, {
    ...securityHeaders,
    ...extraHeaders,
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

async function fetchAnswer(response) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const upstream = await fetch("https://yesno.wtf/api", {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });

    if (!upstream.ok) {
      throw new Error(`Upstream returned ${upstream.status}`);
    }

    const data = await upstream.json();
    const answer = String(data.answer || "").toLowerCase();
    const image = String(data.image || "");

    if (!["yes", "no", "maybe"].includes(answer) || !image.startsWith("https://yesno.wtf/")) {
      throw new Error("Unexpected response from upstream API");
    }

    sendJson(response, 200, { answer, image });
  } catch (error) {
    const message = error.name === "AbortError"
      ? "APIからの応答がタイムアウトしました。"
      : "APIから回答を取得できませんでした。";
    console.error(`[api] ${error.message}`);
    sendJson(response, 502, { error: message });
  } finally {
    clearTimeout(timeout);
  }
}

async function serveStatic(requestPath, response) {
  const entry = staticFiles.get(requestPath);
  if (!entry) {
    sendJson(response, 404, { error: "ページが見つかりません。" });
    return;
  }

  try {
    const body = await fs.readFile(path.join(publicDir, entry.file));
    response.writeHead(200, {
      ...securityHeaders,
      "Content-Type": entry.type,
      "Cache-Control": "no-cache",
    });
    response.end(body);
  } catch (error) {
    console.error(`[static] ${error.message}`);
    sendJson(response, 500, { error: "ファイルを読み込めませんでした。" });
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

  if (request.method === "GET" && url.pathname === "/api/answer") {
    await fetchAnswer(response);
    return;
  }

  if (request.method === "GET") {
    await serveStatic(url.pathname, response);
    return;
  }

  sendJson(response, 405, { error: "許可されていないメソッドです。" }, { Allow: "GET" });
});

server.listen(port, host, () => {
  console.log(`YesNo Decision is running at http://localhost:${port}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

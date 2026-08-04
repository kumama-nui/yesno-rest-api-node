const http = require("http");
const fs = require("fs");

const port = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  if (req.url === "/") {
    fs.readFile(__dirname + "/public/index.html", (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end("エラーが発生しました");
        return;
      }

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(data);
    });
    return;
  }

  if (req.url === "/api") {
    try {
      const response = await fetch("https://yesno.wtf/api");
      const data = await response.json();

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    } catch (err) {
      res.writeHead(500);
      res.end("APIエラー");
    }
    return;
  }

  res.writeHead(404);
  res.end("Not Found");
});

server.listen(port, () => {
  console.log(`http://localhost:${port}`);
});

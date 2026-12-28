/* Zero-dependency static dev server for HF Antenna Atelier (Windows / macOS / Linux). */
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const port = parseInt(process.env.PORT, 10) || 8080;
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".json": "application/json; charset=utf-8"
};
const srv = http.createServer((req, res) => {
  const clean = decodeURIComponent((req.url || "/").split("?")[0].split("#")[0]);
  let filePath = path.join(root, clean === "/" ? "index.html" : clean);
  if (!filePath.startsWith(root)) { res.writeHead(403); res.end("Forbidden"); return; }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end("Not found"); return; }
    res.writeHead(200, {
      "Content-Type": mime[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    res.end(data);
  });
});
srv.listen(port, "127.0.0.1", () => {
  console.log(`HF Antenna Atelier running at http://localhost:${port}/`);
});

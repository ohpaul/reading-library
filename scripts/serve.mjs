import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
const port = Number(process.argv[process.argv.indexOf("--port") + 1] || 4179);
const root = resolve("_site");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "application/javascript",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    if (!path.startsWith("/reading-library/")) {
      res.writeHead(302, { location: "/reading-library/" });
      res.end();
      return;
    }
    const file = resolve(
      root,
      path.slice("/reading-library/".length) || "index.html",
    );
    if (!file.startsWith(root + sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    const actual = (await stat(file)).isDirectory()
      ? resolve(file, "index.html")
      : file;
    res.writeHead(200, {
      "Content-Type": types[extname(actual)] || "application/octet-stream",
    });
    res.end(await readFile(actual));
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
});
server.on("error", (e) => {
  console.error(e.message);
  process.exit(1);
});
server.listen(port, "127.0.0.1", () =>
  console.log(`Library: http://127.0.0.1:${port}/reading-library/`),
);

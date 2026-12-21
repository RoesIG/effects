// Vista local de FX Tools. Node 18 o posterior.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve, extname, sep } from "node:path";
const root = fileURLToPath(new URL("./", import.meta.url));
const port = Number(process.env.PORT || 8765);
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff": "font/woff",
  ".txt": "text/plain",
};
createServer(async (req, res) => {
  try {
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    let path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    if (path.endsWith("/")) path += "index.html";
    const file = resolve(root, "." + path);
    if (!file.startsWith(root)) return res.writeHead(403).end();
    const bytes = await readFile(file);
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
    });
    res.end(req.method === "HEAD" ? undefined : bytes);
  } catch {
    res.writeHead(404).end("Archivo no encontrado");
  }
}).listen(port, "127.0.0.1", () =>
  console.log("FX Tools en http://127.0.0.1:" + port + "/"),
);

// serve.ts — a small local static server for previewing app/.
// Run `node serve.ts` (or `node serve.ts --port 9000`) and open the
// printed address. Standard library only; paths outside app/ are
// refused, and unknown files answer 404. Development use only.

import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const appRoot = resolve(fileURLToPath(new URL("./app", import.meta.url)));
const argv = process.argv.slice(2);
const flagAt = argv.indexOf("--port");
const wanted = flagAt === -1 ? 8080 : Number(argv[flagAt + 1]);
const listenPort = Number.isInteger(wanted) && wanted > 0 && wanted < 65536 ? wanted : 8080;

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

const server = createServer((req, res) => {
  let pathPart: string;
  try {
    pathPart = decodeURIComponent(new URL(req.url ?? "/", "http://127.0.0.1").pathname);
  } catch {
    res.writeHead(400).end("bad request");
    return;
  }
  if (pathPart.endsWith("/")) pathPart += "index.html";
  const target = resolve(join(appRoot, normalize(pathPart)));
  if (target !== appRoot && !target.startsWith(appRoot + sep)) {
    res.writeHead(403).end("forbidden");
    return;
  }
  let length: number;
  try {
    const info = statSync(target);
    if (!info.isFile()) throw new Error("directory");
    length = info.size;
  } catch {
    res.writeHead(404).end("not found");
    return;
  }
  res.writeHead(200, {
    "content-type": CONTENT_TYPES[extname(target).toLowerCase()] ?? "application/octet-stream",
    "content-length": length,
    "cache-control": "no-store",
  });
  createReadStream(target).pipe(res);
});

server.listen(listenPort, "127.0.0.1", () => {
  console.log("HearthLedger preview: http://localhost:" + listenPort);
});

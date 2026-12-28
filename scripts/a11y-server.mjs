import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";

export const DOCS = resolve("docs");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

export const resolveFilePath = (pathname) => {
  const decoded = decodeURIComponent(pathname.split("?")[0]);
  if (decoded === "/404" || decoded === "/404.html") return join(DOCS, "404.html");
  const clean = normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const candidate = join(DOCS, clean);
  if (candidate !== DOCS && candidate.startsWith(DOCS + "/")) {
    if (candidate.endsWith("/") || extname(candidate) === "") return join(candidate, "index.html");
    return candidate;
  }
  return join(DOCS, "404.html");
};

export const createStaticServer = () =>
  new Promise((resolveServer) => {
    const server = createServer(async (request, response) => {
      try {
        const file = resolveFilePath(request.url ?? "/");
        const body = await readFile(file);
        response.writeHead(200, { "Content-Type": MIME_TYPES[extname(file)] ?? "application/octet-stream" });
        response.end(body);
      } catch {
        response.writeHead(404);
        response.end("Not found");
      }
    });
    server.listen(0, "127.0.0.1", () => resolveServer(server));
  });

export const collectHtmlPaths = async (root = DOCS) => {
  const entries = await readdir(root, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const path = join(root, entry.name);
      if (entry.isDirectory()) return collectHtmlPaths(path);
      if (!entry.name.endsWith(".html")) return [];
      const relative = path.slice(DOCS.length).replace(/index\.html$/, "").replace(/\.html$/, "");
      return [relative || "/"];
    })
  );
  return nested.flat();
};

export const findChromeExecutable = async () => {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) return process.env.PUPPETEER_EXECUTABLE_PATH;
  const installed = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (existsSync(installed)) return installed;
  const cache = join(homedir(), ".cache/puppeteer/chrome");
  const versions = (await readdir(cache)).sort().reverse();
  for (const version of versions) {
    const candidate = join(cache, version, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing");
    if (existsSync(candidate)) return candidate;
  }
  return undefined;
};

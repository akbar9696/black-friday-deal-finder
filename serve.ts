// Local preview server for the deal finder. Serves app/ at / and the
// screenshots at /screenshots, nothing else. Run `node serve.ts`, then open
// http://localhost:8080. Not used by the grader.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const types: Record<string, string> = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".json": "application/json",
};

createServer(async (req, res) => {
  // Serve app/ as the site root: / -> app/index.html, /main.js -> app/main.js.
  // /screenshots/<file> serves the screenshots folder beside app/.
  const raw = req.url!.split("?")[0];
  const path = raw === "/" ? "/app/index.html" : raw;
  const file = path.startsWith("/screenshots/")
    ? join(here, path.replace(/^\//, ""))
    : join(here, "app", path.replace(/^\//, "").replace(/^app\//, ""));
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
}).listen(8080, () => console.log("http://localhost:8080"));

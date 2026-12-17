// Показує зібраний сайт так, як це робить хостинг: node scripts/preview.mjs [порт]
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const port = Number(process.argv[2] ?? 3000);
const types = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript",
	".css": "text/css",
	".json": "application/json",
	".webmanifest": "application/manifest+json",
	".xml": "application/xml",
	".txt": "text/plain; charset=utf-8",
	".svg": "image/svg+xml",
	".png": "image/png",
	".ico": "image/x-icon",
	".woff2": "font/woff2",
};

createServer((request, response) => {
	const { pathname } = new URL(request.url, "http://localhost");
	let file = join("out", normalize(decodeURIComponent(pathname)));

	if (existsSync(file) && statSync(file).isDirectory()) {
		if (!pathname.endsWith("/")) return response.writeHead(301, { Location: `${pathname}/` }).end();
		file = join(file, "index.html");
	}
	const found = existsSync(file);
	const target = found ? file : "out/404.html";
	response.writeHead(found ? 200 : 404, { "Content-Type": types[extname(target)] ?? "application/octet-stream" });
	createReadStream(target).pipe(response);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));

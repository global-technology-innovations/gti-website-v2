// Доводить папку out до вигляду, у якому її віддає звичайний файловий хостинг.
import { cp, readdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";

const OUT = "out";
const DEFAULT_LOCALE = "uk";

// Українська — основна мова, її сторінки живуть у корені без /uk/.
await cp(join(OUT, DEFAULT_LOCALE), OUT, { recursive: true });
await rm(join(OUT, DEFAULT_LOCALE), { recursive: true });

// Службові сторінки порожніх розділів (див. getStaticSlugs).
const files = await readdir(OUT, { recursive: true });
for (const file of files.filter((name) => /(^|[\\/])_$/.test(name))) {
	await rm(join(OUT, file), { recursive: true, force: true });
}

const pages = (await readdir(OUT, { recursive: true })).filter((name) => name.endsWith(".html"));
for (const required of ["index.html", "404.html", "our-services/index.html", "sk/index.html"]) {
	if (!pages.includes(required)) throw new Error(`Після збірки немає ${required}`);
}
for (const page of pages) {
	if ((await readFile(join(OUT, page), "utf8")).includes(`href="/${DEFAULT_LOCALE}/`)) {
		throw new Error(`${page} посилається на /${DEFAULT_LOCALE}/, такої адреси на сайті немає`);
	}
}

console.log(`Готово: ${pages.length} сторінок у ${OUT}`);

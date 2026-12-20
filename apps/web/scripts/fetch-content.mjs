// Один раз перед збіркою забирає весь опублікований контент зі Strapi у .content/content.json.
// Якщо CMS недоступна, збірка зупиняється тут, і на сайті лишається попередня версія.
import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const LOCALES = ["uk", "sk", "cs", "en", "de", "fr"];

const PAGE_SIZE = 100;
// Адреса стає назвою папки, тому приймаємо лише безпечні значення.
const SLUG = /^[A-Za-z0-9][A-Za-z0-9_-]{0,149}$/;
const FORMAT_ORDER = ["thumbnail", "small", "medium", "large"];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createClient({ url, token, attempts = 4, retryMs = 3000, timeoutMs = 30000 }) {
	const base = url.replace(/\/+$/, "");

	const request = async (path) => {
		for (let attempt = 1; ; attempt += 1) {
			try {
				const response = await fetch(`${base}${path}`, {
					headers: { Authorization: `Bearer ${token}` },
					signal: AbortSignal.timeout(timeoutMs),
				});
				if (response.ok) return await response.json();

				const error = new Error(`CMS відповіла ${response.status} на ${path.split("?")[0]}`);
				// 4xx — помилка налаштувань, повторювати немає сенсу.
				error.final = response.status < 500 && response.status !== 429;
				throw error;
			} catch (error) {
				if (error.final || attempt >= attempts) throw error;
				console.warn(`Спроба ${attempt} з ${attempts} не вдалася: ${error.message}`);
				await wait(retryMs * attempt);
			}
		}
	};

	return {
		absolute: (path) => (/^https?:\/\//.test(path) ? path : `${base}${path}`),
		async all(collection, locale, populate) {
			const items = [];
			for (let page = 1; ; page += 1) {
				const query = new URLSearchParams({
					locale,
					"pagination[page]": String(page),
					"pagination[pageSize]": String(PAGE_SIZE),
					sort: "createdAt:asc",
				});
				for (const field of populate) query.set(`populate[${field}]`, "true");

				const { data, meta } = await request(`/api/${collection}?${query}`);
				items.push(...data);
				if (page >= (meta?.pagination?.pageCount ?? 1)) return items;
			}
		},
	};
}

/** Ширший оригінал буває дуже важким, його показує лише перегляд на весь екран. */
const MAX_ORIGINAL_WIDTH = 1600;

const toMedia = (file, absolute) => {
	if (!file?.url) return null;

	const formats = FORMAT_ORDER.map((name) => file.formats?.[name]).filter((format) => format?.url && format.width);
	const isImage = !file.mime?.startsWith("video/");
	const sources = formats.map((format) => ({ src: absolute(format.url), width: format.width }));
	// Невеликий оригінал теж потрібен: інакше телефон отримує копію 500 px замість фото 640 px.
	if (file.width > (sources.at(-1)?.width ?? 0) && file.width <= MAX_ORIGINAL_WIDTH) {
		sources.push({ src: absolute(file.url), width: file.width });
	}

	return {
		id: String(file.documentId ?? file.id),
		src: absolute(file.url),
		alt: file.alternativeText || null,
		width: file.width || null,
		height: file.height || null,
		mime: file.mime ?? "image/jpeg",
		sources: isImage ? sources : [],
	};
};

const toBlock = (node, absolute) => {
	if (node?.type === "image" && node.image?.url) {
		return { type: "image", media: toMedia(node.image, absolute), caption: node.image.caption || null, children: [] };
	}

	const block = { ...node };
	// Українські сторінки живуть у корені, адреси /uk/… на сайті немає.
	if (typeof block.url === "string") block.url = block.url.replace(/^(https?:\/\/[^/]+)?\/uk(?=\/|$)\/?/, "$1/");
	if (Array.isArray(block.children)) block.children = block.children.map((child) => toBlock(child, absolute));
	return block;
};

const toBlocks = (value, absolute) => (Array.isArray(value) ? value.map((node) => toBlock(node, absolute)) : []);

const toTranslations = (item) =>
	Object.fromEntries((item.localizations ?? []).filter((entry) => entry.slug).map((entry) => [entry.locale, entry.slug]));

const common = (item) => ({
	id: item.documentId,
	slug: item.slug,
	title: item.title,
	updatedAt: item.updatedAt,
	translations: { [item.locale]: item.slug, ...toTranslations(item) },
});

const COLLECTIONS = {
	services: {
		path: "services",
		populate: ["image", "localizations"],
		required: ["slug", "title", "image"],
		map: (item, absolute) => ({
			...common(item),
			shortDescription: item.shortDescription ?? "",
			description: toBlocks(item.description, absolute),
			image: toMedia(item.image, absolute),
		}),
		sort: (locale) => (a, b) => a.title.localeCompare(b.title, locale),
	},
	projects: {
		path: "projects",
		populate: ["mainImage", "images", "localizations"],
		required: ["slug", "title", "mainImage"],
		map: (item, absolute) => ({
			...common(item),
			shortDescription: item.shortDescription ?? "",
			description: toBlocks(item.description, absolute),
			client: item.client || null,
			location: item.location || null,
			startDate: item.startDate || null,
			endDate: item.endDate || null,
			status: item.projectStatus ?? "completed",
			featured: Boolean(item.featured),
			mainImage: toMedia(item.mainImage, absolute),
			media: (item.images ?? []).map((file) => toMedia(file, absolute)).filter(Boolean),
		}),
		sort: () => (a, b) =>
			Number(b.featured) - Number(a.featured) ||
			(b.endDate ?? b.startDate ?? "").localeCompare(a.endDate ?? a.startDate ?? "") ||
			a.title.localeCompare(b.title),
	},
	articles: {
		path: "blog-articles",
		populate: ["image", "blog_category", "localizations"],
		required: ["slug", "title", "image"],
		map: (item, absolute) => ({
			...common(item),
			excerpt: item.excerpt ?? "",
			content: toBlocks(item.content, absolute),
			image: toMedia(item.image, absolute),
			featured: Boolean(item.featured),
			// publishedAt змінюється з кожною правкою, тому датою статті є дата створення.
			date: item.createdAt,
			category: item.blog_category ? { id: item.blog_category.documentId, name: item.blog_category.name } : null,
		}),
		sort: () => (a, b) => Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date),
	},
	jobs: {
		path: "jobs",
		populate: [],
		required: ["title"],
		map: (item) => ({
			id: item.documentId,
			title: item.title,
			location: item.location ?? "",
			salary: item.salary ?? "",
			shortDescription: item.shortDescription ?? "",
			createdAt: item.createdAt,
		}),
		sort: () => (a, b) => b.createdAt.localeCompare(a.createdAt),
	},
};

export async function collectContent(client) {
	const content = { fetchedAt: new Date().toISOString(), locales: {} };

	for (const locale of LOCALES) {
		content.locales[locale] = {};

		for (const [name, { path, populate, required, map, sort }] of Object.entries(COLLECTIONS)) {
			const items = await client.all(path, locale, populate);
			const complete = items.filter((item) => {
				const problems = required.filter((field) => !item[field]).map((field) => `не заповнено ${field}`);
				if (item.slug && !SLUG.test(item.slug)) problems.push(`неприпустима адреса «${item.slug.slice(0, 40)}»`);
				if (problems.length) console.warn(`Пропускаю ${path}/${item.documentId} (${locale}): ${problems.join(", ")}`);
				return problems.length === 0;
			});

			content.locales[locale][name] = complete.map((item) => map(item, client.absolute)).sort(sort(locale));
		}
	}

	return content;
}

/** Порожня CMS відповідає без помилок, наприклад після підключення не тієї бази. Такий сайт публікувати не можна. */
export function assertNotEmpty(content) {
	if (Object.values(content.locales).every(({ services }) => services.length === 0)) {
		throw new Error("у CMS немає жодної опублікованої послуги. Для навмисно порожнього сайту задайте ALLOW_EMPTY_CONTENT=true.");
	}
}

async function main() {
	const { default: nextEnv } = await import("@next/env");
	nextEnv.loadEnvConfig(process.cwd());

	const url = process.env.NEXT_PUBLIC_CMS_URL;
	const token = process.env.CMS_API_TOKEN;
	if (!url || !token) {
		throw new Error("Задайте NEXT_PUBLIC_CMS_URL і CMS_API_TOKEN (той самий, що SITE_API_TOKEN у CMS).");
	}

	const content = await collectContent(createClient({ url, token }));
	if (process.env.ALLOW_EMPTY_CONTENT !== "true") assertNotEmpty(content);

	const file = join(dirname(fileURLToPath(import.meta.url)), "../.content/content.json");
	await mkdir(dirname(file), { recursive: true });
	await writeFile(`${file}.tmp`, JSON.stringify(content));
	await rename(`${file}.tmp`, file);

	for (const [locale, data] of Object.entries(content.locales)) {
		const counts = Object.entries(data).map(([name, items]) => `${name} ${items.length}`);
		console.log(`${locale}: ${counts.join(", ")}`);
	}
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	main().catch((error) => {
		console.error(`Не вдалося отримати контент із CMS: ${error.message}`);
		process.exit(1);
	});
}

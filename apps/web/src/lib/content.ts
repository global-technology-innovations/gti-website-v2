import "server-only";
import type { AppLocale } from "@/config/site";
import { siteConfig } from "@/config/site";
import type { FilledSections, LocaleContent } from "@/types/content";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Файл створює scripts/fetch-content.mjs перед збіркою.
const { locales } = JSON.parse(readFileSync(join(process.cwd(), ".content/content.json"), "utf8")) as {
	locales: Record<AppLocale, LocaleContent>;
};

export const EMPTY_SLUG = "_";

export function getContent(locale: string): LocaleContent {
	return locales[locale as AppLocale] ?? locales[siteConfig.defaultLocale];
}

export function getFilledSections(locale: string): FilledSections {
	const { projects, articles, jobs } = getContent(locale);

	return { portfolio: projects.length > 0, blog: articles.length > 0, careers: jobs.length > 0 };
}

/**
 * Статична збірка вимагає хоча б одну сторінку на кожен шаблон, навіть якщо розділ порожній.
 * Тоді створюємо службову адресу, яка показує 404 і ніде не згадується.
 */
export function getStaticSlugs(collection: "services" | "projects" | "articles") {
	const params = siteConfig.locales.flatMap((locale) => getContent(locale)[collection].map(({ slug }) => ({ locale, slug })));

	return params.length > 0 ? params : [{ locale: siteConfig.defaultLocale, slug: EMPTY_SLUG }];
}

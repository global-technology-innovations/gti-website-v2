import { generateCanonicalUrl } from "@/components/seo/PageMeta";
import { siteConfig } from "@/config/site";
import type { Translations } from "@/types/content";

export type Section = "/our-services" | "/portfolio" | "/blog";

/** Адреси перекладів однієї послуги, об'єкта чи статті: для Google і для перемикача мов. */
export function generateEntryHreflang(section: Section, translations: Translations) {
	const languages = Object.fromEntries(
		Object.entries(translations).map(([locale, slug]) => [locale, generateCanonicalUrl(locale, `${section}/${slug}`)])
	);
	const fallback = languages[siteConfig.defaultLocale];

	return fallback ? { ...languages, "x-default": fallback } : languages;
}

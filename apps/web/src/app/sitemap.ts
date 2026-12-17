import { generateCanonicalUrl, generateHreflangUrls } from "@/components/seo/PageMeta";
import { siteConfig } from "@/config/site";
import { getContent, getFilledSections } from "@/lib/content";
import { generateEntryHreflang, type Section } from "@/lib/entryPaths";
import type { Translations } from "@/types/content";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const PAGES = ["", "/about", "/our-services", "/outstaffing", "/contact", "/privacy-policy", "/cookie-policy"];

export default function sitemap(): MetadataRoute.Sitemap {
	return siteConfig.locales.flatMap((locale) => {
		const { services, projects, articles } = getContent(locale);
		const filled = getFilledSections(locale);

		const page = (path: string) => ({
			url: generateCanonicalUrl(locale, path),
			alternates: { languages: generateHreflangUrls(path) },
		});
		const entry = (section: Section) => (item: { slug: string; updatedAt: string; translations: Translations }) => ({
			url: generateCanonicalUrl(locale, `${section}/${item.slug}`),
			lastModified: item.updatedAt,
			alternates: { languages: generateEntryHreflang(section, item.translations) },
		});

		return [
			...PAGES.map(page),
			...(filled.portfolio ? [page("/portfolio")] : []),
			...(filled.blog ? [page("/blog")] : []),
			...(filled.careers ? [page("/careers")] : []),
			...services.map(entry("/our-services")),
			...projects.map(entry("/portfolio")),
			...articles.map(entry("/blog")),
		];
	});
}

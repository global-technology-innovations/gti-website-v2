import { routing } from "@/i18n/routing";

// З www: адреса без www лише перенаправляє сюди.
const CONFIGURED_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.global-technology-innovations.com";

function normalizeSiteUrl(value: string) {
	return value.endsWith("/") ? value.slice(0, -1) : value;
}

export const siteConfig = {
	name: "Global Technology Innovations",
	legalName: "Global Technology Innovations s. r. o.",
	shortName: "GTI",
	company: {
		ico: "57 066 566",
		// Обов'язково за § 3a Obchodného zákonníka: суд, розділ і номер запису. Дані дає власник.
		register: "",
	},
	url: normalizeSiteUrl(CONFIGURED_SITE_URL),
	defaultLocale: routing.defaultLocale,
	locales: [...routing.locales],
	defaultTitle: "Global Technology Innovations",
	defaultDescription:
		"Global Technology Innovations delivers full-cycle construction, renovation, outstaffing, and project execution services across Slovakia and Europe.",
	defaultOgTitle: "Global Technology Innovations",
	defaultOgDescription:
		"Full-cycle construction and renovation services, commercial fit-outs, project execution, and outstaffing support for modern building teams.",
	themeColor: "#0B2A4A",
	localeNames: {
		uk: "uk_UA",
		sk: "sk_SK",
		cs: "cs_CZ",
		en: "en_US",
		de: "de_DE",
		fr: "fr_FR",
	},
	twitterHandle: "@gti_innovations",
} as const;

export type AppLocale = (typeof siteConfig.locales)[number];

export function getBaseUrl() {
	return new URL(siteConfig.url);
}

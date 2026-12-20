import { siteConfig } from "@/config/site";

const STORAGE_KEY = "gti-language-chosen";

/**
 * Адреса цієї ж сторінки іншою мовою вже є в тегах hreflang. Якщо перекладу немає,
 * відкриваємо список розділу, а зі сторінки 404 — головну.
 */
export function getLocalizedHref(pathname: string, targetLocale: string) {
	const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${targetLocale}"]`);
	if (alternate) return new URL(alternate.href).pathname;

	const prefix = targetLocale === siteConfig.defaultLocale ? "" : `/${targetLocale}`;
	const section = pathname.match(/^\/(our-services|portfolio|blog)\/[^/]/)?.[1];

	return section ? `${prefix}/${section}/` : `${prefix}/`;
}

// У приватному режимі сховище може бути закрите: тоді підказка просто з'явиться ще раз.
export function rememberLanguageChoice() {
	try {
		localStorage.setItem(STORAGE_KEY, "1");
	} catch {}
}

export function isLanguageChosen() {
	try {
		return localStorage.getItem(STORAGE_KEY) !== null;
	} catch {
		return false;
	}
}

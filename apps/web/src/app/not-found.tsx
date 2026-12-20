import { HtmlDocument } from "@/components/layout/HtmlDocument";
import { NotFoundPage } from "@/components/layout/NotFoundPage";
import { siteConfig } from "@/config/site";
import { getFilledSections } from "@/lib/content";
import type { FilledSections } from "@/types/content";
import messages from "../../messages/uk.json";

export const metadata = {
	title: `404 | ${siteConfig.name}`,
	robots: { index: false, follow: false },
};

// Лише тексти, які потрібні цій сторінці.
const { Common, Header, Footer, LanguageSwitcher, NotFoundPage: NotFoundTexts, ContactPage, ContactFormSection } = messages;
const pageMessages = {
	Common,
	Header,
	Footer,
	LanguageSwitcher,
	NotFoundPage: NotFoundTexts,
	ContactPage: { contacts: ContactPage.contacts },
	ContactFormSection,
};

export default function NotFound() {
	const sections = Object.fromEntries(siteConfig.locales.map((locale) => [locale, getFilledSections(locale)])) as Record<
		string,
		FilledSections
	>;

	return (
		<HtmlDocument locale={siteConfig.defaultLocale}>
			<NotFoundPage defaultMessages={pageMessages} sections={sections} />
		</HtmlDocument>
	);
}

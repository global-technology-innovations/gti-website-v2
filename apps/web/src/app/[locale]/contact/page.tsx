import {
	ContactHeroSection,
	ContactPageSchema,
	ContactSection,
	generateCanonicalUrl,
	generateHreflangUrls,
	generatePageMetadata,
} from "@/components";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
	const { locale } = await params;
	const t = await getTranslations({ locale, namespace: "ContactPage.meta" });

	return generatePageMetadata({
		title: t("title"),
		description: t("description"),
		keywords: t("keywords"),
		canonicalUrl: generateCanonicalUrl(locale, "/contact"),
		hreflang: generateHreflangUrls("/contact"),
		locale,
	});
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
	const { locale } = await params;
	setRequestLocale(locale);

	const t = await getTranslations({ locale, namespace: "ContactPage" });

	return (
		<>
			<ContactPageSchema locale={locale} />
			<ContactHeroSection />
			<ContactSection customTitle={t("FormSection.title")} customDescription={t("FormSection.description")} />
		</>
	);
}

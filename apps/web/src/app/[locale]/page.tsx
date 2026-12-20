import {
	AboutUsSection,
	ContactSection,
	FAQSchema,
	FAQSection,
	generateCanonicalUrl,
	generateHreflangUrls,
	generatePageMetadata,
	HeroSection,
	OrganizationSchema,
	ServicesSection,
} from "@/components";
import { getContent } from "@/lib/content";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
	const { locale } = await params;
	const [tHero, tMeta] = await Promise.all([
		getTranslations({
			locale,
			namespace: "HomePage.HeroSection",
		}),
		getTranslations({
			locale,
			namespace: "HomePage.meta",
		}),
	]);

	return generatePageMetadata({
		title: tHero("title"),
		description: tHero("description"),
		keywords: tMeta("keywords"),
		canonicalUrl: generateCanonicalUrl(locale, ""),
		hreflang: generateHreflangUrls(""),
		locale,
	});
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
	const { locale } = await params;
	setRequestLocale(locale);

	const tFAQ = await getTranslations({
		locale,
		namespace: "HomePage.FAQSection",
	});

	const faqData = [];
	let i = 0;
	while (tFAQ.has(`items.${i}.question`)) {
		faqData.push({
			question: tFAQ(`items.${i}.question`),
			answer: tFAQ(`items.${i}.answer`),
		});
		i++;
	}

	return (
		<>
			<OrganizationSchema locale={locale} />
			{faqData.length > 0 && <FAQSchema faqs={faqData} />}

			<HeroSection />
			<AboutUsSection />
			<ServicesSection services={getContent(locale).services} />
			<FAQSection />
			<ContactSection />
		</>
	);
}

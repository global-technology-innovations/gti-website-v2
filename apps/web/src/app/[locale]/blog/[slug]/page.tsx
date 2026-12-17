import {
	ArticleSchema,
	Badge,
	BlogRelatedSection,
	BreadcrumbSchema,
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
	generateCanonicalUrl,
	generatePageMetadata,
} from "@/components";
import { siteContact } from "@/config/site-contact";
import { Link } from "@/i18n/navigation";
import { getContent, getStaticSlugs } from "@/lib/content";
import { formatDay } from "@/lib/dates";
import { generateEntryHreflang } from "@/lib/entryPaths";
import { getShareImage } from "@/lib/media";
import { DETAIL_CONTENT_CLASSNAMES } from "@/lib/detailContentClassNames";
import renderRichText from "@/lib/renderRichText";
import type { BlogArticle } from "@/types/content";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { FaFacebook, FaTiktok, FaWhatsapp } from "react-icons/fa";

const socialIcons = {
	whatsapp: FaWhatsapp,
	facebook: FaFacebook,
	tiktok: FaTiktok,
};

export const dynamicParams = false;

export const generateStaticParams = () => getStaticSlugs("articles");

const findArticle = (locale: string, slug: string) => getContent(locale).articles.find((article) => article.slug === slug);

/** Спершу статті з тієї самої категорії, потім решта. */
const getRelatedArticles = (current: BlogArticle, locale: string) =>
	getContent(locale)
		.articles.filter((article) => article.id !== current.id)
		.sort((a, b) => Number(b.category?.id === current.category?.id) - Number(a.category?.id === current.category?.id))
		.slice(0, 6);

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
	const { locale, slug } = await params;
	const article = findArticle(locale, slug);

	if (!article) {
		return {
			robots: {
				index: false,
				follow: false,
			},
		};
	}

	return generatePageMetadata({
		title: article.title,
		description: article.excerpt,
		canonicalUrl: generateCanonicalUrl(locale, `/blog/${article.slug}`),
		hreflang: generateEntryHreflang("/blog", article.translations),
		locale,
		ogImage: getShareImage(article.image),
		openGraphType: "article",
		publishedTime: article.date,
		modifiedTime: article.updatedAt,
	});
}

export default async function BlogArticlePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
	const { locale, slug } = await params;
	setRequestLocale(locale);

	const article = findArticle(locale, slug);
	const [tNav, tContact] = await Promise.all([
		getTranslations({ locale, namespace: "Header.nav" }),
		getTranslations({ locale, namespace: "ContactPage.contacts" }),
	]);

	if (!article) {
		notFound();
	}

	const canonicalUrl = generateCanonicalUrl(locale, `/blog/${article.slug}`);

	return (
		<>
			<ArticleSchema
				article={{
					title: article.title,
					description: article.excerpt,
					url: canonicalUrl,
					image: getShareImage(article.image),
					publishedAt: article.date,
					modifiedAt: article.updatedAt,
					category: article.category?.name || undefined,
				}}
			/>
			<BreadcrumbSchema
				items={[
					{ name: tNav("blog"), url: generateCanonicalUrl(locale, "/blog") },
					{ name: article.title, url: canonicalUrl },
				]}
			/>
			<section className="relative mx-4 rounded-b-3xl bg-background">
				<div className="absolute inset-0 bg-[url('/service-item-bg.svg')] bg-right bg-no-repeat bg-[length:auto_100%] blur-xs lg:blur-none animate-slide-right" />
				<div className="container relative mx-auto flex flex-col px-4 py-10 animate-slide-left lg:py-16">
					<Breadcrumb>
						<BreadcrumbList>
							<BreadcrumbItem>
								<BreadcrumbLink asChild>
									<Link href="/blog">{tNav("blog")}</Link>
								</BreadcrumbLink>
							</BreadcrumbItem>
							<BreadcrumbSeparator />
							<BreadcrumbItem>
								<BreadcrumbPage>{article.title}</BreadcrumbPage>
							</BreadcrumbItem>
						</BreadcrumbList>
					</Breadcrumb>

					<div className="mt-8 flex flex-col items-start">
						<h1 className="h3 text-center text-primary uppercase md:text-left">{article.title}</h1>
						<p className="mt-6 max-w-2xl text-center text-primary lg:text-left">{article.excerpt}</p>
					</div>
					<div className="mt-6 flex flex-col items-center justify-between gap-6 sm:flex-row">
						<div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-2">
							{article.category ? <Badge variant="secondaryDark">{article.category.name}</Badge> : null}
							<Badge variant="white">{formatDay(article.date, locale)}</Badge>
						</div>
						<div className="flex items-center gap-3">
							{siteContact.socials.map((social) => {
								const Icon = socialIcons[social.key];

								return (
									<a
										key={social.key}
										href={social.href}
										target="_blank"
										rel="noopener noreferrer"
										aria-label={tContact(social.key)}
										className="flex size-8 items-center justify-center rounded-full bg-secondary/50 text-white transition-all duration-300 hover:scale-105"
									>
										<Icon className="size-6" />
									</a>
								);
							})}
						</div>
					</div>
				</div>
			</section>

			{article.content.length > 0 ? (
				<section className="px-4 py-10 animate-slide-bottom lg:py-16">
					<div className="container mx-auto">
						<div className="mx-auto max-w-[1100px] space-y-6">{renderRichText(article.content, DETAIL_CONTENT_CLASSNAMES)}</div>
					</div>
				</section>
			) : null}

			<BlogRelatedSection articles={getRelatedArticles(article, locale)} />
		</>
	);
}

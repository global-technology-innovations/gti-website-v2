import {
	BreadcrumbSchema,
	ContactSection,
	generateCanonicalUrl,
	generatePageMetadata,
	ProjectSchema,
	ProjectDetailContentSection,
	ProjectDetailGallerySection,
	ProjectDetailHeroSection,
} from "@/components";
import { STATUS_KEYS } from "@/components/portfolio/projectStatus";
import { getContent, getStaticSlugs } from "@/lib/content";
import { formatPeriod } from "@/lib/dates";
import { generateEntryHreflang } from "@/lib/entryPaths";
import { getShareImage } from "@/lib/media";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export const dynamicParams = false;

export const generateStaticParams = () => getStaticSlugs("projects");

const findProject = (locale: string, slug: string) => getContent(locale).projects.find((project) => project.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
	const { locale, slug } = await params;
	const project = findProject(locale, slug);

	if (!project) {
		return {
			robots: {
				index: false,
				follow: false,
			},
		};
	}

	return generatePageMetadata({
		title: project.title,
		description: project.shortDescription,
		canonicalUrl: generateCanonicalUrl(locale, `/portfolio/${project.slug}`),
		hreflang: generateEntryHreflang("/portfolio", project.translations),
		locale,
		ogImage: getShareImage(project.mainImage),
	});
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
	const { locale, slug } = await params;
	setRequestLocale(locale);

	const project = findProject(locale, slug);
	const [t, tNav] = await Promise.all([
		getTranslations({ locale, namespace: "Portfolio" }),
		getTranslations({ locale, namespace: "Header.nav" }),
	]);

	if (!project) {
		notFound();
	}

	const projectPeriod = formatPeriod(project.startDate, project.endDate, locale);
	const canonicalUrl = generateCanonicalUrl(locale, `/portfolio/${project.slug}`);

	return (
		<>
			<ProjectSchema
				project={{
					name: project.title,
					description: project.shortDescription,
					url: canonicalUrl,
					image: getShareImage(project.mainImage),
					startDate: project.startDate ?? undefined,
					endDate: project.endDate ?? undefined,
					location: project.location ?? undefined,
					client: project.client ?? undefined,
				}}
			/>
			<BreadcrumbSchema
				items={[
					{ name: tNav("home"), url: generateCanonicalUrl(locale, "/") },
					{ name: tNav("portfolio"), url: generateCanonicalUrl(locale, "/portfolio") },
					{ name: project.title, url: canonicalUrl },
				]}
			/>
			<ProjectDetailHeroSection
				title={project.title}
				description={project.shortDescription}
				statusLabel={t(`status.${STATUS_KEYS[project.status]}`)}
				projectPeriod={projectPeriod}
				location={project.location ?? undefined}
				client={project.client ?? undefined}
				homeLabel={tNav("home")}
				portfolioLabel={tNav("portfolio")}
			/>

			{project.description.length > 0 ? <ProjectDetailContentSection content={project.description} /> : null}

			{project.media.length > 0 ? (
				<ProjectDetailGallerySection
					images={project.media}
					title={project.title}
					heading={t("projectGalleryTitle")}
					headingHighlight={t("projectGalleryHighlight")}
				/>
			) : null}

			<ContactSection />
		</>
	);
}

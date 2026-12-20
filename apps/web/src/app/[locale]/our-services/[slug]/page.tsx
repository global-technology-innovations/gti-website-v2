import {
	BreadcrumbSchema,
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
	Button,
	CmsImage,
	generateCanonicalUrl,
	generatePageMetadata,
	ServiceCallToAction,
	ServiceTile,
} from "@/components";
import { Link } from "@/i18n/navigation";
import { DETAIL_CONTENT_CLASSNAMES } from "@/lib/detailContentClassNames";
import { getContent, getStaticSlugs } from "@/lib/content";
import { generateEntryHreflang } from "@/lib/entryPaths";
import { pickRelatedServices } from "@/lib/pickServices";
import renderRichText from "@/lib/renderRichText";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

export const dynamicParams = false;

export const generateStaticParams = () => getStaticSlugs("services");

const findService = (locale: string, slug: string) => getContent(locale).services.find((service) => service.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
	const { locale, slug } = await params;
	const service = findService(locale, slug);

	if (!service) {
		return {
			robots: {
				index: false,
				follow: false,
			},
		};
	}

	return generatePageMetadata({
		title: service.title,
		description: service.shortDescription,
		canonicalUrl: generateCanonicalUrl(locale, `/our-services/${service.slug}`),
		hreflang: generateEntryHreflang("/our-services", service.translations),
		locale,
	});
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
	const { locale, slug } = await params;
	setRequestLocale(locale);

	const service = findService(locale, slug);
	const [tNav, tServices] = await Promise.all([
		getTranslations({ locale, namespace: "Header.nav" }),
		getTranslations({ locale, namespace: "OurServicesPage" }),
	]);

	if (!service) {
		notFound();
	}

	const canonicalUrl = generateCanonicalUrl(locale, `/our-services/${service.slug}`);

	return (
		<>
			<BreadcrumbSchema
				items={[
					{ name: tNav("home"), url: generateCanonicalUrl(locale, "/") },
					{ name: tNav("services"), url: generateCanonicalUrl(locale, "/our-services") },
					{ name: service.title, url: canonicalUrl },
				]}
			/>
			<section className="relative mx-4 bg-background rounded-b-3xl">
				<div className="container relative mx-auto px-4 py-6 lg:py-16">
					<ServiceBreadcrumb title={service.title} homeLabel={tNav("home")} servicesLabel={tNav("services")} />
					<div className="mt-6 flex flex-col items-center gap-8 lg:mt-8 lg:flex-row lg:justify-between lg:gap-12">
						<div className="flex flex-col items-center lg:items-start">
							<h1 className="h3 text-center text-primary uppercase lg:text-left">{service.title}</h1>
							<p className="mt-4 max-w-2xl text-center text-primary lg:mt-6 lg:text-left">{service.shortDescription}</p>
							<Button asChild variant="secondary" className="mt-6 lg:mt-8">
								<Link href="/contact">
									{tServices("order")} <ArrowRight className="w-4 h-4" />
								</Link>
							</Button>
						</div>
						<div className="relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-3xl lg:w-[46%] lg:max-w-[560px]">
							<CmsImage
								image={service.image}
								alt={service.title}
								fill
								priority
								sizes="(max-width: 1023px) 100vw, 560px"
								className="object-cover"
							/>
						</div>
					</div>
				</div>
			</section>

			{service.description.length > 0 ? (
				<section className="px-4 py-10 lg:py-16">
					<div className="container mx-auto">
						<div className="mx-auto max-w-[1100px] space-y-6">
							{renderRichText(service.description, DETAIL_CONTENT_CLASSNAMES)}
						</div>
					</div>
				</section>
			) : null}

			<ServiceCallToAction />

			<section className="container mx-auto px-4 py-10 lg:py-16">
				<h2 className="h4 text-center text-primary uppercase lg:text-left">
					{tServices.rich("related", { highlight: (chunks) => <span className="text-secondary">{chunks}</span> })}
				</h2>
				<div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
					{pickRelatedServices(getContent(locale).services, service).map((related) => (
						<div key={related.id} className="animate-slide-bottom max-md:last:hidden">
							<ServiceTile service={related} />
						</div>
					))}
				</div>
			</section>
		</>
	);
}

function ServiceBreadcrumb({ title, homeLabel, servicesLabel }: { title: string; homeLabel: string; servicesLabel: string }) {
	return (
		<Breadcrumb>
			<BreadcrumbList className="text-[14px] font-medium text-primary-foreground/60">
				<BreadcrumbItem>
					<BreadcrumbLink asChild>
						<Link href="/">{homeLabel}</Link>
					</BreadcrumbLink>
				</BreadcrumbItem>
				<BreadcrumbSeparator />
				<BreadcrumbItem>
					<BreadcrumbLink asChild>
						<Link href="/our-services">{servicesLabel}</Link>
					</BreadcrumbLink>
				</BreadcrumbItem>
				<BreadcrumbSeparator />
				<BreadcrumbItem>
					<BreadcrumbPage>{title}</BreadcrumbPage>
				</BreadcrumbItem>
			</BreadcrumbList>
		</Breadcrumb>
	);
}

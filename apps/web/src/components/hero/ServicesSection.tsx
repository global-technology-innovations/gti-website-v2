// Direct path to avoid circular dependency: hero → @/components → hero
import { Button, ServiceTile } from "@/components";
import { Link } from "@/i18n";
import { pickHomeServices } from "@/lib/pickServices";
import type { Service } from "@/types/content";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

export function ServicesSection({ services }: { services: Service[] }) {
	const t = useTranslations("HomePage.ServicesSection");
	const tServices = useTranslations("OurServicesPage");

	// На телефоні кнопка стоїть після карток, на комп'ютері біля заголовка.
	const allServicesButton = (className: string) => (
		<Button asChild variant="secondary" className={className}>
			<Link href="/our-services">
				{t("button", { count: services.length })} <ArrowRight className="size-4" />
			</Link>
		</Button>
	);

	return (
		<section className="relative mx-4 bg-background rounded-3xl py-10 lg:py-22 px-4">
			<div className="container flex flex-col md:flex-row justify-between items-center relative mx-auto gap-x-6 animate-slide-bottom">
				<div>
					<h2 className="h3 !font-bold text-primary uppercase text-center md:text-left">
						{t("headingStart")} <span className="text-secondary">{t("headingHighlight")}</span>
					</h2>
					<p className="text-primary-foreground mt-3 text-center md:text-left">{t("description")}</p>
				</div>
				{allServicesButton("hidden md:inline-flex")}
			</div>

			<div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4 container mx-auto pt-6 md:pt-12">
				{pickHomeServices(services).map((service) => (
					<div key={service.id} className="animate-slide-bottom">
						<ServiceTile service={service} more={tServices("more")} />
					</div>
				))}
			</div>
			{allServicesButton("mt-5 w-full md:hidden")}
		</section>
	);
}

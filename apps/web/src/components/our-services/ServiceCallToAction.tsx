import { Button } from "@/components/ui/button";
import { phoneHref, siteContact } from "@/config/site-contact";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

export function ServiceCallToAction() {
	const t = useTranslations("OurServicesPage");

	return (
		<section className="container mx-auto px-4">
			<div className="flex flex-col items-center gap-6 rounded-3xl bg-secondary px-5 py-8 text-center lg:flex-row lg:justify-between lg:p-9 lg:text-left">
				<div>
					<h2 className="!text-[24px] !leading-8 text-white lg:!text-[28px]">{t("CallToAction.title")}</h2>
					<p className="mt-2 text-white">{t("CallToAction.description")}</p>
				</div>
				<div className="flex shrink-0 flex-col gap-3 sm:flex-row">
					<Button asChild variant="white" className="text-secondary">
						<Link href="/contact">
							{t("order")} <ArrowRight className="size-4" />
						</Link>
					</Button>
					<Button asChild className="border-white bg-transparent shadow-none">
						<a href={phoneHref(siteContact.phones.sk)}>{siteContact.phones.sk}</a>
					</Button>
				</div>
			</div>
		</section>
	);
}

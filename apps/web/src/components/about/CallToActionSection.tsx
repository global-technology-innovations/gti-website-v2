import { Button } from "@/components/ui";
import { contactFormId } from "@/config/site-contact";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function CallToActionSection({
	title,
	description,
	buttonText,
	hasFormOnPage = false,
}: {
	title?: string;
	description?: string;
	buttonText?: string;
	/** Форма є нижче на цій самій сторінці, тож прокручуємо до неї. */
	hasFormOnPage?: boolean;
}) {
	const t = useTranslations("AboutPage.CallToAction");

	return (
		<section className="relative mx-4 overflow-hidden rounded-3xl bg-secondary py-10 lg:py-16 px-4">
			<div
				aria-hidden="true"
				className="absolute top-0 left-0 w-[45%] max-w-[480px] h-full z-0 pointer-events-none animate-slide-up bg-[url('/call-to-action-right-bg.svg')] bg-contain bg-left-top bg-no-repeat"
			/>
			<div
				aria-hidden="true"
				className="absolute top-1/3 right-0 w-[45%] max-w-[480px] h-full z-0 pointer-events-none animate-slide-right bg-[url('/call-to-action-left-bg.svg')] bg-contain bg-right-bottom bg-no-repeat"
			/>
			<div className="container flex flex-col items-center justify-center relative z-10 mx-auto animate-slide-bottom">
				<h2 className="h3 text-center text-white uppercase">{title || t("title")}</h2>
				<p className="mt-4 text-center text-white/70">
					{description ? (
						description
					) : (
						<>
							{t("descriptionLine1")} <br />
							{t("descriptionLine2")}
						</>
					)}
				</p>
				<Button asChild variant="white" className="mt-8 text-secondary">
					{hasFormOnPage ? (
						<a href={`#${contactFormId}`}>
							{buttonText || t("button")} <ArrowDown className="size-4" />
						</a>
					) : (
						<Link href="/contact">
							{buttonText || t("button")} <ArrowRight className="size-4" />
						</Link>
					)}
				</Button>
			</div>
		</section>
	);
}

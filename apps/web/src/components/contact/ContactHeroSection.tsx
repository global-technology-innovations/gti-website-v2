import { Button, Card } from "@/components/ui";
import { phoneHref, siteContact, whatsappHref } from "@/config/site-contact";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";

export function ContactHeroSection() {
	const t = useTranslations("ContactPage");
	const tContact = useTranslations("ContactFormSection");

	const quickContacts: QuickContact[] = [
		{
			key: "phone",
			iconSrc: "/icons/phone-calling.svg",
			value: siteContact.phones.sk,
			note: tContact("hours"),
			href: phoneHref(siteContact.phones.sk),
			isPrimary: true,
		},
		{ key: "whatsapp", iconSrc: "/icons/whatsapp.svg", value: siteContact.phones.sk, href: whatsappHref, isPrimary: true },
		{
			key: "facebook",
			iconSrc: "/icons/facebook.svg",
			value: t("QuickContacts.items.facebook.value"),
			href: siteContact.socials.find(({ key }) => key === "facebook")!.href,
		},
		{ key: "email", iconSrc: "/icons/inbox.svg", value: siteContact.email, href: `mailto:${siteContact.email}` },
	];

	return (
		<section className="pt-6 pb-8 md:py-20">
			<div className="container mx-auto px-4">
				<div className="mx-auto max-w-[1080px] text-center">
					<h1 className="text-primary uppercase h2">
						{t.rich("Hero.title", {
							highlight: (chunks) => <span className="text-secondary">{chunks}</span>,
						})}
					</h1>
					<p className="mx-auto mt-3 max-w-[760px] text-primary-foreground md:mt-6">{t("Hero.description")}</p>
				</div>

				{/* На телефоні чотири невисокі рядки, щоб форма була ближче. */}
				<div className="mt-5 grid gap-2.5 md:mt-12 md:grid-cols-2 md:gap-5 xl:grid-cols-4">
					{quickContacts.map((item) => {
						const isExternal = item.href.startsWith("http");

						return (
							<Card
								key={item.key}
								variant="outline"
								className="flex-row items-center gap-3 rounded-2xl px-3.5 py-3 md:flex-col md:gap-0 md:rounded-3xl md:p-8 md:text-center"
							>
								<Image src={item.iconSrc} alt="" width={30} height={30} className="size-7 md:size-[30px]" aria-hidden />
								<div className="min-w-0 flex-1 md:mt-5">
									<h2 className="!text-[15px] !leading-5 text-primary md:!text-lg md:uppercase">
										{t(`QuickContacts.items.${item.key}.title`)}
									</h2>
									<p className="!text-[13.5px] !leading-5 text-primary-foreground [overflow-wrap:anywhere] md:mt-2 md:!text-base md:!font-semibold md:text-primary">
										{item.value}
									</p>
									{item.note ? <p className="hidden !text-sm text-primary-foreground md:block">{item.note}</p> : null}
								</div>
								<Button
									asChild
									variant="secondary"
									className={
										item.isPrimary
											? "shrink-0 px-4 py-2.5 text-sm md:mt-5 md:px-7 md:py-3.5 md:text-[17px]"
											: "shrink-0 border-transparent bg-secondary/10 px-4 py-2.5 text-sm text-secondary shadow-none md:mt-5 md:px-7 md:py-3.5 md:text-[17px]"
									}
								>
									<a
										href={item.href}
										target={isExternal ? "_blank" : undefined}
										rel={isExternal ? "noopener noreferrer" : undefined}
									>
										{t(`QuickContacts.items.${item.key}.action`)}
										<ArrowRight className="size-4 shrink-0 max-md:hidden" />
									</a>
								</Button>
							</Card>
						);
					})}
				</div>
			</div>
		</section>
	);
}

interface QuickContact {
	key: "phone" | "whatsapp" | "facebook" | "email";
	iconSrc: string;
	value: string;
	note?: string;
	href: string;
	isPrimary?: boolean;
}

"use client";

import { ContactForm, ContactSuccess } from "@/components/forms";
import { contactFormId, mapHref, phoneHref, siteContact } from "@/config/site-contact";
import { useContactRequest } from "@/hooks/useContactRequest";
import { useTranslations } from "next-intl";
import Image from "next/image";

interface ContactSectionProps {
	customTitle?: React.ReactNode;
	customDescription?: React.ReactNode;
}

export function ContactSection({ customTitle, customDescription }: ContactSectionProps) {
	const t = useTranslations("ContactFormSection");
	const { sentPhone, startAgain, formProps } = useContactRequest();

	const details: ContactDetail[] = [
		{
			iconSrc: "/icons/phone-calling.svg",
			label: t("phoneSkLabel"),
			value: siteContact.phones.sk,
			href: phoneHref(siteContact.phones.sk),
		},
		{
			iconSrc: "/icons/phone-calling.svg",
			label: t("phoneUaLabel"),
			value: siteContact.phones.ua,
			href: phoneHref(siteContact.phones.ua),
		},
		{
			iconSrc: "/icons/inbox.svg",
			label: t("emailLabel"),
			value: siteContact.email,
			href: `mailto:${siteContact.email}`,
		},
		{
			iconSrc: "/icons/map-point.svg",
			label: t("addressLabel"),
			value: t("address"),
			href: mapHref,
			external: true,
		},
		{
			iconSrc: "/icons/clipboard.svg",
			label: t("hoursLabel"),
			value: t("hours"),
		},
	];

	return (
		<section className="relative mx-4 rounded-3xl bg-background py-10 lg:py-22 px-4">
			<div className="container relative mx-auto flex flex-col lg:flex-row items-start justify-between gap-6 md:gap-12 animate-slide-left">
				{/* На телефоні форма одразу після заголовка, а контакти під нею. */}
				<div className="contents lg:block">
					<div className="w-full">
						<h2 className="h3 !font-bold text-primary text-center lg:text-left uppercase">
							{customTitle ||
								t.rich("title", {
									highlight: (chunks) => <span className="text-secondary">{chunks}</span>,
								})}
						</h2>
						<p className="text-primary-foreground mt-4 text-center lg:text-left">{customDescription || t("description")}</p>
					</div>

					<div className="order-last mt-2 space-y-4 lg:mt-12">
						{details.map((item) => (
							<div key={item.value} className="flex items-start gap-4">
								<div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary/10">
									<Image src={item.iconSrc} alt="" width={24} height={24} className="size-6" aria-hidden />
								</div>
								<div className="flex flex-col gap-0.5">
									<p className="!text-[17px] !font-semibold text-primary">{item.label}</p>
									{item.href ? (
										<a
											href={item.href}
											target={item.external ? "_blank" : undefined}
											rel={item.external ? "noopener noreferrer" : undefined}
											className="text-[17px] text-primary-foreground [overflow-wrap:anywhere]"
										>
											{item.value}
										</a>
									) : (
										<p className="!text-[17px] text-primary-foreground">{item.value}</p>
									)}
								</div>
							</div>
						))}
					</div>
				</div>

				<div id={contactFormId} className="w-full scroll-mt-4 lg:max-w-[650px]">
					{sentPhone ? <ContactSuccess phone={sentPhone} onSendAnother={startAgain} /> : <ContactForm {...formProps} />}
				</div>
			</div>
		</section>
	);
}

interface ContactDetail {
	iconSrc: string;
	label: string;
	value: string;
	href?: string;
	external?: boolean;
}

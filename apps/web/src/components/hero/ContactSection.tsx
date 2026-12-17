"use client";

import { ContactForm, FormData, SuccessMessage } from "@/components/forms";
import { mapHref, phoneHref, siteContact } from "@/config/site-contact";
import { useSubmission } from "@/hooks/useSubmission";
import { sendContactForm } from "@/lib/forms";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";

interface ContactSectionProps {
	customTitle?: React.ReactNode;
	customDescription?: React.ReactNode;
	contactDetails?: ContactDetailItem[];
	contactDetailsVariant?: "stack" | "grid";
	sectionClassName?: string;
	containerClassName?: string;
	infoColumnClassName?: string;
	detailsClassName?: string;
	formClassName?: string;
	formWrapperClassName?: string;
}

export interface ContactDetailItem {
	iconSrc: string;
	label: string;
	value: string;
	href?: string;
	external?: boolean;
	fullWidth?: boolean;
}

export function ContactSection({
	customTitle,
	customDescription,
	contactDetails,
	contactDetailsVariant = "stack",
	sectionClassName,
	containerClassName,
	infoColumnClassName,
	detailsClassName,
	formClassName,
	formWrapperClassName,
}: ContactSectionProps = {}) {
	const t = useTranslations("ContactFormSection");
	const [isSubmitted, setIsSubmitted] = useState(false);

	const { submit, isPending, error } = useSubmission(sendContactForm);

	const defaultContactDetails: ContactDetailItem[] = [
		...[siteContact.phones.sk, siteContact.phones.ua].map((phone) => ({
			iconSrc: "/icons/phone-calling.svg",
			label: t("phoneLabel"),
			value: phone,
			href: phoneHref(phone),
		})),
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
	];

	const details = contactDetails ?? defaultContactDetails;

	const handleSubmit = async (data: FormData, reset: () => void) => {
		if (!(await submit(data))) return;

		reset();
		setIsSubmitted(true);
		setTimeout(() => setIsSubmitted(false), 10000);
	};

	return (
		<section className={cn("relative mx-4 rounded-3xl bg-background py-10 lg:py-22 px-4", sectionClassName)}>
			<div
				className={cn(
					"container relative mx-auto flex flex-col lg:flex-row items-start justify-between gap-6 md:gap-12 animate-slide-left",
					containerClassName
				)}
			>
				<div className={cn("", infoColumnClassName)}>
					<h2 className="h3 !font-bold text-primary text-center lg:text-left uppercase">
						{customTitle ||
							t.rich("title", {
								highlight: (chunks) => <span className="text-secondary">{chunks}</span>,
							})}
					</h2>
					<p className="text-primary-foreground mt-4 text-center lg:text-left">{customDescription || t("description")}</p>

					<div
						className={cn(
							contactDetailsVariant === "grid" ? "mt-6 md:mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2" : "mt-12 space-y-4",
							detailsClassName
						)}
					>
						{details.map((item) => (
							<div
								key={`${item.label}-${item.value}`}
								className={cn(
									"flex items-start gap-4",
									contactDetailsVariant === "grid" && item.fullWidth && "sm:col-span-2"
								)}
							>
								<div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary/10">
									<Image src={item.iconSrc} alt="" width={24} height={24} className="size-6" aria-hidden />
								</div>
								<div className="flex flex-col gap-0.5">
									<p className="text-[17px] !font-semibold text-primary">{item.label}</p>
									{item.href ? (
										<a
											href={item.href}
											target={item.external ? "_blank" : undefined}
											rel={item.external ? "noopener noreferrer" : undefined}
											className="text-[17px] text-primary-foreground"
										>
											{item.value}
										</a>
									) : (
										<p className="text-[17px] text-primary-foreground">{item.value}</p>
									)}
								</div>
							</div>
						))}
					</div>
				</div>
				<div className={cn("w-full lg:max-w-[650px] animate-slide-right", formWrapperClassName)}>
					{isSubmitted ? (
						<SuccessMessage className="rounded-lg bg-white p-6" />
					) : (
						<ContactForm
							onSubmitAction={handleSubmit}
							isSubmitting={isPending}
							error={error}
							className={cn("max-w-none", formClassName)}
						/>
					)}
				</div>
			</div>
		</section>
	);
}

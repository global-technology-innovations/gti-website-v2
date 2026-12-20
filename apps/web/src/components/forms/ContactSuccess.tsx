"use client";

import { Button } from "@/components/ui/button";
import { phoneHref, siteContact, whatsappHref } from "@/config/site-contact";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

interface ContactSuccessProps {
	phone: string;
	onSendAnother: () => void;
	className?: string;
}

/** Подяка лишається на екрані, доки людина сама не піде або не натисне «Надіслати ще одну заявку». */
export function ContactSuccess({ phone, onSendAnother, className }: ContactSuccessProps) {
	const t = useTranslations("ContactForm.success");
	const ref = useRef<HTMLDivElement>(null);

	// Форма була вища за подяку, тому на телефоні без цього видно вже наступний розділ.
	useEffect(() => {
		ref.current?.focus({ preventScroll: true });
		ref.current?.scrollIntoView({ block: "center" });
	}, []);

	return (
		<div
			ref={ref}
			tabIndex={-1}
			role="status"
			className={cn("rounded-3xl bg-white px-4 py-8 text-center outline-none md:p-9", className)}
		>
			<div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-green-100 text-green-700">
				<Check className="size-7" aria-hidden />
			</div>
			<h3 className="!text-[24px] !leading-8 text-primary lg:!text-[28px]">{t("title")}</h3>
			<p className="mx-auto mt-3 max-w-[440px] text-primary-foreground">
				{t.rich("message", { number: () => <strong className="whitespace-nowrap text-primary">{phone}</strong> })}
			</p>
			<div className="mt-6 flex flex-wrap justify-center gap-3">
				<Button asChild variant="secondary">
					<a href={phoneHref(siteContact.phones.sk)}>{t("call")}</a>
				</Button>
				<Button asChild className="border-transparent bg-green-100 text-green-800 shadow-none">
					<a href={whatsappHref} target="_blank" rel="noopener noreferrer">
						WhatsApp
					</a>
				</Button>
			</div>
			<button type="button" onClick={onSendAnother} className="mt-5 cursor-pointer font-semibold text-secondary hover:underline">
				{t("again")}
			</button>
		</div>
	);
}

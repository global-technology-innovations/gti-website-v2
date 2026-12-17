"use client";

import { phoneHref, siteContact } from "@/config/site-contact";
import type { SubmissionError } from "@/hooks/useSubmission";
import { useTranslations } from "next-intl";

/** Заявка не пішла: кажемо про це і даємо інший спосіб зв'язатися. */
export function FormError({ error }: { error: SubmissionError }) {
	const t = useTranslations("FormError");

	return (
		<div role="alert" className="w-full rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-primary">
			<p className="!text-sm">{t(error)}</p>
			<p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 !text-sm font-semibold">
				{[siteContact.phones.sk, siteContact.phones.ua].map((phone) => (
					<a key={phone} href={phoneHref(phone)} className="underline">
						{phone}
					</a>
				))}
				<a href={`mailto:${siteContact.email}`} className="break-all underline">
					{siteContact.email}
				</a>
			</p>
		</div>
	);
}

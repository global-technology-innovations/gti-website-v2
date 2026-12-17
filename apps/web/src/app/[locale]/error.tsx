"use client";

import { Button } from "@/components/ui/button";
import { phoneHref, siteContact } from "@/config/site-contact";
import { useTranslations } from "next-intl";

/** Якщо на сторінці зламався скрипт, меню і контакти лишаються. */
export default function ErrorPage() {
	const t = useTranslations("ErrorPage");

	return (
		<div className="container mx-auto flex flex-col items-center px-4 py-20 text-center lg:py-32">
			<h1 className="h3 uppercase text-primary">{t("title")}</h1>
			<p className="mt-4 max-w-xl text-primary-foreground">{t("description")}</p>
			<div className="mt-8 flex flex-wrap justify-center gap-4">
				<Button variant="secondary" onClick={() => window.location.reload()}>
					{t("reload")}
				</Button>
				<Button asChild>
					<a href={phoneHref(siteContact.phones.sk)}>{siteContact.phones.sk}</a>
				</Button>
			</div>
		</div>
	);
}

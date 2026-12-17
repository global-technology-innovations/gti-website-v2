"use client";

import { Button } from "@/components/ui/button";
import { siteConfig, type AppLocale } from "@/config/site";
import { Link } from "@/i18n/navigation";
import type { FilledSections } from "@/types/content";
import { NextIntlClientProvider, useTranslations, type AbstractIntlMessages } from "next-intl";
import { useEffect, useState } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";

interface NotFoundPageProps {
	defaultMessages: AbstractIntlMessages;
	sections: Record<string, FilledSections>;
}

/** Файл 404 на сервері один для всіх мов, тому мову беремо з адреси вже в браузері. */
export function NotFoundPage({ defaultMessages, sections }: NotFoundPageProps) {
	const [current, setCurrent] = useState<{ locale: string; messages: AbstractIntlMessages }>({
		locale: siteConfig.defaultLocale,
		messages: defaultMessages,
	});

	useEffect(() => {
		const locale = window.location.pathname.split("/")[1] as AppLocale;
		if (locale === siteConfig.defaultLocale || !siteConfig.locales.includes(locale)) return;

		import(`../../../messages/${locale}.json`).then(({ default: messages }) => {
			document.documentElement.lang = locale;
			setCurrent({ locale, messages });
		});
	}, []);

	return (
		<NextIntlClientProvider locale={current.locale} messages={current.messages} timeZone="Europe/Bratislava">
			<Header sections={sections[current.locale]} />
			<main className="flex-1">
				<NotFoundContent />
			</main>
			<Footer sections={sections[current.locale]} />
		</NextIntlClientProvider>
	);
}

export function NotFoundContent() {
	const t = useTranslations("NotFoundPage");

	return (
		<div className="container mx-auto flex flex-col items-center px-4 py-20 text-center lg:py-32">
			<p className="text-6xl font-bold text-secondary">404</p>
			<h1 className="h3 mt-4 uppercase text-primary">{t("title")}</h1>
			<p className="mt-4 max-w-xl text-primary-foreground">{t("description")}</p>
			<div className="mt-8 flex flex-wrap justify-center gap-4">
				<Button asChild variant="secondary">
					<Link href="/">{t("home")}</Link>
				</Button>
				<Button asChild>
					<Link href="/contact">{t("contact")}</Link>
				</Button>
			</div>
		</div>
	);
}

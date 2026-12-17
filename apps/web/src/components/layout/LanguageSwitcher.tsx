"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { siteConfig } from "@/config/site";
import { usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";

const languages = [
	{ code: "uk", flag: "ua" },
	{ code: "sk", flag: "sk" },
	{ code: "cs", flag: "cz" },
	{ code: "de", flag: "de" },
	{ code: "fr", flag: "fr" },
	{ code: "en", flag: "gb" },
];

const FlagIcon = ({ flag }: { flag: string }) => (
	<span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full">
		<span className={`fi fis fi-${flag} !m-0 !block !h-full !w-full !rounded-full !bg-cover !bg-center`} />
	</span>
);

/**
 * Адреса цієї ж сторінки іншою мовою вже є в тегах hreflang. Якщо перекладу немає,
 * відкриваємо список розділу, а зі сторінки 404 — головну.
 */
function getLocalizedHref(pathname: string, targetLocale: string) {
	const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${targetLocale}"]`);
	if (alternate) return new URL(alternate.href).pathname;

	const prefix = targetLocale === siteConfig.defaultLocale ? "" : `/${targetLocale}`;
	const section = pathname.match(/^\/(our-services|portfolio|blog)\/[^/]/)?.[1];

	return section ? `${prefix}/${section}/` : `${prefix}/`;
}

export const LanguageSwitcher = () => {
	const locale = useLocale();
	const t = useTranslations("LanguageSwitcher.languages");
	const pathname = usePathname();

	const handleChange = (targetLocale: string) => {
		// Повне завантаження: разом зі сторінкою змінюється і мова документа.
		window.location.assign(getLocalizedHref(pathname ?? "/", targetLocale));
	};

	const currentLang = languages.find((l) => l.code === locale);

	return (
		<Select onValueChange={handleChange} value={locale}>
			<SelectTrigger className="cursor-pointer !text-sm text-primary bg-foreground px-4 py-2 rounded-full border-0 shadow-none min-w-0 w-auto">
				<SelectValue>
					<span className="flex items-center gap-2">
						{currentLang ? <FlagIcon flag={currentLang.flag} /> : null}
						<span className="inline md:hidden lg:inline">{currentLang ? t(currentLang.code) : null}</span>
					</span>
				</SelectValue>
			</SelectTrigger>
			<SelectContent className="bg-white ">
				{languages.map((lang) => (
					<SelectItem value={lang.code} key={lang.code} className="cursor-pointer">
						<span className="flex items-center gap-2">
							<FlagIcon flag={lang.flag} />
							<span className="!font-normal !text-sm">{t(lang.code)}</span>
						</span>
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
};

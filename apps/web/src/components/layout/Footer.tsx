"use client";

import { siteConfig } from "@/config/site";
import { phoneHref, siteContact } from "@/config/site-contact";
import { Link as LocaleLink } from "@/i18n/navigation";
import type { FilledSections } from "@/types/content";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { FaFacebook, FaTiktok, FaWhatsapp } from "react-icons/fa";
import { getNavigation } from "./navigation";

const socialIcons = {
	whatsapp: FaWhatsapp,
	facebook: FaFacebook,
	tiktok: FaTiktok,
};

export const Footer = ({ sections }: { sections: FilledSections }) => {
	const t = useTranslations("Footer");
	const tHeader = useTranslations("Header");
	const tContact = useTranslations("ContactPage.contacts");
	const navigation = getNavigation(sections).filter(({ key }) => key !== "home");
	const { ico, register } = siteConfig.company;

	return (
		<footer className="relative mx-4 bg-primary rounded-3xl py-12 px-4 mt-4">
			<div className="flex flex-col md:flex-row md:items-center text-sm justify-between gap-5 container mx-auto px-6">
				{/* mobile */}
				<div className="flex justify-around md:hidden">
					<div className="flex flex-col items-center md:justify-around md:items-start gap-2">
						{navigation.map(({ href, key }) => (
							<LocaleLink key={href} href={href} className="!font-normal text-base md:text-sm !text-white">
								{tHeader(`nav.${key}`)}
							</LocaleLink>
						))}
					</div>

					<div className="flex flex-col justify-around">
						{siteContact.socials.map((social) => {
							const Icon = socialIcons[social.key];

							return (
								<Link
									key={social.key}
									href={social.href}
									className="!text-white"
									aria-label={tContact(social.key)}
									target="_blank"
									rel="noopener noreferrer"
								>
									<Icon className="size-7 md:size-5" />
								</Link>
							);
						})}
					</div>
				</div>

				{/* desktop */}
				<div className="hidden md:flex flex-wrap items-start gap-x-8 gap-y-3">
					{navigation.map(({ href, key }) => (
						<LocaleLink key={href} href={href} className="text-white font-semibold text-[16px] underline-animate">
							{tHeader(`nav.${key}`)}
						</LocaleLink>
					))}
				</div>

				<div className="flex flex-col items-center gap-2 border-t border-white/10 pt-5 text-center text-base text-white md:items-end md:border-0 md:pt-0 xl:flex-row xl:items-center xl:gap-6">
					<a href={phoneHref(siteContact.phones.sk)} className="whitespace-nowrap font-bold">
						{siteContact.phones.sk}
					</a>
					<a href={`mailto:${siteContact.email}`} className="text-[15px] hover:underline">
						{siteContact.email}
					</a>
				</div>

				<div className="hidden md:flex gap-4 justify-around">
					{siteContact.socials.map((social) => {
						const Icon = socialIcons[social.key];

						return (
							<Link
								key={social.key}
								href={social.href}
								className="!text-white transition-transform duration-200 hover:scale-110"
								aria-label={tContact(social.key)}
								target="_blank"
								rel="noopener noreferrer"
							>
								<div className="size-8 rounded-full border border-white flex items-center justify-center">
									<Icon className="size-6" />
								</div>
							</Link>
						);
					})}
				</div>
			</div>

			<div className="border-t border-white/10 my-10 container mx-auto"></div>

			<div className="flex flex-col flex-col-reverse lg:flex-row justify-between items-center container mx-auto gap-6 lg:gap-0 px-4 lg:px-0">
				<div className="text-center text-[15px] font-semibold text-white/60 md:text-left">
					<p className="!text-[15px]">{t("rights", { year: String(new Date().getFullYear()) })}</p>
					<p className="mt-1 !text-[13px] font-normal">
						{[siteConfig.legalName, siteContact.address, `IČO: ${ico}`, register].filter(Boolean).join(", ")}
					</p>
				</div>

				<div className="flex flex-col md:flex-row items-center gap-3 text-center text-white w-full md:w-auto font-light">
					<LocaleLink href="/privacy-policy" className="underline-animate text-[15px] font-semibold">
						{t("privacy")}
					</LocaleLink>
					<LocaleLink href="/cookie-policy" className="underline-animate text-[15px] font-semibold">
						{t("cookies")}
					</LocaleLink>
				</div>
			</div>
		</footer>
	);
};

"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { phoneHref, siteContact } from "@/config/site-contact";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { FilledSections } from "@/types/content";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Menu, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";
import { LanguageSwitcher } from "./LanguageSwitcher";
// Зменшена копія: великий logo.png потрібен лише пошуковикам.
import Logo from "./logo.png";
import { getNavigation } from "./navigation";

const PATHS_WITH_BACKGROUND = [
	/^\/$/,
	/^\/about$/,
	/^\/our-services\/./,
	/^\/blog\/./,
	/^\/portfolio\/./,
	/^\/(outstaffing|cookie-policy|privacy-policy)/,
];

export const Header = ({ sections }: { sections: FilledSections }) => {
	const t = useTranslations("Header");
	const tContact = useTranslations("ContactFormSection");
	const [open, setOpen] = useState(false);
	const pathname = usePathname();
	const currentPath = pathname?.replace(/\/+$/, "") || "/";
	const hasBackground = PATHS_WITH_BACKGROUND.some((pattern) => pattern.test(currentPath));
	const navigation = getNavigation(sections);

	return (
		<header className={cn("z-50 mx-4 mt-4 rounded-t-3xl pt-6 px-4 lg:px-0", hasBackground ? "bg-background" : "bg-white")}>
			<div className="flex justify-between items-center lg:mx-8 h-16">
				<div className="flex items-center gap-1">
					<Link href="/">
						<Image src={Logo} alt={t("companyName")} width={56} height={56} />
					</Link>
					<Link
						href="/"
						className="block whitespace-pre-line max-[359px]:hidden md:hidden lg:block leading-[17px] text-[15px] font-semibold text-primary-foreground"
					>
						{t("companyNameMultiline")}
					</Link>
				</div>

				{/* Desktop nav */}
				<nav className="hidden md:flex gap-0.5 items-center">
					{navigation.map(({ href, key }) => (
						<Link
							key={href}
							href={href}
							aria-current={currentPath === href ? "page" : undefined}
							className={cn(
								"text-xs xl:text-sm text-primary bg-foreground px-2.5 py-1.5 xl:px-4 xl:py-2 rounded-full",
								currentPath === href && "bg-primary text-white"
							)}
						>
							{t(`nav.${key}`)}
						</Link>
					))}
				</nav>
				<div className="hidden md:flex items-center gap-3">
					<a
						href={phoneHref(siteContact.phones.sk)}
						aria-label={siteContact.phones.sk}
						className="flex items-center gap-2 whitespace-nowrap text-[15px] font-bold text-primary hover:text-secondary"
					>
						<span className="flex size-9 items-center justify-center rounded-full bg-secondary text-white xl:hidden">
							<Phone className="size-4" aria-hidden />
						</span>
						<span className="hidden xl:inline">{siteContact.phones.sk}</span>
					</a>
					<LanguageSwitcher />
				</div>

				{/* Mobile nav */}
				<div className="flex items-center md:hidden">
					<LanguageSwitcher />
					<Sheet open={open} onOpenChange={setOpen}>
						<SheetTrigger asChild>
							<Button variant="ghost" className="pr-1 pl-4" aria-label={t("mobileNavigationMenuLabel")}>
								<Menu className="size-7" />
							</Button>
						</SheetTrigger>
						<SheetContent side="bottom">
							<SheetTitle>
								<VisuallyHidden>{t("mobileNavigationMenuLabel")}</VisuallyHidden>
							</SheetTitle>
							<nav className="flex flex-col justify-center items-center h-full pb-10 pt-4 gap-3 font-normal">
								{navigation.map(({ href, key }) => (
									<Link
										key={href}
										href={href}
										onClick={() => setOpen(false)}
										className={cn(
											"w-full text-center text-primary font-medium leading-[35px] transition-colors",
											currentPath === href && "font-bold underline decoration-primary decoration-2 underline-offset-4"
										)}
									>
										{t(`nav.${key}`)}
									</Link>
								))}
								<div className="mt-3 flex w-full flex-col items-center gap-3 border-t border-border px-4 pt-5">
									{(["sk", "ua"] as const).map((country) => (
										<a key={country} href={phoneHref(siteContact.phones[country])} className="text-center text-primary">
											<span className="block text-lg font-bold">{siteContact.phones[country]}</span>
											<span className="block text-sm text-primary-foreground">
												{tContact(country === "sk" ? "phoneSkLabel" : "phoneUaLabel")}
											</span>
										</a>
									))}
								</div>
							</nav>
						</SheetContent>
					</Sheet>
				</div>
			</div>
		</header>
	);
};

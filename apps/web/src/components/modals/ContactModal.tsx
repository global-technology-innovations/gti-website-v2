"use client";

import { ContactForm } from "@/components/forms/ContactForm";
import { ContactSuccess } from "@/components/forms/ContactSuccess";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useContactRequest } from "@/hooks/useContactRequest";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";

export default function ContactModal({ triggerText, className }: ContactModalProps) {
	const t = useTranslations("HomePage.HeroSection");
	const tContactForm = useTranslations("ContactForm");
	const [open, setOpen] = useState(false);
	const { sentPhone, startAgain, formProps } = useContactRequest();

	const handleOpenChange = (isOpen: boolean) => {
		setOpen(isOpen);
		if (isOpen) startAgain();
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button variant="default" className={className}>
					{triggerText || t("button")}
				</Button>
			</DialogTrigger>
			<DialogContent aria-describedby={undefined} className="w-full rounded-[24px] border-border bg-white shadow-none">
				{/* Після надсилання заголовок має сама подяка, цей лишається для екранних дикторів. */}
				<DialogHeader className={cn("px-8", sentPhone && "sr-only")}>
					<DialogTitle className="text-center !text-[22px] font-bold !leading-7 text-primary">
						{tContactForm("title")}
					</DialogTitle>
				</DialogHeader>
				{sentPhone ? (
					<ContactSuccess phone={sentPhone} onSendAnother={startAgain} className="px-0 md:px-0" />
				) : (
					<ContactForm {...formProps} className="rounded-none border-0 p-0 md:p-0" />
				)}
			</DialogContent>
		</Dialog>
	);
}

interface ContactModalProps {
	triggerText?: string;
	className?: string;
}

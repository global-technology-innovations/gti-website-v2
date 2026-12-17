"use client";

import { cn } from "@/lib/utils";
import { useLocale } from "next-intl";
import dynamic from "next/dynamic";
import { ControllerRenderProps } from "react-hook-form";
import type { Country } from "react-phone-number-input";
import { FormData } from "./ContactForm";
import styles from "./PhoneInputField.module.css";

const DEFAULT_PHONE_PLACEHOLDER = "+___ __ ___ __ __";

// Номер без коду країни вважаємо місцевим для мови сторінки. Номер із «+» визначається сам.
const countryByLocale: Record<string, Country> = { uk: "UA", sk: "SK", cs: "CZ", en: "SK", de: "DE", fr: "FR" };

// Динамічний імпорт PhoneInput без SSR
const PhoneInput = dynamic(() => import("./PhoneInputWithFlags"), {
	ssr: false,
	loading: () => (
		<input
			type="tel"
			placeholder={DEFAULT_PHONE_PLACEHOLDER}
			className="w-full rounded-2xl border border-input px-4 py-3 text-sm placeholder:text-primary-foreground"
			disabled
		/>
	),
});

interface PhoneInputFieldProps extends ControllerRenderProps<FormData, "phone"> {
	hasError?: boolean;
	id?: string;
	"aria-invalid"?: boolean;
	"aria-describedby"?: string;
	className?: string;
	placeholder?: string;
}

export default function PhoneInputField({
	value,
	onChange,
	hasError = false,
	id,
	"aria-invalid": ariaInvalid,
	"aria-describedby": ariaDescribedBy,
	className,
	placeholder = DEFAULT_PHONE_PLACEHOLDER,
}: PhoneInputFieldProps) {
	const locale = useLocale();

	return (
		<PhoneInput
			// Порожній рядок бібліотека вважає новим значенням і стирає вже набраний код країни.
			value={value || undefined}
			onChange={onChange}
			defaultCountry={countryByLocale[locale] ?? "SK"}
			placeholder={placeholder}
			id={id}
			aria-invalid={ariaInvalid}
			aria-describedby={ariaDescribedBy}
			className={cn(
				styles.phoneInputRoot,
				"w-full rounded-2xl border text-sm pl-4 focus:outline-none mb-0",
				hasError ? "border-destructive focus:ring-2 focus:ring-destructive/30" : "!border-input !focus:ring-2 !focus:ring-ring/20",
				className
			)}
		/>
	);
}

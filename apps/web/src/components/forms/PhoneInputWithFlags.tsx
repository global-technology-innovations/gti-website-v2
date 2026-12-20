"use client";

import { canCallBack } from "@/lib/callablePhone";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ComponentProps, type ComponentType, useMemo } from "react";
import PhoneInput, { type Country, formatPhoneNumberIntl, getCountries, getCountryCallingCode } from "react-phone-number-input/max";
import flags from "react-phone-number-input/flags";
import { PhoneTextInput } from "./PhoneTextInput";

type PhoneInputProps = ComponentProps<typeof PhoneInput>;

const COUNTRY_ORDER: PhoneInputProps["countryOptionsOrder"] = ["SK", "UA", "CZ", "AT", "DE", "FR", "PL", "|", "..."];

/** Прапори беремо зі збірки, а не зі стороннього сайту. Файл вантажиться окремо, бо він великий. */
export default function PhoneInputWithFlags({ value, className, ...props }: PhoneInputProps) {
	const t = useTranslations("PhoneField");
	const locale = useLocale();

	const labels = useMemo(() => {
		const names = new Intl.DisplayNames([locale], { type: "region" });

		return { ...Object.fromEntries(getCountries().map((code) => [code, names.of(code) ?? code])), country: t("country") };
	}, [locale, t]);

	return (
		<>
			<PhoneInput
				{...props}
				value={value}
				// Фірма словацька, тому номер без коду країни вважаємо словацьким на сторінках усіма мовами.
				defaultCountry="SK"
				countryOptionsOrder={COUNTRY_ORDER}
				addInternationalOption={false}
				labels={labels}
				locales={[locale]}
				flags={flags}
				inputComponent={PhoneTextInput}
				countrySelectComponent={CountryCodeSelect}
				className={cn("flex items-stretch overflow-hidden", className)}
				numberInputProps={{
					className: "min-w-0 flex-1 bg-transparent px-4 py-3 outline-none placeholder:text-primary-foreground/70",
				}}
			/>
			{/* Помилку в коді країни видно одразу, а не після дзвінка не туди. */}
			<p aria-live="polite" className="!text-[13px] !leading-5 text-primary-foreground not-empty:mt-1.5">
				{value && canCallBack(value) ? t("callback", { phone: formatPhoneNumberIntl(value) }) : null}
			</p>
		</>
	);
}

interface CountryCodeSelectProps extends Omit<ComponentProps<"select">, "onChange" | "value"> {
	value?: Country;
	options: Array<{ value?: Country; label: string; divider?: boolean }>;
	onChange: (country?: Country) => void;
	iconComponent: ComponentType<{ country?: Country; label?: string; "aria-hidden"?: boolean }>;
	readOnly?: boolean;
}

/** Код країни текстом. Сам список відкриває звичайний select, він лежить прозорим зверху. */
function CountryCodeSelect({ value, options, onChange, iconComponent: Icon, readOnly, disabled, ...props }: CountryCodeSelectProps) {
	return (
		<div className="relative flex shrink-0 items-center gap-2 border-r border-border bg-background px-3 font-semibold text-primary focus-within:bg-accent">
			{value ? (
				<>
					<span className="w-6 overflow-hidden rounded-xs [&_svg]:block [&_svg]:w-full" aria-hidden>
						<Icon country={value} label="" aria-hidden />
					</span>
					<span aria-hidden>+{getCountryCallingCode(value)}</span>
				</>
			) : null}
			<ChevronDown className="size-4" aria-hidden />
			<select
				{...props}
				disabled={disabled || readOnly}
				value={value ?? ""}
				onChange={(event) => onChange((event.target.value || undefined) as Country | undefined)}
				className="absolute inset-0 size-full cursor-pointer text-base opacity-0"
			>
				{value ? null : <option value="" />}
				{options.map((option) =>
					option.divider ? (
						<option key="|" disabled>
							──────────
						</option>
					) : (
						<option key={option.value} value={option.value}>
							{option.label} {option.value ? `+${getCountryCallingCode(option.value)}` : ""}
						</option>
					)
				)}
			</select>
		</div>
	);
}

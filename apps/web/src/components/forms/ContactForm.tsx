"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/i18n/navigation";
import type { SubmissionError } from "@/hooks/useSubmission";
import { EMAIL_PATTERN } from "@/lib/email";
import { isPhoneNumber } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { Controller, useForm } from "react-hook-form";
import { FormError } from "./FormError";
import { fieldErrorProps, FormField } from "./FormField";
import PhoneInputField from "./PhoneInputField";

export function ContactForm({ onSubmitAction, isSubmitting, error, className }: ContactFormProps) {
	const t = useTranslations("ContactForm");
	const tPhone = useTranslations("PhoneField");
	// На сторінці може бути дві форми: у розділі контактів і у вікні.
	const id = useId();
	const ids = { name: `${id}-name`, phone: `${id}-phone`, email: `${id}-email`, message: `${id}-message`, privacy: `${id}-privacy` };

	const {
		register,
		handleSubmit,
		control,
		formState: { errors },
	} = useForm<ContactFormValues>({
		defaultValues: {
			name: "",
			phone: "",
			email: "",
			message: "",
			privacyConsent: false,
			_hp: "",
		},
	});

	return (
		<form
			onSubmit={handleSubmit(onSubmitAction)}
			noValidate
			className={cn("flex w-full flex-col gap-4 rounded-3xl border border-input bg-white px-3 py-4 md:p-6", className)}
		>
			{/* honeypot */}
			<input type="text" {...register("_hp")} className="hidden" tabIndex={-1} autoComplete="off" />

			<FormField id={ids.name} label={t("nameLabel")} error={errors.name?.message}>
				<Input
					id={ids.name}
					placeholder={t("namePlaceholder")}
					autoComplete="name"
					maxLength={200}
					{...fieldErrorProps(ids.name, errors.name)}
					{...register("name", { validate: (value) => !!value.trim() || t("nameError") })}
				/>
			</FormField>

			<FormField id={ids.phone} label={tPhone("label")} error={errors.phone?.message}>
				<Controller
					name="phone"
					control={control}
					rules={{
						required: t("phoneErrorRequired"),
						validate: async (value) => (await isPhoneNumber(value)) || t("phoneErrorPattern"),
					}}
					render={({ field: { value, onChange, onBlur } }) => (
						<PhoneInputField
							id={ids.phone}
							value={value}
							onChange={onChange}
							onBlur={onBlur}
							{...fieldErrorProps(ids.phone, errors.phone)}
						/>
					)}
				/>
			</FormField>

			<FormField id={ids.email} label={t("emailLabel")} error={errors.email?.message}>
				<Input
					id={ids.email}
					type="email"
					placeholder="name@example.com"
					autoComplete="email"
					{...fieldErrorProps(ids.email, errors.email)}
					{...register("email", { pattern: { value: EMAIL_PATTERN, message: t("emailError") } })}
				/>
			</FormField>

			<FormField id={ids.message} label={t("messageLabel")}>
				<Textarea id={ids.message} placeholder={t("messagePlaceholder")} maxLength={5000} {...register("message")} />
			</FormField>

			<div>
				<div className="flex items-start gap-3">
					<Controller
						name="privacyConsent"
						control={control}
						rules={{ required: t("privacyError") }}
						render={({ field }) => (
							<Checkbox
								id={ids.privacy}
								ref={field.ref}
								checked={field.value}
								onCheckedChange={(value) => field.onChange(!!value)}
								className="mt-0.5 size-5"
								{...fieldErrorProps(ids.privacy, errors.privacyConsent)}
							/>
						)}
					/>
					<label htmlFor={ids.privacy} className="cursor-pointer text-sm text-primary-foreground">
						{t("privacyConsentStart")}{" "}
						<Link href="/privacy-policy" className="text-secondary underline" target="_blank" rel="noopener noreferrer">
							{t("privacyConsentLink")}
						</Link>
						{t("privacyConsentEnd") && ` ${t("privacyConsentEnd")}`}
					</label>
				</div>
				{errors.privacyConsent ? (
					<p id={`${ids.privacy}-error`} role="alert" className="mt-1 !text-xs !text-destructive">
						{t("privacyError")}
					</p>
				) : null}
			</div>

			{error ? <FormError error={error} /> : null}

			<Button variant="secondary" type="submit" disabled={isSubmitting} className="mx-auto mt-2 w-fit">
				{isSubmitting ? t("sendingButton") : t("submitButton")}
				<ArrowRight className="size-4" />
			</Button>
			<p className="text-center !text-sm text-primary-foreground">{t("replyTerm")}</p>
		</form>
	);
}

interface ContactFormProps {
	onSubmitAction: (values: ContactFormValues) => void;
	isSubmitting?: boolean;
	error?: SubmissionError | null;
	className?: string;
}

export interface ContactFormValues {
	name: string;
	phone: string;
	email: string;
	message: string;
	privacyConsent: boolean;
	_hp?: string;
}

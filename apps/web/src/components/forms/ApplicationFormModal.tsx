"use client";

import { siteContact } from "@/config/site-contact";
import { useSubmission } from "@/hooks/useSubmission";
import { Link } from "@/i18n/navigation";
import { sendApplication } from "@/lib/forms";
import { EMAIL_PATTERN } from "@/lib/email";
import { isPhoneNumber } from "@/lib/phone";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { ReactNode, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import FileInput from "./FileInput";
import { FormError } from "./FormError";
import { fieldErrorProps, FormField } from "./FormField";
import PhoneInputField from "./PhoneInputField";
import { SuccessMessage } from "./SuccessMessage";

export function ApplicationFormModal({
	jobTitle,
	triggerLabel,
	title,
	children,
}: {
	jobTitle: string;
	triggerLabel?: string;
	title?: string;
	children?: ReactNode;
}) {
	const t = useTranslations("ApplicationFormModal");
	const tPhone = useTranslations("PhoneField");
	const [open, setOpen] = useState(false);
	const [isSubmitted, setIsSubmitted] = useState(false);
	const [cvIsMissing, setCvIsMissing] = useState(false);
	const [fileState, setFileState] = useState<FileState>({ selectedFile: null });

	const {
		register,
		handleSubmit,
		control,
		reset,
		formState: { errors },
	} = useForm<FormValues>();

	const { submit, isPending, error } = useSubmission(sendApplication);

	const onSubmit = async ({ name, email, phone, coverText }: FormValues) => {
		const result = await submit({ name, email, phone, coverText, jobTitle, cv: fileState.selectedFile });
		if (!result) return;

		reset();
		setFileState({ selectedFile: null });
		setCvIsMissing(result.cvDelivered === false);
		setIsSubmitted(true);
	};

	const handleOpenChange = (isOpen: boolean) => {
		setOpen(isOpen);
		if (!isOpen) setIsSubmitted(false);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				{children ? children : <Button className="mt-2">{triggerLabel || t("triggerLabel")}</Button>}
			</DialogTrigger>

			<DialogContent className="w-full border-border bg-white shadow-none rounded-[24px]">
				{!isSubmitted && (
					<DialogHeader className="mb-4">
						<DialogTitle className="h4 text-center font-bold uppercase leading-none text-primary">
							{title || t("title")}
						</DialogTitle>
					</DialogHeader>
				)}

				{isSubmitted ? (
					<div className="py-10">
						<SuccessMessage />
						{cvIsMissing ? (
							<p role="alert" className="text-center !text-destructive">
								{t("cvNotDelivered", { email: siteContact.email })}
							</p>
						) : null}
					</div>
				) : (
					<form onSubmit={handleSubmit(onSubmit)} className="flex flex-col items-center gap-4 ">
						<FormField id="application-name" label={t("nameLabel")} error={errors.name?.message}>
							<Input
								id="application-name"
								autoComplete="name"
								maxLength={200}
								{...fieldErrorProps("application-name", errors.name)}
								{...register("name", { required: t("nameError") })}
							/>
						</FormField>

						<FormField id="application-phone" label={tPhone("label")} error={errors.phone?.message}>
							<Controller
								name="phone"
								control={control}
								rules={{
									required: t("phoneErrorRequired"),
									validate: async (value) => (await isPhoneNumber(value)) || t("phoneErrorPattern"),
								}}
								render={({ field: { value, onChange, onBlur } }) => (
									<PhoneInputField
										id="application-phone"
										value={value}
										onChange={onChange}
										onBlur={onBlur}
										{...fieldErrorProps("application-phone", errors.phone)}
									/>
								)}
							/>
						</FormField>

						<FormField id="application-email" label={t("emailLabel")} error={errors.email?.message}>
							<Input
								id="application-email"
								type="email"
								autoComplete="email"
								{...fieldErrorProps("application-email", errors.email)}
								{...register("email", {
									pattern: { value: EMAIL_PATTERN, message: t("emailError") },
								})}
							/>
						</FormField>

						<FormField id="application-cover" label={t("coverLabel")} error={errors.coverText?.message}>
							<Textarea
								id="application-cover"
								maxLength={5000}
								{...fieldErrorProps("application-cover", errors.coverText)}
								{...register("coverText", { required: t("coverError") })}
							/>
						</FormField>

						<FileInput
							onFileSelect={(file) => setFileState({ selectedFile: file })}
							selectedFile={fileState.selectedFile}
							className="pt-1"
							dropzoneClassName="rounded-[20px] border-secondary bg-accent px-6 py-8 hover:border-secondary hover:bg-accent"
							selectedFileClassName="rounded-[20px] border-secondary bg-accent px-5 py-4"
							textClassName="text-center text-[16px] leading-[1.45] text-secondary"
							dragDropText={t("fileInput.dragDropText")}
							fileSelectedText={(fileName: string) => t("fileInput.fileSelected", { fileName })}
							fileTooLargeText={t("fileInput.fileTooLarge")}
							invalidFileTypeText={t("fileInput.invalidFileType")}
						/>

						<div className="mb-0 flex items-start gap-3 pt-2">
							<Controller
								name="privacyConsent"
								control={control}
								rules={{ required: t("privacyError") }}
								render={({ field }) => (
									<Checkbox
										id="privacy-consent"
										checked={field.value}
										onCheckedChange={(val) => field.onChange(!!val)}
										aria-invalid={!!errors.privacyConsent}
										aria-describedby={errors.privacyConsent ? "privacy-error" : undefined}
										className="mt-1 size-6 rounded-full border-border data-[state=checked]:border-secondary data-[state=checked]:bg-white data-[state=checked]:text-secondary"
									/>
								)}
							/>
							<label
								htmlFor="privacy-consent"
								className="cursor-pointer text-[14px] md:text-[15px] leading-[1.45] text-primary-foreground"
							>
								{t("privacyConsentStart")}{" "}
								<Link
									href="/privacy-policy"
									className="font-medium text-primary-foreground underline underline-offset-2 hover:text-secondary"
									target="_blank"
									rel="noopener noreferrer"
								>
									{t("privacyConsentLink")}
								</Link>
								{t("privacyConsentEnd") && ` ${t("privacyConsentEnd")}`}
							</label>
						</div>
						{errors.privacyConsent && (
							<p id="privacy-error" role="status" aria-live="polite" className="!text-xs !text-destructive mt-1 mb-0">
								{t("privacyError")}
							</p>
						)}

						{error ? <FormError error={error} /> : null}

						<Button type="submit" disabled={isPending} variant="secondary" className="mx-auto mt-4">
							{isPending ? t("sendingButton") : t("submitButton")}
							<ArrowRight className="size-4" />
						</Button>
					</form>
				)}
			</DialogContent>
		</Dialog>
	);
}

interface FormValues {
	name: string;
	email: string;
	phone: string;
	coverText: string;
	privacyConsent: boolean;
}

interface FileState {
	selectedFile: File | null;
}

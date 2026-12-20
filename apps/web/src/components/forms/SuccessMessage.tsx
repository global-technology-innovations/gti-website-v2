"use client";

import { CheckCircle } from "lucide-react";
import { useTranslations } from "next-intl";

export function SuccessMessage() {
	const t = useTranslations("ApplicationFormModal.success");

	return (
		<div role="status" className="py-8 text-center">
			<div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
				<CheckCircle className="w-8 h-8 text-green-600" />
			</div>
			<h3 className="text-xl font-semibold text-gray-800 mb-2">{t("title")}</h3>
			<p className="text-gray-600">{t("message")}</p>
		</div>
	);
}

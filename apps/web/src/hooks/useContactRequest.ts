"use client";

import type { ContactFormValues } from "@/components/forms/ContactForm";
import { sendContactForm } from "@/lib/forms";
import { formatPhone } from "@/lib/phone";
import { useState } from "react";
import { useSubmission } from "./useSubmission";

/** Спільне для форми на сторінці й у вікні: надсилання та подяка з номером, на який передзвонять. */
export function useContactRequest() {
	const { submit, isPending, error } = useSubmission(sendContactForm);
	const [sentPhone, setSentPhone] = useState<string | null>(null);

	const onSubmitAction = async (values: ContactFormValues) => {
		if (await submit(values)) setSentPhone(await formatPhone(values.phone).catch(() => values.phone));
	};

	return { sentPhone, startAgain: () => setSentPhone(null), formProps: { onSubmitAction, isSubmitting: isPending, error } };
}

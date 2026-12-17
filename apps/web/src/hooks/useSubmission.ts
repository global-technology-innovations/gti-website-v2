"use client";

import { useState } from "react";

export type SubmissionError = "failed" | "tooMany" | "invalid";

const errorByCode: Record<string, SubmissionError> = { too_many: "tooMany", invalid: "invalid" };

/** Стан надсилання форми: поки триває, повторно надіслати не можна. */
export function useSubmission<Payload, Result>(send: (payload: Payload) => Promise<Result>) {
	const [isPending, setIsPending] = useState(false);
	const [error, setError] = useState<SubmissionError | null>(null);

	const submit = async (payload: Payload) => {
		if (isPending) return null;

		setIsPending(true);
		setError(null);
		try {
			return await send(payload);
		} catch (reason) {
			setError(errorByCode[reason instanceof Error ? reason.message : ""] ?? "failed");
			return null;
		} finally {
			setIsPending(false);
		}
	};

	return { submit, isPending, error };
}

// Форми — єдине, що сайт надсилає в CMS під час роботи.
const CMS_URL = (process.env.NEXT_PUBLIC_CMS_URL ?? "").replace(/\/+$/, "");

export interface ContactPayload {
	name: string;
	phone: string;
	email: string;
	message: string;
	_hp?: string;
}

export interface ApplicationPayload {
	name: string;
	phone: string;
	email?: string;
	coverText: string;
	jobTitle: string;
	cv: File | null;
}

async function post<T>(path: string, init: RequestInit): Promise<T> {
	const response = await fetch(`${CMS_URL}/api/${path}`, {
		method: "POST",
		signal: AbortSignal.timeout(60000),
		...init,
	});
	const result = await response.json();
	if (!response.ok || !result?.ok) throw new Error(result?.error ?? `HTTP ${response.status}`);

	return result;
}

export function sendContactForm({ name, phone, email, message, _hp }: ContactPayload) {
	return post<{ ok: true }>("contact-form", {
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ name, phone, email, message, _hp }),
	});
}

export function sendApplication({ cv, ...data }: ApplicationPayload) {
	const body = new FormData();
	body.append("data", JSON.stringify(data));
	if (cv) body.append("files.cv", cv);

	return post<{ ok: true; cvDelivered: boolean | null }>("applications", { body });
}

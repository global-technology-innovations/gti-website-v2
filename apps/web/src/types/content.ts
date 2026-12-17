import type { AppLocale } from "@/config/site";

export interface MediaFile {
	id: string;
	src: string;
	alt: string | null;
	width: number | null;
	height: number | null;
	mime: string;
	sources: Array<{ src: string; width: number }>;
}

export interface RichTextNode {
	type: string;
	children?: RichTextNode[];
	text?: string;
	bold?: boolean;
	italic?: boolean;
	underline?: boolean;
	strikethrough?: boolean;
	code?: boolean;
	level?: number;
	format?: "ordered" | "unordered";
	url?: string;
	media?: MediaFile | null;
	caption?: string | null;
}

export type Translations = Partial<Record<AppLocale, string>>;

interface Entry {
	id: string;
	slug: string;
	title: string;
	updatedAt: string;
	translations: Translations;
}

export interface Service extends Entry {
	shortDescription: string;
	description: RichTextNode[];
	image: MediaFile;
}

export type ProjectStatus = "planned" | "in-progress" | "completed";

export interface Project extends Entry {
	shortDescription: string;
	description: RichTextNode[];
	client: string | null;
	location: string | null;
	startDate: string | null;
	endDate: string | null;
	status: ProjectStatus;
	featured: boolean;
	mainImage: MediaFile;
	media: MediaFile[];
}

export interface BlogCategory {
	id: string;
	name: string;
}

export interface BlogArticle extends Entry {
	excerpt: string;
	content: RichTextNode[];
	image: MediaFile;
	featured: boolean;
	date: string;
	category: BlogCategory | null;
}

export interface Job {
	id: string;
	title: string;
	location: string;
	salary: string;
	shortDescription: string;
	createdAt: string;
}

export interface LocaleContent {
	services: Service[];
	projects: Project[];
	articles: BlogArticle[];
	jobs: Job[];
}

/** Розділи, які ховаємо з меню, поки в них нічого немає. */
export interface FilledSections {
	portfolio: boolean;
	blog: boolean;
	careers: boolean;
}

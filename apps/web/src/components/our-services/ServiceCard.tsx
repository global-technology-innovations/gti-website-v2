"use client";

import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { CmsImage } from "@/components/ui/cms-image";
import { Link } from "@/i18n/navigation";
import type { MediaFile } from "@/types/content";

export function ServiceCard({ slug, title, description, image }: ServiceCardProps) {
	return (
		<Link
			href={`/our-services/${slug}`}
			prefetch={false}
			className="group flex h-full flex-col gap-3 cursor-pointer hover:scale-[1.03] transition-all duration-300"
		>
			<div className="relative w-full h-48 md:h-64 shrink-0 overflow-hidden rounded-3xl group-hover:grayscale-0 transition-all duration-300">
				<CmsImage
					image={image}
					alt={title}
					fill
					sizes="(max-width: 1024px) 100vw, 400px"
					className="select-none object-cover object-center"
				/>
			</div>
			<Card className="flex flex-1 flex-col px-8 py-6 transition-all duration-300 group-hover:bg-background group-hover:border-background">
				<CardTitle>{title}</CardTitle>
				<CardDescription className="mt-2">{description}</CardDescription>
			</Card>
		</Link>
	);
}

interface ServiceCardProps {
	slug: string;
	title: string;
	description: string;
	image: MediaFile;
}

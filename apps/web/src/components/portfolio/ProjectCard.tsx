"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";
import { CmsImage } from "@/components/ui/cms-image";
import { formatPeriod } from "@/lib/dates";
import type { Project } from "@/types/content";
import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { STATUS_KEYS } from "./projectStatus";

interface ProjectCardProps {
	project: Project;
	locale: string;
}

export function ProjectCard({ project, locale }: ProjectCardProps) {
	const t = useTranslations("PortfolioPage.ProjectCard");
	const period = formatPeriod(project.startDate, project.endDate, locale);

	return (
		<Link href={`/portfolio/${project.slug}`}>
			<Card
				variant="outline"
				className="group flex flex-col justify-between h-full overflow-hidden p-4 transition-transform duration-300 hover:-translate-y-1 animate-slide-bottom"
			>
				<div>
					<div className="relative aspect-[9/5] overflow-hidden rounded-3xl">
						<CmsImage
							image={project.mainImage}
							alt={project.title}
							fill
							sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 420px"
							className="object-cover transition-transform duration-500 group-hover:scale-105"
						/>
						<Badge variant="blur" className="absolute right-3 top-3 py-1.5 px-3.5 text-[13px]">
							{t(`status.${STATUS_KEYS[project.status]}`)}
						</Badge>
					</div>

					<h3 className="!text-lg uppercase !leading-[28px] text-primary mt-6">{project.title}</h3>
					<p className="mt-2 line-clamp-2 text-primary-foreground">{project.shortDescription}</p>
				</div>
				<div className="mt-4">
					{project.location ? (
						<div className="flex items-center gap-2 text-sm font-medium text-secondary">
							<MapPin className="h-4 w-4" />
							<span>{project.location}</span>
						</div>
					) : null}

					<div className="flex items-center justify-between mt-3 gap-3 text-sm text-primary">
						<span>{period}</span>
						<Image
							src="/icons/arrow-right.svg"
							alt=""
							width={16}
							height={12}
							className="transition-transform duration-300 group-hover:translate-x-1"
							aria-hidden="true"
						/>
					</div>
				</div>
			</Card>
		</Link>
	);
}

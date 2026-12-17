"use client";

import { FilterChips } from "@/components/ui/filter-chips";
import { SharedPagination } from "@/components/shared/SharedPagination";
import type { Project, ProjectStatus } from "@/types/content";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { ProjectCard } from "./ProjectCard";
import { STATUS_KEYS } from "./projectStatus";

const PROJECTS_PER_PAGE = 9;

interface PortfolioListSectionProps {
	projects: Project[];
}

export function PortfolioListSection({ projects }: PortfolioListSectionProps) {
	const t = useTranslations("PortfolioPage");
	const locale = useLocale();
	const [activeStatus, setActiveStatus] = useState<"all" | ProjectStatus>("all");
	const [currentPage, setCurrentPage] = useState(1);
	const filteredProjects = useMemo(() => {
		if (activeStatus === "all") {
			return projects;
		}

		return projects.filter((project) => project.status === activeStatus);
	}, [activeStatus, projects]);
	const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PROJECTS_PER_PAGE));

	const paginatedProjects = useMemo(() => {
		const start = (currentPage - 1) * PROJECTS_PER_PAGE;
		return filteredProjects.slice(start, start + PROJECTS_PER_PAGE);
	}, [currentPage, filteredProjects]);

	// Показуємо лише ті фільтри, за якими щось знайдеться.
	const statuses = (Object.keys(STATUS_KEYS) as ProjectStatus[]).filter((status) =>
		projects.some((project) => project.status === status)
	);
	const statusFilters = (["all", ...statuses] as const).map((status) => ({
		id: status,
		label: status === "all" ? t("allProjects") : t(`ProjectCard.status.${STATUS_KEYS[status]}`),
		isActive: activeStatus === status,
		onClick: () => {
			setActiveStatus(status);
			setCurrentPage(1);
		},
	}));

	return (
		<div className="container mx-auto px-4 pt-6 lg:pt-16">
			{statuses.length > 1 ? <FilterChips options={statusFilters} /> : null}

			{filteredProjects.length > 0 ? (
				<>
					<div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
						{paginatedProjects.map((project) => (
							<ProjectCard key={project.id} project={project} locale={locale} />
						))}
					</div>
					{totalPages > 1 ? (
						<SharedPagination currentPage={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
					) : null}
				</>
			) : (
				<div className="flex min-h-[240px] items-center justify-center rounded-3xl border border-dashed border-border text-center text-primary-foreground">
					{t("ProjectsList.results.noResults.title")}
				</div>
			)}
		</div>
	);
}

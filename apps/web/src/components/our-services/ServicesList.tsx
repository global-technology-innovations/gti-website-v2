"use client";

import { Button } from "@/components/ui/button";
import { ServiceCard } from "./ServiceCard";
import type { Service } from "@/types/content";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";

const INITIAL_COUNT = 9;

export function ServicesList({ services }: { services: Service[] }) {
	const t = useTranslations("OurServicesPage");
	const [expanded, setExpanded] = useState(false);
	const sectionRef = useRef<HTMLDivElement>(null);

	const handleToggle = () => {
		if (expanded) {
			setExpanded(false);
			sectionRef.current?.scrollIntoView({
				behavior: "smooth",
				block: "start",
			});
			return;
		}

		setExpanded(true);
	};

	const hasMore = services.length > INITIAL_COUNT;

	if (services.length === 0) return null;

	return (
		<div ref={sectionRef} className="flex flex-col items-center lg:py-12 py-6 px-4 container mx-auto">
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-x-4 gap-y-8 w-full items-stretch">
				{/* Решта послуг є в HTML одразу, просто прихована: так їх бачить Google. */}
				{services.map((service, index) => (
					<div key={service.id} className="h-full animate-slide-bottom" hidden={!expanded && index >= INITIAL_COUNT}>
						<ServiceCard
							slug={service.slug}
							title={service.title}
							description={service.shortDescription}
							image={service.image}
						/>
					</div>
				))}
			</div>
			{hasMore && (
				<Button type="button" aria-expanded={expanded} onClick={handleToggle} className="lg:mt-12 mt-6 animate-slide-bottom">
					{expanded ? t("showLess") : t("showMore")}
					<ArrowRight className={`size-4 shrink-0 transition-transform ${expanded ? "-rotate-90" : ""}`} />
				</Button>
			)}
		</div>
	);
}

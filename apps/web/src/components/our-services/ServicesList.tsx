import type { Service } from "@/types/content";
import { ServiceCard } from "./ServiceCard";

export function ServicesList({ services }: { services: Service[] }) {
	return (
		<div className="container mx-auto grid grid-cols-1 items-stretch gap-x-4 gap-y-2.5 px-4 py-6 md:grid-cols-2 md:gap-y-4 lg:grid-cols-3 lg:gap-y-8 lg:py-12">
			{services.map((service) => (
				<div key={service.id} className="animate-slide-bottom">
					<ServiceCard service={service} />
				</div>
			))}
		</div>
	);
}

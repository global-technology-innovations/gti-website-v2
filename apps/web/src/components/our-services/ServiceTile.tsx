import { CmsImage } from "@/components/ui/cms-image";
import { Link } from "@/i18n/navigation";
import type { Service } from "@/types/content";
import { ArrowRight } from "lucide-react";

/** Мала картка послуги: на телефоні по дві в ряд, лише фото й назва. */
export function ServiceTile({ service, more }: { service: Service; more?: string }) {
	return (
		<Link
			href={`/our-services/${service.slug}`}
			prefetch={false}
			className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#ECECEC] bg-white transition-shadow hover:shadow-lg md:rounded-3xl"
		>
			<div className="relative h-28 shrink-0 overflow-hidden md:h-40">
				<CmsImage
					image={service.image}
					alt={service.title}
					fill
					sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 320px"
					className="object-cover transition-transform duration-300 group-hover:scale-105"
				/>
			</div>
			<div className="flex flex-1 flex-col p-3 md:p-5">
				<h3 className="!text-[15px] !font-bold !leading-5 text-primary md:!text-lg md:!leading-6">
					{service.title}
					{/* Нерозривний пробіл: стрілка не лишається сама в новому рядку. */}
					{"\u00a0"}
					<ArrowRight className="inline size-4 text-secondary" aria-hidden />
				</h3>
				{more ? (
					<>
						<p className="mt-2 hidden !text-sm text-primary-foreground md:block">{service.shortDescription}</p>
						<span className="mt-auto hidden pt-3 text-sm font-semibold text-secondary md:block">{more}</span>
					</>
				) : null}
			</div>
		</Link>
	);
}

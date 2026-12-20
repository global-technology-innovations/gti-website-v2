import { CmsImage } from "@/components/ui/cms-image";
import { Link } from "@/i18n/navigation";
import type { Service } from "@/types/content";
import { ArrowRight } from "lucide-react";

/** На телефоні й планшеті невисокий рядок, щоб увесь список проглядався швидко. На комп'ютері картка з великим фото. */
export function ServiceCard({ service }: { service: Service }) {
	return (
		<Link
			href={`/our-services/${service.slug}`}
			prefetch={false}
			className="group flex h-full items-center gap-3 rounded-[20px] border border-[#ECECEC] p-2 transition-all duration-300 lg:flex-col lg:items-stretch lg:border-0 lg:p-0 lg:hover:scale-[1.03]"
		>
			<div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl lg:h-64 lg:w-full lg:rounded-3xl">
				<CmsImage
					image={service.image}
					alt={service.title}
					fill
					sizes="(max-width: 1023px) 96px, 400px"
					className="select-none object-cover object-center"
				/>
			</div>
			<div className="min-w-0 flex-1 transition-all duration-300 lg:rounded-3xl lg:border lg:border-[#ECECEC] lg:px-8 lg:py-6 lg:group-hover:bg-background">
				<h2 className="!text-base !font-bold !leading-5 text-primary lg:!text-lg lg:!leading-6 lg:uppercase">{service.title}</h2>
				<p className="mt-1 line-clamp-2 !text-[13px] !leading-[18px] text-muted-foreground lg:mt-2 lg:line-clamp-none lg:!text-sm">
					{service.shortDescription}
				</p>
			</div>
			<ArrowRight className="mr-1 size-5 shrink-0 text-secondary lg:hidden" aria-hidden />
		</Link>
	);
}

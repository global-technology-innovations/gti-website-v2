export const whatsappHref = "https://wa.me/421917089618";

export const siteContact = {
	email: "info@global-technology-innovations.com",
	address: "Jenisejská 45A, 040 12 Košice-Nad Jazerom",
	phones: {
		sk: "+421 917 089 618",
		ua: "+380 97 373 72 40",
	},
	socials: [
		{
			key: "whatsapp",
			href: whatsappHref,
		},
		{
			key: "facebook",
			href: "https://www.facebook.com/share/19oenjwYPz/",
		},
		{
			key: "tiktok",
			href: "https://www.tiktok.com/@global.technology67?_t=ZM-90eIRc2gy5L&_r=1",
		},
	],
} as const;

export const phoneHref = (phone: string) => `tel:${phone.replace(/\s+/g, "")}`;

export const mapHref = `https://maps.google.com/?q=${encodeURIComponent(siteContact.address)}`;

/** Сюди прокручують кнопки «Заявка» та «Залишити заявку». */
export const contactFormId = "contact-form";

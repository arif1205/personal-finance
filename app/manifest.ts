import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: "Personal Finance",
		short_name: "Finance",
		description: "Keep track of money you lend and borrow.",
		start_url: "/",
		display: "standalone",
		orientation: "portrait",
		background_color: "#F3F7F5",
		theme_color: "#0F6758",
		icons: [
			{
				src: "/icon.svg",
				sizes: "any",
				type: "image/svg+xml",
				purpose: "any",
			},
		],
	};
}

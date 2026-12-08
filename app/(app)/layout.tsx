import { Nav } from "@/components/app/nav";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
	const user = await requireUser();
	return (
		<div className='min-h-dvh md:flex'>
			<a
				href='#main'
				className='m3-elevation-2 sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-card focus:px-5 focus:py-3 focus:font-medium'>
				Skip to content
			</a>
			<Nav user={{ name: user.name, email: user.email, currency: user.currency }} />
			<main id='main' className='min-w-0 flex-1 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 md:px-10 md:pb-16 md:pt-8'>
				<div className='mx-auto w-full max-w-5xl'>{children}</div>
			</main>
		</div>
	);
}

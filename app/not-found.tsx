import { Button } from "@/components/ui/button";
import { SearchX } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
	return (
		<main className='mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10'>
			<div className='m3-elevation-2 rounded-3xl border bg-card p-8 text-center'>
				<div className='mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-secondary-container text-secondary-on-container'>
					<SearchX aria-hidden className='size-7' />
				</div>
				<h1 className='text-2xl font-semibold tracking-tight'>This page isn&apos;t here</h1>
				<p className='mt-2 text-[15px] leading-relaxed text-muted-foreground'>The loan or payment may have been deleted, or the link is wrong.</p>
				<Button asChild className='mt-7 w-full'>
					<Link href='/loans'>Go to your loans</Link>
				</Button>
			</div>
		</main>
	);
}

"use client";

import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function Error({ reset }: { error: Error; reset: () => void }) {
	return (
		<main className='mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10'>
			<div className='m3-elevation-2 rounded-3xl border bg-card p-8 text-center'>
				<div className='mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-danger-container text-danger'>
					<AlertCircle aria-hidden className='size-7' />
				</div>
				<h1 className='text-2xl font-semibold tracking-tight'>This page didn&apos;t load</h1>
				<p className='mt-2 text-[15px] leading-relaxed text-muted-foreground'>Your data is safe. Check your connection, then try again.</p>
				<Button onClick={reset} className='mt-7 w-full'>
					Try again
				</Button>
			</div>
		</main>
	);
}

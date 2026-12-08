import { BrandMark } from "@/components/ui/material";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className='relative flex min-h-dvh flex-col justify-center overflow-hidden bg-background px-4 py-10 sm:px-6'>
			<div
				aria-hidden
				className='pointer-events-none absolute inset-x-0 -top-40 mx-auto h-96 max-w-2xl rounded-full bg-primary-container/45 blur-3xl'
			/>
			<main className='relative mx-auto w-full max-w-[27rem]'>
				<div className='mb-6 flex items-center justify-center gap-3'>
					<BrandMark className='size-11' />
					<div>
						<p className='text-lg font-semibold tracking-tight'>Personal Finance</p>
						<p className='text-xs text-muted-foreground'>Lending &amp; borrowing ledger</p>
					</div>
				</div>
				<div className='m3-elevation-2 rounded-3xl border border-border/80 bg-card p-6 sm:p-8'>{children}</div>
			</main>
		</div>
	);
}

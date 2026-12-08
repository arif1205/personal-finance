export default function Loading() {
	return (
		<div role='status' aria-label='Loading' className='animate-pulse space-y-6'>
			<div className='space-y-2'>
				<div className='h-6 w-28 rounded-full bg-surface-high' />
				<div className='h-9 w-56 rounded-xl bg-surface-high' />
			</div>
			<div className='grid gap-4 sm:grid-cols-2'>
				<div className='h-36 rounded-3xl border bg-card p-6' />
				<div className='h-36 rounded-3xl border bg-card p-6' />
			</div>
			<div className='h-24 rounded-3xl border bg-surface-low' />
			<div className='divide-y overflow-hidden rounded-3xl border bg-card'>
				{Array.from({ length: 5 }, (_, i) => (
					<div key={i} className='h-[4.75rem] bg-card' />
				))}
			</div>
		</div>
	);
}

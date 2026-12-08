"use client";

import { BrandMark, MonogramAvatar } from "@/components/ui/material";
import { cn } from "@/lib/utils";
import type { Currency } from "@prisma/client";
import { HandCoins, House, Plus, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
	{ href: "/", label: "Home", icon: House, match: (p: string) => p === "/" },
	{ href: "/loans", label: "Loans", icon: HandCoins, match: (p: string) => p === "/loans" || (p.startsWith("/loans/") && p !== "/loans/new") },
	{ href: "/profile", label: "Profile", icon: UserRound, match: (p: string) => p === "/profile" },
];

export interface NavUser {
	name: string | null;
	email: string;
	currency: Currency;
}

export function Nav({ user }: { user: NavUser }) {
	const pathname = usePathname();
	const displayName = user.name?.trim() || user.email;
	const showFab = pathname === "/" || pathname === "/loans" || pathname === "/profile";

	return (
		<>
			{/* Desktop Material 3 Navigation Drawer */}
			<aside className='sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-surface-low/85 px-3 py-5 md:flex'>
				<Link href='/' className='flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-foreground/[0.05]'>
					<BrandMark />
					<div className='min-w-0'>
						<p className='truncate text-[16px] font-semibold tracking-tight'>Personal Finance</p>
						<p className='text-xs text-muted-foreground'>Loan ledger</p>
					</div>
				</Link>

				<Link
					href='/loans/new'
					aria-current={pathname === "/loans/new" ? "page" : undefined}
					className={cn(
						"m3-elevation-1 mt-6 flex h-14 items-center gap-3 rounded-2xl bg-primary-container px-4 text-[15px] font-semibold text-primary-on-container transition-all hover:m3-elevation-2 active:scale-[0.98]",
						pathname === "/loans/new" && "ring-2 ring-primary"
					)}>
					<Plus aria-hidden className='size-5' />
					New loan
				</Link>

				<nav aria-label='Main' className='mt-6 flex-1'>
					<ul className='space-y-1.5'>
						{items.map(({ href, label, icon: Icon, match }) => (
							<li key={href}>
								<Link
									href={href}
									aria-current={match(pathname) ? "page" : undefined}
									className={cn(
										"flex h-12 items-center gap-3.5 rounded-full px-4 text-[15px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground",
										"aria-[current=page]:bg-secondary-container aria-[current=page]:font-semibold aria-[current=page]:text-secondary-on-container"
									)}>
									<Icon aria-hidden className='size-5 shrink-0' />
									{label}
								</Link>
							</li>
						))}
					</ul>
				</nav>

				<Link
					href='/profile'
					className='mt-4 flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3 transition-colors hover:bg-surface'>
					<MonogramAvatar name={displayName} tone='primary' size='sm' />
					<div className='min-w-0 flex-1'>
						<p className='truncate text-sm font-semibold'>{displayName}</p>
						<p className='truncate text-xs text-muted-foreground'>{user.currency} account</p>
					</div>
				</Link>
			</aside>

			{/* Mobile Material 3 Top App Bar */}
			<header className='pt-safe sticky top-0 z-40 select-none border-b bg-background/90 backdrop-blur-md md:hidden'>
				<div className='mx-auto flex h-14 max-w-2xl items-center justify-between gap-3 px-4'>
					<Link href='/' className='flex min-w-0 items-center gap-2.5 rounded-xl py-1 active:opacity-80'>
						<BrandMark className='size-8 rounded-xl' />
						<span className='truncate text-[17px] font-semibold tracking-tight'>Personal Finance</span>
					</Link>
					<Link
						href='/profile'
						aria-label={`Account settings for ${displayName}`}
						className='flex items-center gap-2 rounded-full p-1 transition-colors hover:bg-surface active:scale-95'>
						<span className='rounded-full bg-surface-high px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground'>{user.currency}</span>
						<MonogramAvatar name={displayName} tone='primary' size='sm' />
					</Link>
				</div>
			</header>

			{/* Mobile Material 3 Floating Action Button */}
			{showFab && (
				<Link
					href='/loans/new'
					aria-label='New loan'
					className='m3-elevation-3 fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 select-none items-center gap-2 rounded-2xl bg-primary-container px-4 font-semibold text-primary-on-container transition-transform active:scale-95 md:hidden'>
					<Plus aria-hidden className='size-5' />
					<span className='text-sm'>New loan</span>
				</Link>
			)}

			{/* Mobile Material 3 Navigation Bar */}
			<nav aria-label='Main' className='pb-safe fixed inset-x-0 bottom-0 z-40 select-none border-t bg-surface-low/95 backdrop-blur-md md:hidden'>
				<ul className='mx-auto grid max-w-md grid-cols-3'>
					{items.map(({ href, label, icon: Icon, match }) => (
						<li key={href}>
							<Link
								href={href}
								aria-current={match(pathname) ? "page" : undefined}
								className='group flex h-[4.25rem] flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-all active:scale-95 aria-[current=page]:font-semibold aria-[current=page]:text-foreground'>
								<span className='flex h-8 w-16 items-center justify-center rounded-full transition-colors group-hover:bg-foreground/[0.06] group-aria-[current=page]:bg-secondary-container group-aria-[current=page]:text-secondary-on-container'>
									<Icon aria-hidden className='size-5' />
								</span>
								{label}
							</Link>
						</li>
					))}
				</ul>
			</nav>
		</>
	);
}

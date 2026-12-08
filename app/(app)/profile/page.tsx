import { MonogramAvatar, StatusBadge } from "@/components/ui/material";
import { db } from "@/lib/db";
import { formatDate, getTimeZone, requireUser } from "@/lib/session";
import type { Metadata } from "next";
import { AccountForm, ApiTokens, AppearanceForm, PasswordForm, SignOut } from "./profile-forms";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
	const user = await requireUser();
	const [tokens, tz] = await Promise.all([
		db.apiToken.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, select: { id: true, name: true, createdAt: true, lastUsedAt: true } }),
		getTimeZone(),
	]);
	const displayName = user.name?.trim() || user.email;

	return (
		<div className='space-y-8'>
			<header className='m3-elevation-1 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border/80 bg-card p-5 sm:p-6'>
				<div className='flex min-w-0 items-center gap-4'>
					<MonogramAvatar name={displayName} tone='primary' size='lg' />
					<div className='min-w-0'>
						<h1 className='truncate text-2xl font-semibold tracking-tight sm:text-3xl'>Profile</h1>
						<p className='mt-0.5 break-all text-sm text-muted-foreground'>Signed in as {user.email}</p>
					</div>
				</div>
				<StatusBadge tone='primary'>{user.currency}</StatusBadge>
			</header>

			<div className='grid gap-6 lg:grid-cols-2 lg:items-start'>
				<div className='space-y-6'>
					<AccountForm name={user.name ?? ""} currency={user.currency} />
					<AppearanceForm />
					<div className='hidden lg:block'>
						<SignOut />
					</div>
				</div>

				<div className='space-y-6'>
					<PasswordForm />
					<ApiTokens
						tokens={tokens.map((t) => ({
							id: t.id,
							name: t.name,
							meta: `Created ${formatDate(t.createdAt, tz)} · ${t.lastUsedAt ? `last used ${formatDate(t.lastUsedAt, tz)}` : "never used"}`,
						}))}
					/>
					<div className='lg:hidden'>
						<SignOut />
					</div>
				</div>
			</div>
		</div>
	);
}

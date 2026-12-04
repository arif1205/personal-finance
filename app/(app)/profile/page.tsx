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
	return (
		<div className='space-y-10'>
			<div>
				<h1 className='text-3xl font-semibold tracking-tight'>Profile</h1>
				<p className='mt-2 break-all text-muted-foreground'>Signed in as {user.email}</p>
			</div>
			<AccountForm name={user.name ?? ""} currency={user.currency} />
			<AppearanceForm />
			<PasswordForm />
			<ApiTokens
				tokens={tokens.map((t) => ({
					id: t.id,
					name: t.name,
					meta: `Created ${formatDate(t.createdAt, tz)} · ${t.lastUsedAt ? `last used ${formatDate(t.lastUsedAt, tz)}` : "never used"}`,
				}))}
			/>
			<SignOut />
		</div>
	);
}

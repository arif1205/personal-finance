"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { api } from "@/lib/fetch-wrapper";
import { CURRENCIES } from "@/lib/money";
import { revalidateApp } from "@/lib/revalidate";
import { cn } from "@/lib/utils";
import type { Currency } from "@prisma/client";
import { Check, Copy, KeyRound, Lock, LogOut, Monitor, Moon, Palette, Sun, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const currencyName = new Intl.DisplayNames(["en"], { type: "currency" });

function Section({ id, title, icon: Icon, children }: { id: string; title: string; icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>; children: React.ReactNode }) {
	return (
		<section aria-labelledby={id} className='m3-elevation-1 rounded-3xl border border-border/80 bg-card p-5 sm:p-6'>
			<div className='mb-5 flex items-center gap-3'>
				<span aria-hidden className='flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary-container text-secondary-on-container'>
					<Icon className='size-5' />
				</span>
				<h2 id={id} className='text-lg font-semibold tracking-tight sm:text-xl'>
					{title}
				</h2>
			</div>
			{children}
		</section>
	);
}

export function AccountForm({ name: initialName, currency: initialCurrency }: { name: string; currency: Currency }) {
	const [name, setName] = useState(initialName);
	const [currency, setCurrency] = useState(initialCurrency);
	const [error, setError] = useState<string>();
	const [pending, setPending] = useState(false);
	const unchanged = name === initialName && currency === initialCurrency;

	return (
		<Section id='account' title='Account' icon={UserRound}>
			<form
				noValidate
				className='space-y-5'
				onSubmit={async (e) => {
					e.preventDefault();
					if (name.trim().length < 2) return setError("Enter at least 2 characters.");
					setPending(true);
					try {
						await api.patch("/user/profile", { name, currency });
						toast.success("Profile saved");
						await revalidateApp();
					} catch (err) {
						toast.error(err instanceof Error ? err.message : "Profile not saved. Try again.");
					} finally {
						setPending(false);
					}
				}}>
				<Field id='name' label='Your name' error={error}>
					{(a11y) => (
						<Input
							{...a11y}
							value={name}
							autoComplete='name'
							maxLength={80}
							onChange={(e) => {
								setName(e.target.value);
								setError(undefined);
							}}
						/>
					)}
				</Field>
				<Field id='currency' label='Currency' hint='Amounts are shown in this currency. Existing numbers are not converted.'>
					{(a11y) => (
						<Select {...a11y} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
							{CURRENCIES.map((c) => (
								<option key={c} value={c}>
									{c}, {currencyName.of(c)}
								</option>
							))}
						</Select>
					)}
				</Field>
				<Button type='submit' pending={pending} disabled={unchanged} className='w-full sm:w-auto'>
					Save profile
				</Button>
			</form>
		</Section>
	);
}

const themes = [
	{ value: "system", label: "Automatic", icon: Monitor },
	{ value: "light", label: "Light", icon: Sun },
	{ value: "dark", label: "Dark", icon: Moon },
] as const;

export function AppearanceForm() {
	const { theme, setTheme } = useTheme();
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);

	return (
		<Section id='appearance' title='Appearance' icon={Palette}>
			<fieldset>
				<legend className='mb-2.5 text-sm font-medium text-foreground'>Theme</legend>
				<div className='grid grid-cols-3 gap-1.5 rounded-2xl bg-surface p-1.5'>
					{themes.map(({ value, label, icon: Icon }) => {
						const active = mounted && theme === value;
						return (
							<label
								key={value}
								className={cn(
									"flex min-h-14 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-medium text-muted-foreground transition-all sm:text-sm",
									"hover:bg-foreground/[0.04] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
									active && "m3-elevation-1 bg-card font-semibold text-foreground"
								)}>
								<input type='radio' name='theme' value={value} checked={active} onChange={() => setTheme(value)} className='sr-only' />
								<Icon aria-hidden className={cn("size-4", active && "text-primary")} />
								{label}
							</label>
						);
					})}
				</div>
				<p className='mt-2.5 text-xs text-muted-foreground'>Automatic follows your device setting.</p>
			</fieldset>
		</Section>
	);
}

export function PasswordForm() {
	const [current, setCurrent] = useState("");
	const [next, setNext] = useState("");
	const [errors, setErrors] = useState<{ current?: string; next?: string }>({});
	const [pending, setPending] = useState(false);

	return (
		<Section id='password' title='Password' icon={Lock}>
			<form
				noValidate
				className='space-y-5'
				onSubmit={async (e) => {
					e.preventDefault();
					const errs = { current: current ? undefined : "Enter your current password.", next: next.length >= 8 ? undefined : "Use at least 8 characters." };
					setErrors(errs);
					if (errs.current || errs.next) return document.getElementById(errs.current ? "current-password" : "new-password")?.focus();
					setPending(true);
					try {
						await api.patch("/user/profile", { currentPassword: current, newPassword: next });
						toast.success("Password changed");
						setCurrent("");
						setNext("");
					} catch (err) {
						const message = err instanceof Error ? err.message : "Password not changed. Try again.";
						if (message.includes("current")) setErrors({ current: message });
						else toast.error(message);
					} finally {
						setPending(false);
					}
				}}>
				<Field id='current-password' label='Current password' error={errors.current}>
					{(a11y) => <Input {...a11y} type='password' autoComplete='current-password' value={current} onChange={(e) => setCurrent(e.target.value)} />}
				</Field>
				<Field id='new-password' label='New password' hint='At least 8 characters.' error={errors.next}>
					{(a11y) => <Input {...a11y} type='password' autoComplete='new-password' value={next} onChange={(e) => setNext(e.target.value)} />}
				</Field>
				<Button type='submit' pending={pending} className='w-full sm:w-auto'>
					Change password
				</Button>
			</form>
		</Section>
	);
}

export function ApiTokens({ tokens }: { tokens: { id: string; name: string; meta: string }[] }) {
	const router = useRouter();
	const [name, setName] = useState("");
	const [error, setError] = useState<string>();
	const [pending, setPending] = useState(false);
	const [created, setCreated] = useState<string>();

	return (
		<Section id='api-tokens' title='API tokens' icon={KeyRound}>
			<p className='mb-5 text-sm leading-relaxed text-muted-foreground'>
				Let an assistant like Rifa or Claude manage your loans through <code className='rounded bg-surface px-1.5 py-0.5 text-xs break-all'>/api/mcp</code>. A token has full access to your loans; revoke it if it leaks.
			</p>
			{created && (
				<div role='status' className='mb-5 space-y-3 rounded-2xl border border-primary/40 bg-primary-container/35 p-4'>
					<div className='flex items-center gap-2 text-sm font-semibold text-primary-on-container'>
						<Check aria-hidden className='size-4' />
						<p>Copy this token now. It won&apos;t be shown again.</p>
					</div>
					<code className='block break-all rounded-xl border bg-card p-3 text-xs'>{created}</code>
					<Button
						variant='tonal'
						size='sm'
						onClick={async () => {
							await navigator.clipboard.writeText(created);
							toast.success("Token copied");
						}}>
						<Copy aria-hidden />
						Copy token
					</Button>
				</div>
			)}
			{tokens.length > 0 && (
				<ul className='mb-5 divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-surface-low/60'>
					{tokens.map((t) => (
						<li key={t.id} className='flex items-center justify-between gap-3 p-3.5'>
							<div className='min-w-0'>
								<p className='truncate text-sm font-semibold'>{t.name}</p>
								<p className='text-xs text-muted-foreground'>{t.meta}</p>
							</div>
							<ConfirmDialog
								trigger={
									<Button variant='danger' size='sm'>
										Revoke
									</Button>
								}
								title={`Revoke "${t.name}"?`}
								description={<p>Anything using this token stops working right away. This can&apos;t be undone.</p>}
								confirmLabel='Revoke token'
								onConfirm={async () => {
									try {
										await api.delete(`/user/tokens/${t.id}`);
										toast.success("Token revoked");
										router.refresh();
										return true;
									} catch (err) {
										toast.error(err instanceof Error ? err.message : "Token not revoked. Try again.");
										return false;
									}
								}}
							/>
						</li>
					))}
				</ul>
			)}
			<form
				noValidate
				className='space-y-4'
				onSubmit={async (e) => {
					e.preventDefault();
					if (!name.trim()) return setError("Enter a name.");
					setPending(true);
					try {
						const { data } = await api.post<{ data: { token: string } }>("/user/tokens", { name });
						setCreated(data.token);
						setName("");
						router.refresh();
					} catch (err) {
						toast.error(err instanceof Error ? err.message : "Token not created. Try again.");
					} finally {
						setPending(false);
					}
				}}>
				<Field id='token-name' label='Token name' hint='Where it will be used, like "Rifa".' error={error}>
					{(a11y) => (
						<Input
							{...a11y}
							value={name}
							maxLength={60}
							onChange={(e) => {
								setName(e.target.value);
								setError(undefined);
							}}
						/>
					)}
				</Field>
				<Button type='submit' pending={pending} className='w-full sm:w-auto'>
					Create token
				</Button>
			</form>
		</Section>
	);
}

export function SignOut() {
	const router = useRouter();
	const [pending, setPending] = useState(false);
	return (
		<div className='m3-elevation-1 rounded-3xl border border-border/80 bg-card p-5 sm:p-6'>
			<div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
				<div>
					<h2 className='text-base font-semibold'>Session</h2>
					<p className='text-sm text-muted-foreground'>Sign out of Personal Finance on this device.</p>
				</div>
				<Button
					variant='secondary'
					pending={pending}
					className='w-full shrink-0 sm:w-auto'
					onClick={async () => {
						setPending(true);
						try {
							await api.post("/auth/logout");
							await revalidateApp();
							router.replace("/login");
						} catch {
							toast.error("Couldn't sign out. Check your connection and try again.");
							setPending(false);
						}
					}}>
					<LogOut aria-hidden />
					Sign out
				</Button>
			</div>
		</div>
	);
}

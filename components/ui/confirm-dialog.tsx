"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { AlertTriangle } from "lucide-react";
import { useState } from "react";
import { Button } from "./button";

interface ConfirmDialogProps {
	trigger: React.ReactNode;
	title: string;
	description: React.ReactNode;
	confirmLabel: string;
	onConfirm: () => Promise<boolean>;
}

/** Material 3 confirmation dialog; stays open while the action runs and closes only on success. */
export function ConfirmDialog({ trigger, title, description, confirmLabel, onConfirm }: ConfirmDialogProps) {
	const [open, setOpen] = useState(false);
	const [pending, setPending] = useState(false);

	return (
		<AlertDialog.Root open={open} onOpenChange={(next) => !pending && setOpen(next)}>
			<AlertDialog.Trigger asChild>{trigger}</AlertDialog.Trigger>
			<AlertDialog.Portal>
				<AlertDialog.Overlay className='fixed inset-0 z-50 bg-foreground/35 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0' />
				<AlertDialog.Content className='m3-elevation-3 fixed inset-x-0 bottom-0 z-50 rounded-t-3xl border bg-card p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-8 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(27rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:pb-6 sm:data-[state=open]:slide-in-from-bottom-2'>
					<div aria-hidden className='mx-auto -mt-2 mb-4 h-1 w-9 rounded-full bg-outline/35 sm:hidden' />
					<div className='mb-4 flex size-11 items-center justify-center rounded-full bg-danger-container text-danger'>
						<AlertTriangle aria-hidden className='size-5' />
					</div>
					<AlertDialog.Title className='text-xl font-semibold tracking-tight'>{title}</AlertDialog.Title>
					<AlertDialog.Description asChild>
						<div className='mt-2 space-y-2 text-[15px] leading-relaxed text-muted-foreground'>{description}</div>
					</AlertDialog.Description>
					<div className='mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end'>
						<AlertDialog.Cancel asChild>
							<Button variant='ghost' disabled={pending}>
								Cancel
							</Button>
						</AlertDialog.Cancel>
						<Button
							variant='dangerSolid'
							pending={pending}
							onClick={async () => {
								setPending(true);
								const ok = await onConfirm();
								setPending(false);
								if (ok) setOpen(false);
							}}>
							{confirmLabel}
						</Button>
					</div>
				</AlertDialog.Content>
			</AlertDialog.Portal>
		</AlertDialog.Root>
	);
}

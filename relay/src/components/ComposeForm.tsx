'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PLATFORM_LIST, strictestLimit } from '@/lib/platforms';
import type { PlatformId, SocialAccount } from '@/lib/types';

export function ComposeForm() {
	const router = useRouter();
	const [content, setContent] = useState('');
	const [platforms, setPlatforms] = useState<PlatformId[]>(['x', 'linkedin']);
	const [accounts, setAccounts] = useState<SocialAccount[]>([]);
	const [accountIds, setAccountIds] = useState<string[]>([]);
	const [scheduledFor, setScheduledFor] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [mediaNames, setMediaNames] = useState<string[]>([]);

	useEffect(() => {
		void fetch('/api/accounts')
			.then((r) => r.json())
			.then((data) => setAccounts(data.accounts || []));
	}, []);

	const limit = useMemo(() => strictestLimit(platforms), [platforms]);
	const remaining = limit - content.length;

	function togglePlatform(id: PlatformId) {
		setPlatforms((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
	}

	function toggleAccount(id: string) {
		setAccountIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
	}

	async function submit(mode: 'draft' | 'schedule' | 'now') {
		setBusy(true);
		setError('');
		try {
			const res = await fetch('/api/posts', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					content,
					platforms,
					accountIds,
					mediaNames,
					status: mode === 'draft' ? 'draft' : 'scheduled',
					scheduledFor: mode === 'schedule' ? new Date(scheduledFor).toISOString() : null,
					publishNow: mode === 'now',
				}),
			});
			const data = await res.json();
			if (!res.ok) throw new Error(data?.error ? JSON.stringify(data.error) : 'Save failed');
			router.push(mode === 'now' ? '/app/queue' : '/app');
			router.refresh();
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Something went wrong');
		} finally {
			setBusy(false);
		}
	}

	return (
		<div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
			<div className="panel rounded-2xl p-5 sm:p-6">
				<p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">COMPOSE</p>
				<h1 className="brand-font mt-2 text-3xl text-white">Write the post</h1>
				<textarea
					value={content}
					onChange={(e) => setContent(e.target.value)}
					placeholder="What’s going out to social?"
					className="mt-5 min-h-48 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-base leading-relaxed text-white outline-none ring-cyan-300/30 placeholder:text-white/35 focus:ring-2"
				/>
				<div className="mt-2 flex items-center justify-between text-sm">
					<label className="inline-flex cursor-pointer items-center gap-2 text-white/60">
						<input
							type="file"
							multiple
							className="hidden"
							onChange={(e) => setMediaNames(Array.from(e.target.files || []).map((f) => f.name))}
						/>
						<span className="rounded-md border border-white/15 px-3 py-1.5 hover:bg-white/5">Attach media</span>
					</label>
					<span className={remaining < 0 ? 'text-red-300' : 'text-white/50'}>
						{remaining} / {limit}
					</span>
				</div>
				{mediaNames.length ? (
					<p className="mt-2 text-xs text-white/50">Attached: {mediaNames.join(', ')}</p>
				) : null}

				<div className="mt-6">
					<p className="text-sm font-semibold text-white">Networks</p>
					<p className="mt-1 text-xs text-white/45">
						Live push: YouTube Studio OAuth.{' '}
						<span className="text-amber-200/90">Auto-post to X / LinkedIn / IG — coming soon.</span>
					</p>
					<div className="mt-3 flex flex-wrap gap-2">
						{PLATFORM_LIST.map((p) => {
							const on = platforms.includes(p.id);
							const soon = p.autoPost === 'coming_soon';
							return (
								<button
									key={p.id}
									type="button"
									onClick={() => togglePlatform(p.id)}
									className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
										on ? 'border-cyan-300/40 bg-cyan-300/15 text-cyan-100' : 'border-white/15 text-white/60 hover:bg-white/5'
									}`}
									title={soon ? 'Auto-post coming soon' : 'Live via YouTube Studio OAuth'}
								>
									{p.label}
									{soon ? <span className="ml-1 text-[10px] font-medium text-amber-200/80">soon</span> : null}
								</button>
							);
						})}
					</div>
					<a href="/app/youtube" className="mt-3 inline-block text-xs font-semibold text-cyan-300 hover:underline">
						For real uploads → Push to YouTube Studio
					</a>
				</div>

				{error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}

				<div className="mt-6 flex flex-wrap gap-2">
					<button
						type="button"
						disabled={busy || !content.trim() || remaining < 0}
						onClick={() => void submit('draft')}
						className="rounded-md border border-white/15 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
					>
						Save draft
					</button>
					<button
						type="button"
						disabled={busy || !content.trim() || remaining < 0 || !scheduledFor}
						onClick={() => void submit('schedule')}
						className="rounded-md border border-cyan-300/30 bg-cyan-300/10 px-4 py-2.5 text-sm font-semibold text-cyan-100 disabled:opacity-40"
					>
						Schedule
					</button>
					<button
						type="button"
						disabled={busy || !content.trim() || remaining < 0}
						onClick={() => void submit('now')}
						className="rounded-md bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-black disabled:opacity-40"
					>
						Publish now
					</button>
				</div>
			</div>

			<aside className="space-y-4">
				<div className="panel rounded-2xl p-5">
					<p className="text-sm font-semibold text-white">Schedule time</p>
					<input
						type="datetime-local"
						value={scheduledFor}
						onChange={(e) => setScheduledFor(e.target.value)}
						className="mt-3 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-cyan-300/30"
					/>
					<p className="mt-2 text-xs text-white/45">Leave empty for drafts, or use Publish now.</p>
				</div>

				<div className="panel rounded-2xl p-5">
					<p className="text-sm font-semibold text-white">Accounts</p>
					{accounts.length === 0 ? (
						<p className="mt-3 text-sm text-white/55">
							No accounts yet.{' '}
							<a className="text-cyan-300 underline-offset-2 hover:underline" href="/app/accounts">
								Connect channels
							</a>
						</p>
					) : (
						<ul className="mt-3 space-y-2">
							{accounts.map((a) => (
								<li key={a.id}>
									<label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 px-3 py-2 hover:bg-white/[0.03]">
										<input
											type="checkbox"
											checked={accountIds.includes(a.id)}
											onChange={() => toggleAccount(a.id)}
										/>
										<span className="min-w-0">
											<span className="block truncate text-sm text-white">
												@{a.handle} · {a.platform}
											</span>
											<span className="text-[11px] uppercase tracking-wide text-white/40">{a.mode}</span>
										</span>
									</label>
								</li>
							))}
						</ul>
					)}
				</div>
			</aside>
		</div>
	);
}

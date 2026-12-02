'use client';

import { useEffect, useState } from 'react';
import { PLATFORM_LIST } from '@/lib/platforms';
import type { PlatformId, SocialAccount } from '@/lib/types';
import { Trash2 } from 'lucide-react';

export function AccountsPanel() {
	const [accounts, setAccounts] = useState<SocialAccount[]>([]);
	const [platform, setPlatform] = useState<PlatformId>('x');
	const [handle, setHandle] = useState('');
	const [displayName, setDisplayName] = useState('');
	const [busy, setBusy] = useState(false);
	const [msg, setMsg] = useState('');

	async function load() {
		const res = await fetch('/api/accounts');
		const data = await res.json();
		setAccounts(data.accounts || []);
	}

	useEffect(() => {
		void load();
	}, []);

	async function connect(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setMsg('');
		const res = await fetch('/api/accounts', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ platform, handle, displayName: displayName || handle, mode: 'demo' }),
		});
		const data = await res.json();
		setBusy(false);
		if (!res.ok) {
			setMsg('Could not connect account');
			return;
		}
		setHandle('');
		setDisplayName('');
		setMsg(`Connected @${data.account.handle} on ${data.account.platform}`);
		await load();
	}

	async function remove(id: string) {
		await fetch(`/api/accounts?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
		await load();
	}

	return (
		<div className="space-y-6">
			<div>
				<p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">ACCOUNTS</p>
				<h1 className="brand-font mt-2 text-3xl text-white sm:text-4xl">Connect social channels</h1>
				<p className="mt-2 max-w-2xl text-sm text-white/60">
					<strong className="font-semibold text-white/85">YouTube:</strong> use{' '}
					<a className="text-cyan-300 hover:underline" href="/app/youtube">
						OAuth → YouTube Studio
					</a>{' '}
					for real uploads. <strong className="font-semibold text-amber-200/90">Coming soon:</strong> auto-post to X, LinkedIn,
					and Instagram (needs a server or separate wrappers).
				</p>
			</div>

			<div className="rounded-2xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm text-amber-50">
				Coming soon — Auto-post to X / LinkedIn / IG too
			</div>

			<form onSubmit={connect} className="panel grid gap-4 rounded-2xl p-5 sm:grid-cols-2 lg:grid-cols-4">
				<label className="text-sm text-white/70">
					Platform
					<select
						value={platform}
						onChange={(e) => setPlatform(e.target.value as PlatformId)}
						className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white"
					>
						{PLATFORM_LIST.map((p) => (
							<option key={p.id} value={p.id}>
								{p.label}
							</option>
						))}
					</select>
				</label>
				<label className="text-sm text-white/70">
					Handle
					<input
						required
						value={handle}
						onChange={(e) => setHandle(e.target.value)}
						placeholder="studiohandle"
						className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white"
					/>
				</label>
				<label className="text-sm text-white/70">
					Display name
					<input
						value={displayName}
						onChange={(e) => setDisplayName(e.target.value)}
						placeholder="Optional"
						className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-white"
					/>
				</label>
				<div className="flex items-end">
					<button
						type="submit"
						disabled={busy}
						className="w-full rounded-md bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-black disabled:opacity-50"
					>
						Connect demo
					</button>
				</div>
			</form>

			{msg ? <p className="text-sm text-cyan-200">{msg}</p> : null}

			<ul className="grid gap-3 sm:grid-cols-2">
				{accounts.map((a) => (
					<li key={a.id} className="panel flex items-center justify-between gap-3 rounded-2xl p-4">
						<div>
							<p className="font-semibold text-white">
								@{a.handle} <span className="text-white/40">· {a.platform}</span>
							</p>
							<p className="mt-1 text-xs uppercase tracking-wide text-white/45">
								{a.mode} · connected {new Date(a.connectedAt).toLocaleString()}
							</p>
						</div>
						<button
							type="button"
							onClick={() => void remove(a.id)}
							className="rounded-md border border-white/10 p-2 text-white/60 hover:bg-white/5 hover:text-white"
							aria-label={`Disconnect ${a.handle}`}
						>
							<Trash2 className="h-4 w-4" />
						</button>
					</li>
				))}
				{!accounts.length ? <li className="text-sm text-white/45">No connected accounts yet.</li> : null}
			</ul>

			<div className="panel rounded-2xl p-5">
				<p className="text-sm font-semibold text-white">Live publishing secrets</p>
				<p className="mt-2 text-sm text-white/60">
					When you are ready for real posts, bind these in Cursor app secrets / hosting env: <code className="text-cyan-200">X_API_KEY</code>,{' '}
					<code className="text-cyan-200">X_API_SECRET</code>, <code className="text-cyan-200">X_ACCESS_TOKEN</code>,{' '}
					<code className="text-cyan-200">LINKEDIN_ACCESS_TOKEN</code>, <code className="text-cyan-200">BLUESKY_HANDLE</code>,{' '}
					<code className="text-cyan-200">BLUESKY_APP_PASSWORD</code>.
				</p>
			</div>
		</div>
	);
}

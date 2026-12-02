'use client';

import { useEffect, useState } from 'react';
import type { RelayPost } from '@/lib/types';
import { PLATFORMS } from '@/lib/platforms';
import { Play, Trash2 } from 'lucide-react';

export function QueueList() {
	const [posts, setPosts] = useState<RelayPost[]>([]);
	const [busyId, setBusyId] = useState<string | null>(null);

	async function load() {
		const res = await fetch('/api/posts');
		const data = await res.json();
		setPosts(data.posts || []);
	}

	useEffect(() => {
		void load();
	}, []);

	async function publish(id: string) {
		setBusyId(id);
		await fetch(`/api/posts/${id}`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ action: 'publish' }),
		});
		setBusyId(null);
		await load();
	}

	async function remove(id: string) {
		await fetch(`/api/posts/${id}`, { method: 'DELETE' });
		await load();
	}

	return (
		<div className="space-y-5">
			<div>
				<p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">QUEUE</p>
				<h1 className="brand-font mt-2 text-3xl text-white sm:text-4xl">Drafts, schedules & history</h1>
			</div>

			<ul className="space-y-3">
				{posts.map((post) => (
					<li key={post.id} className="panel rounded-2xl p-4 sm:p-5">
						<div className="flex flex-wrap items-start justify-between gap-3">
							<div className="min-w-0 flex-1">
								<p className="whitespace-pre-wrap text-sm leading-relaxed text-white/90">{post.content}</p>
								<div className="mt-3 flex flex-wrap gap-1.5">
									{post.platforms.map((p) => (
										<span
											key={p}
											className="rounded px-2 py-0.5 text-[11px] font-semibold"
											style={{ background: `${PLATFORMS[p].color}22`, color: PLATFORMS[p].color }}
										>
											{PLATFORMS[p].label}
										</span>
									))}
									<span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white/70">
										{post.status}
									</span>
								</div>
								<p className="mt-2 text-xs text-white/45">
									{post.scheduledFor
										? `Scheduled ${new Date(post.scheduledFor).toLocaleString()}`
										: `Updated ${new Date(post.updatedAt).toLocaleString()}`}
									{post.publishedAt ? ` · Published ${new Date(post.publishedAt).toLocaleString()}` : ''}
								</p>
								{post.error ? <p className="mt-2 text-xs text-red-300">{post.error}</p> : null}
								{post.results?.length ? (
									<ul className="mt-2 space-y-1">
										{post.results.map((r, i) => (
											<li key={`${r.platform}-${i}`} className="text-xs text-white/55">
												{PLATFORMS[r.platform].label}: {r.message}
											</li>
										))}
									</ul>
								) : null}
							</div>
							<div className="flex gap-2">
								{post.status !== 'published' ? (
									<button
										type="button"
										disabled={busyId === post.id}
										onClick={() => void publish(post.id)}
										className="inline-flex items-center gap-1.5 rounded-md bg-cyan-300 px-3 py-2 text-xs font-semibold text-black disabled:opacity-50"
									>
										<Play className="h-3.5 w-3.5" />
										Publish
									</button>
								) : null}
								<button
									type="button"
									onClick={() => void remove(post.id)}
									className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-2 text-xs text-white/70 hover:bg-white/5"
								>
									<Trash2 className="h-3.5 w-3.5" />
									Delete
								</button>
							</div>
						</div>
					</li>
				))}
				{!posts.length ? <li className="text-sm text-white/45">Queue is empty. Compose your first post.</li> : null}
			</ul>
		</div>
	);
}

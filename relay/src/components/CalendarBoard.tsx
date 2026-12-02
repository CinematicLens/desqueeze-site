'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
	addDays,
	eachDayOfInterval,
	endOfWeek,
	format,
	isSameDay,
	parseISO,
	startOfWeek,
} from 'date-fns';
import { Plus, RefreshCw } from 'lucide-react';
import type { RelayPost } from '@/lib/types';
import { PLATFORMS } from '@/lib/platforms';

export function CalendarBoard() {
	const [anchor, setAnchor] = useState(() => new Date());
	const [posts, setPosts] = useState<RelayPost[]>([]);
	const [loading, setLoading] = useState(true);
	const [tickMsg, setTickMsg] = useState('');

	const weekStart = startOfWeek(anchor, { weekStartsOn: 1 });
	const weekEnd = endOfWeek(anchor, { weekStartsOn: 1 });
	const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

	async function load() {
		setLoading(true);
		const res = await fetch('/api/posts');
		const data = await res.json();
		setPosts(data.posts || []);
		setLoading(false);
	}

	useEffect(() => {
		void load();
	}, []);

	const byDay = useMemo(() => {
		const map = new Map<string, RelayPost[]>();
		for (const day of days) map.set(format(day, 'yyyy-MM-dd'), []);
		for (const post of posts) {
			const when = post.scheduledFor || post.publishedAt || post.createdAt;
			const key = format(parseISO(when), 'yyyy-MM-dd');
			if (!map.has(key)) continue;
			map.get(key)!.push(post);
		}
		return map;
	}, [days, posts]);

	async function runTick() {
		setTickMsg('Checking due posts…');
		const res = await fetch('/api/publish/tick', { method: 'POST' });
		const data = await res.json();
		setTickMsg(`Processed ${data.processed} due post(s).`);
		await load();
	}

	return (
		<div className="space-y-5">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">CALENDAR</p>
					<h1 className="brand-font mt-2 text-3xl text-white sm:text-4xl">This week on Relay</h1>
					<p className="mt-2 text-sm text-white/60">
						{format(weekStart, 'MMM d')} – {format(weekEnd, 'MMM d, yyyy')}
					</p>
				</div>
				<div className="flex flex-wrap gap-2">
					<button
						type="button"
						onClick={() => setAnchor((d) => addDays(d, -7))}
						className="rounded-md border border-white/15 px-3 py-2 text-sm text-white/80 hover:bg-white/5"
					>
						Prev
					</button>
					<button
						type="button"
						onClick={() => setAnchor(new Date())}
						className="rounded-md border border-white/15 px-3 py-2 text-sm text-white/80 hover:bg-white/5"
					>
						Today
					</button>
					<button
						type="button"
						onClick={() => setAnchor((d) => addDays(d, 7))}
						className="rounded-md border border-white/15 px-3 py-2 text-sm text-white/80 hover:bg-white/5"
					>
						Next
					</button>
					<button
						type="button"
						onClick={() => void runTick()}
						className="inline-flex items-center gap-2 rounded-md border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-sm text-cyan-100 hover:bg-cyan-400/15"
					>
						<RefreshCw className="h-4 w-4" />
						Run queue
					</button>
					<Link
						href="/app/compose"
						className="inline-flex items-center gap-2 rounded-md bg-cyan-300 px-3 py-2 text-sm font-semibold text-black"
					>
						<Plus className="h-4 w-4" />
						New post
					</Link>
				</div>
			</div>

			{tickMsg ? <p className="text-sm text-cyan-200/80">{tickMsg}</p> : null}
			{loading ? <p className="text-sm text-white/50">Loading calendar…</p> : null}

			<div className="grid gap-3 md:grid-cols-7">
				{days.map((day) => {
					const key = format(day, 'yyyy-MM-dd');
					const items = byDay.get(key) || [];
					const today = isSameDay(day, new Date());
					return (
						<div
							key={key}
							className={`panel min-h-48 rounded-2xl p-3 ${today ? 'ring-1 ring-cyan-300/40' : ''}`}
						>
							<p className="text-xs font-semibold uppercase tracking-wide text-white/50">{format(day, 'EEE')}</p>
							<p className="mt-1 text-lg font-semibold text-white">{format(day, 'd')}</p>
							<ul className="mt-3 space-y-2">
								{items.map((post) => (
									<li key={post.id} className="rounded-lg border border-white/10 bg-black/30 p-2">
										<p className="line-clamp-3 text-xs leading-relaxed text-white/85">{post.content}</p>
										<div className="mt-2 flex flex-wrap gap-1">
											{post.platforms.map((p) => (
												<span
													key={p}
													className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
													style={{ background: `${PLATFORMS[p].color}22`, color: PLATFORMS[p].color }}
												>
													{PLATFORMS[p].short}
												</span>
											))}
										</div>
										<p className="mt-1 text-[10px] uppercase tracking-wide text-white/45">{post.status}</p>
									</li>
								))}
								{!items.length ? <li className="text-xs text-white/30">No posts</li> : null}
							</ul>
						</div>
					);
				})}
			</div>
		</div>
	);
}

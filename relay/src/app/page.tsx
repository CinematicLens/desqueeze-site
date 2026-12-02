import Link from 'next/link';
import { ArrowRight, CalendarClock, Megaphone, Share2 } from 'lucide-react';

export default function LandingPage() {
	return (
		<main className="min-h-dvh">
			<section className="relative overflow-hidden">
				<div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_20%,rgba(34,211,238,0.16),transparent_60%)]" />
				<div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-6 pb-16 pt-24 sm:justify-center sm:pb-24">
					<p className="anim-rise text-xs font-semibold tracking-[0.22em] text-cyan-300">RELAY</p>
					<h1 className="anim-rise brand-font mt-4 max-w-3xl text-5xl leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
						Schedule once.
						<br />
						Post everywhere.
					</h1>
					<p className="anim-rise mt-5 max-w-xl text-lg leading-relaxed text-white/70">
						Relay is your social media desk for filmmakers and creators — compose, queue, and publish across X, LinkedIn,
						Instagram, and more from one calendar.
					</p>
					<div className="anim-rise mt-8 flex flex-wrap gap-3">
						<Link
							href="/app"
							className="inline-flex items-center gap-2 rounded-md bg-cyan-300 px-5 py-3 text-sm font-semibold text-black transition hover:brightness-105"
						>
							Open Relay
							<ArrowRight className="h-4 w-4" />
						</Link>
						<Link
							href="/app/youtube"
							className="inline-flex items-center gap-2 rounded-md border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/5"
						>
							Push to YouTube Studio
						</Link>
					</div>
				</div>
			</section>

			<section className="mx-auto grid max-w-6xl gap-8 px-6 pb-24 md:grid-cols-3">
				{[
					{
						icon: Megaphone,
						title: 'Compose once',
						copy: 'Write for every network with per-platform limits and account targeting.',
					},
					{
						icon: CalendarClock,
						title: 'Calendar queue',
						copy: 'Drag your week into shape. Drafts, scheduled posts, and publish-now in one place.',
					},
					{
						icon: Share2,
						title: 'Cross-post',
						copy: 'Connect demo or live accounts and ship the same story across social without tab chaos.',
					},
				].map((item) => (
					<div key={item.title} className="panel rounded-2xl p-6">
						<item.icon className="h-6 w-6 text-cyan-300" />
						<h2 className="brand-font mt-4 text-2xl text-white">{item.title}</h2>
						<p className="mt-2 text-sm leading-relaxed text-white/65">{item.copy}</p>
					</div>
				))}
			</section>
		</main>
	);
}

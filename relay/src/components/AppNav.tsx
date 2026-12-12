'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Clapperboard, Link2, PenSquare, ListTodo } from 'lucide-react';

const items = [
	{ href: '/app', label: 'Calendar', icon: CalendarDays },
	{ href: '/app/compose', label: 'Compose', icon: PenSquare },
	{ href: '/app/youtube', label: 'YouTube', icon: Clapperboard },
	{ href: '/app/queue', label: 'Queue', icon: ListTodo },
	{ href: '/app/accounts', label: 'Accounts', icon: Link2 },
];

export function AppNav() {
	const pathname = usePathname();
	return (
		<header className="sticky top-0 z-30 border-b border-white/10 bg-[#070a0c]/85 backdrop-blur-md">
			<div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
				<Link href="/" className="brand-font text-xl tracking-tight text-white">
					Relay
				</Link>
				<nav className="flex flex-wrap items-center gap-1 sm:gap-2" aria-label="App">
					{items.map((item) => {
						const active = pathname === item.href;
						const Icon = item.icon;
						return (
							<Link
								key={item.href}
								href={item.href}
								className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
									active ? 'bg-cyan-400/15 text-cyan-200' : 'text-white/70 hover:bg-white/5 hover:text-white'
								}`}
							>
								<Icon className="h-4 w-4" />
								<span className="hidden sm:inline">{item.label}</span>
							</Link>
						);
					})}
				</nav>
			</div>
		</header>
	);
}

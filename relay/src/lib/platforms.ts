import type { PlatformId } from './types';

export const PLATFORMS: Record<
	PlatformId,
	{
		id: PlatformId;
		label: string;
		short: string;
		limit: number;
		color: string;
		hint: string;
		/** Live auto-post needs a server or dedicated OAuth wrapper. */
		autoPost: 'live' | 'coming_soon';
	}
> = {
	x: {
		id: 'x',
		label: 'X (Twitter)',
		short: 'X',
		limit: 280,
		color: '#e7e9ea',
		hint: 'Short hooks, trailers, stills',
		autoPost: 'coming_soon',
	},
	linkedin: {
		id: 'linkedin',
		label: 'LinkedIn',
		short: 'LinkedIn',
		limit: 3000,
		color: '#70b5f9',
		hint: 'Behind-the-scenes & hiring',
		autoPost: 'coming_soon',
	},
	instagram: {
		id: 'instagram',
		label: 'Instagram',
		short: 'IG',
		limit: 2200,
		color: '#f77737',
		hint: 'Frames, reels, stories',
		autoPost: 'coming_soon',
	},
	facebook: {
		id: 'facebook',
		label: 'Facebook',
		short: 'FB',
		limit: 63206,
		color: '#8696ce',
		hint: 'Community & event posts',
		autoPost: 'coming_soon',
	},
	threads: {
		id: 'threads',
		label: 'Threads',
		short: 'Threads',
		limit: 500,
		color: '#f3f5f7',
		hint: 'Conversational updates',
		autoPost: 'coming_soon',
	},
	bluesky: {
		id: 'bluesky',
		label: 'Bluesky',
		short: 'Bsky',
		limit: 300,
		color: '#7dd3fc',
		hint: 'Open-network chatter',
		autoPost: 'coming_soon',
	},
	youtube: {
		id: 'youtube',
		label: 'YouTube',
		short: 'YT',
		limit: 5000,
		color: '#ff6b6b',
		hint: 'OAuth upload into YouTube Studio',
		autoPost: 'live',
	},
	tiktok: {
		id: 'tiktok',
		label: 'TikTok',
		short: 'TikTok',
		limit: 2200,
		color: '#69C9D0',
		hint: 'Short-form captions',
		autoPost: 'coming_soon',
	},
};

export const PLATFORM_LIST = Object.values(PLATFORMS);

export function strictestLimit(platforms: PlatformId[]): number {
	if (!platforms.length) return 280;
	return Math.min(...platforms.map((id) => PLATFORMS[id].limit));
}

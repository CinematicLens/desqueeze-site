import { listAccounts, listPosts, upsertPost } from './store';
import type { PlatformId, RelayPost } from './types';
import { PLATFORMS } from './platforms';

function hasLiveCredentials(platform: PlatformId): boolean {
	switch (platform) {
		case 'x':
			return Boolean(process.env.X_API_KEY && process.env.X_API_SECRET && process.env.X_ACCESS_TOKEN);
		case 'linkedin':
			return Boolean(process.env.LINKEDIN_ACCESS_TOKEN);
		case 'bluesky':
			return Boolean(process.env.BLUESKY_HANDLE && process.env.BLUESKY_APP_PASSWORD);
		default:
			return false;
	}
}

async function publishToPlatform(
	platform: PlatformId,
	content: string,
	mode: 'demo' | 'live',
): Promise<{ ok: boolean; message: string; externalUrl?: string }> {
	if (mode === 'live' && hasLiveCredentials(platform)) {
		// Live providers land here when secrets are bound in Cursor / hosting.
		// Until each network’s OAuth app is approved, fall through to a clear failure.
		return {
			ok: false,
			message: `${PLATFORMS[platform].label} live credentials detected, but the live publisher adapter is not enabled for this build yet.`,
		};
	}

	// Demo publisher: durable local success so the product is usable end-to-end today.
	await new Promise((r) => setTimeout(r, 120));
	return {
		ok: true,
		message: `Published via Relay demo to ${PLATFORMS[platform].label}`,
		externalUrl: `https://relay.local/demo/${platform}/${encodeURIComponent(content.slice(0, 24))}`,
	};
}

export async function publishPostNow(post: RelayPost): Promise<RelayPost> {
	const accounts = await listAccounts();
	const selected = accounts.filter((a) => post.accountIds.includes(a.id));
	const targets =
		selected.length > 0
			? selected
			: post.platforms.map((platform) => ({
					id: `ephemeral-${platform}`,
					platform,
					handle: 'demo',
					displayName: 'Demo',
					mode: 'demo' as const,
					connectedAt: new Date().toISOString(),
				}));

	if (!targets.length) {
		return upsertPost({
			...post,
			status: 'failed',
			error: 'Connect at least one social account or pick a platform.',
		});
	}

	const publishing = await upsertPost({ ...post, status: 'publishing', error: null });
	const results = [];

	for (const account of targets) {
		const result = await publishToPlatform(account.platform, publishing.content, account.mode);
		results.push({ platform: account.platform, ...result });
	}

	const allOk = results.every((r) => r.ok);
	return upsertPost({
		...publishing,
		status: allOk ? 'published' : 'failed',
		publishedAt: allOk ? new Date().toISOString() : publishing.publishedAt,
		error: allOk ? null : results.filter((r) => !r.ok).map((r) => r.message).join(' · '),
		results,
		platforms: [...new Set(targets.map((t) => t.platform))],
	});
}

/** Process due scheduled posts (called by /api/publish/tick and on dashboard load). */
export async function processDuePosts(now = new Date()): Promise<RelayPost[]> {
	const posts = await listPosts();
	const due = posts.filter(
		(p) => p.status === 'scheduled' && p.scheduledFor && new Date(p.scheduledFor).getTime() <= now.getTime(),
	);
	const published: RelayPost[] = [];
	for (const post of due) {
		published.push(await publishPostNow(post));
	}
	return published;
}

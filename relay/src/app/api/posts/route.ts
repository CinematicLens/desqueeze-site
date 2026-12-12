import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listPosts, upsertPost } from '@/lib/store';
import { publishPostNow, processDuePosts } from '@/lib/publish';
import type { PlatformId, PostStatus } from '@/lib/types';

const bodySchema = z.object({
	id: z.string().optional(),
	content: z.string().min(1).max(20000),
	platforms: z.array(z.string()).default([]),
	accountIds: z.array(z.string()).default([]),
	status: z.enum(['draft', 'scheduled', 'publishing', 'published', 'failed']).optional(),
	scheduledFor: z.string().nullable().optional(),
	mediaNames: z.array(z.string()).optional(),
	publishNow: z.boolean().optional(),
});

export async function GET() {
	await processDuePosts();
	const posts = await listPosts();
	return NextResponse.json({ posts });
}

export async function POST(req: Request) {
	const json = await req.json().catch(() => null);
	const parsed = bodySchema.safeParse(json);
	if (!parsed.success) {
		return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
	}

	const data = parsed.data;
	let status = (data.status || 'draft') as PostStatus;
	if (data.publishNow) status = 'scheduled';
	if (!data.publishNow && data.scheduledFor) status = 'scheduled';

	let post = await upsertPost({
		id: data.id,
		content: data.content.trim(),
		platforms: data.platforms as PlatformId[],
		accountIds: data.accountIds,
		status,
		scheduledFor: data.publishNow ? new Date().toISOString() : data.scheduledFor ?? null,
		mediaNames: data.mediaNames || [],
	});

	if (data.publishNow) {
		post = await publishPostNow(post);
	}

	return NextResponse.json({ post });
}

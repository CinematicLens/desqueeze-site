import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectAccount, disconnectAccount, listAccounts } from '@/lib/store';
import { PLATFORM_LIST } from '@/lib/platforms';
import type { PlatformId } from '@/lib/types';

const connectSchema = z.object({
	platform: z.string(),
	handle: z.string().min(1).max(80),
	displayName: z.string().min(1).max(120).optional(),
	mode: z.enum(['demo', 'live']).default('demo'),
});

export async function GET() {
	const accounts = await listAccounts();
	return NextResponse.json({
		accounts,
		platforms: PLATFORM_LIST,
	});
}

export async function POST(req: Request) {
	const json = await req.json().catch(() => null);
	const parsed = connectSchema.safeParse(json);
	if (!parsed.success) {
		return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
	}
	const platform = parsed.data.platform as PlatformId;
	if (!PLATFORM_LIST.some((p) => p.id === platform)) {
		return NextResponse.json({ error: 'Unknown platform' }, { status: 400 });
	}
	const handle = parsed.data.handle.replace(/^@/, '');
	const account = await connectAccount({
		platform,
		handle,
		displayName: parsed.data.displayName || handle,
		mode: parsed.data.mode,
	});
	return NextResponse.json({ account });
}

export async function DELETE(req: Request) {
	const { searchParams } = new URL(req.url);
	const id = searchParams.get('id');
	if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
	const ok = await disconnectAccount(id);
	return NextResponse.json({ ok });
}

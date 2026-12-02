import { NextResponse } from 'next/server';
import { deletePost, getPost } from '@/lib/store';
import { publishPostNow } from '@/lib/publish';

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
	const { id } = await params;
	const post = await getPost(id);
	if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
	return NextResponse.json({ post });
}

export async function DELETE(_req: Request, { params }: Params) {
	const { id } = await params;
	const ok = await deletePost(id);
	return NextResponse.json({ ok });
}

export async function POST(req: Request, { params }: Params) {
	const { id } = await params;
	const post = await getPost(id);
	if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
	const body = await req.json().catch(() => ({}));
	if (body?.action === 'publish') {
		const published = await publishPostNow(post);
		return NextResponse.json({ post: published });
	}
	return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}

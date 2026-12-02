import { NextResponse } from 'next/server';
import { processDuePosts } from '@/lib/publish';

export async function POST() {
	const published = await processDuePosts();
	return NextResponse.json({ processed: published.length, posts: published });
}

export async function GET() {
	const published = await processDuePosts();
	return NextResponse.json({ processed: published.length, posts: published });
}
